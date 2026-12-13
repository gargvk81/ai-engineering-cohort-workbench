import json
from dotenv import load_dotenv
from openai import OpenAI
from weather_tool import fetch_weather

load_dotenv()
client = OpenAI()

# Raw OpenAI SDK (Without MCP):
# Even though fetch_weather is imported from weather_tool.py:
# 1. This agent service must bundle weather_tool + upstream WEATHER_API_KEY credentials.
# 2. You must manually maintain OPENAI_TOOLS JSON schema and role="tool" message plumbing
#    inside this repo whenever weather_tool.py evolves.
OPENAI_TOOLS = [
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
            model="gpt-4o",
            messages=messages,
            tools=OPENAI_TOOLS,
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
            "Rank Tokyo, Mumbai, and Chicago in celsius for outdoor dining."
        )
    )
