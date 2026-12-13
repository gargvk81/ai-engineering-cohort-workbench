# AI Engineering Cohort Workbench

> **Live Interactive Workbench:** **[https://gargvk81.github.io/ai-engineering-cohort-workbench/](https://gargvk81.github.io/ai-engineering-cohort-workbench/)**
>
> Open the live link above directly in any browser to browse the interactive modules (served from [`index.html`](index.html) via GitHub Pages). You can also open `index.html` locally—see [Quick Start](#quick-start) below.

Interactive, modular reference guide and runnable Python examples aligned with the **Codebasics Live AI Engineering Bootcamp** curriculum—progressing from **Raw Model SDKs** -> **LangChain** -> **LangGraph** -> **Model Context Protocol (MCP) over Streamable HTTP**.

## Repository Structure

```text
ai-engineering-cohort-workbench/
├── index.html                      # Lightweight shell UI (loads modular chapters)
├── styles.css                      # Shared dark-theme UI & syntax-highlighting styles
├── app.js                          # Navigation, v1/v2 toggle, and inline-comment engine
├── chapters/
│   ├── registry.js                 # Ordered list of chapters loaded by index.html
│   ├── week1_rag.js                # Weeks 1–3: Groq, Qdrant Vector DB, LCEL RAG
│   ├── week4_sdks_langchain.js     # Week 4 (Session 6): Raw SDKs vs. LangChain @tool
│   ├── week4_langgraph.js          # Week 4 (Session 7): LangGraph StateGraph & ToolNode
│   └── week7_mcp.js                # Week 7 (Session 12): Streamable HTTP MCP, JSON-RPC wire & Claude Connectors
├── python_examples/
│   ├── requirements.txt            # Python dependencies for server, LangChain & raw SDK agents
│   ├── weather_tool.py             # Shared weather service client module (fetch_weather + @tool)
│   ├── raw_groq_no_mcp.py          # Raw Groq SDK ReAct loop importing weather_tool (No MCP)
│   ├── raw_gemini_no_mcp.py        # Raw Google GenAI SDK ReAct loop importing weather_tool (No MCP)
│   ├── raw_openai_no_mcp.py        # Raw OpenAI SDK ReAct loop importing weather_tool (No MCP)
│   ├── weather_mcp_server.py       # Standalone FastMCP Streamable HTTP server (:8000)
│   ├── react_loop_http_mcp.py      # Explicit while True ReAct loop (Groq / Gemini / OpenAI)
│   └── langgraph_mcp_react.py      # LangGraph StateGraph + ToolNode wired to HTTP MCP
├── .gitignore
└── ANTIGRAVITY_PROMPT.md           # Ready-to-paste prompt for enhancing modules in Antigravity IDE
```

## Quick Start

### 1. Open the Interactive Workbench
- **Online (GitHub Pages):** Visit **[https://gargvk81.github.io/ai-engineering-cohort-workbench/](https://gargvk81.github.io/ai-engineering-cohort-workbench/)** (automatically serves `index.html` from `main`).
- **Local:** Open `index.html` directly in any browser (no build step required), or serve locally and visit `http://localhost:3000`:
```bash
python -m http.server 3000
```

### 2. Run the Streamable HTTP MCP Server & Clients
```bash
cd python_examples
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

# Terminal 1: Start standalone HTTP MCP server on port 8000
python weather_mcp_server.py

# Terminal 2: Run either the explicit ReAct loop or the LangGraph StateGraph client
python react_loop_http_mcp.py
python langgraph_mcp_react.py
```

## Adding Future Cohort Chapters (Token-Efficient Workflow)
1. Create a new module in `chapters/` (e.g., `chapters/week6_bedrock.js`) pushing its config object onto `window.COHORT_CHAPTERS`.
2. Add `<script src="chapters/week6_bedrock.js"></script>` to `index.html` right before `app.js`.
3. Commit and push!
