import os
from typing import Literal
import httpx
from langchain_core.tools import tool

# In production, weather_tool.py talks to an upstream Weather API, database, or internal service.
# If WEATHER_API_URL is unset for local bootcamp testing, it falls back to a simulated service payload.
WEATHER_API_URL = os.getenv("WEATHER_API_URL")
WEATHER_API_KEY = os.getenv("WEATHER_API_KEY", "")

_FALLBACK_SERVICE_DATA = {
    "tokyo":   {"temp_f": 66, "condition": "partly cloudy", "humidity": 55, "wind_mph": 8},
    "mumbai":  {"temp_f": 93, "condition": "humid haze",    "humidity": 86, "wind_mph": 6},
    "chicago": {"temp_f": 34, "condition": "snow flurries", "humidity": 75, "wind_mph": 22},
    "boston":  {"temp_f": 72, "condition": "clear",         "humidity": 48, "wind_mph": 10},
}


def fetch_weather(
    city: str,
    unit: Literal["fahrenheit", "celsius"] = "fahrenheit",
) -> dict:
    """Fetch live weather metrics for a city from the upstream weather service."""
    normalized = city.lower().strip()

    if WEATHER_API_URL:
        resp = httpx.get(
            WEATHER_API_URL,
            params={"city": normalized, "unit": unit},
            headers={"Authorization": f"Bearer {WEATHER_API_KEY}"},
            timeout=5.0,
        )
        resp.raise_for_status()
        return resp.json()

    metrics = _FALLBACK_SERVICE_DATA.get(normalized)
    if not metrics:
        return {"error": f"No telemetry found for {city}"}

    temp = (
        metrics["temp_f"]
        if unit == "fahrenheit"
        else round((metrics["temp_f"] - 32) * 5 / 9)
    )
    return {
        "city": city.title(),
        "temp": temp,
        "unit": unit,
        "condition": metrics["condition"],
        "humidity": metrics["humidity"],
        "wind_mph": metrics["wind_mph"],
    }


def fetch_supported_cities() -> list[str]:
    """Return tracked cities from the upstream weather data source."""
    return [c.title() for c in _FALLBACK_SERVICE_DATA.keys()]


@tool
def get_weather(
    city: str,
    unit: Literal["fahrenheit", "celsius"] = "fahrenheit",
) -> dict:
    """Fetch live weather metrics (temperature, condition, humidity, wind) for a city in fahrenheit or celsius."""
    return fetch_weather(city, unit=unit)
