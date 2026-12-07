import os

from dotenv import load_dotenv
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser, JsonOutputParser


from app.config.model_config import AVAILABLE_MODELS

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_APIKEY")

if not GEMINI_API_KEY:
    raise ValueError("Gemini_apikey is missing from .env")


async def geminiUsingLangChain(prompt:str):

    prompt_template = ChatPromptTemplate.from_messages([
                ("system","You are a programming teacher. Explain concepts clearly."),
                (
                    "human",
                    """
                    Explain {topic}.

                    My experience level is {level}.
                    Explain in {language}.
                    """
                )
    ])
    
    for model in AVAILABLE_MODELS:

        try:
            llm = ChatGoogleGenerativeAI(
                        model=model,
                        api_key=GEMINI_API_KEY
                    )

            output_parser = JsonOutputParser()
            chain = prompt_template | llm | output_parser
            response = await chain.ainvoke({
                "topic": prompt,
                "level": "2 years",
                "language":"English"
            })

            return response
                        
        except Exception as e:
            print(f"{model} failed: {type(e).__name__}: {e}")

    raise RuntimeError("All Gemini models failed")