import asyncio
import os
from dotenv import load_dotenv
from langgraph.graph import StateGraph, MessagesState, START
from langgraph.prebuilt import ToolNode, tools_condition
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


async def main():
    provider = os.getenv("LLM_PROVIDER", "groq")

    # 1. Connect to remote Streamable HTTP MCP server
    mcp_client = MultiServerMCPClient({
        "weather": {
            "url": "http://localhost:8000/mcp",
            "transport": "streamable_http",
        }
    })
    tools = await mcp_client.get_tools()

    llm = get_llm(provider).bind_tools(tools)

    # 2. Define agent node
    async def agent_node(state: MessagesState):
        response = await llm.ainvoke(state["messages"])
        return {"messages": [response]}

    # 3. Build LangGraph StateGraph with conditional ReAct cycle
    builder = StateGraph(MessagesState)
    builder.add_node("agent", agent_node)
    builder.add_node("tools", ToolNode(tools))

    builder.add_edge(START, "agent")
    builder.add_conditional_edges("agent", tools_condition)
    builder.add_edge("tools", "agent")

    graph = builder.compile()

    result = await graph.ainvoke({
        "messages": [
            ("user", "Compare the weather in Tokyo and Mumbai in celsius. Which city is better for a walk?")
        ]
    })
    print(f"[{provider.upper()}] LangGraph Final Answer:\n", result["messages"][-1].content)


if __name__ == "__main__":
    asyncio.run(main())
