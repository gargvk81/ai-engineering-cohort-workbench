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
      <p class="lead">Step through the real-world evolution from a shared <code>weather_tool.py</code> module imported across <strong>LangChain</strong> and <strong>Raw SDK</strong> agents to a decoupled <strong>Streamable HTTP MCP</strong> service. Toggle <strong>v1 (1 Param) &harr; v2 (2 Params)</strong> in the header, inspect exact <strong>JSON-RPC HTTP payloads</strong>, and connect to <strong>Claude Connectors</strong> and <strong>Cursor</strong>.</p>

      <div class="sub-stepper">
        <button class="sub-step-btn active" onclick="goToMcpStep(0)">
          <span class="sub-step-num">1. Starting Point</span>
          <span class="sub-step-title">Shared weather_tool.py</span>
        </button>
        <button class="sub-step-btn" onclick="goToMcpStep(1)">
          <span class="sub-step-num">2. The Problem</span>
          <span class="sub-step-title">6 ReAct Agents (No MCP)</span>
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

      <!-- SUB-STEP 1: Shared weather_tool.py -->
      <div class="mcp-stage" id="mcp-stage-0">
        <p class="lead">In real production codebases, tools fetch data from an external API, database, or internal service—and engineers abstract that logic into a shared module (<code>weather_tool.py</code>) imported by their agents:</p>

        <div class="code-wrapper v1-code">
          <div class="code-header"><span>weather_tool.py — v1 (1 Parameter: city)</span><span>Shared Python Tool Module</span></div>
          <pre><span class="kw">import</span> os
<span class="kw">import</span> httpx
<span class="kw">from</span> langchain_core.tools <span class="kw">import</span> tool

WEATHER_API_URL = os.getenv(<span class="str">"WEATHER_API_URL"</span>, <span class="str">"https://api.weather-service.internal/v1/telemetry"</span>)
<span class="cmt"># Every process that imports weather_tool.py must carry this secret &amp; network access!</span>
WEATHER_API_KEY = os.environ[<span class="str">"WEATHER_API_KEY"</span>]

<span class="kw">def</span> <span class="fn">fetch_weather</span>(city: str) -> dict:
    <span class="str">"""Call upstream weather API/service for live telemetry (temp_f, condition, humidity, wind_mph)."""</span>
    resp = httpx.get(
        WEATHER_API_URL,
        params={<span class="str">"city"</span>: city.lower().strip()},
        headers={<span class="str">"Authorization"</span>: f<span class="str">"Bearer {WEATHER_API_KEY}"</span>},
        timeout=5.0,
    )
    resp.raise_for_status()
    <span class="kw">return</span> resp.json()

<span class="dec">@tool</span>
<span class="kw">def</span> <span class="fn">get_weather</span>(city: str) -> dict:
    <span class="str">"""Fetch live weather metrics (temp_f, condition, humidity, wind_mph) for a city."""</span>
    <span class="kw">return</span> fetch_weather(city)</pre>
        </div>

        <div class="code-wrapper v2-code hidden">
          <div class="code-header"><span>weather_tool.py — v2 (2 Parameters: city + unit)</span><span>Shared Python Tool Module</span></div>
          <pre><span class="kw">import</span> os
<span class="kw">from</span> typing <span class="kw">import</span> Literal
<span class="kw">import</span> httpx
<span class="kw">from</span> langchain_core.tools <span class="kw">import</span> tool

WEATHER_API_URL = os.getenv(<span class="str">"WEATHER_API_URL"</span>, <span class="str">"https://api.weather-service.internal/v1/telemetry"</span>)
WEATHER_API_KEY = os.environ[<span class="str">"WEATHER_API_KEY"</span>]

<span class="cmt-warn"># v2 CHANGE: Upstream weather service &amp; shared module add 'unit' ("fahrenheit" | "celsius")</span>
<span class="diff-line"><span class="kw">def</span> <span class="fn">fetch_weather</span>(city: str, unit: Literal[<span class="str">"fahrenheit"</span>, <span class="str">"celsius"</span>] = <span class="str">"fahrenheit"</span>) -> dict:</span>
    <span class="str">"""Call upstream weather API/service for live telemetry in fahrenheit or celsius."""</span>
    resp = httpx.get(
        WEATHER_API_URL,
<span class="diff-line">        params={<span class="str">"city"</span>: city.lower().strip(), <span class="str">"unit"</span>: unit},</span>
        headers={<span class="str">"Authorization"</span>: f<span class="str">"Bearer {WEATHER_API_KEY}"</span>},
        timeout=5.0,
    )
    resp.raise_for_status()
    <span class="kw">return</span> resp.json()

<span class="dec">@tool</span>
<span class="diff-line"><span class="kw">def</span> <span class="fn">get_weather</span>(city: str, unit: Literal[<span class="str">"fahrenheit"</span>, <span class="str">"celsius"</span>] = <span class="str">"fahrenheit"</span>) -> dict:</span>
    <span class="str">"""Fetch live weather metrics for a city in fahrenheit or celsius."""</span>
<span class="diff-line">    <span class="kw">return</span> fetch_weather(city, unit=unit)</span></pre>
        </div>

        <div class="callout callout-info">
          <strong>Why isn't extracting <code>weather_tool.py</code> enough on its own?</strong> Click <strong>2. The Problem</strong> to see what happens across <strong>3 LangChain agents</strong> and <strong>3 Raw Provider SDK agents</strong> that all import <code>weather_tool.py</code> in production—then toggle <strong>v1 &harr; v2</strong>.
        </div>
      </div>

      <!-- SUB-STEP 2: 6 ReAct Agents Without MCP (3 LangChain + 3 Raw SDKs) -->
      <div class="mcp-stage hidden" id="mcp-stage-1">
        <p class="lead">Even when every agent cleanly imports <code>from weather_tool import ...</code>, running tools <strong>in-process without MCP</strong> creates runtime/secret coupling across all 6 services—and forces manual schema edits across every Raw SDK repo whenever <code>weather_tool.py</code> evolves:</p>

        <div class="toolbar">
          <div class="tab-group">
            <button class="tab-btn active" onclick="selectSubTab('nomcp', 0, this)">1. Groq (LangChain)</button>
            <button class="tab-btn" onclick="selectSubTab('nomcp', 1, this)">2. Gemini (LangChain)</button>
            <button class="tab-btn" onclick="selectSubTab('nomcp', 2, this)">3. ChatGPT (LangChain)</button>
            <button class="tab-btn" onclick="selectSubTab('nomcp', 3, this)">4. Groq (Raw SDK)</button>
            <button class="tab-btn" onclick="selectSubTab('nomcp', 4, this)">5. Gemini (Raw SDK)</button>
            <button class="tab-btn" onclick="selectSubTab('nomcp', 5, this)">6. OpenAI (Raw SDK)</button>
          </div>
        </div>

        <!-- 1. LangChain Groq (No MCP) -->
        <div class="code-wrapper" id="nomcp-0">
          <div class="code-header"><span>react_groq_no_mcp.py — Imports weather_tool In-Process (LangChain)</span><span>Without MCP</span></div>
          <pre class="v1-code"><span class="kw">import</span> json
<span class="kw">from</span> langchain_core.messages <span class="kw">import</span> HumanMessage, ToolMessage
<span class="kw">from</span> langchain_groq <span class="kw">import</span> ChatGroq
<span class="kw">from</span> weather_tool <span class="kw">import</span> get_weather  <span class="cmt"># Cleanly imported from shared module</span>

<span class="cmt-warn"># REAL-WORLD PROBLEM (IN-PROCESS TOOL IMPORT):</span>
<span class="cmt-warn"># 1. Groq's agent container must install weather_tool + httpx and hold WEATHER_API_KEY + VPC access.</span>
<span class="cmt-warn"># 2. Non-Python services (TypeScript/Go) &amp; external hosts (Claude Desktop, Cursor) can't import weather_tool.py.</span>
<span class="kw">def</span> <span class="fn">run_react_agent</span>(question: str) -> str:
    tools = [get_weather]
    tools_by_name = {t.name: t <span class="kw">for</span> t <span class="kw">in</span> tools}
    llm = ChatGroq(model=<span class="str">"llama-3.3-70b-versatile"</span>).bind_tools(tools)
    messages = [HumanMessage(question)]

    <span class="kw">while True</span>:
        ai_msg = llm.invoke(messages)
        messages.append(ai_msg)

        <span class="kw">if not</span> ai_msg.tool_calls:
            <span class="kw">return</span> ai_msg.content

        <span class="cmt-warn"># Executes upstream HTTP/DB call directly inside Groq's agent process</span>
        <span class="kw">for</span> call <span class="kw">in</span> ai_msg.tool_calls:
            observation = tools_by_name[call[<span class="str">"name"</span>]].invoke(call[<span class="str">"args"</span>])
            messages.append(ToolMessage(content=json.dumps(observation), tool_call_id=call[<span class="str">"id"</span>]))

print(run_react_agent(<span class="str">"Compare weather in Tokyo and Mumbai. Which is better for a walk?"</span>))</pre>

          <pre class="v2-code hidden"><span class="kw">import</span> json
<span class="kw">from</span> langchain_core.messages <span class="kw">import</span> HumanMessage, ToolMessage
<span class="kw">from</span> langchain_groq <span class="kw">import</span> ChatGroq
<span class="diff-line"><span class="kw">from</span> weather_tool <span class="kw">import</span> get_weather  <span class="cmt"># Must bump pinned weather_tool package to v2.0!</span></span>

<span class="cmt-warn"># LOCKSTEP REDEPLOY #1 OF 6:</span>
<span class="cmt-warn"># LangChain auto-reads v2's 'unit' schema from @tool, so agent Python code stays clean—</span>
<span class="cmt-warn"># BUT Groq's agent service must still upgrade its weather_tool dependency, rebuild, and redeploy!</span>
<span class="kw">def</span> <span class="fn">run_react_agent</span>(question: str) -> str:
    tools = [get_weather]
    tools_by_name = {t.name: t <span class="kw">for</span> t <span class="kw">in</span> tools}
    llm = ChatGroq(model=<span class="str">"llama-3.3-70b-versatile"</span>).bind_tools(tools)
    messages = [HumanMessage(question)]

    <span class="kw">while True</span>:
        ai_msg = llm.invoke(messages)
        messages.append(ai_msg)
        <span class="kw">if not</span> ai_msg.tool_calls:
            <span class="kw">return</span> ai_msg.content
        <span class="kw">for</span> call <span class="kw">in</span> ai_msg.tool_calls:
            observation = tools_by_name[call[<span class="str">"name"</span>]].invoke(call[<span class="str">"args"</span>])
            messages.append(ToolMessage(content=json.dumps(observation), tool_call_id=call[<span class="str">"id"</span>]))

print(run_react_agent(<span class="str">"Compare weather in Tokyo and Mumbai in celsius. Which is better for a walk?"</span>))</pre>
        </div>

        <!-- 2. LangChain Gemini (No MCP) -->
        <div class="code-wrapper hidden" id="nomcp-1">
          <div class="code-header"><span>react_gemini_no_mcp.py — Imports weather_tool In-Process (LangChain)</span><span>Without MCP</span></div>
          <pre class="v1-code"><span class="kw">import</span> json
<span class="kw">from</span> langchain_core.messages <span class="kw">import</span> HumanMessage, ToolMessage
<span class="kw">from</span> langchain_google_genai <span class="kw">import</span> ChatGoogleGenerativeAI
<span class="kw">from</span> weather_tool <span class="kw">import</span> get_weather  <span class="cmt"># Imported into Gemini's separate agent service</span>

<span class="cmt-warn"># REAL-WORLD PROBLEM: Gemini's agent microservice must ALSO bundle weather_tool + its SDK/DB</span>
<span class="cmt-warn"># dependencies, carry WEATHER_API_KEY in its environment, and have firewall access to the weather API.</span>
<span class="kw">def</span> <span class="fn">run_react_agent</span>(question: str) -> str:
    tools = [get_weather]
    tools_by_name = {t.name: t <span class="kw">for</span> t <span class="kw">in</span> tools}
    llm = ChatGoogleGenerativeAI(model=<span class="str">"gemini-2.5-flash"</span>).bind_tools(tools)
    messages = [HumanMessage(question)]

    <span class="kw">while True</span>:
        ai_msg = llm.invoke(messages)
        messages.append(ai_msg)

        <span class="kw">if not</span> ai_msg.tool_calls:
            <span class="kw">return</span> ai_msg.content

        <span class="kw">for</span> call <span class="kw">in</span> ai_msg.tool_calls:
            observation = tools_by_name[call[<span class="str">"name"</span>]].invoke(call[<span class="str">"args"</span>])
            messages.append(ToolMessage(content=json.dumps(observation), tool_call_id=call[<span class="str">"id"</span>]))

print(run_react_agent(<span class="str">"Compare Mumbai and Chicago weather. Where do I need a heavy coat?"</span>))</pre>

          <pre class="v2-code hidden"><span class="kw">import</span> json
<span class="kw">from</span> langchain_core.messages <span class="kw">import</span> HumanMessage, ToolMessage
<span class="kw">from</span> langchain_google_genai <span class="kw">import</span> ChatGoogleGenerativeAI
<span class="diff-line"><span class="kw">from</span> weather_tool <span class="kw">import</span> get_weather  <span class="cmt"># Must bump pinned weather_tool package to v2.0!</span></span>

<span class="cmt-warn"># LOCKSTEP REDEPLOY #2 OF 6:</span>
<span class="cmt-warn"># Until Gemini's agent container rebuilds &amp; redeploys with weather_tool v2, it stays stuck on v1!</span>
<span class="kw">def</span> <span class="fn">run_react_agent</span>(question: str) -> str:
    tools = [get_weather]
    tools_by_name = {t.name: t <span class="kw">for</span> t <span class="kw">in</span> tools}
    llm = ChatGoogleGenerativeAI(model=<span class="str">"gemini-2.5-flash"</span>).bind_tools(tools)
    messages = [HumanMessage(question)]

    <span class="kw">while True</span>:
        ai_msg = llm.invoke(messages)
        messages.append(ai_msg)
        <span class="kw">if not</span> ai_msg.tool_calls:
            <span class="kw">return</span> ai_msg.content
        <span class="kw">for</span> call <span class="kw">in</span> ai_msg.tool_calls:
            observation = tools_by_name[call[<span class="str">"name"</span>]].invoke(call[<span class="str">"args"</span>])
            messages.append(ToolMessage(content=json.dumps(observation), tool_call_id=call[<span class="str">"id"</span>]))

print(run_react_agent(<span class="str">"Compare Mumbai and Chicago in celsius. Where do I need a heavy coat?"</span>))</pre>
        </div>

        <!-- 3. LangChain OpenAI (No MCP) -->
        <div class="code-wrapper hidden" id="nomcp-2">
          <div class="code-header"><span>react_openai_no_mcp.py — Imports weather_tool In-Process (LangChain)</span><span>Without MCP</span></div>
          <pre class="v1-code"><span class="kw">import</span> json
<span class="kw">from</span> langchain_core.messages <span class="kw">import</span> HumanMessage, ToolMessage
<span class="kw">from</span> langchain_openai <span class="kw">import</span> ChatOpenAI
<span class="kw">from</span> weather_tool <span class="kw">import</span> get_weather  <span class="cmt"># Imported into OpenAI's separate agent service</span>

<span class="cmt-warn"># REAL-WORLD PROBLEM: 3rd agent deployment holding WEATHER_API_KEY secrets, rate-limit pools,</span>
<span class="cmt-warn"># and direct in-process coupling to weather_tool's Python runtime &amp; dependencies.</span>
<span class="kw">def</span> <span class="fn">run_react_agent</span>(question: str) -> str:
    tools = [get_weather]
    tools_by_name = {t.name: t <span class="kw">for</span> t <span class="kw">in</span> tools}
    llm = ChatOpenAI(model=<span class="str">"gpt-4o"</span>).bind_tools(tools)
    messages = [HumanMessage(question)]

    <span class="kw">while True</span>:
        ai_msg = llm.invoke(messages)
        messages.append(ai_msg)

        <span class="kw">if not</span> ai_msg.tool_calls:
            <span class="kw">return</span> ai_msg.content

        <span class="kw">for</span> call <span class="kw">in</span> ai_msg.tool_calls:
            observation = tools_by_name[call[<span class="str">"name"</span>]].invoke(call[<span class="str">"args"</span>])
            messages.append(ToolMessage(content=json.dumps(observation), tool_call_id=call[<span class="str">"id"</span>]))

print(run_react_agent(<span class="str">"Rank Tokyo, Mumbai, and Chicago from best to worst for outdoor dining."</span>))</pre>

          <pre class="v2-code hidden"><span class="kw">import</span> json
<span class="kw">from</span> langchain_core.messages <span class="kw">import</span> HumanMessage, ToolMessage
<span class="kw">from</span> langchain_openai <span class="kw">import</span> ChatOpenAI
<span class="diff-line"><span class="kw">from</span> weather_tool <span class="kw">import</span> get_weather  <span class="cmt"># Must bump pinned weather_tool package to v2.0!</span></span>

<span class="cmt-warn"># LOCKSTEP REDEPLOY #3 OF 6:</span>
<span class="cmt-warn"># All 3 LangChain agent services must coordinate dependency upgrades &amp; container rollouts.</span>
<span class="kw">def</span> <span class="fn">run_react_agent</span>(question: str) -> str:
    tools = [get_weather]
    tools_by_name = {t.name: t <span class="kw">for</span> t <span class="kw">in</span> tools}
    llm = ChatOpenAI(model=<span class="str">"gpt-4o"</span>).bind_tools(tools)
    messages = [HumanMessage(question)]

    <span class="kw">while True</span>:
        ai_msg = llm.invoke(messages)
        messages.append(ai_msg)
        <span class="kw">if not</span> ai_msg.tool_calls:
            <span class="kw">return</span> ai_msg.content
        <span class="kw">for</span> call <span class="kw">in</span> ai_msg.tool_calls:
            observation = tools_by_name[call[<span class="str">"name"</span>]].invoke(call[<span class="str">"args"</span>])
            messages.append(ToolMessage(content=json.dumps(observation), tool_call_id=call[<span class="str">"id"</span>]))

print(run_react_agent(<span class="str">"Rank Tokyo, Mumbai, and Chicago in celsius for outdoor dining."</span>))</pre>
        </div>

        <!-- 4. Raw Groq SDK (No MCP) -->
        <div class="code-wrapper hidden" id="nomcp-3">
          <div class="code-header"><span>raw_groq_no_mcp.py — Raw Groq SDK + Imported weather_tool.py</span><span>Raw SDK • Without MCP</span></div>
          <pre class="v1-code"><span class="kw">import</span> json
<span class="kw">from</span> groq <span class="kw">import</span> Groq
<span class="kw">from</span> weather_tool <span class="kw">import</span> fetch_weather  <span class="cmt"># Shared Python function imported</span>

client = Groq()

<span class="cmt-warn"># DOUBLE PAIN (RAW GROQ SDK WITHOUT MCP):</span>
<span class="cmt-warn"># 1. In-process coupling: Needs weather_tool + WEATHER_API_KEY inside Groq's agent service.</span>
<span class="cmt-warn"># 2. Schema drift: Raw SDK does NOT inspect fetch_weather()—you must hand-write GROQ_TOOLS JSON!</span>
GROQ_TOOLS = [{
    <span class="str">"type"</span>: <span class="str">"function"</span>,
    <span class="str">"function"</span>: {
        <span class="str">"name"</span>: <span class="str">"fetch_weather"</span>,
        <span class="str">"description"</span>: <span class="str">"Fetch live weather metrics for a city."</span>,
        <span class="str">"parameters"</span>: {
            <span class="str">"type"</span>: <span class="str">"object"</span>,
            <span class="str">"properties"</span>: {<span class="str">"city"</span>: {<span class="str">"type"</span>: <span class="str">"string"</span>, <span class="str">"description"</span>: <span class="str">"City name"</span>}},
            <span class="str">"required"</span>: [<span class="str">"city"</span>]
        }
    }
}]

<span class="kw">def</span> <span class="fn">run_react_agent</span>(question: str) -> str:
    tools_by_name = {<span class="str">"fetch_weather"</span>: fetch_weather}
    messages = [{<span class="str">"role"</span>: <span class="str">"user"</span>, <span class="str">"content"</span>: question}]

    <span class="kw">while True</span>:
        res = client.chat.completions.create(
            model=<span class="str">"llama-3.3-70b-versatile"</span>, messages=messages, tools=GROQ_TOOLS
        )
        msg = res.choices[0].message
        messages.append(msg)

        <span class="kw">if not</span> msg.tool_calls:
            <span class="kw">return</span> msg.content

        <span class="kw">for</span> call <span class="kw">in</span> msg.tool_calls:
            args = json.loads(call.function.arguments)
            observation = tools_by_name[call.function.name](**args)
            messages.append({
                <span class="str">"role"</span>: <span class="str">"tool"</span>, <span class="str">"tool_call_id"</span>: call.id, <span class="str">"content"</span>: json.dumps(observation)
            })

print(run_react_agent(<span class="str">"Compare weather in Tokyo and Mumbai. Which is better for a walk?"</span>))</pre>

          <pre class="v2-code hidden"><span class="kw">import</span> json
<span class="kw">from</span> groq <span class="kw">import</span> Groq
<span class="diff-line"><span class="kw">from</span> weather_tool <span class="kw">import</span> fetch_weather  <span class="cmt"># Bump weather_tool v2.0 AND edit schema below!</span></span>

client = Groq()

<span class="cmt-warn"># MANUAL SCHEMA EDIT + REDEPLOY #4 OF 6:</span>
<span class="cmt-warn"># Importing weather_tool v2 is NOT enough—you must manually edit GROQ_TOOLS in this repo too!</span>
GROQ_TOOLS = [{
    <span class="str">"type"</span>: <span class="str">"function"</span>,
    <span class="str">"function"</span>: {
        <span class="str">"name"</span>: <span class="str">"fetch_weather"</span>,
        <span class="str">"description"</span>: <span class="str">"Fetch live weather metrics for a city in fahrenheit or celsius."</span>,
        <span class="str">"parameters"</span>: {
            <span class="str">"type"</span>: <span class="str">"object"</span>,
            <span class="str">"properties"</span>: {
                <span class="str">"city"</span>: {<span class="str">"type"</span>: <span class="str">"string"</span>, <span class="str">"description"</span>: <span class="str">"City name"</span>},
<span class="diff-line">                <span class="str">"unit"</span>: {<span class="str">"type"</span>: <span class="str">"string"</span>, <span class="str">"enum"</span>: [<span class="str">"fahrenheit"</span>, <span class="str">"celsius"</span>], <span class="str">"default"</span>: <span class="str">"fahrenheit"</span>}</span>
            },
            <span class="str">"required"</span>: [<span class="str">"city"</span>]
        }
    }
}]

<span class="kw">def</span> <span class="fn">run_react_agent</span>(question: str) -> str:
    tools_by_name = {<span class="str">"fetch_weather"</span>: fetch_weather}
    messages = [{<span class="str">"role"</span>: <span class="str">"user"</span>, <span class="str">"content"</span>: question}]

    <span class="kw">while True</span>:
        res = client.chat.completions.create(
            model=<span class="str">"llama-3.3-70b-versatile"</span>, messages=messages, tools=GROQ_TOOLS
        )
        msg = res.choices[0].message
        messages.append(msg)
        <span class="kw">if not</span> msg.tool_calls:
            <span class="kw">return</span> msg.content
        <span class="kw">for</span> call <span class="kw">in</span> msg.tool_calls:
            args = json.loads(call.function.arguments)
            observation = tools_by_name[call.function.name](**args)
            messages.append({
                <span class="str">"role"</span>: <span class="str">"tool"</span>, <span class="str">"tool_call_id"</span>: call.id, <span class="str">"content"</span>: json.dumps(observation)
            })

print(run_react_agent(<span class="str">"Compare weather in Tokyo and Mumbai in celsius. Which is better for a walk?"</span>))</pre>
        </div>

        <!-- 5. Raw Gemini SDK (No MCP) -->
        <div class="code-wrapper hidden" id="nomcp-4">
          <div class="code-header"><span>raw_gemini_no_mcp.py — Raw Google GenAI SDK + Imported weather_tool.py</span><span>Raw SDK • Without MCP</span></div>
          <pre class="v1-code"><span class="kw">from</span> google <span class="kw">import</span> genai
<span class="kw">from</span> google.genai <span class="kw">import</span> types
<span class="kw">from</span> weather_tool <span class="kw">import</span> fetch_weather  <span class="cmt"># Shared Python function imported</span>

client = genai.Client()

<span class="cmt-warn"># DOUBLE PAIN (RAW GEMINI SDK WITHOUT MCP):</span>
<span class="cmt-warn"># 1. In-process coupling: Carries weather_tool dependencies &amp; WEATHER_API_KEY in Gemini's service.</span>
<span class="cmt-warn"># 2. Vendor-specific schema &amp; loop: Uses types.FunctionDeclaration + Part.from_function_response!</span>
GEMINI_TOOLS = [types.Tool(function_declarations=[
    types.FunctionDeclaration(
        name=<span class="str">"fetch_weather"</span>,
        description=<span class="str">"Fetch live weather metrics for a city."</span>,
        parameters=types.Schema(
            type=<span class="str">"OBJECT"</span>,
            properties={<span class="str">"city"</span>: types.Schema(type=<span class="str">"STRING"</span>, description=<span class="str">"City name"</span>)},
            required=[<span class="str">"city"</span>],
        ),
    )
])]

<span class="kw">def</span> <span class="fn">run_react_agent</span>(question: str) -> str:
    tools_by_name = {<span class="str">"fetch_weather"</span>: fetch_weather}
    contents = [types.Content(role=<span class="str">"user"</span>, parts=[types.Part.from_text(text=question)])]
    config = types.GenerateContentConfig(tools=GEMINI_TOOLS)

    <span class="kw">while True</span>:
        res = client.models.generate_content(
            model=<span class="str">"gemini-2.5-flash"</span>, contents=contents, config=config
        )
        contents.append(res.candidates[0].content)

        <span class="kw">if not</span> res.function_calls:
            <span class="kw">return</span> res.text

        parts = []
        <span class="kw">for</span> call <span class="kw">in</span> res.function_calls:
            observation = tools_by_name[call.name](**call.args)
            parts.append(types.Part.from_function_response(name=call.name, response=observation))
        contents.append(types.Content(role=<span class="str">"tool"</span>, parts=parts))

print(run_react_agent(<span class="str">"Compare Mumbai and Chicago weather. Where do I need a heavy coat?"</span>))</pre>

          <pre class="v2-code hidden"><span class="kw">from</span> google <span class="kw">import</span> genai
<span class="kw">from</span> google.genai <span class="kw">import</span> types
<span class="diff-line"><span class="kw">from</span> weather_tool <span class="kw">import</span> fetch_weather  <span class="cmt"># Bump weather_tool v2.0 AND edit types.Schema below!</span></span>

client = genai.Client()

<span class="cmt-warn"># MANUAL SCHEMA EDIT + REDEPLOY #5 OF 6:</span>
<span class="cmt-warn"># Must rewrite v2 parameter using Google's proprietary types.Schema(enum=[...]) class!</span>
GEMINI_TOOLS = [types.Tool(function_declarations=[
    types.FunctionDeclaration(
        name=<span class="str">"fetch_weather"</span>,
        description=<span class="str">"Fetch live weather metrics for a city in fahrenheit or celsius."</span>,
        parameters=types.Schema(
            type=<span class="str">"OBJECT"</span>,
            properties={
                <span class="str">"city"</span>: types.Schema(type=<span class="str">"STRING"</span>, description=<span class="str">"City name"</span>),
<span class="diff-line">                <span class="str">"unit"</span>: types.Schema(type=<span class="str">"STRING"</span>, enum=[<span class="str">"fahrenheit"</span>, <span class="str">"celsius"</span>]),</span>
            },
            required=[<span class="str">"city"</span>],
        ),
    )
])]

<span class="kw">def</span> <span class="fn">run_react_agent</span>(question: str) -> str:
    tools_by_name = {<span class="str">"fetch_weather"</span>: fetch_weather}
    contents = [types.Content(role=<span class="str">"user"</span>, parts=[types.Part.from_text(text=question)])]
    config = types.GenerateContentConfig(tools=GEMINI_TOOLS)

    <span class="kw">while True</span>:
        res = client.models.generate_content(
            model=<span class="str">"gemini-2.5-flash"</span>, contents=contents, config=config
        )
        contents.append(res.candidates[0].content)
        <span class="kw">if not</span> res.function_calls:
            <span class="kw">return</span> res.text
        parts = []
        <span class="kw">for</span> call <span class="kw">in</span> res.function_calls:
            observation = tools_by_name[call.name](**call.args)
            parts.append(types.Part.from_function_response(name=call.name, response=observation))
        contents.append(types.Content(role=<span class="str">"tool"</span>, parts=parts))

print(run_react_agent(<span class="str">"Compare Mumbai and Chicago in celsius. Where do I need a heavy coat?"</span>))</pre>
        </div>

        <!-- 6. Raw OpenAI SDK (No MCP) -->
        <div class="code-wrapper hidden" id="nomcp-5">
          <div class="code-header"><span>raw_openai_no_mcp.py — Raw OpenAI SDK + Imported weather_tool.py</span><span>Raw SDK • Without MCP</span></div>
          <pre class="v1-code"><span class="kw">import</span> json
<span class="kw">from</span> openai <span class="kw">import</span> OpenAI
<span class="kw">from</span> weather_tool <span class="kw">import</span> fetch_weather  <span class="cmt"># Shared Python function imported</span>

client = OpenAI()

<span class="cmt-warn"># DOUBLE PAIN (RAW OPENAI SDK WITHOUT MCP):</span>
<span class="cmt-warn"># 1. In-process coupling: Needs weather_tool + WEATHER_API_KEY inside OpenAI's agent container.</span>
<span class="cmt-warn"># 2. Another hardcoded JSON schema + custom role="tool" / tool_call_id loop in a 6th repo!</span>
OPENAI_TOOLS = [{
    <span class="str">"type"</span>: <span class="str">"function"</span>,
    <span class="str">"function"</span>: {
        <span class="str">"name"</span>: <span class="str">"fetch_weather"</span>,
        <span class="str">"description"</span>: <span class="str">"Fetch live weather metrics for a city."</span>,
        <span class="str">"parameters"</span>: {
            <span class="str">"type"</span>: <span class="str">"object"</span>,
            <span class="str">"properties"</span>: {<span class="str">"city"</span>: {<span class="str">"type"</span>: <span class="str">"string"</span>, <span class="str">"description"</span>: <span class="str">"City name"</span>}},
            <span class="str">"required"</span>: [<span class="str">"city"</span>]
        }
    }
}]

<span class="kw">def</span> <span class="fn">run_react_agent</span>(question: str) -> str:
    tools_by_name = {<span class="str">"fetch_weather"</span>: fetch_weather}
    messages = [{<span class="str">"role"</span>: <span class="str">"user"</span>, <span class="str">"content"</span>: question}]

    <span class="kw">while True</span>:
        res = client.chat.completions.create(
            model=<span class="str">"gpt-4o"</span>, messages=messages, tools=OPENAI_TOOLS
        )
        msg = res.choices[0].message
        messages.append(msg)

        <span class="kw">if not</span> msg.tool_calls:
            <span class="kw">return</span> msg.content

        <span class="kw">for</span> call <span class="kw">in</span> msg.tool_calls:
            args = json.loads(call.function.arguments)
            observation = tools_by_name[call.function.name](**args)
            messages.append({
                <span class="str">"role"</span>: <span class="str">"tool"</span>, <span class="str">"tool_call_id"</span>: call.id, <span class="str">"content"</span>: json.dumps(observation)
            })

print(run_react_agent(<span class="str">"Rank Tokyo, Mumbai, and Chicago from best to worst for outdoor dining."</span>))</pre>

          <pre class="v2-code hidden"><span class="kw">import</span> json
<span class="kw">from</span> openai <span class="kw">import</span> OpenAI
<span class="diff-line"><span class="kw">from</span> weather_tool <span class="kw">import</span> fetch_weather  <span class="cmt"># Bump weather_tool v2.0 AND edit OPENAI_TOOLS below!</span></span>

client = OpenAI()

<span class="cmt-warn"># MANUAL SCHEMA EDIT + REDEPLOY #6 OF 6:</span>
<span class="cmt-warn"># 3rd separate raw-SDK agent repo where 'unit' must be manually added to JSON schema &amp; redeployed!</span>
OPENAI_TOOLS = [{
    <span class="str">"type"</span>: <span class="str">"function"</span>,
    <span class="str">"function"</span>: {
        <span class="str">"name"</span>: <span class="str">"fetch_weather"</span>,
        <span class="str">"description"</span>: <span class="str">"Fetch live weather metrics for a city in fahrenheit or celsius."</span>,
        <span class="str">"parameters"</span>: {
            <span class="str">"type"</span>: <span class="str">"object"</span>,
            <span class="str">"properties"</span>: {
                <span class="str">"city"</span>: {<span class="str">"type"</span>: <span class="str">"string"</span>, <span class="str">"description"</span>: <span class="str">"City name"</span>},
<span class="diff-line">                <span class="str">"unit"</span>: {<span class="str">"type"</span>: <span class="str">"string"</span>, <span class="str">"enum"</span>: [<span class="str">"fahrenheit"</span>, <span class="str">"celsius"</span>], <span class="str">"default"</span>: <span class="str">"fahrenheit"</span>}</span>
            },
            <span class="str">"required"</span>: [<span class="str">"city"</span>]
        }
    }
}]

<span class="kw">def</span> <span class="fn">run_react_agent</span>(question: str) -> str:
    tools_by_name = {<span class="str">"fetch_weather"</span>: fetch_weather}
    messages = [{<span class="str">"role"</span>: <span class="str">"user"</span>, <span class="str">"content"</span>: question}]

    <span class="kw">while True</span>:
        res = client.chat.completions.create(
            model=<span class="str">"gpt-4o"</span>, messages=messages, tools=OPENAI_TOOLS
        )
        msg = res.choices[0].message
        messages.append(msg)
        <span class="kw">if not</span> msg.tool_calls:
            <span class="kw">return</span> msg.content
        <span class="kw">for</span> call <span class="kw">in</span> msg.tool_calls:
            args = json.loads(call.function.arguments)
            observation = tools_by_name[call.function.name](**args)
            messages.append({
                <span class="str">"role"</span>: <span class="str">"tool"</span>, <span class="str">"tool_call_id"</span>: call.id, <span class="str">"content"</span>: json.dumps(observation)
            })

print(run_react_agent(<span class="str">"Rank Tokyo, Mumbai, and Chicago in celsius for outdoor dining."</span>))</pre>
        </div>

        <div class="callout callout-problem">
          <strong>Real-World Takeaway (Why Python Imports Alone Don't Replace MCP):</strong><br />
          &bull; <strong>LangChain Agents (Tabs 1–3):</strong> Importing <code>weather_tool.py</code> avoids schema boilerplate, <em>but</em> every agent microservice still bundles <code>weather_tool</code> + <code>WEATHER_API_KEY</code> in-process, requires lockstep container redeploys on <code>v1 &rarr; v2</code>, and can't share tools with non-Python apps, Claude Desktop, or Cursor.<br />
          &bull; <strong>Raw SDK Agents (Tabs 4–6):</strong> Suffer all the same in-process secret/deployment coupling <em>plus</em> manual vendor-specific schema edits in every single agent repo whenever <code>weather_tool.py</code> adds a parameter!
        </div>
      </div>

      <!-- SUB-STEP 3: Refactored Streamable HTTP MCP (Server + LangChain & Raw SDK Clients) -->
      <div class="mcp-stage hidden" id="mcp-stage-2">
        <div class="arch-grid">
          <div class="arch-box">
            <strong style="color: var(--accent);">LangChain &amp; Raw SDK Clients (URL Only)</strong>
            <pre style="padding: 8px 0 0; font-size: 0.78rem; background: transparent;"># Zero weather_tool imports or API keys!
ENDPOINT = "http://localhost:8000/mcp"
# Dynamically discovers live JSON Schema
tools = await session.list_tools()
obs   = await session.call_tool(...)</pre>
          </div>

          <div class="arch-arrow">
            <div>HTTP POST /mcp &rarr;</div>
            <div style="color: var(--warn); font-size: 0.75rem;">tools/list, resources/list, prompts/list</div>
            <div>&larr; JSON-RPC Stream</div>
          </div>

          <div class="arch-box" style="border-color: var(--success);">
            <strong style="color: var(--success);">Standalone HTTP MCP Server (:8000)</strong>
            <p style="margin: 8px 0 4px;"><em>Only place importing <code>weather_tool.py</code> &amp; <code>WEATHER_API_KEY</code></em></p>
            <ul style="margin: 6px 0 0; padding-left: 18px; color: #cbd5e1; font-size: 0.8rem;">
              <li><code>@mcp.tool()</code> &rarr; <code>get_weather</code></li>
              <li><code>@mcp.resource()</code> &rarr; <code>weather://cities</code></li>
              <li><code>@mcp.prompt()</code> &rarr; <code>compare_walk_prompt</code></li>
            </ul>
          </div>
        </div>

        <div class="toolbar">
          <div class="tab-group">
            <button class="tab-btn active" onclick="selectSubTab('httpmcp', 0, this)">0. HTTP MCP Server (:8000)</button>
            <button class="tab-btn" onclick="selectSubTab('httpmcp', 1, this)">1. Groq (LangChain)</button>
            <button class="tab-btn" onclick="selectSubTab('httpmcp', 2, this)">2. Gemini (LangChain)</button>
            <button class="tab-btn" onclick="selectSubTab('httpmcp', 3, this)">3. ChatGPT (LangChain)</button>
            <button class="tab-btn" onclick="selectSubTab('httpmcp', 4, this)">4. Groq (Raw SDK)</button>
            <button class="tab-btn" onclick="selectSubTab('httpmcp', 5, this)">5. Gemini (Raw SDK)</button>
            <button class="tab-btn" onclick="selectSubTab('httpmcp', 6, this)">6. OpenAI (Raw SDK)</button>
          </div>
        </div>

        <!-- 0. HTTP MCP Server -->
        <div class="code-wrapper" id="httpmcp-0">
          <div class="code-header"><span>weather_mcp_server.py — Single Service Owning weather_tool.py &amp; WEATHER_API_KEY</span><span>HTTP :8000</span></div>
          <pre class="v1-code"><span class="kw">from</span> mcp.server.fastmcp <span class="kw">import</span> FastMCP
<span class="kw">from</span> weather_tool <span class="kw">import</span> fetch_weather, fetch_supported_cities

<span class="cmt-good"># ONLY this standalone HTTP server imports weather_tool or holds WEATHER_API_KEY!</span>
mcp = FastMCP(<span class="str">"WeatherServer"</span>, host=<span class="str">"0.0.0.0"</span>, port=8000)

<span class="dec">@mcp.tool()</span>
<span class="kw">def</span> <span class="fn">get_weather</span>(city: str) -> dict:
    <span class="str">"""Fetch live weather metrics (temp_f, condition, humidity, wind_mph) for a city."""</span>
    <span class="kw">return</span> fetch_weather(city)

<span class="dec">@mcp.resource</span>(<span class="str">"weather://cities"</span>)
<span class="kw">def</span> <span class="fn">list_supported_cities</span>() -> str:
    <span class="str">"""Returns all cities currently tracked by the weather service."""</span>
    <span class="kw">return</span> <span class="str">", "</span>.join(fetch_supported_cities())

<span class="dec">@mcp.prompt()</span>
<span class="kw">def</span> <span class="fn">compare_walk_prompt</span>(city_a: str, city_b: str) -> str:
    <span class="str">"""Prompt template for comparing two cities for an outdoor walk."""</span>
    <span class="kw">return</span> f<span class="str">"Compare weather in {city_a} and {city_b}. Which is better for an outdoor walk?"</span>

<span class="kw">if</span> __name__ == <span class="str">"__main__"</span>:
    mcp.run(transport=<span class="str">"streamable-http"</span>)</pre>

          <pre class="v2-code hidden"><span class="kw">from</span> typing <span class="kw">import</span> Literal
<span class="kw">from</span> mcp.server.fastmcp <span class="kw">import</span> FastMCP
<span class="kw">from</span> weather_tool <span class="kw">import</span> fetch_weather, fetch_supported_cities

mcp = FastMCP(<span class="str">"WeatherServer"</span>, host=<span class="str">"0.0.0.0"</span>, port=8000)

<span class="cmt-good"># v2 SERVER (ONLY SERVICE REDEPLOYED): Expose 'unit' here once—all 6 clients discover it live!</span>
<span class="dec">@mcp.tool()</span>
<span class="diff-line"><span class="kw">def</span> <span class="fn">get_weather</span>(city: str, unit: Literal[<span class="str">"fahrenheit"</span>, <span class="str">"celsius"</span>] = <span class="str">"fahrenheit"</span>) -> dict:</span>
    <span class="str">"""Fetch live weather metrics for a city in fahrenheit or celsius."""</span>
<span class="diff-line">    <span class="kw">return</span> fetch_weather(city, unit=unit)</span>

<span class="dec">@mcp.resource</span>(<span class="str">"weather://cities"</span>)
<span class="kw">def</span> <span class="fn">list_supported_cities</span>() -> str:
    <span class="kw">return</span> <span class="str">", "</span>.join(fetch_supported_cities())

<span class="dec">@mcp.prompt()</span>
<span class="kw">def</span> <span class="fn">compare_walk_prompt</span>(city_a: str, city_b: str) -> str:
    <span class="kw">return</span> f<span class="str">"Compare weather in {city_a} and {city_b}. Which is better for an outdoor walk?"</span>

<span class="kw">if</span> __name__ == <span class="str">"__main__"</span>:
    mcp.run(transport=<span class="str">"streamable-http"</span>)</pre>
        </div>

        <!-- 1. Groq LangChain + HTTP MCP -->
        <div class="code-wrapper hidden" id="httpmcp-1">
          <div class="code-header"><span>react_groq_http_mcp.py — LangChain Groq + HTTP MCP (No weather_tool Import)</span><span>0 Edits in v2</span></div>
          <pre class="v1-code"><span class="kw">import</span> asyncio, json
<span class="kw">from</span> langchain_core.messages <span class="kw">import</span> ToolMessage
<span class="kw">from</span> langchain_mcp_adapters.client <span class="kw">import</span> MultiServerMCPClient
<span class="kw">from</span> langchain_groq <span class="kw">import</span> ChatGroq

<span class="kw">async def</span> <span class="fn">run_react_agent</span>() -> str:
    <span class="cmt-good"># No weather_tool import, no WEATHER_API_KEY — client ONLY knows the HTTP endpoint!</span>
    client = MultiServerMCPClient({
        <span class="str">"weather"</span>: {<span class="str">"url"</span>: <span class="str">"http://localhost:8000/mcp"</span>, <span class="str">"transport"</span>: <span class="str">"streamable_http"</span>}
    })

    tools = <span class="kw">await</span> client.get_tools()
    resources = <span class="kw">await</span> client.get_resources(<span class="str">"weather"</span>, uris=[<span class="str">"weather://cities"</span>])
    messages = <span class="kw">await</span> client.get_prompt(<span class="str">"weather"</span>, <span class="str">"compare_walk_prompt"</span>, {<span class="str">"city_a"</span>: <span class="str">"Tokyo"</span>, <span class="str">"city_b"</span>: <span class="str">"Mumbai"</span>})
    print(<span class="str">"Available cities resource:"</span>, resources[0].data)

    tools_by_name = {t.name: t <span class="kw">for</span> t <span class="kw">in</span> tools}
    llm = ChatGroq(model=<span class="str">"llama-3.3-70b-versatile"</span>).bind_tools(tools)

    <span class="kw">while True</span>:
        ai_msg = <span class="kw">await</span> llm.ainvoke(messages)
        messages.append(ai_msg)
        <span class="kw">if not</span> ai_msg.tool_calls:
            <span class="kw">return</span> ai_msg.content
        <span class="kw">for</span> call <span class="kw">in</span> ai_msg.tool_calls:
            observation = <span class="kw">await</span> tools_by_name[call[<span class="str">"name"</span>]].ainvoke(call[<span class="str">"args"</span>])
            messages.append(ToolMessage(content=json.dumps(observation), tool_call_id=call[<span class="str">"id"</span>]))

print(asyncio.run(run_react_agent()))</pre>

          <pre class="v2-code hidden"><span class="kw">import</span> asyncio, json
<span class="kw">from</span> langchain_core.messages <span class="kw">import</span> HumanMessage, ToolMessage
<span class="kw">from</span> langchain_mcp_adapters.client <span class="kw">import</span> MultiServerMCPClient
<span class="kw">from</span> langchain_groq <span class="kw">import</span> ChatGroq

<span class="kw">async def</span> <span class="fn">run_react_agent</span>() -> str:
    <span class="cmt-good"># ZERO CODE EDITS &amp; ZERO REDEPLOY: Discovers v2 'unit' schema live from :8000/mcp!</span>
    client = MultiServerMCPClient({
        <span class="str">"weather"</span>: {<span class="str">"url"</span>: <span class="str">"http://localhost:8000/mcp"</span>, <span class="str">"transport"</span>: <span class="str">"streamable_http"</span>}
    })

    tools = <span class="kw">await</span> client.get_tools()
    tools_by_name = {t.name: t <span class="kw">for</span> t <span class="kw">in</span> tools}
    llm = ChatGroq(model=<span class="str">"llama-3.3-70b-versatile"</span>).bind_tools(tools)
    messages = [HumanMessage(<span class="str">"Compare weather in Tokyo and Mumbai in celsius. Which is better for a walk?"</span>)]

    <span class="kw">while True</span>:
        ai_msg = <span class="kw">await</span> llm.ainvoke(messages)
        messages.append(ai_msg)
        <span class="kw">if not</span> ai_msg.tool_calls:
            <span class="kw">return</span> ai_msg.content
        <span class="kw">for</span> call <span class="kw">in</span> ai_msg.tool_calls:
            observation = <span class="kw">await</span> tools_by_name[call[<span class="str">"name"</span>]].ainvoke(call[<span class="str">"args"</span>])
            messages.append(ToolMessage(content=json.dumps(observation), tool_call_id=call[<span class="str">"id"</span>]))

print(asyncio.run(run_react_agent()))</pre>
        </div>

        <!-- 2. Gemini LangChain + HTTP MCP -->
        <div class="code-wrapper hidden" id="httpmcp-2">
          <div class="code-header"><span>react_gemini_http_mcp.py — LangChain Gemini + HTTP MCP (No weather_tool Import)</span><span>0 Edits in v2</span></div>
          <pre><span class="kw">import</span> asyncio, json
<span class="kw">from</span> langchain_core.messages <span class="kw">import</span> HumanMessage, ToolMessage
<span class="kw">from</span> langchain_mcp_adapters.client <span class="kw">import</span> MultiServerMCPClient
<span class="kw">from</span> langchain_google_genai <span class="kw">import</span> ChatGoogleGenerativeAI

<span class="kw">async def</span> <span class="fn">run_react_agent</span>(question: str) -> str:
    <span class="cmt-good"># UNCHANGED IN v1 &amp; v2: No weather_tool package, no WEATHER_API_KEY, no container rebuild!</span>
    client = MultiServerMCPClient({
        <span class="str">"weather"</span>: {<span class="str">"url"</span>: <span class="str">"http://localhost:8000/mcp"</span>, <span class="str">"transport"</span>: <span class="str">"streamable_http"</span>}
    })

    tools = <span class="kw">await</span> client.get_tools()
    tools_by_name = {t.name: t <span class="kw">for</span> t <span class="kw">in</span> tools}
    llm = ChatGoogleGenerativeAI(model=<span class="str">"gemini-2.5-flash"</span>).bind_tools(tools)
    messages = [HumanMessage(question)]

    <span class="kw">while True</span>:
        ai_msg = <span class="kw">await</span> llm.ainvoke(messages)
        messages.append(ai_msg)
        <span class="kw">if not</span> ai_msg.tool_calls:
            <span class="kw">return</span> ai_msg.content
        <span class="kw">for</span> call <span class="kw">in</span> ai_msg.tool_calls:
            observation = <span class="kw">await</span> tools_by_name[call[<span class="str">"name"</span>]].ainvoke(call[<span class="str">"args"</span>])
            messages.append(ToolMessage(content=json.dumps(observation), tool_call_id=call[<span class="str">"id"</span>]))

print(asyncio.run(run_react_agent(<span class="str">"Compare Mumbai and Chicago in celsius. Where do I need a heavy coat?"</span>)))</pre>
        </div>

        <!-- 3. ChatGPT LangChain + HTTP MCP -->
        <div class="code-wrapper hidden" id="httpmcp-3">
          <div class="code-header"><span>react_openai_http_mcp.py — LangChain OpenAI + HTTP MCP (No weather_tool Import)</span><span>0 Edits in v2</span></div>
          <pre><span class="kw">import</span> asyncio, json
<span class="kw">from</span> langchain_core.messages <span class="kw">import</span> HumanMessage, ToolMessage
<span class="kw">from</span> langchain_mcp_adapters.client <span class="kw">import</span> MultiServerMCPClient
<span class="kw">from</span> langchain_openai <span class="kw">import</span> ChatOpenAI

<span class="kw">async def</span> <span class="fn">run_react_agent</span>(question: str) -> str:
    <span class="cmt-good"># UNCHANGED IN v1 &amp; v2: Pure HTTP client — MCP server could even be rewritten in Go or Rust!</span>
    client = MultiServerMCPClient({
        <span class="str">"weather"</span>: {<span class="str">"url"</span>: <span class="str">"http://localhost:8000/mcp"</span>, <span class="str">"transport"</span>: <span class="str">"streamable_http"</span>}
    })

    tools = <span class="kw">await</span> client.get_tools()
    tools_by_name = {t.name: t <span class="kw">for</span> t <span class="kw">in</span> tools}
    llm = ChatOpenAI(model=<span class="str">"gpt-4o"</span>).bind_tools(tools)
    messages = [HumanMessage(question)]

    <span class="kw">while True</span>:
        ai_msg = <span class="kw">await</span> llm.ainvoke(messages)
        messages.append(ai_msg)
        <span class="kw">if not</span> ai_msg.tool_calls:
            <span class="kw">return</span> ai_msg.content
        <span class="kw">for</span> call <span class="kw">in</span> ai_msg.tool_calls:
            observation = <span class="kw">await</span> tools_by_name[call[<span class="str">"name"</span>]].ainvoke(call[<span class="str">"args"</span>])
            messages.append(ToolMessage(content=json.dumps(observation), tool_call_id=call[<span class="str">"id"</span>]))

print(asyncio.run(run_react_agent(<span class="str">"Rank Tokyo, Mumbai, and Chicago in celsius for outdoor dining."</span>)))</pre>
        </div>

        <!-- 4. Raw Groq SDK + HTTP MCP -->
        <div class="code-wrapper hidden" id="httpmcp-4">
          <div class="code-header"><span>raw_groq_http_mcp.py — Raw Groq SDK + Official MCP HTTP Client</span><span>Raw SDK • 0 Edits in v2</span></div>
          <pre><span class="kw">import</span> asyncio, json
<span class="kw">from</span> groq <span class="kw">import</span> Groq
<span class="kw">from</span> mcp <span class="kw">import</span> ClientSession
<span class="kw">from</span> mcp.client.streamable_http <span class="kw">import</span> streamablehttp_client

client = Groq()

<span class="kw">async def</span> <span class="fn">run_react_agent</span>(question: str) -> str:
    <span class="kw">async with</span> streamablehttp_client(<span class="str">"http://localhost:8000/mcp"</span>) <span class="kw">as</span> (read, write, _):
        <span class="kw">async with</span> ClientSession(read, write) <span class="kw">as</span> session:
            <span class="kw">await</span> session.initialize()

            <span class="cmt-good"># EVEN WITHOUT LANGCHAIN: Fetches live inputSchema from MCP (no hardcoded GROQ_TOOLS!)</span>
            mcp_tools = (<span class="kw">await</span> session.list_tools()).tools
            groq_tools = [{
                <span class="str">"type"</span>: <span class="str">"function"</span>,
                <span class="str">"function"</span>: {<span class="str">"name"</span>: t.name, <span class="str">"description"</span>: t.description, <span class="str">"parameters"</span>: t.inputSchema}
            } <span class="kw">for</span> t <span class="kw">in</span> mcp_tools]

            messages = [{<span class="str">"role"</span>: <span class="str">"user"</span>, <span class="str">"content"</span>: question}]
            <span class="kw">while True</span>:
                res = client.chat.completions.create(
                    model=<span class="str">"llama-3.3-70b-versatile"</span>, messages=messages, tools=groq_tools
                )
                msg = res.choices[0].message
                messages.append(msg)
                <span class="kw">if not</span> msg.tool_calls:
                    <span class="kw">return</span> msg.content
                <span class="kw">for</span> call <span class="kw">in</span> msg.tool_calls:
                    result = <span class="kw">await</span> session.call_tool(call.function.name, json.loads(call.function.arguments))
                    messages.append({<span class="str">"role"</span>: <span class="str">"tool"</span>, <span class="str">"tool_call_id"</span>: call.id, <span class="str">"content"</span>: result.content[0].text})

print(asyncio.run(run_react_agent(<span class="str">"Compare weather in Tokyo and Mumbai in celsius. Which is better for a walk?"</span>)))</pre>
        </div>

        <!-- 5. Raw Gemini SDK + HTTP MCP -->
        <div class="code-wrapper hidden" id="httpmcp-5">
          <div class="code-header"><span>raw_gemini_http_mcp.py — Raw Google GenAI SDK + Official MCP HTTP Client</span><span>Raw SDK • 0 Edits in v2</span></div>
          <pre><span class="kw">import</span> asyncio, json
<span class="kw">from</span> google <span class="kw">import</span> genai
<span class="kw">from</span> google.genai <span class="kw">import</span> types
<span class="kw">from</span> mcp <span class="kw">import</span> ClientSession
<span class="kw">from</span> mcp.client.streamable_http <span class="kw">import</span> streamablehttp_client

client = genai.Client()

<span class="kw">async def</span> <span class="fn">run_react_agent</span>(question: str) -> str:
    <span class="kw">async with</span> streamablehttp_client(<span class="str">"http://localhost:8000/mcp"</span>) <span class="kw">as</span> (read, write, _):
        <span class="kw">async with</span> ClientSession(read, write) <span class="kw">as</span> session:
            <span class="kw">await</span> session.initialize()

            <span class="cmt-good"># Dynamically maps MCP's JSON Schema into Gemini FunctionDeclarations (0 edits in v2!)</span>
            mcp_tools = (<span class="kw">await</span> session.list_tools()).tools
            gemini_tools = [types.Tool(function_declarations=[
                types.FunctionDeclaration(
                    name=t.name, description=t.description, parameters_json_schema=t.inputSchema
                ) <span class="kw">for</span> t <span class="kw">in</span> mcp_tools
            ])]

            contents = [types.Content(role=<span class="str">"user"</span>, parts=[types.Part.from_text(text=question)])]
            config = types.GenerateContentConfig(tools=gemini_tools)
            <span class="kw">while True</span>:
                res = client.models.generate_content(model=<span class="str">"gemini-2.5-flash"</span>, contents=contents, config=config)
                contents.append(res.candidates[0].content)
                <span class="kw">if not</span> res.function_calls:
                    <span class="kw">return</span> res.text
                parts = []
                <span class="kw">for</span> call <span class="kw">in</span> res.function_calls:
                    result = <span class="kw">await</span> session.call_tool(call.name, call.args)
                    parts.append(types.Part.from_function_response(
                        name=call.name, response=json.loads(result.content[0].text)
                    ))
                contents.append(types.Content(role=<span class="str">"tool"</span>, parts=parts))

print(asyncio.run(run_react_agent(<span class="str">"Compare Mumbai and Chicago in celsius. Where do I need a heavy coat?"</span>)))</pre>
        </div>

        <!-- 6. Raw OpenAI SDK + HTTP MCP -->
        <div class="code-wrapper hidden" id="httpmcp-6">
          <div class="code-header"><span>raw_openai_http_mcp.py — Raw OpenAI SDK + Official MCP HTTP Client</span><span>Raw SDK • 0 Edits in v2</span></div>
          <pre><span class="kw">import</span> asyncio, json
<span class="kw">from</span> openai <span class="kw">import</span> OpenAI
<span class="kw">from</span> mcp <span class="kw">import</span> ClientSession
<span class="kw">from</span> mcp.client.streamable_http <span class="kw">import</span> streamablehttp_client

client = OpenAI()

<span class="kw">async def</span> <span class="fn">run_react_agent</span>(question: str) -> str:
    <span class="kw">async with</span> streamablehttp_client(<span class="str">"http://localhost:8000/mcp"</span>) <span class="kw">as</span> (read, write, _):
        <span class="kw">async with</span> ClientSession(read, write) <span class="kw">as</span> session:
            <span class="kw">await</span> session.initialize()

            <span class="cmt-good"># Dynamically populates OPENAI_TOOLS from MCP's tools/list (no schema drift in v2!)</span>
            mcp_tools = (<span class="kw">await</span> session.list_tools()).tools
            openai_tools = [{
                <span class="str">"type"</span>: <span class="str">"function"</span>,
                <span class="str">"function"</span>: {<span class="str">"name"</span>: t.name, <span class="str">"description"</span>: t.description, <span class="str">"parameters"</span>: t.inputSchema}
            } <span class="kw">for</span> t <span class="kw">in</span> mcp_tools]

            messages = [{<span class="str">"role"</span>: <span class="str">"user"</span>, <span class="str">"content"</span>: question}]
            <span class="kw">while True</span>:
                res = client.chat.completions.create(model=<span class="str">"gpt-4o"</span>, messages=messages, tools=openai_tools)
                msg = res.choices[0].message
                messages.append(msg)
                <span class="kw">if not</span> msg.tool_calls:
                    <span class="kw">return</span> msg.content
                <span class="kw">for</span> call <span class="kw">in</span> msg.tool_calls:
                    result = <span class="kw">await</span> session.call_tool(call.function.name, json.loads(call.function.arguments))
                    messages.append({<span class="str">"role"</span>: <span class="str">"tool"</span>, <span class="str">"tool_call_id"</span>: call.id, <span class="str">"content"</span>: result.content[0].text})

print(asyncio.run(run_react_agent(<span class="str">"Rank Tokyo, Mumbai, and Chicago in celsius for outdoor dining."</span>)))</pre>
        </div>

        <div class="callout callout-solution">
          <strong>Architectural Takeaway:</strong><br />
          &bull; <strong>Centralized Secrets &amp; Runtime Isolation:</strong> Only <code>weather_mcp_server.py</code> imports <code>weather_tool.py</code> or holds <code>WEATHER_API_KEY</code>.<br />
          &bull; <strong>Works for Both LangChain &amp; Raw SDKs:</strong> Whether an agent uses LangChain (Tabs 1–3) or native provider SDKs (Tabs 4–6), it discovers <code>inputSchema</code> over HTTP at runtime—eliminating manual JSON schema edits and lockstep client redeploys when upgrading <code>v1 &rarr; v2</code>.
        </div>
      </div>

      <!-- SUB-STEP 4: Wire Protocol -->
      <div class="mcp-stage hidden" id="mcp-stage-3">
        <p class="lead">Under the hood, MCP uses <strong>JSON-RPC 2.0</strong> over HTTP (<code>POST /mcp</code> with headers <code>Content-Type: application/json</code> and <code>Accept: application/json, text/event-stream</code>). Click each lifecycle step to see the exact bytes sent and received:</p>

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
    "clientInfo": {
      "name": "langchain-mcp-client",
      "version": "1.0.0"
    }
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
    "capabilities": {
      "tools": { "listChanged": true },
      "resources": {},
      "prompts": {}
    },
    "serverInfo": {
      "name": "WeatherServer",
      "version": "1.0.0"
    }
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
        "description": "Fetch live weather metrics for a city in fahrenheit or celsius.",
        "inputSchema": {
          "type": "object",
          "properties": {
            "city": { "type": "string" },
            "unit": {
              "type": "string",
              "enum": ["fahrenheit", "celsius"],
              "default": "fahrenheit"
            }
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
    "arguments": {
      "city": "Tokyo",
      "unit": "celsius"
    }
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
        "text": "{\\"city\\": \\"Tokyo\\", \\"temp\\": 19, \\"unit\\": \\"celsius\\", \\"condition\\": \\"partly cloudy\\"}"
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
        <p class="lead">Because your server speaks standard MCP over HTTP, you don't even have to write a Python client to test it—you can plug it directly into <strong>Claude (Custom Connectors)</strong>, <strong>Claude Desktop</strong>, or <strong>Cursor</strong>.</p>

        <div class="grid-2">
          <div class="mini-card">
            <h3>1. Claude Web / Desktop "Custom Connectors" (Remote HTTP)</h3>
            <ol style="margin: 8px 0 0; padding-left: 18px; color: #cbd5e1; font-size: 0.86rem;">
              <li>Expose your local port 8000 over HTTPS (e.g., via <code>ngrok http 8000</code> or deploy to AWS/Cloud Run so you have an HTTPS URL like <code>https://your-server.ngrok.app/mcp</code>).</li>
              <li>In Claude, open <strong>Customize &rarr; Connectors</strong> (or <strong>Organization Settings &rarr; Connectors</strong> on Team/Enterprise).</li>
              <li>Click <strong>+ Add &rarr; Add custom connector</strong>.</li>
              <li>Paste your remote MCP server URL: <code>https://your-server.ngrok.app/mcp</code>.</li>
              <li>Select your authentication method (<strong>No sign-in</strong> for local dev, <strong>API key / Authorization: Bearer</strong>, or <strong>OAuth</strong>) and click <strong>Add / Connect</strong>.</li>
              <li>Start a chat—Claude automatically discovers <code>get_weather</code> and invokes your server!</li>
            </ol>
          </div>

          <div class="mini-card">
            <h3>2. Cursor / IDE Config (<code>.cursor/mcp.json</code>)</h3>
            <p style="margin: 4px 0 8px; color: #cbd5e1; font-size: 0.85rem;">For Cursor or Windsurf, add your remote HTTP URL directly in <code>mcp.json</code>:</p>
            <div class="code-wrapper" style="margin-bottom: 0;">
              <div class="code-header"><span>.cursor/mcp.json (or claude_desktop_config.json)</span><span>JSON Config</span></div>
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
              <td><code>FastMCP</code> + <code>MultiServerMCPClient</code> / <code>ClientSession</code></td>
              <td>Standardizes the <strong>Tool/Data side</strong> over JSON-RPC—deploy tools &amp; secrets once on a URL and share across LangChain, Raw SDKs, Claude Connectors, and Cursor.</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `
});
