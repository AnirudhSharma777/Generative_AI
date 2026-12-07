
import asyncio

from app.services.langchain_gemini_service import geminiUsingLangChain


async def main():
    result = await geminiUsingLangChain("what are the basic term that I need to know if I give an interview of an ai engineer")

    print(result)


if __name__ == "__main__":
    asyncio.run(main())
