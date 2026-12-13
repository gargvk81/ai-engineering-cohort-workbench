from typing import Literal
from mcp.server.fastmcp import FastMCP
from weather_tool import fetch_supported_cities, fetch_weather

# Standalone Streamable HTTP MCP Server listening on port 8000.
# ONLY this server imports weather_tool and holds upstream API/DB credentials.
mcp = FastMCP("WeatherServer", host="0.0.0.0", port=8000)


@mcp.tool()
def get_weather(
    city: str,
    unit: Literal["fahrenheit", "celsius"] = "fahrenheit",
) -> dict:
    """Fetch live weather metrics (temperature, condition, humidity, wind) for a city in fahrenheit or celsius."""
    return fetch_weather(city, unit=unit)


@mcp.resource("weather://cities")
def list_supported_cities() -> str:
    """Returns all cities currently tracked by the weather service."""
    return ", ".join(fetch_supported_cities())


@mcp.prompt()
def compare_walk_prompt(city_a: str, city_b: str) -> str:
    """Prompt template for comparing two cities for an outdoor walk."""
    return f"Compare the current weather in {city_a} and {city_b} in celsius. Which city is better for a 30-minute walk?"


if __name__ == "__main__":
    print("Starting Streamable HTTP MCP server at http://localhost:8000/mcp ...")
    mcp.run(transport="streamable-http")
