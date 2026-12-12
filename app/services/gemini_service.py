
import os
import re
import logging
from datetime import datetime, timezone
from google import genai
from google.genai import types
from dotenv import load_dotenv

from app.config.model_config import AVAILABLE_MODELS
from app.services.tavily_service import (
    WebSearchError,
    WebSearchResult,
    format_results_for_llm,
    is_web_search_configured,
    search_web,
)

load_dotenv()

API_KEY = os.getenv("GEMINI_APIKEY")
MODEL_NAME = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

if not API_KEY:
    raise ValueError("GEMINI APIKEY is missing from .env file")

client = genai.Client(api_key=API_KEY)
logger = logging.getLogger(__name__)


SYSTEM_INSTRUCTION = """
    You are a helpful AI assistant.
    Answer questions clearly and accurately.
    If you don't know something, say so.
"""

WEB_SEARCH_INSTRUCTION = """
    You have a web_search tool that searches the internet.
    Use it when the answer depends on current or recent information: news, latest versions or releases,
    prices, recent events, or facts about specific companies, products or people that may have changed.
    Do not use it for general knowledge, explanations, coding help, writing or maths.

    When you use search results:
    - Base the answer on the results and cite them inline with their numbers, like [1] or [2][3].
    - Do not invent facts or URLs, and do not add your own list of sources: one is appended automatically.
    - If the results don't answer the question, say so plainly.
"""

MAX_SEARCHES_PER_ANSWER = 3   # Caps Tavily cost per answer.
MAX_SEARCH_ROUNDS = 2         # Some models keep refining their query; after this they must answer.
SEARCH_RESULTS_PER_QUERY = 5
SEARCH_TOPICS = {"general", "news", "finance"}
SEARCH_TIME_RANGES = {"day", "week", "month", "year"}

WEB_SEARCH_TOOL = types.Tool(function_declarations=[
    types.FunctionDeclaration(
        name="web_search",
        description="Search the internet for current, up-to-date information. Returns numbered sources with title, URL and an extract.",
        parameters=types.Schema(
            type=types.Type.OBJECT,
            properties={
                "query": types.Schema(type=types.Type.STRING, description="A concise search engine query."),
                "topic": types.Schema(
                    type=types.Type.STRING,
                    enum=sorted(SEARCH_TOPICS),
                    description="'news' for current events, 'finance' for markets and companies' financials, otherwise 'general'.",
                ),
                "time_range": types.Schema(
                    type=types.Type.STRING,
                    enum=sorted(SEARCH_TIME_RANGES),
                    description="Only include results from this recent period. Omit unless recency matters.",
                ),
            },
            required=["query"],
        ),
    )
])


def _system_instruction(web_search_enabled: bool) -> str:
    # The model needs today's date to judge what "latest" or "today" means.
    today = datetime.now(timezone.utc).strftime("%A, %d %B %Y")
    instruction = f"{SYSTEM_INSTRUCTION}\n    Today's date is {today} (UTC).\n"
    if web_search_enabled:
        instruction += WEB_SEARCH_INSTRUCTION
    return instruction


def _response_text(response) -> str:
    if not response.text:
        raise RuntimeError("Gemini returned an empty response")
    return response.text


async def _run_web_search(args: dict, cache: dict, sources: list[WebSearchResult]) -> dict:
    """Execute one web_search tool call and return the function response sent back to Gemini."""
    query = str(args.get("query") or "").strip()
    topic = args.get("topic") if args.get("topic") in SEARCH_TOPICS else "general"
    time_range = args.get("time_range") if args.get("time_range") in SEARCH_TIME_RANGES else None

    # Cached so a fallback to another model doesn't pay for the same search twice.
    key = (query.lower(), topic, time_range)
    if key not in cache:
        try:
            cache[key] = (await search_web(query, max_results=SEARCH_RESULTS_PER_QUERY, topic=topic, time_range=time_range)).results
        except WebSearchError as error:
            return {"error": error.message}

    results = cache[key]
    if not results:
        return {"results": "No results found."}

    start = len(sources) + 1
    sources.extend(results)
    return {"results": format_results_for_llm(results, start=start)}


async def _generate_with_tools(model_name: str, contents, cache: dict, sources: list[WebSearchResult]) -> str:
    web_search_enabled = is_web_search_configured()
    config = types.GenerateContentConfig(
        system_instruction=_system_instruction(web_search_enabled),
        temperature=0.2,
        max_output_tokens=2048,
        tools=[WEB_SEARCH_TOOL] if web_search_enabled else None,
    )

    conversation = list(contents)
    searches = 0
    for _ in range(MAX_SEARCH_ROUNDS):
        response = await client.aio.models.generate_content(model=model_name, contents=conversation, config=config)
        function_calls = response.function_calls or []
        if not function_calls:
            return _response_text(response)

        # The model asked to search: run the searches and send the results back. The model's own turn
        # is passed back unchanged, because it carries the thought signatures Gemini requires.
        parts = []
        for call in function_calls:
            if call.name == "web_search" and searches < MAX_SEARCHES_PER_ANSWER:
                searches += 1
                result = await _run_web_search(call.args or {}, cache, sources)
            else:
                result = {"error": "Search limit reached for this answer. Answer with the results you have."}
            parts.append(types.Part.from_function_response(name=call.name, response=result))
        conversation += [response.candidates[0].content, types.Content(role="user", parts=parts)]

    # Search budget used up: ask once more without the tool so the model has to answer.
    # (Some models ignore function_calling_config mode NONE and keep calling the tool.)
    final_config = config.model_copy(update={"tools": None})
    final_response = await client.aio.models.generate_content(model=model_name, contents=conversation, config=final_config)
    return _response_text(final_response)


CITATION_PATTERN = re.compile(r"\[(\d+(?:\s*,\s*\d+)*)\](?!\()")


def _add_citations(answer: str, sources: list[WebSearchResult]) -> str:
    """Make [n] / [n, m] citations clickable and append the list of sources the answer cited."""
    if not sources:
        return answer

    cited: set[int] = set()

    def link(match: re.Match) -> str:
        numbers = [int(number) for number in re.split(r"\s*,\s*", match.group(1))]
        if not all(1 <= number <= len(sources) for number in numbers):
            return match.group(0)
        cited.update(numbers)
        return "".join(f"[[{number}]]({sources[number - 1].url})" for number in numbers)

    answer = CITATION_PATTERN.sub(link, answer)
    listed = sorted(cited) or range(1, len(sources) + 1)
    lines = [f"- [{number}] [{sources[number - 1].title}]({sources[number - 1].url}) · {sources[number - 1].source}" for number in listed]
    return f"{answer.rstrip()}\n\n**Sources**\n\n" + "\n".join(lines)


async def generate_response(contents):
    errors = []
    search_cache: dict = {}
    for model_name in AVAILABLE_MODELS:
        sources: list[WebSearchResult] = []
        try:
            answer = await _generate_with_tools(model_name, contents, search_cache, sources)
            return _add_citations(answer, sources)

        except Exception as error:
            logger.warning("Gemini model %s failed: %s", model_name, error)
            errors.append(f"{model_name}: {error}")

    raise RuntimeError("All configured AI models failed. " + "; ".join(errors))
