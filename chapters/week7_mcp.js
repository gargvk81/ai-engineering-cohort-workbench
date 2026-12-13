window.COHORT_CHAPTERS.push({
  id: "week7-mcp",
  weekLabel: "Week 7 • Session 12",
  title: "4. MCP & Connectors",
  subtitle: "HTTP MCP, JSON-RPC wire & Claude setup",
  html: `
    <div class="card">
      <div class="card-top">
        <span class="badge badge-solution">Week 7 • Session 12: Model Context Protocol (MCP) Deep Dive</span>
      </div>
      <h2>End-to-End MCP Architecture, Wire Payloads &amp; Claude Connectors</h2>
      <p class="lead">Step through the complete evolution from local <code>@tool</code> to Streamable HTTP MCP, toggle <strong>v1 (1 Param) &harr; v2 (2 Params)</strong> in the header, inspect exact <strong>JSON-RPC HTTP payloads</strong>, and see how to register your server in <strong>Claude Connectors</strong> and <strong>Cursor</strong>.</p>

      <div class="sub-stepper">
        <button class="sub-step-btn active" onclick="goToMcpStep(0)">
          <span class="sub-step-num">1. Starting Point</span>
          <span class="sub-step-title">Local @tool</span>
        </button>
        <button class="sub-step-btn" onclick="goToMcpStep(1)">
          <span class="sub-step-num">2. The Problem</span>
          <span class="sub-step-title">3 ReAct Agents (No MCP)</span>
        </button>
        <button class="sub-step-btn" onclick="goToMcpStep(2)">
          <span class="sub-step-num">3. Refactored</span>
          <span class="sub-step-title">HTTP MCP Server &amp; Clients</span>
        </button>
        <button class="sub-step-btn" onclick="goToMcpStep(3)">
          <span class="sub-step-num">4. Wire Protocol</span>
          <span class="sub-step-title">Exact JSON-RPC Payloads</span>
        </button>
        <button class="sub-step-btn" onclick="goToMcpStep(4)">
          <span class="sub-step-num">5. Host Setup</span>
          <span class="sub-step-title">Claude Connectors &amp; IDEs</span>
        </button>
        <button class="sub-step-btn" onclick="goToMcpStep(5)">
          <span class="sub-step-num">6. Summary</span>
          <span class="sub-step-title">Architecture Matrix</span>
        </button>
      </div>

      <!-- SUB-STEP 1 -->
      <div class="mcp-stage" id="mcp-stage-0">
        <div class="code-wrapper v1-code">
          <div class="code-header"><span>weather_tool.py — v1 (1 Parameter: city)</span><span>In-Process @tool</span></div>
          <pre><span class="kw">from</span> langchain_core.tools <span class="kw">import</span> tool

WEATHER_DB = {
    <span class="str">"tokyo"</span>:   {<span class="str">"temp_f"</span>: 66, <span class="str">"condition"</span>: <span class="str">"partly cloudy"</span>, <span class="str">"humidity"</span>: 55, <span class="str">"wind_mph"</span>: 8},
    <span class="str">"mumbai"</span>:  {<span class="str">"temp_f"</span>: 93, <span class="str">"condition"</span>: <span class="str">"humid haze"</span>,    <span class="str">"humidity"</span>: 86, <span class="str">"wind_mph"</span>: 6},
    <span class="str">"chicago"</span>: {<span class="str">"temp_f"</span>: 34, <span class="str">"condition"</span>: <span class="str">"snow flurries"</span>, <span class="str">"humidity"</span>: 75, <span class="str">"wind_mph"</span>: 22},
}

<span class="dec">@tool</span>
<span class="kw">def</span> <span class="fn">get_weather</span>(city: str) -> dict:
    <span class="str">"""Fetch raw weather metrics for a city."""</span>
    <span class="kw">return</span> {<span class="str">"city"</span>: city.title(), **WEATHER_DB[city.lower().strip()]}</pre>
        </div>

        <div class="code-wrapper v2-code hidden">
          <div class="code-header"><span>weather_tool.py — v2 (2 Parameters: city + unit)</span><span>In-Process @tool</span></div>
          <pre><span class="kw">from</span> typing <span class="kw">import</span> Literal
<span class="kw">from</span> langchain_core.tools <span class="kw">import</span> tool

WEATHER_DB = {
    <span class="str">"tokyo"</span>:   {<span class="str">"temp_f"</span>: 66, <span class="str">"condition"</span>: <span class="str">"partly cloudy"</span>, <span class="str">"humidity"</span>: 55, <span class="str">"wind_mph"</span>: 8},
    <span class="str">"mumbai"</span>:  {<span class="str">"temp_f"</span>: 93, <span class="str">"condition"</span>: <span class="str">"humid haze"</span>,    <span class="str">"humidity"</span>: 86, <span class="str">"wind_mph"</span>: 6},
    <span class="str">"chicago"</span>: {<span class="str">"temp_f"</span>: 34, <span class="str">"condition"</span>: <span class="str">"snow flurries"</span>, <span class="str">"humidity"</span>: 75, <span class="str">"wind_mph"</span>: 22},
}

<span class="dec">@tool</span>
<span class="diff-line"><span class="kw">def</span> <span class="fn">get_weather</span>(city: str, unit: Literal[<span class="str">"fahrenheit"</span>, <span class="str">"celsius"</span>] = <span class="str">"fahrenheit"</span>) -> dict:</span>
    <span class="str">"""Fetch raw weather metrics for a city in fahrenheit or celsius."""</span>
    m = WEATHER_DB[city.lower().strip()]
<span class="diff-line">    temp = m[<span class="str">"temp_f"</span>] <span class="kw">if</span> unit == <span class="str">"fahrenheit"</span> <span class="kw">else</span> round((m[<span class="str">"temp_f"</span>] - 32) * 5 / 9)</span>
<span class="diff-line">    <span class="kw">return</span> {<span class="str">"city"</span>: city.title(), <span class="str">"temp"</span>: temp, <span class="str">"unit"</span>: unit, <span class="str">"condition"</span>: m[<span class="str">"condition"</span>], <span class="str">"humidity"</span>: m[<span class="str">"humidity"</span>]}</span></pre>
        </div>
      </div>

      <!-- SUB-STEP 2 -->
      <div class="mcp-stage hidden" id="mcp-stage-1">
        <div class="toolbar">
          <div class="tab-group">
            <button class="tab-btn active" onclick="selectSubTab('nomcp', 0, this)">Groq ReAct</button>
            <button class="tab-btn" onclick="selectSubTab('nomcp', 1, this)">Gemini ReAct</button>
            <button class="tab-btn" onclick="selectSubTab('nomcp', 2, this)">ChatGPT ReAct</button>
          </div>
        </div>

        <div class="code-wrapper" id="nomcp-0">
          <div class="code-header"><span>react_groq_no_mcp.py — Duplicated DB + Local ReAct Dispatch</span><span>Without MCP</span></div>
          <pre class="v1-code"><span class="kw">import</span> json
<span class="kw">from</span> langchain_core.messages <span class="kw">import</span> HumanMessage, ToolMessage
<span class="kw">from</span> langchain_core.tools <span class="kw">import</span> tool
<span class="kw">from</span> langchain_groq <span class="kw">import</span> ChatGroq

<span class="cmt-warn"># PROBLEM: WEATHER_DB &amp; @tool duplicated inside Groq's agent process</span>
WEATHER_DB = {<span class="str">"tokyo"</span>: {<span class="str">"temp_f"</span>: 66, <span class="str">"condition"</span>: <span class="str">"partly cloudy"</span>}, <span class="str">"mumbai"</span>: {<span class="str">"temp_f"</span>: 93, <span class="str">"condition"</span>: <span class="str">"humid haze"</span>}}

<span class="dec">@tool</span>
<span class="kw">def</span> <span class="fn">get_weather</span>(city: str) -> dict:
    <span class="str">"""Fetch raw weather metrics for a city."""</span>
    <span class="kw">return</span> {<span class="str">"city"</span>: city.title(), **WEATHER_DB[city.lower().strip()]}

<span class="kw">def</span> <span class="fn">run_react</span>(question: str) -> str:
    tools_by_name = {<span class="str">"get_weather"</span>: get_weather}
    llm = ChatGroq(model=<span class="str">"llama-3.3-70b-versatile"</span>).bind_tools([get_weather])
    messages = [HumanMessage(question)]
    <span class="kw">while True</span>:
        ai_msg = llm.invoke(messages)
        messages.append(ai_msg)
        <span class="kw">if not</span> ai_msg.tool_calls:
            <span class="kw">return</span> ai_msg.content
        <span class="kw">for</span> call <span class="kw">in</span> ai_msg.tool_calls:
            obs = tools_by_name[call[<span class="str">"name"</span>]].invoke(call[<span class="str">"args"</span>])
            messages.append(ToolMessage(content=json.dumps(obs), tool_call_id=call[<span class="str">"id"</span>]))</pre>
          <pre class="v2-code hidden"><span class="cmt-warn"># EDIT #1 OF 3: Must update signature + Celsius logic inside Groq's agent repo!</span>
<span class="dec">@tool</span>
<span class="diff-line"><span class="kw">def</span> <span class="fn">get_weather</span>(city: str, unit: Literal[<span class="str">"fahrenheit"</span>, <span class="str">"celsius"</span>] = <span class="str">"fahrenheit"</span>) -> dict:</span>
    <span class="str">"""Fetch raw weather metrics for a city in fahrenheit or celsius."""</span>
    m = WEATHER_DB[city.lower().strip()]
<span class="diff-line">    temp = m[<span class="str">"temp_f"</span>] <span class="kw">if</span> unit == <span class="str">"fahrenheit"</span> <span class="kw">else</span> round((m[<span class="str">"temp_f"</span>] - 32) * 5 / 9)</span>
<span class="diff-line">    <span class="kw">return</span> {<span class="str">"city"</span>: city.title(), <span class="str">"temp"</span>: temp, <span class="str">"unit"</span>: unit, <span class="str">"condition"</span>: m[<span class="str">"condition"</span>]}</span></pre>
        </div>

        <div class="code-wrapper hidden" id="nomcp-1">
          <div class="code-header"><span>react_gemini_no_mcp.py — Duplicated DB + Local ReAct Dispatch</span><span>Without MCP</span></div>
          <pre class="v1-code"><span class="cmt-warn"># PROBLEM: Second duplicate copy of WEATHER_DB &amp; get_weather in Gemini's agent repo</span>
<span class="dec">@tool</span>
<span class="kw">def</span> <span class="fn">get_weather</span>(city: str) -> dict:
    <span class="str">"""Fetch raw weather metrics for a city."""</span>
    <span class="kw">return</span> {<span class="str">"city"</span>: city.title(), **WEATHER_DB[city.lower().strip()]}

llm = ChatGoogleGenerativeAI(model=<span class="str">"gemini-2.5-flash"</span>).bind_tools([get_weather])</pre>
          <pre class="v2-code hidden"><span class="cmt-warn"># EDIT #2 OF 3: Must duplicate the 2-param refactor inside Gemini's agent repo!</span>
<span class="dec">@tool</span>
<span class="diff-line"><span class="kw">def</span> <span class="fn">get_weather</span>(city: str, unit: Literal[<span class="str">"fahrenheit"</span>, <span class="str">"celsius"</span>] = <span class="str">"fahrenheit"</span>) -> dict:</span>
    ...</pre>
        </div>

        <div class="code-wrapper hidden" id="nomcp-2">
          <div class="code-header"><span>react_openai_no_mcp.py — Duplicated DB + Local ReAct Dispatch</span><span>Without MCP</span></div>
          <pre class="v1-code"><span class="cmt-warn"># PROBLEM: Third duplicate copy of WEATHER_DB &amp; get_weather in OpenAI's agent repo</span>
<span class="dec">@tool</span>
<span class="kw">def</span> <span class="fn">get_weather</span>(city: str) -> dict:
    <span class="str">"""Fetch raw weather metrics for a city."""</span>
    <span class="kw">return</span> {<span class="str">"city"</span>: city.title(), **WEATHER_DB[city.lower().strip()]}

llm = ChatOpenAI(model=<span class="str">"gpt-4o"</span>).bind_tools([get_weather])</pre>
          <pre class="v2-code hidden"><span class="cmt-warn"># EDIT #3 OF 3: Must duplicate the 2-param refactor inside OpenAI's agent repo!</span>
<span class="dec">@tool</span>
<span class="diff-line"><span class="kw">def</span> <span class="fn">get_weather</span>(city: str, unit: Literal[<span class="str">"fahrenheit"</span>, <span class="str">"celsius"</span>] = <span class="str">"fahrenheit"</span>) -> dict:</span>
    ...</pre>
        </div>
      </div>

      <!-- SUB-STEP 3 -->
      <div class="mcp-stage hidden" id="mcp-stage-2">
        <div class="toolbar">
          <div class="tab-group">
            <button class="tab-btn active" onclick="selectSubTab('httpmcp', 0, this)">0. HTTP MCP Server (:8000)</button>
            <button class="tab-btn" onclick="selectSubTab('httpmcp', 1, this)">1. Groq Client (URL Only)</button>
            <button class="tab-btn" onclick="selectSubTab('httpmcp', 2, this)">2. Gemini Client (URL Only)</button>
            <button class="tab-btn" onclick="selectSubTab('httpmcp', 3, this)">3. ChatGPT Client (URL Only)</button>
          </div>
        </div>

        <div class="code-wrapper" id="httpmcp-0">
          <div class="code-header"><span>weather_mcp_server.py — Standalone Streamable HTTP Server (1 Place Edited in v2)</span><span>HTTP :8000</span></div>
          <pre class="v1-code"><span class="kw">from</span> mcp.server.fastmcp <span class="kw">import</span> FastMCP

mcp = FastMCP(<span class="str">"WeatherServer"</span>, host=<span class="str">"0.0.0.0"</span>, port=8000)
WEATHER_DB = {<span class="str">"tokyo"</span>: {<span class="str">"temp_f"</span>: 66, <span class="str">"condition"</span>: <span class="str">"partly cloudy"</span>}, <span class="str">"mumbai"</span>: {<span class="str">"temp_f"</span>: 93, <span class="str">"condition"</span>: <span class="str">"humid haze"</span>}}

<span class="dec">@mcp.tool()</span>
<span class="kw">def</span> <span class="fn">get_weather</span>(city: str) -> dict:
    <span class="str">"""Fetch raw weather metrics for a city."""</span>
    <span class="kw">return</span> {<span class="str">"city"</span>: city.title(), **WEATHER_DB[city.lower().strip()]}

<span class="dec">@mcp.resource</span>(<span class="str">"weather://cities"</span>)
<span class="kw">def</span> <span class="fn">supported_cities</span>() -> str:
    <span class="kw">return</span> <span class="str">", "</span>.join(c.title() <span class="kw">for</span> c <span class="kw">in</span> WEATHER_DB.keys())

<span class="dec">@mcp.prompt()</span>
<span class="kw">def</span> <span class="fn">compare_walk_prompt</span>(city_a: str, city_b: str) -> str:
    <span class="kw">return</span> f<span class="str">"Compare weather in {city_a} and {city_b}. Which is better for an outdoor walk?"</span>

<span class="kw">if</span> __name__ == <span class="str">"__main__"</span>:
    mcp.run(transport=<span class="str">"streamable-http"</span>)</pre>

          <pre class="v2-code hidden"><span class="kw">from</span> typing <span class="kw">import</span> Literal
<span class="kw">from</span> mcp.server.fastmcp <span class="kw">import</span> FastMCP

mcp = FastMCP(<span class="str">"WeatherServer"</span>, host=<span class="str">"0.0.0.0"</span>, port=8000)
WEATHER_DB = {<span class="str">"tokyo"</span>: {<span class="str">"temp_f"</span>: 66, <span class="str">"condition"</span>: <span class="str">"partly cloudy"</span>}, <span class="str">"mumbai"</span>: {<span class="str">"temp_f"</span>: 93, <span class="str">"condition"</span>: <span class="str">"humid haze"</span>}}

<span class="cmt-good"># ONLY FILE EDITED FOR v2: All HTTP clients automatically receive the 2-param schema!</span>
<span class="dec">@mcp.tool()</span>
<span class="diff-line"><span class="kw">def</span> <span class="fn">get_weather</span>(city: str, unit: Literal[<span class="str">"fahrenheit"</span>, <span class="str">"celsius"</span>] = <span class="str">"fahrenheit"</span>) -> dict:</span>
    <span class="str">"""Fetch raw weather metrics for a city in fahrenheit or celsius."""</span>
    m = WEATHER_DB[city.lower().strip()]
<span class="diff-line">    temp = m[<span class="str">"temp_f"</span>] <span class="kw">if</span> unit == <span class="str">"fahrenheit"</span> <span class="kw">else</span> round((m[<span class="str">"temp_f"</span>] - 32) * 5 / 9)</span>
<span class="diff-line">    <span class="kw">return</span> {<span class="str">"city"</span>: city.title(), <span class="str">"temp"</span>: temp, <span class="str">"unit"</span>: unit, <span class="str">"condition"</span>: m[<span class="str">"condition"</span>]}</span>

<span class="kw">if</span> __name__ == <span class="str">"__main__"</span>:
    mcp.run(transport=<span class="str">"streamable-http"</span>)</pre>
        </div>

        <div class="code-wrapper hidden" id="httpmcp-1">
          <div class="code-header"><span>react_groq_http.py — Knows ONLY http://localhost:8000/mcp</span><span>0 Edits in v2</span></div>
          <pre><span class="kw">import</span> asyncio, json
<span class="kw">from</span> langchain_core.messages <span class="kw">import</span> ToolMessage
<span class="kw">from</span> langchain_mcp_adapters.client <span class="kw">import</span> MultiServerMCPClient
<span class="kw">from</span> langchain_groq <span class="kw">import</span> ChatGroq

<span class="kw">async def</span> <span class="fn">main</span>():
    client = MultiServerMCPClient({
        <span class="str">"weather"</span>: {<span class="str">"url"</span>: <span class="str">"http://localhost:8000/mcp"</span>, <span class="str">"transport"</span>: <span class="str">"streamable_http"</span>}
    })
    tools = <span class="kw">await</span> client.get_tools()
    messages = <span class="kw">await</span> client.get_prompt(<span class="str">"weather"</span>, <span class="str">"compare_walk_prompt"</span>, {<span class="str">"city_a"</span>: <span class="str">"Tokyo"</span>, <span class="str">"city_b"</span>: <span class="str">"Mumbai"</span>})
    tools_by_name = {t.name: t <span class="kw">for</span> t <span class="kw">in</span> tools}
    llm = ChatGroq(model=<span class="str">"llama-3.3-70b-versatile"</span>).bind_tools(tools)

    <span class="kw">while True</span>:
        ai_msg = <span class="kw">await</span> llm.ainvoke(messages)
        messages.append(ai_msg)
        <span class="kw">if not</span> ai_msg.tool_calls:
            print(ai_msg.content); <span class="kw">break</span>
        <span class="kw">for</span> call <span class="kw">in</span> ai_msg.tool_calls:
            obs = <span class="kw">await</span> tools_by_name[call[<span class="str">"name"</span>]].ainvoke(call[<span class="str">"args"</span>])
            messages.append(ToolMessage(content=json.dumps(obs), tool_call_id=call[<span class="str">"id"</span>]))

asyncio.run(main())</pre>
        </div>

        <div class="code-wrapper hidden" id="httpmcp-2">
          <div class="code-header"><span>react_gemini_http.py — Knows ONLY http://localhost:8000/mcp</span><span>0 Edits in v2</span></div>
          <pre><span class="cmt-good"># Identical HTTP client config — swap only ChatGoogleGenerativeAI</span>
client = MultiServerMCPClient({
    <span class="str">"weather"</span>: {<span class="str">"url"</span>: <span class="str">"http://localhost:8000/mcp"</span>, <span class="str">"transport"</span>: <span class="str">"streamable_http"</span>}
})
tools = <span class="kw">await</span> client.get_tools()
llm = ChatGoogleGenerativeAI(model=<span class="str">"gemini-2.5-flash"</span>).bind_tools(tools)</pre>
        </div>

        <div class="code-wrapper hidden" id="httpmcp-3">
          <div class="code-header"><span>react_openai_http.py — Knows ONLY http://localhost:8000/mcp</span><span>0 Edits in v2</span></div>
          <pre><span class="cmt-good"># Identical HTTP client config — swap only ChatOpenAI</span>
client = MultiServerMCPClient({
    <span class="str">"weather"</span>: {<span class="str">"url"</span>: <span class="str">"http://localhost:8000/mcp"</span>, <span class="str">"transport"</span>: <span class="str">"streamable_http"</span>}
})
tools = <span class="kw">await</span> client.get_tools()
llm = ChatOpenAI(model=<span class="str">"gpt-4o"</span>).bind_tools(tools)</pre>
        </div>
      </div>

      <!-- SUB-STEP 4: Wire Protocol -->
      <div class="mcp-stage hidden" id="mcp-stage-3">
        <p class="lead">Under the hood, MCP uses <strong>JSON-RPC 2.0</strong> over HTTP (<code>POST /mcp</code>). Click each lifecycle step to see the exact request and response payloads:</p>

        <div class="toolbar">
          <div class="tab-group">
            <button class="tab-btn active" onclick="selectSubTab('wire', 0, this)">1. initialize (Handshake)</button>
            <button class="tab-btn" onclick="selectSubTab('wire', 1, this)">2. tools/list (Discovery)</button>
            <button class="tab-btn" onclick="selectSubTab('wire', 2, this)">3. tools/call (Execution)</button>
          </div>
        </div>

        <div class="grid-2" id="wire-0">
          <div class="code-wrapper">
            <div class="code-header"><span>Client &rarr; Server: POST /mcp (initialize)</span><span>Request</span></div>
            <pre>{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "initialize",
  "params": {
    "protocolVersion": "2025-03-26",
    "capabilities": {},
    "clientInfo": { "name": "langchain-mcp-client", "version": "1.0.0" }
  }
}</pre>
          </div>
          <div class="code-wrapper">
            <div class="code-header"><span>Server &rarr; Client: HTTP 200 (Mcp-Session-Id header)</span><span>Response</span></div>
            <pre>{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "protocolVersion": "2025-03-26",
    "capabilities": { "tools": { "listChanged": true }, "resources": {}, "prompts": {} },
    "serverInfo": { "name": "WeatherServer", "version": "1.0.0" }
  }
}</pre>
          </div>
        </div>

        <div class="grid-2 hidden" id="wire-1">
          <div class="code-wrapper">
            <div class="code-header"><span>Client &rarr; Server: POST /mcp (tools/list)</span><span>Request</span></div>
            <pre>{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/list",
  "params": {}
}</pre>
          </div>
          <div class="code-wrapper">
            <div class="code-header"><span>Server &rarr; Client: Auto-Generated JSON Schema</span><span>Response</span></div>
            <pre>{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "tools": [
      {
        "name": "get_weather",
        "description": "Fetch raw weather metrics for a city in fahrenheit or celsius.",
        "inputSchema": {
          "type": "object",
          "properties": {
            "city": { "type": "string" },
            "unit": { "type": "string", "enum": ["fahrenheit", "celsius"], "default": "fahrenheit" }
          },
          "required": ["city"]
        }
      }
    ]
  }
}</pre>
          </div>
        </div>

        <div class="grid-2 hidden" id="wire-2">
          <div class="code-wrapper">
            <div class="code-header"><span>Client &rarr; Server: POST /mcp (tools/call)</span><span>Request</span></div>
            <pre>{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "get_weather",
    "arguments": { "city": "Tokyo", "unit": "celsius" }
  }
}</pre>
          </div>
          <div class="code-wrapper">
            <div class="code-header"><span>Server &rarr; Client: Tool Result Payload</span><span>Response</span></div>
            <pre>{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "{\"city\": \"Tokyo\", \"temp\": 19, \"unit\": \"celsius\", \"condition\": \"partly cloudy\"}"
      }
    ],
    "isError": false
  }
}</pre>
          </div>
        </div>
      </div>

      <!-- SUB-STEP 5: Claude Connectors & IDE Setup -->
      <div class="mcp-stage hidden" id="mcp-stage-4">
        <p class="lead">Plug your Streamable HTTP MCP server directly into <strong>Claude (Custom Connectors)</strong>, <strong>Claude Desktop</strong>, or <strong>Cursor</strong> without writing any client glue code:</p>

        <div class="grid-2">
          <div class="mini-card">
            <h3>1. Claude Web / Desktop "Custom Connectors" (Remote HTTP)</h3>
            <ol style="margin: 8px 0 0; padding-left: 18px; color: #cbd5e1; font-size: 0.86rem;">
              <li>Expose port 8000 over HTTPS (e.g., <code>ngrok http 8000</code> or deploy to AWS/Cloud Run) to get a public URL like <code>https://your-server.ngrok.app/mcp</code>.</li>
              <li>In Claude, open <strong>Customize &rarr; Connectors</strong> (or <strong>Organization Settings &rarr; Connectors</strong>).</li>
              <li>Click <strong>+ Add &rarr; Add custom connector</strong>.</li>
              <li>Paste <code>https://your-server.ngrok.app/mcp</code>, configure auth (<strong>No sign-in</strong>, <strong>Bearer API key</strong>, or <strong>OAuth</strong>), and click <strong>Add / Connect</strong>.</li>
              <li>Start a conversation—Claude discovers <code>get_weather</code> automatically!</li>
            </ol>
          </div>

          <div class="mini-card">
            <h3>2. Cursor / IDE Config (<code>.cursor/mcp.json</code>)</h3>
            <p style="margin: 4px 0 8px; color: #cbd5e1; font-size: 0.85rem;">Add your remote HTTP URL directly in <code>.cursor/mcp.json</code>:</p>
            <div class="code-wrapper" style="margin-bottom: 0;">
              <div class="code-header"><span>.cursor/mcp.json</span><span>JSON Config</span></div>
              <pre>{
  "mcpServers": {
    "weather-http": {
      "url": "http://localhost:8000/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_OPTIONAL_TOKEN"
      }
    }
  }
}</pre>
            </div>
          </div>
        </div>
      </div>

      <!-- SUB-STEP 6: Summary Matrix -->
      <div class="mcp-stage hidden" id="mcp-stage-5">
        <table>
          <thead>
            <tr>
              <th>Layer</th>
              <th>Technology</th>
              <th>What Problem It Solves</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>1. Raw Provider SDKs</strong></td>
              <td><code>openai</code>, <code>google-genai</code>, <code>groq</code></td>
              <td>Direct model inference, but each SDK uses incompatible tool schemas and response objects.</td>
            </tr>
            <tr>
              <td><strong>2. LangChain</strong></td>
              <td><code>@tool</code>, <code>.bind_tools()</code>, <code>ToolMessage</code></td>
              <td>Standardizes the <strong>Model side</strong>—write one tool-binding interface and swap Groq, Gemini, or GPT in 1 line.</td>
            </tr>
            <tr>
              <td><strong>3. LangGraph</strong></td>
              <td><code>StateGraph</code>, <code>ToolNode</code>, <code>tools_condition</code></td>
              <td>Replaces fragile <code>while True:</code> loops with stateful graphs, parallel tool execution, and human-in-the-loop checkpoints.</td>
            </tr>
            <tr>
              <td><strong>4. MCP (Streamable HTTP)</strong></td>
              <td><code>FastMCP</code> + <code>MultiServerMCPClient</code></td>
              <td>Standardizes the <strong>Tool/Data side</strong> over JSON-RPC—deploy tools once on a URL and share across all agents, Claude Connectors, and Cursor.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
});
