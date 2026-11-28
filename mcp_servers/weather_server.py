from mcp.server.fastmcp import FastMCP

mcp = FastMCP("Weather Server")

@mcp.tool()
async def get_weather(city:str) -> dict:
    """
    Get weather information for a city.

    Args:
        city: Name of the city.
    """

    # Temporary sample data.
    # We'll connect a real weather API in the next step.
    return {
        "city": city,
        "temperature": 28,
        "condition": "Cloudy",
        "humidity": 65
    }


if __name__ == "__main__":
    mcp.run()
