import json
from dotenv import load_dotenv
from groq import Groq
from weather_tool import fetch_weather

load_dotenv()
client = Groq()

# Raw Groq SDK (Without MCP):
# Even though fetch_weather is cleanly imported from weather_tool.py:
# 1. This agent process must bundle weather_tool + httpx and hold WEATHER_API_KEY.
# 2. You must manually maintain GROQ_TOOLS JSON schema in sync with fetch_weather's signature.
GROQ_TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "fetch_weather",
            "description": "Fetch live weather metrics for a city in fahrenheit or celsius.",
            "parameters": {
                "type": "object",
                "properties": {
                    "city": {"type": "string", "description": "City name"},
                    "unit": {
                        "type": "string",
                        "enum": ["fahrenheit", "celsius"],
                        "default": "fahrenheit",
                    },
                },
                "required": ["city"],
            },
        },
    }
]


def run_react_agent(question: str) -> str:
    tools_by_name = {"fetch_weather": fetch_weather}
    messages = [{"role": "user", "content": question}]

    while True:
        res = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=messages,
            tools=GROQ_TOOLS,
        )
        msg = res.choices[0].message
        messages.append(msg)

        if not msg.tool_calls:
            return msg.content or ""

        for call in msg.tool_calls:
            args = json.loads(call.function.arguments)
            observation = tools_by_name[call.function.name](**args)
            messages.append(
                {
                    "role": "tool",
                    "tool_call_id": call.id,
                    "content": json.dumps(observation),
                }
            )


if __name__ == "__main__":
    print(
        run_react_agent(
            "Compare weather in Tokyo and Mumbai in celsius. Which is better for a walk?"
        )
    )
