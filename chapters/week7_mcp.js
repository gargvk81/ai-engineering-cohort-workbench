(function () {
  const ARROW_SVG = `<svg class="arch-conn-svg" viewBox="0 0 36 16" fill="none" aria-hidden="true"><path d="M1 8h31m0 0-5-5m5 5-5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  const BEFORE_MCP_DIAGRAM = `
    <div class="arch-diagram arch-diagram-before" role="region" aria-label="Before MCP component architecture">
      <div class="arch-diag-header">
        <div class="arch-diag-title-wrap">
          <span class="badge badge-problem">Before MCP</span>
          <span class="arch-diag-title">Tool / Service Client Lives as a Component Inside Every Agent App</span>
        </div>
        <span class="arch-pill arch-pill-bad v1-code">v1: Every client bundles weather_tool.py + API Key</span>
        <span class="arch-pill arch-pill-bad v2-code hidden">v2 Impact: Redeploy All 6 Clients (+ Edit 3 Raw SDK Schemas)</span>
      </div>

      <div class="arch-flow-before">
        <!-- CLIENT / AGENT SIDE -->
        <div class="arch-zone arch-zone-client-coupled">
          <div class="arch-zone-header">
            <span>Client / Agent Side (In-Process Runtime)</span>
            <span class="arch-zone-sub">&times;6 Separate Agent Deployments (Groq, Gemini, OpenAI)</span>
          </div>
          <div class="arch-zone-inner">
            <div class="arch-node arch-node-agent">
              <span class="arch-node-tag">Agent</span>
              <div class="arch-node-title">Our ReAct Agent</div>
              <div class="arch-node-code">run_react_agent()</div>
              <ul class="arch-node-list">
                <li>LLM + <code>while True</code> loop</li>
                <li>LangChain: <code>bind_tools()</code></li>
                <li>Raw SDKs: hardcoded JSON / <code>types.Schema</code></li>
              </ul>
              <div class="arch-v2-note arch-v2-bad v2-code hidden">v2: Raw SDKs must manually edit hardcoded schema!</div>
            </div>

            <div class="arch-conn">
              <span class="arch-conn-label">In-process call</span>
              ${ARROW_SVG}
              <span class="arch-conn-sub v1-code">fetch_weather(city)</span>
              <span class="arch-conn-sub v2-code hidden">fetch_weather(city, unit)</span>
            </div>

            <div class="arch-node arch-node-tool">
              <span class="arch-node-tag">Client-Side Tool</span>
              <div class="arch-node-title">Tool / Service Adapter</div>
              <div class="arch-node-code">weather_tool.py</div>
              <ul class="arch-node-list">
                <li>Separate module imported on client</li>
                <li>Bundles <code>httpx</code> / DB driver</li>
                <li>Holds <code>WEATHER_API_KEY</code> secret</li>
              </ul>
              <div class="arch-v2-note arch-v2-bad v2-code hidden">v2: Must bump package &amp; redeploy every client!</div>
            </div>
          </div>
        </div>

        <!-- NETWORK CALL TO WEATHER SERVICE -->
        <div class="arch-conn">
          <span class="arch-conn-label">HTTPS GET</span>
          ${ARROW_SVG}
          <span class="arch-conn-sub">Bearer API Key</span>
        </div>

        <!-- EXTERNAL WEATHER SERVICE -->
        <div class="arch-zone arch-zone-external">
          <div class="arch-zone-header">
            <span>Upstream Source</span>
          </div>
          <div class="arch-zone-single">
            <div class="arch-node arch-node-service">
              <span class="arch-node-tag">Weather Service</span>
              <div class="arch-node-title">External Weather API</div>
              <div class="arch-node-code">api.weather-service.internal</div>
              <ul class="arch-node-list">
                <li>Live city telemetry</li>
                <li>Temp, condition, humidity, wind</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const AFTER_MCP_DIAGRAM = `
    <div class="arch-diagram arch-diagram-after" role="region" aria-label="After MCP component architecture">
      <div class="arch-diag-header">
        <div class="arch-diag-title-wrap">
          <span class="badge badge-solution">After MCP</span>
          <span class="arch-diag-title">MCP Client Replaces Local Tool; Tool &amp; Secrets Move Behind MCP Server</span>
        </div>
        <span class="arch-pill arch-pill-good v1-code">v1: Clients know ONLY http://localhost:8000/mcp</span>
        <span class="arch-pill arch-pill-good v2-code hidden">v2 Impact: 0 Client Edits &bull; Only MCP Server Redeployed!</span>
      </div>

      <div class="arch-flow-after">
        <!-- CLIENT / HOST SIDE -->
        <div class="arch-zone arch-zone-client-clean">
          <div class="arch-zone-header">
            <span>Client / Host Side</span>
            <span class="arch-zone-sub">LangChain &bull; Raw SDKs &bull; Claude &bull; Cursor</span>
          </div>
          <div class="arch-zone-inner">
            <div class="arch-node arch-node-agent">
              <span class="arch-node-tag">Agent / Host</span>
              <div class="arch-node-title">Our ReAct Agent</div>
              <div class="arch-node-code">0 tool imports</div>
              <ul class="arch-node-list">
                <li>LLM + ReAct loop</li>
                <li>No <code>weather_tool.py</code></li>
                <li>No hardcoded schemas</li>
              </ul>
              <div class="arch-v2-note arch-v2-good v2-code hidden">v2: 0 code edits &amp; 0 redeploys!</div>
            </div>

            <div class="arch-conn">
              <span class="arch-conn-label">Adapter</span>
              ${ARROW_SVG}
              <span class="arch-conn-sub">discover/call</span>
            </div>

            <div class="arch-node arch-node-mcp-client">
              <span class="arch-node-tag">MCP Client</span>
              <div class="arch-node-title">Protocol Client</div>
              <div class="arch-node-code">ClientSession</div>
              <ul class="arch-node-list">
                <li>Connects to <code>:8000/mcp</code></li>
                <li><code>tools/list</code> &rarr; live schema</li>
                <li><code>tools/call</code> &rarr; JSON-RPC</li>
              </ul>
              <div class="arch-v2-note arch-v2-good v2-code hidden">v2: Auto-discovers 'unit' live!</div>
            </div>
          </div>
        </div>

        <!-- MCP WIRE -->
        <div class="arch-conn arch-conn-mcp">
          <span class="arch-conn-label">HTTP /mcp</span>
          ${ARROW_SVG}
          <span class="arch-conn-sub">JSON-RPC 2.0</span>
        </div>

        <!-- MCP SERVER SIDE -->
        <div class="arch-zone arch-zone-mcp-server">
          <div class="arch-zone-header">
            <span>MCP Server Side (:8000)</span>
            <span class="arch-zone-sub">Single Owner of Tool &amp; Key</span>
          </div>
          <div class="arch-zone-inner">
            <div class="arch-node arch-node-mcp-server">
              <span class="arch-node-tag">MCP Server</span>
              <div class="arch-node-title">FastMCP Service</div>
              <div class="arch-node-code">weather_mcp_server.py</div>
              <ul class="arch-node-list">
                <li><code>@mcp.tool()</code></li>
                <li><code>@mcp.resource()</code></li>
                <li><code>@mcp.prompt()</code></li>
              </ul>
              <div class="arch-v2-note arch-v2-good v2-code hidden">v2: Publishes 2-param schema</div>
            </div>

            <div class="arch-conn">
              <span class="arch-conn-label">Calls</span>
              ${ARROW_SVG}
              <span class="arch-conn-sub">in-server</span>
            </div>

            <div class="arch-node arch-node-tool">
              <span class="arch-node-tag">Server-Side Tool</span>
              <div class="arch-node-title">Tool / Service Adapter</div>
              <div class="arch-node-code">weather_tool.py</div>
              <ul class="arch-node-list">
                <li>Moved off client side!</li>
                <li>Holds <code>WEATHER_API_KEY</code> once</li>
              </ul>
              <div class="arch-v2-note arch-v2-good v2-code hidden">v2: Updated ONLY here!</div>
            </div>
          </div>
        </div>

        <!-- NETWORK CALL TO WEATHER SERVICE -->
        <div class="arch-conn">
          <span class="arch-conn-label">HTTPS</span>
          ${ARROW_SVG}
          <span class="arch-conn-sub">API Key</span>
        </div>

        <!-- EXTERNAL WEATHER SERVICE -->
        <div class="arch-zone arch-zone-external">
          <div class="arch-zone-header">
            <span>Upstream</span>
          </div>
          <div class="arch-zone-single">
            <div class="arch-node arch-node-service">
              <span class="arch-node-tag">Weather Service</span>
              <div class="arch-node-title">Weather API</div>
              <div class="arch-node-code">weather-service</div>
              <ul class="arch-node-list">
                <li>Live city telemetry</li>
                <li>Temp, humidity, wind</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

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
        <h2>End-to-End MCP Evolution, Wire Payloads, Connectors &amp; Architecture</h2>
        <p class="lead">Inspect the shared <code>weather_tool.py</code> module and the 6 coupled agents first, use <strong>Toggle Comments</strong> and <strong>v1 &harr; v2</strong> in the header to spot the production pitfalls, then walk through the <strong>Streamable HTTP MCP</strong> refactor, JSON-RPC payloads, and final <strong>Before vs. After MCP</strong> architecture diagrams.</p>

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
            <span class="sub-step-num">6. Architecture</span>
            <span class="sub-step-title">Before vs. After Diagrams</span>
          </button>
          <button class="sub-step-btn" onclick="goToMcpStep(6)">
            <span class="sub-step-num">7. FAQ</span>
            <span class="sub-step-title">Under-the-Hood Q&amp;A</span>
          </button>
        </div>

        <!-- SUB-STEP 1: Shared weather_tool.py -->
        <div class="mcp-stage" id="mcp-stage-0">
          <p class="lead">In a real application, a tool talks to an upstream API, database, or service—and we abstract that client logic into a separate Python module (<code>weather_tool.py</code>) so our agents can import it:</p>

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
        </div>

        <!-- SUB-STEP 2: 6 ReAct Agents Without MCP (3 LangChain + 3 Raw SDKs) -->
        <div class="mcp-stage hidden" id="mcp-stage-1">
          <p class="lead">Examine these 6 agent implementations (3 using <strong>LangChain</strong>, 3 using <strong>Raw Provider SDKs</strong>), all importing <code>weather_tool.py</code>. <strong>Discussion Question:</strong> What architectural &amp; maintenance problems do you spot—especially when toggling <strong>v1 &rarr; v2</strong>? <em>(Click <strong>Toggle Comments</strong> in the header to hide or reveal the problem annotations.)</em></p>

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

          <div class="callout callout-problem spoiler-callout">
            <strong>Problems Identified (Revealed with Comments):</strong><br />
            &bull; <strong>LangChain Agents (Tabs 1–3):</strong> Importing <code>weather_tool.py</code> avoids schema boilerplate, <em>but</em> every agent microservice still bundles <code>weather_tool</code> + <code>WEATHER_API_KEY</code> in-process, requires lockstep container redeploys on <code>v1 &rarr; v2</code>, and can't share tools with non-Python apps, Claude Desktop, or Cursor.<br />
            &bull; <strong>Raw SDK Agents (Tabs 4–6):</strong> Suffer all the same in-process secret/deployment coupling <em>plus</em> manual vendor-specific schema edits in every single agent repo whenever <code>weather_tool.py</code> adds a parameter!
          </div>
        </div>

        <!-- SUB-STEP 3: Refactored Streamable HTTP MCP (Code First!) -->
        <div class="mcp-stage hidden" id="mcp-stage-2">
          <p class="lead">Now inspect the refactored <strong>Streamable HTTP MCP</strong> server and the 6 decoupled clients (both <strong>LangChain</strong> and <strong>Raw Provider SDKs</strong>). Toggle <strong>v1 &harr; v2</strong> to verify which files actually change:</p>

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

          <div class="callout callout-solution spoiler-callout">
            <strong>Refactor Takeaway:</strong> Only <code>weather_mcp_server.py</code> imports <code>weather_tool.py</code> or holds <code>WEATHER_API_KEY</code>. Click <strong>6. Architecture (Before vs. After Diagrams)</strong> to see the full component shift visually!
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

        <!-- SUB-STEP 6: Before vs. After MCP Architecture Diagrams + Summary Matrix -->
        <div class="mcp-stage hidden" id="mcp-stage-5">
          <p class="lead">Compare where the <strong>amber Tool / Service Adapter box (<code>weather_tool.py</code>)</strong> lives <strong>Before MCP</strong> versus <strong>After MCP</strong>—and toggle <strong>v1 &harr; v2</strong> in the header to see which components are impacted:</p>

          ${BEFORE_MCP_DIAGRAM}
          ${AFTER_MCP_DIAGRAM}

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
                <td>Standardizes the <strong>Tool/Data side</strong> over JSON-RPC—moves <code>weather_tool.py</code> &amp; secrets off the client and shares them across LangChain, Raw SDKs, Claude Connectors, and Cursor.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- SUB-STEP 7: Collapsible Deep-Dive FAQ -->
        <div class="mcp-stage hidden" id="mcp-stage-6">
          <div class="faq-header-row">
            <p class="lead">Click any question below to reveal deep-dive answers on <code>client.get_tools()</code>, <code>@tool</code> vs. <code>@mcp.tool()</code>, the Java AI/MCP stack, <strong>MCP Inspector</strong>, and why <strong>Resources &amp; Prompts</strong> exist:</p>
            <button
              type="button"
              class="faq-toggle-all-btn"
              commandfor="mcp-faq-accordion"
              command="--toggle-all"
              aria-expanded="false"
            >
              <span class="expand">Expand all</span>
              <span class="collapse">Collapse all</span>
            </button>
          </div>

          <div class="faq-accordion" id="mcp-faq-accordion" aria-label="MCP and Tool Decorators Frequently Asked Questions">
            <details>
              <summary>
                <span class="faq-q-badge">Q1</span>
                <span>What does <code>await client.get_tools()</code> actually return—raw JSON, or live in-memory objects holding a reference to the MCP client?</span>
              </summary>
              <div class="faq-answer">
                <p>It does <strong>not</strong> return raw JSON! Under the hood, <code>MultiServerMCPClient.get_tools()</code> (from <code>langchain_mcp_adapters</code>) decodes the JSON-RPC response and returns a Python list of live, callable <strong>in-memory proxy objects</strong> (<code>list[StructuredTool]</code>):</p>
                <ol>
                  <li><strong>Fetches JSON metadata over HTTP:</strong> Sends JSON-RPC <code>initialize</code> and <code>tools/list</code> to <code>http://localhost:8000/mcp</code> and receives the raw JSON descriptors (<code>name</code>, <code>description</code>, <code>inputSchema</code>).</li>
                  <li><strong>Wraps each descriptor in a <code>StructuredTool</code>:</strong> Calls <code>convert_mcp_tool_to_langchain_tool(...)</code> to construct an in-memory <code>langchain_core.tools.StructuredTool</code> containing:
                    <ul>
                      <li><code>name</code> &amp; <code>description</code> copied from the MCP server's JSON payload.</li>
                      <li><code>args_schema</code> populated directly from MCP's JSON <code>inputSchema</code> (which <code>llm.bind_tools(tools)</code> later reads to format schemas for Groq, Gemini, or OpenAI).</li>
                      <li><code>coroutine</code>: an <strong>async closure</strong> that captures the MCP client transport / session reference!</li>
                    </ul>
                  </li>
                  <li><strong>Contrast with the raw <code>mcp</code> SDK:</strong> Calling <code>(await session.list_tools()).tools</code> on a raw MCP <code>ClientSession</code> returns passive Pydantic metadata models (<code>mcp.types.Tool</code>—pure metadata, <em>not</em> callable), so with Raw SDKs you call <code>await session.call_tool(name, args)</code> explicitly. <code>client.get_tools()</code> combines both the metadata and the <code>session.call_tool</code> RPC closure into a single callable proxy object.</li>
                </ol>
              </div>
            </details>

            <details>
              <summary>
                <span class="faq-q-badge">Q2</span>
                <span>What is the exact type of <code>tools_by_name[call["name"]]</code> in <code>await tools_by_name[call["name"]].ainvoke(call["args"])</code>, and what happens when <code>.ainvoke()</code> runs?</span>
              </summary>
              <div class="faq-answer">
                <div class="code-wrapper">
                  <div class="code-header"><span>Remote Proxy Invocation in LangChain</span><span>In-Memory Type &amp; Wire Trace</span></div>
                  <pre>tools = <span class="kw">await</span> client.get_tools()               <span class="cmt"># -> list[langchain_core.tools.StructuredTool]</span>
tools_by_name = {t.name: t <span class="kw">for</span> t <span class="kw">in</span> tools}      <span class="cmt"># -> dict[str, StructuredTool]</span>

tool_obj = tools_by_name[call[<span class="str">"name"</span>]]         <span class="cmt"># Exact type: StructuredTool (subclass of BaseTool &amp; Runnable)</span>
observation = <span class="kw">await</span> tool_obj.ainvoke(call[<span class="str">"args"</span>])</pre>
                </div>
                <p>When <code>await tool_obj.ainvoke(call["args"])</code> executes:</p>
                <ol>
                  <li>LangChain validates/forwards <code>call["args"]</code> (e.g., <code>{"city": "Tokyo", "unit": "celsius"}</code>) into <code>tool_obj.coroutine</code>.</li>
                  <li>That async closure uses the underlying MCP <code>ClientSession</code> / Streamable HTTP transport to send an HTTP <code>POST /mcp</code> request with JSON-RPC method <code>"tools/call"</code> to the remote MCP server.</li>
                  <li>It awaits the HTTP JSON-RPC response (<code>CallToolResult</code>), extracts the <code>TextContent</code> / artifact payload, and returns the decoded observation to your ReAct loop (or LangGraph <code>ToolNode</code>).</li>
                </ol>
              </div>
            </details>

            <details>
              <summary>
                <span class="faq-q-badge">Q3</span>
                <span>What does LangChain's <code>@tool</code> decorator do to the Python method we annotate with it?</span>
              </summary>
              <div class="faq-answer">
                <p><code>@tool</code> (<code>from langchain_core.tools import tool</code>) <strong>replaces your plain Python function</strong> with a <strong><code>StructuredTool</code> instance</strong> (<code>type(get_weather)</code> becomes <code>StructuredTool</code>, <em>not</em> <code>function</code>):</p>
                <ul>
                  <li><strong>Introspects signature &amp; docstring:</strong> Uses Python's <code>inspect.signature</code> and type hints (<code>city: str</code>, <code>Literal[...]</code>, default values) plus the docstring (which becomes <code>.description</code>).</li>
                  <li><strong>Auto-generates a Pydantic schema (<code>.args_schema</code>):</strong> Builds the input validation model and JSON Schema so <code>llm.bind_tools([get_weather])</code> can translate it into Groq, Gemini, or OpenAI's provider-specific tool format.</li>
                  <li><strong>Wraps the original function (<code>.func</code>):</strong> Keeps your raw Python function on <code>get_weather.func</code> (or <code>.coroutine</code> if <code>async def</code>) and exposes <code>.invoke({...})</code> / <code>.ainvoke({...})</code>.</li>
                  <li><strong>Key architectural payoff:</strong> Both a <strong>local <code>@tool</code></strong> and a <strong>remote MCP tool from <code>client.get_tools()</code></strong> share the <strong>exact same <code>StructuredTool</code> Python type</strong>—which is why your ReAct dispatch loop and LangGraph's <code>ToolNode(tools)</code> work identically without changing a single line!</li>
                </ul>
              </div>
            </details>

            <details>
              <summary>
                <span class="faq-q-badge">Q4</span>
                <span>What does FastMCP's <code>@mcp.tool()</code> do to the method, and how does it differ from LangChain's <code>@tool</code>?</span>
              </summary>
              <div class="faq-answer">
                <p>Unlike LangChain's <code>@tool</code>, FastMCP's <code>@mcp.tool()</code> is a <strong>server-side registration decorator</strong>—it keeps your Python function as a normal callable function while registering its schema and handler inside the <code>FastMCP</code> server instance (<code>mcp._tool_manager</code>):</p>
                <ul>
                  <li><strong>Precomputes JSON Schema:</strong> Inspects the function's name, docstring, and Python type annotations via Pydantic (<code>FuncMetadata</code>) to build its MCP <code>inputSchema</code>.</li>
                  <li><strong>Registers in <code>mcp._tool_manager</code>:</strong>
                    <ul>
                      <li>On JSON-RPC <strong><code>tools/list</code></strong>: FastMCP serializes every registered tool's <code>name</code>, <code>description</code>, and <code>inputSchema</code> over HTTP.</li>
                      <li>On JSON-RPC <strong><code>tools/call</code></strong>: FastMCP looks up the tool by name in <code>_tool_manager</code>, validates incoming JSON <code>arguments</code> with Pydantic, executes your Python function, and wraps the return value into MCP <code>TextContent</code> JSON-RPC output.</li>
                    </ul>
                  </li>
                  <li><strong>Returns the original Python function unchanged:</strong> Calling <code>get_weather("Tokyo")</code> directly inside server code still behaves like a regular Python function.</li>
                </ul>

                <table>
                  <thead>
                    <tr>
                      <th>Mechanism</th>
                      <th>What It Returns / Produces</th>
                      <th>Where It Lives</th>
                      <th>What Happens When Invoked</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong><code>@tool</code></strong> <em>(LangChain)</em></td>
                      <td>Replaces <code>def fn</code> with a <strong><code>StructuredTool</code></strong> object</td>
                      <td>In-process (Agent)</td>
                      <td>Validates args with Pydantic &amp; calls local <code>fn(**args)</code> in memory</td>
                    </tr>
                    <tr>
                      <td><strong><code>@mcp.tool()</code></strong> <em>(FastMCP)</em></td>
                      <td>Registers <code>fn</code> + JSON Schema in <code>mcp._tool_manager</code>; returns plain <code>fn</code></td>
                      <td>Remote <strong>MCP Server</strong></td>
                      <td>Invoked by FastMCP router when HTTP <code>POST /mcp</code> (<code>tools/call</code>) arrives</td>
                    </tr>
                    <tr>
                      <td><strong><code>await client.get_tools()</code></strong></td>
                      <td><code>list[StructuredTool]</code>, each holding an async MCP RPC closure</td>
                      <td>In-process (MCP Client)</td>
                      <td><code>.ainvoke(args)</code> sends JSON-RPC <code>tools/call</code> over HTTP to FastMCP</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </details>

            <details>
              <summary>
                <span class="faq-q-badge">Q5</span>
                <span>Is everything we built in Python doable in Java? Does LangChain have a Java library?</span>
              </summary>
              <div class="faq-answer">
                <p><strong>Yes—100% of this stack exists in Java today</strong>, and because MCP runs over HTTP JSON-RPC, Java and Python services interoperate directly:</p>
                <ul>
                  <li><strong>LangChain in Java:</strong> LangChain Inc. officially maintains Python (<code>langchain</code>) and TypeScript/JS (<code>@langchain/core</code>). In Java, the community-standard equivalents are <strong>LangChain4j</strong> (<code>dev.langchain4j</code>, works in plain Java, Quarkus, and Spring Boot) and <strong>Spring AI</strong> (<code>org.springframework.ai</code>).</li>
                  <li><strong>Polyglot Enterprise Pattern:</strong> Keep existing Spring Boot microservices in Java and expose their actions via Spring AI's MCP Server starter—then consume that HTTP endpoint from Python LangGraph agents, Java LangChain4j agents, Claude Connectors, or Cursor interchangeably.</li>
                </ul>

                <table>
                  <thead>
                    <tr>
                      <th>Workbench Layer</th>
                      <th>Python Stack</th>
                      <th>Java Equivalent</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>1. Raw Provider SDKs</strong></td>
                      <td><code>openai</code>, <code>google-genai</code>, <code>groq</code></td>
                      <td>Official <code>openai-java</code>, <code>google-genai</code> (Java), and OpenAI-compatible client for Groq</td>
                    </tr>
                    <tr>
                      <td><strong>2. Unified <code>@tool</code> &amp; Binding</strong></td>
                      <td>LangChain <code>@tool</code> + <code>.bind_tools()</code></td>
                      <td><strong>LangChain4j</strong> <code>@Tool</code> + <code>AiServices</code> <em>(or <strong>Spring AI</strong> <code>@Tool</code> + <code>ChatClient</code>)</em> via reflection + Jackson</td>
                    </tr>
                    <tr>
                      <td><strong>3. RAG &amp; Qdrant</strong></td>
                      <td>LangChain LCEL + <code>qdrant-client</code></td>
                      <td><strong>LangChain4j</strong> <code>EmbeddingStoreContentRetriever</code> + <code>langchain4j-qdrant</code> / <code>io.qdrant:client</code></td>
                    </tr>
                    <tr>
                      <td><strong>4. Graph State Machines</strong></td>
                      <td><strong>LangGraph</strong> (<code>StateGraph</code>)</td>
                      <td><strong>LangGraph4j</strong> (<code>org.bsc.langgraph4j</code>): <code>StateGraph&lt;AgentState&gt;</code>, <code>addConditionalEdges</code>, JDBC checkpoints</td>
                    </tr>
                    <tr>
                      <td><strong>5. HTTP MCP Server</strong></td>
                      <td><code>FastMCP</code> (<code>@mcp.tool()</code>)</td>
                      <td><strong>Official Java MCP SDK</strong> (<code>io.modelcontextprotocol.sdk:mcp</code>) + <strong>Spring AI MCP Server Starter</strong></td>
                    </tr>
                    <tr>
                      <td><strong>6. HTTP MCP Client</strong></td>
                      <td><code>MultiServerMCPClient.get_tools()</code></td>
                      <td><strong>LangChain4j MCP</strong> (<code>langchain4j-mcp</code>): <code>DefaultMcpClient</code> + <code>McpToolProvider</code></td>
                    </tr>
                  </tbody>
                </table>

                <div class="code-wrapper" style="margin-bottom: 0;">
                  <div class="code-header"><span>LangChain4jMcpExample.java — Java Equivalent of MultiServerMCPClient</span><span>Java + MCP</span></div>
                  <pre>McpClient mcpClient = <span class="kw">new</span> DefaultMcpClient.Builder()
    .transport(<span class="kw">new</span> HttpMcpTransport.Builder().sseUrl(<span class="str">"http://localhost:8000/mcp"</span>).build())
    .build();

McpToolProvider toolProvider = McpToolProvider.builder()
    .mcpClients(List.of(mcpClient))
    .build();

WeatherAssistant agent = AiServices.builder(WeatherAssistant.<span class="kw">class</span>)
    .chatLanguageModel(chatModel) <span class="cmt">// OpenAI, Gemini, Bedrock, etc.</span>
    .toolProvider(toolProvider)   <span class="cmt">// Dynamically discovers &amp; invokes tools over MCP!</span>
    .build();</pre>
                </div>
              </div>
            </details>

            <details>
              <summary>
                <span class="faq-q-badge">Q6</span>
                <span>What is MCP Inspector, and how does it help debug an MCP server?</span>
              </summary>
              <div class="faq-answer">
                <p><strong>MCP Inspector</strong> (<code>@modelcontextprotocol/inspector</code>) is the official interactive browser dashboard for testing MCP servers—think of it as <strong>"Postman / Swagger UI for MCP."</strong> It lets you test your server in isolation <em>without</em> an LLM, model API keys, Claude Desktop, or agent code:</p>
                <ul>
                  <li><strong>Interactive Tabs for Every Primitive:</strong> Renders auto-generated forms from your JSON <code>inputSchema</code> to execute <strong>Tools</strong> (<code>tools/call</code>), browse <strong>Resources</strong> (<code>weather://cities</code>), preview <strong>Prompts</strong> (<code>compare_walk_prompt</code>), and inspect live <strong>JSON-RPC 2.0 wire logs</strong>.</li>
                  <li><strong>Architecture:</strong> Spins up a local React Web UI (typically <code>http://localhost:6274</code>) paired with a lightweight local MCP Proxy (<code>localhost:6277</code>) that bridges browser requests to <code>Streamable HTTP</code>, <code>SSE</code>, or <code>stdio</code> servers.</li>
                  <li><strong>Isolates Server Bugs vs. LLM Prompt Bugs:</strong> If a tool works cleanly in MCP Inspector, your server contract is solid and any failure is on the LLM/prompt side; if the schema or call fails in MCP Inspector, fix the server's <code>@mcp.tool()</code> definition first.</li>
                </ul>

                <div class="code-wrapper" style="margin-bottom: 0;">
                  <div class="code-header"><span>Testing weather_mcp_server.py with MCP Inspector</span><span>CLI Commands</span></div>
                  <pre><span class="cmt"># Option A: Inspect your running Streamable HTTP server (http://localhost:8000/mcp)</span>
python weather_mcp_server.py          <span class="cmt"># Terminal 1</span>
npx @modelcontextprotocol/inspector   <span class="cmt"># Terminal 2 -> choose "Streamable HTTP" &amp; http://localhost:8000/mcp</span>

<span class="cmt"># Option B: FastMCP's built-in dev shortcut (stdio)</span>
mcp dev weather_mcp_server.py</pre>
                </div>
              </div>
            </details>

            <details>
              <summary>
                <span class="faq-q-badge">Q7</span>
                <span>What is the use of MCP Resources (<code>@mcp.resource</code>) and Prompts (<code>@mcp.prompt</code>)—why do we need them when we already have Tools?</span>
              </summary>
              <div class="faq-answer">
                <p>At first glance it feels like everything could just be a <code>@mcp.tool()</code> returning text—but MCP separates the 3 primitives by <strong>who controls the trigger</strong>, <strong>token/latency cost</strong>, and <strong>host UI behavior</strong>:</p>

                <table>
                  <thead>
                    <tr>
                      <th>Primitive</th>
                      <th>Who Triggers It?</th>
                      <th>REST / UI Analogy</th>
                      <th>Side Effects?</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td><strong>Tools</strong> (<code>@mcp.tool</code>)</td>
                      <td><strong>Model-controlled</strong> <em>(LLM decides mid-loop)</em></td>
                      <td><code>POST</code> / RPC function call</td>
                      <td>Yes (queries APIs, mutates state)</td>
                    </tr>
                    <tr>
                      <td><strong>Resources</strong> (<code>@mcp.resource</code>)</td>
                      <td><strong>App / User-controlled</strong> <em>(attached up front)</em></td>
                      <td><code>GET</code> / URI (<code>db://schema</code>) + <code>@</code>-mentions</td>
                      <td><strong>Never</strong> (strictly read-only data)</td>
                    </tr>
                    <tr>
                      <td><strong>Prompts</strong> (<code>@mcp.prompt</code>)</td>
                      <td><strong>User-controlled</strong> <em>(picked from menu)</em></td>
                      <td><code>/slash-commands</code> &amp; team runbooks</td>
                      <td>No (returns templated messages)</td>
                    </tr>
                  </tbody>
                </table>

                <ul>
                  <li><strong>Why Resources beat Tools for reference data:</strong>
                    <ol>
                      <li><em>Saves an entire LLM round-trip:</em> Attaching <code>weather://cities</code> or <code>db://schema/orders</code> into Turn 1 avoids paying for Turn 1 ("call <code>get_schema()</code>") + Turn 2 ("now write the query").</li>
                      <li><em>Prevents <code>bind_tools()</code> token bloat:</em> Every tool schema is sent to the LLM on every turn (accuracy drops past ~20–30 tools). Hundreds of files, logs, or schemas can live as passive Resource URIs without cluttering the LLM's tool list, plus clients can subscribe to live updates (<code>resources/subscribe</code>).</li>
                    </ol>
                  </li>
                  <li><strong>Why Prompts belong on the MCP server:</strong>
                    <ol>
                      <li><em>Domain experts bundle runbooks with their tools:</em> The team shipping a Datadog or Postgres MCP server knows the exact instructions and resource attachments needed for workflows like <code>/triage_outage</code> or <code>/compare_walk_prompt</code>.</li>
                      <li><em>Auto-populates <code>/slash-commands</code> in Claude &amp; IDEs:</em> Hosts expose <code>@mcp.prompt()</code> templates directly in their <code>/</code> command picker—and updating a prompt on the server upgrades every client instantly.</li>
                    </ol>
                  </li>
                </ul>
              </div>
            </details>
          </div>
        </div>
      </div>
    `,
  });
})();
