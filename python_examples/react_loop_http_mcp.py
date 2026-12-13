import asyncio
import json
import os
from dotenv import load_dotenv
from langchain_core.messages import ToolMessage
from langchain_mcp_adapters.client import MultiServerMCPClient
from langchain_groq import ChatGroq
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_openai import ChatOpenAI

load_dotenv()


def get_llm(provider: str = "groq"):
    if provider == "groq":
        return ChatGroq(model="llama-3.3-70b-versatile")
    if provider == "gemini":
        return ChatGoogleGenerativeAI(model="gemini-2.5-flash")
    if provider == "openai":
        return ChatOpenAI(model="gpt-4o")
    raise ValueError(f"Unsupported provider: {provider}")


async def run_react_agent(provider: str = "groq") -> str:
    # Client knows ONLY the Streamable HTTP endpoint URL
    client = MultiServerMCPClient({
        "weather": {
            "url": "http://localhost:8000/mcp",
            "transport": "streamable_http",
        }
    })

    # 1. Discover Tools, Resources, and Prompts dynamically over HTTP
    tools = await client.get_tools()
    resources = await client.get_resources("weather", uris=["weather://cities"])
    messages = await client.get_prompt(
        "weather", "compare_walk_prompt", {"city_a": "Tokyo", "city_b": "Mumbai"}
    )

    print(f"[{provider.upper()}] Supported cities resource:", resources[0].data)
    print(f"[{provider.upper()}] Discovered tools:", [t.name for t in tools])

    tools_by_name = {t.name: t for t in tools}
    llm = get_llm(provider).bind_tools(tools)

    # 2. Explicit while True ReAct loop
    while True:
        ai_msg = await llm.ainvoke(messages)
        messages.append(ai_msg)

        if not ai_msg.tool_calls:
            return ai_msg.content

        for call in ai_msg.tool_calls:
            print(f"[{provider.upper()}] Calling MCP tool {call['name']}({call['args']})...")
            observation = await tools_by_name[call["name"]].ainvoke(call["args"])
            messages.append(
                ToolMessage(content=json.dumps(observation), tool_call_id=call["id"])
            )


if __name__ == "__main__":
    chosen_provider = os.getenv("LLM_PROVIDER", "groq")
    answer = asyncio.run(run_react_agent(chosen_provider))
    print("\nFinal Answer:\n", answer)
