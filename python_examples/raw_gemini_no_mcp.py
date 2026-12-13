from dotenv import load_dotenv
from google import genai
from google.genai import types
from weather_tool import fetch_weather

load_dotenv()
client = genai.Client()

# Raw Google GenAI SDK (Without MCP):
# Even though fetch_weather is imported from weather_tool.py:
# 1. This agent service must bundle weather_tool + upstream WEATHER_API_KEY credentials.
# 2. Gemini requires its own types.Tool / types.FunctionDeclaration / types.Schema classes,
#    which must be manually edited whenever weather_tool.py adds or changes parameters.
GEMINI_TOOLS = [
    types.Tool(
        function_declarations=[
            types.FunctionDeclaration(
                name="fetch_weather",
                description="Fetch live weather metrics for a city in fahrenheit or celsius.",
                parameters=types.Schema(
                    type="OBJECT",
                    properties={
                        "city": types.Schema(type="STRING", description="City name"),
                        "unit": types.Schema(
                            type="STRING",
                            enum=["fahrenheit", "celsius"],
                        ),
                    },
                    required=["city"],
                ),
            )
        ]
    )
]


def run_react_agent(question: str) -> str:
    tools_by_name = {"fetch_weather": fetch_weather}
    contents = [
        types.Content(role="user", parts=[types.Part.from_text(text=question)])
    ]
    config = types.GenerateContentConfig(tools=GEMINI_TOOLS)

    while True:
        res = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=contents,
            config=config,
        )
        contents.append(res.candidates[0].content)

        if not res.function_calls:
            return res.text or ""

        response_parts = []
        for call in res.function_calls:
            observation = tools_by_name[call.name](**call.args)
            response_parts.append(
                types.Part.from_function_response(name=call.name, response=observation)
            )
        contents.append(types.Content(role="tool", parts=response_parts))


if __name__ == "__main__":
    print(
        run_react_agent(
            "Compare Mumbai and Chicago in celsius. Where do I need a heavy coat?"
        )
    )
