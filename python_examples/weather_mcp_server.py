from typing import Literal
from mcp.server.fastmcp import FastMCP

# Standalone Streamable HTTP MCP Server listening on port 8000
mcp = FastMCP("WeatherServer", host="0.0.0.0", port=8000)

WEATHER_DB = {
    "tokyo":   {"temp_f": 66, "condition": "partly cloudy", "humidity": 55, "wind_mph": 8},
    "mumbai":  {"temp_f": 93, "condition": "humid haze",    "humidity": 86, "wind_mph": 6},
    "chicago": {"temp_f": 34, "condition": "snow flurries", "humidity": 75, "wind_mph": 22},
    "boston":  {"temp_f": 72, "condition": "clear",         "humidity": 48, "wind_mph": 10},
}


@mcp.tool()
def get_weather(city: str, unit: Literal["fahrenheit", "celsius"] = "fahrenheit") -> dict:
    """Fetch raw weather metrics (temperature, condition, humidity, wind) for a city in fahrenheit or celsius."""
    metrics = WEATHER_DB.get(city.lower().strip())
    if not metrics:
        return {"error": f"No telemetry found for {city}"}

    temp = metrics["temp_f"] if unit == "fahrenheit" else round((metrics["temp_f"] - 32) * 5 / 9)
    return {
        "city": city.title(),
        "temp": temp,
        "unit": unit,
        "condition": metrics["condition"],
        "humidity": metrics["humidity"],
        "wind_mph": metrics["wind_mph"],
    }


@mcp.resource("weather://cities")
def list_supported_cities() -> str:
    """Returns all cities currently tracked by the weather service."""
    return ", ".join(c.title() for c in WEATHER_DB.keys())


@mcp.prompt()
def compare_walk_prompt(city_a: str, city_b: str) -> str:
    """Prompt template for comparing two cities for an outdoor walk."""
    return f"Compare the current weather in {city_a} and {city_b} in celsius. Which city is better for a 30-minute walk?"


if __name__ == "__main__":
    print("Starting Streamable HTTP MCP server at http://localhost:8000/mcp ...")
    mcp.run(transport="streamable-http")
