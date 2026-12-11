"""Web search through Tavily (https://docs.tavily.com) using the official LangChain integration.

The service is independent of the chat and RAG pipelines: it takes a query, runs a Tavily search
and returns clean, structured results (title, URL, content, score) that callers can show to users
or pass to an LLM as cited context.
"""

import asyncio
import logging
import os
import re
import time
from functools import lru_cache
from typing import Literal
from urllib.parse import urlparse

from dotenv import load_dotenv
from langchain_tavily._utilities import TavilySearchAPIWrapper
from pydantic import BaseModel, Field

load_dotenv()

logger = logging.getLogger(__name__)

SearchDepth = Literal["basic", "advanced"]
SearchTopic = Literal["general", "news", "finance"]
TimeRange = Literal["day", "week", "month", "year"]

DEFAULT_MAX_RESULTS = 5
MAX_RESULTS_LIMIT = 20                # Tavily accepts 0-20 results per request.
MAX_CONTENT_CHARS = 2000              # Keeps each result small enough to use as LLM context.
TAVILY_TIMEOUT_SECONDS = float(os.getenv("TAVILY_TIMEOUT_SECONDS", "20"))


# ---------- Result structure ----------

class WebSearchResult(BaseModel):
    title: str
    url: str
    source: str = Field(description="Domain of the URL, e.g. python.org, for compact citations.")
    content: str = Field(description="The most relevant extract from the page for the query.")
    score: float = Field(description="Tavily relevance score, 0-1. Higher is more relevant.")
    published_date: str | None = Field(default=None, description="Publication date, when Tavily provides one (news topic).")


class WebSearchResponse(BaseModel):
    query: str
    answer: str | None = Field(default=None, description="Tavily's short generated answer, only when requested.")
    results: list[WebSearchResult]
    response_time: float | None = Field(default=None, description="Seconds Tavily took to answer.")


class WebSearchError(Exception):
    """A web search failed. `message` is safe to show to users; `status_code` suggests an HTTP status."""

    def __init__(self, message: str, status_code: int = 502):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


# ---------- Client ----------

@lru_cache(maxsize=1)
def _get_search_wrapper() -> TavilySearchAPIWrapper:
    # Created lazily so the app still starts when web search isn't configured.
    api_key = os.getenv("TAVILY_API_KEY")
    if not api_key:
        raise WebSearchError("Web search is not configured. Set TAVILY_API_KEY in the .env file.", status_code=503)
    return TavilySearchAPIWrapper(tavily_api_key=api_key)


# ---------- Result processing ----------

def _clean_text(text: str | None) -> str:
    return re.sub(r"\s+", " ", text or "").strip()


def _to_result(raw: dict) -> WebSearchResult | None:
    url = (raw.get("url") or "").strip()
    if not url.startswith(("http://", "https://")):
        return None

    content = _clean_text(raw.get("content"))
    if len(content) > MAX_CONTENT_CHARS:
        content = content[:MAX_CONTENT_CHARS].rsplit(" ", 1)[0] + "…"

    source = urlparse(url).netloc.removeprefix("www.")
    return WebSearchResult(
        title=_clean_text(raw.get("title")) or source,
        url=url,
        source=source,
        content=content,
        score=round(float(raw.get("score") or 0.0), 4),
        published_date=raw.get("published_date") or None,
    )


def _process_results(raw_results: list[dict]) -> list[WebSearchResult]:
    """Drop invalid or duplicate URLs and order by relevance."""
    results: list[WebSearchResult] = []
    seen_urls: set[str] = set()
    for raw in raw_results:
        result = _to_result(raw)
        if result is None:
            continue
        key = result.url.rstrip("/").lower()
        if key in seen_urls:
            continue
        seen_urls.add(key)
        results.append(result)
    return sorted(results, key=lambda result: result.score, reverse=True)


def _error_from_exception(error: Exception) -> WebSearchError:
    # The wrapper raises a plain Exception("Error <status>: <reason>") for non-200 responses.
    match = re.search(r"Error (\d{3})", str(error))
    status = int(match.group(1)) if match else None
    if status == 401:
        return WebSearchError("Web search is unavailable: the Tavily API key is invalid.", status_code=503)
    if status in (429, 432, 433):
        return WebSearchError("Web search limit reached. Please try again later.", status_code=429)
    if status == 400:
        return WebSearchError("The search request was rejected. Try rephrasing your query.", status_code=400)
    return WebSearchError("Web search failed. Please try again.", status_code=502)


# ---------- Public API ----------

async def search_web(
    query: str,
    *,
    max_results: int = DEFAULT_MAX_RESULTS,
    search_depth: SearchDepth = "basic",
    topic: SearchTopic = "general",
    time_range: TimeRange | None = None,
    include_answer: bool = False,
    include_domains: list[str] | None = None,
    exclude_domains: list[str] | None = None,
    timeout: float = TAVILY_TIMEOUT_SECONDS,
) -> WebSearchResponse:
    """Search the web with Tavily and return structured results.

    - search_depth: "basic" is faster and cheaper (1 credit); "advanced" returns more relevant
      extracts (2 credits) and suits research-style questions.
    - topic: "news" for current events (adds published dates), "finance" for markets, else "general".
    - time_range: limit results to the past day, week, month or year.

    Raises WebSearchError with a user-safe message on bad input, missing configuration,
    API errors and timeouts.
    """
    query = _clean_text(query)
    if not query:
        raise WebSearchError("Search query cannot be empty.", status_code=400)
    max_results = max(1, min(int(max_results), MAX_RESULTS_LIMIT))

    wrapper = _get_search_wrapper()
    started = time.perf_counter()
    try:
        raw = await asyncio.wait_for(
            # The wrapper's parameters have no defaults, so every option is passed explicitly;
            # None values are dropped before the request is sent.
            wrapper.raw_results_async(
                query=query,
                max_results=max_results,
                search_depth=search_depth,
                include_domains=include_domains,
                exclude_domains=exclude_domains,
                include_answer=include_answer,
                include_raw_content=False,
                include_images=False,
                include_image_descriptions=None,
                include_favicon=None,
                topic=topic,
                time_range=time_range,
                country=None,
                auto_parameters=None,
                start_date=None,
                end_date=None,
                include_usage=None,
                exact_match=None,
            ),
            timeout=timeout,
        )
    except TimeoutError as error:
        logger.warning("Tavily search timed out after %.1fs (depth=%s)", timeout, search_depth)
        raise WebSearchError("Web search took too long. Please try again.", status_code=504) from error
    except Exception as error:
        logger.warning("Tavily search failed (depth=%s): %s", search_depth, error)
        raise _error_from_exception(error) from error

    results = _process_results(raw.get("results") or [])
    logger.info(
        "Tavily search: depth=%s topic=%s results=%d elapsed=%.2fs",
        search_depth, topic, len(results), time.perf_counter() - started,
    )
    return WebSearchResponse(
        query=query,
        answer=_clean_text(raw.get("answer")) or None,
        results=results,
        response_time=raw.get("response_time"),
    )


def is_web_search_configured() -> bool:
    return bool(os.getenv("TAVILY_API_KEY"))


def format_results_for_llm(results: list[WebSearchResult], start: int = 1) -> str:
    """Render results as numbered sources, so an LLM can cite them as [1], [2], ...

    `start` continues the numbering when one answer uses several searches.
    """
    blocks = []
    for index, result in enumerate(results, start=start):
        date = f"\nPublished: {result.published_date}" if result.published_date else ""
        blocks.append(f"[{index}] {result.title}\nURL: {result.url}{date}\n{result.content}")
    return "\n\n".join(blocks)
