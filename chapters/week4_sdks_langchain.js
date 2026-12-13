window.COHORT_CHAPTERS.push({
  id: "week4-sdks-langchain",
  weekLabel: "Week 4 • Session 6",
  title: "2. Raw SDKs vs. LangChain",
  subtitle: "Why @tool & bind_tools() beat 3 raw SDKs",
  html: `
    <div class="card">
      <div class="card-top">
        <span class="badge badge-problem">Week 4 • Session 6: Why LangChain Exists Before MCP</span>
      </div>
      <h2>Raw Provider SDKs vs. LangChain's Unified Tool Interface</h2>
      <p class="lead">Before even reaching MCP, each LLM vendor (<strong>Groq</strong>, <strong>Google Gemini</strong>, <strong>OpenAI</strong>) forces a completely different JSON schema structure and response parser in its native SDK. Compare the 3 native SDKs against LangChain's unified abstraction.</p>

      <div class="toolbar">
        <div class="tab-group">
          <button class="tab-btn active" onclick="selectSubTab('sdk', 0, this)">1. Raw Groq SDK</button>
          <button class="tab-btn" onclick="selectSubTab('sdk', 1, this)">2. Raw Gemini SDK</button>
          <button class="tab-btn" onclick="selectSubTab('sdk', 2, this)">3. Raw OpenAI SDK</button>
          <button class="tab-btn" onclick="selectSubTab('sdk', 3, this)">4. Unified LangChain Solution</button>
        </div>
      </div>

      <div class="code-wrapper" id="sdk-0">
        <div class="code-header">
          <span>raw_groq_sdk.py — Manual OpenAI-style dict schema + json.loads()</span>
          <span>Native Groq SDK</span>
        </div>
        <pre><span class="kw">import</span> json
<span class="kw">from</span> groq <span class="kw">import</span> Groq

client = Groq()

<span class="cmt-warn"># PAIN 1: Hand-written nested JSON schema (no type-hint inspection)</span>
groq_tools = [{
    <span class="str">"type"</span>: <span class="str">"function"</span>,
    <span class="str">"function"</span>: {
        <span class="str">"name"</span>: <span class="str">"get_weather"</span>,
        <span class="str">"description"</span>: <span class="str">"Fetch raw weather metrics for a city"</span>,
        <span class="str">"parameters"</span>: {
            <span class="str">"type"</span>: <span class="str">"object"</span>,
            <span class="str">"properties"</span>: {<span class="str">"city"</span>: {<span class="str">"type"</span>: <span class="str">"string"</span>}},
            <span class="str">"required"</span>: [<span class="str">"city"</span>]
        }
    }
}]

res = client.chat.completions.create(
    model=<span class="str">"llama-3.3-70b-versatile"</span>,
    messages=[{<span class="str">"role"</span>: <span class="str">"user"</span>, <span class="str">"content"</span>: <span class="str">"Weather in Tokyo?"</span>}],
    tools=groq_tools
)

<span class="cmt-warn"># PAIN 2: Groq-specific path -> choices[0].message.tool_calls + json.loads(arguments)</span>
call = res.choices[0].message.tool_calls[0]
args = json.loads(call.function.arguments)
print(call.function.name, args)</pre>
      </div>

      <div class="code-wrapper hidden" id="sdk-1">
        <div class="code-header">
          <span>raw_gemini_sdk.py — Different Schema classes + function_calls extraction</span>
          <span>Native Google GenAI SDK</span>
        </div>
        <pre><span class="kw">from</span> google <span class="kw">import</span> genai
<span class="kw">from</span> google.genai <span class="kw">import</span> types

client = genai.Client()

<span class="cmt-warn"># PAIN 1: Completely different SDK classes (types.Tool, FunctionDeclaration, types.Schema)</span>
gemini_tools = [types.Tool(function_declarations=[
    types.FunctionDeclaration(
        name=<span class="str">"get_weather"</span>,
        description=<span class="str">"Fetch raw weather metrics for a city"</span>,
        parameters=types.Schema(
            type=<span class="str">"OBJECT"</span>,
            properties={<span class="str">"city"</span>: types.Schema(type=<span class="str">"STRING"</span>)},
            required=[<span class="str">"city"</span>]
        )
    )
])]

res = client.models.generate_content(
    model=<span class="str">"gemini-2.5-flash"</span>,
    contents=<span class="str">"Weather in Tokyo?"</span>,
    config=types.GenerateContentConfig(tools=gemini_tools)
)

<span class="cmt-warn"># PAIN 2: Gemini-specific path -> res.function_calls[0].args (already a dict, not JSON str)</span>
call = res.function_calls[0]
print(call.name, call.args)</pre>
      </div>

      <div class="code-wrapper hidden" id="sdk-2">
        <div class="code-header">
          <span>raw_openai_sdk.py — Another SDK client, message format, and tool-response payload</span>
          <span>Native OpenAI SDK</span>
        </div>
        <pre><span class="kw">import</span> json
<span class="kw">from</span> openai <span class="kw">import</span> OpenAI

client = OpenAI()

<span class="cmt-warn"># PAIN 1: Duplicate schema boilerplate across every provider SDK</span>
openai_tools = [{
    <span class="str">"type"</span>: <span class="str">"function"</span>,
    <span class="str">"function"</span>: {
        <span class="str">"name"</span>: <span class="str">"get_weather"</span>,
        <span class="str">"description"</span>: <span class="str">"Fetch raw weather metrics for a city"</span>,
        <span class="str">"parameters"</span>: {
            <span class="str">"type"</span>: <span class="str">"object"</span>,
            <span class="str">"properties"</span>: {<span class="str">"city"</span>: {<span class="str">"type"</span>: <span class="str">"string"</span>}},
            <span class="str">"required"</span>: [<span class="str">"city"</span>]
        }
    }
}]

messages = [{<span class="str">"role"</span>: <span class="str">"user"</span>, <span class="str">"content"</span>: <span class="str">"Weather in Tokyo?"</span>}]
res = client.chat.completions.create(model=<span class="str">"gpt-4o"</span>, messages=messages, tools=openai_tools)

<span class="cmt-warn"># PAIN 2: Returning tool output requires provider-specific role="tool" + tool_call_id dict</span>
msg = res.choices[0].message
messages.append(msg)
messages.append({<span class="str">"role"</span>: <span class="str">"tool"</span>, <span class="str">"tool_call_id"</span>: msg.tool_calls[0].id, <span class="str">"content"</span>: <span class="str">'{"temp_f": 66}'</span>})</pre>
      </div>

      <div class="code-wrapper hidden" id="sdk-3">
        <div class="code-header">
          <span>unified_langchain.py — One @tool, one bind_tools(), one tool_calls interface</span>
          <span>LangChain Benefit</span>
        </div>
        <pre><span class="kw">from</span> langchain_core.tools <span class="kw">import</span> tool
<span class="kw">from</span> langchain_groq <span class="kw">import</span> ChatGroq
<span class="kw">from</span> langchain_google_genai <span class="kw">import</span> ChatGoogleGenerativeAI
<span class="kw">from</span> langchain_openai <span class="kw">import</span> ChatOpenAI

<span class="cmt-good"># BENEFIT 1: Write the Python function ONCE; @tool auto-builds the Pydantic/JSON schema</span>
<span class="dec">@tool</span>
<span class="kw">def</span> <span class="fn">get_weather</span>(city: str) -> dict:
    <span class="str">"""Fetch raw weather metrics for a city."""</span>
    <span class="kw">return</span> {<span class="str">"city"</span>: city, <span class="str">"temp_f"</span>: 66}

<span class="cmt-good"># BENEFIT 2: Swap any model with 1 line — bind_tools() translates schemas automatically</span>
models = [
    ChatGroq(model=<span class="str">"llama-3.3-70b-versatile"</span>),
    ChatGoogleGenerativeAI(model=<span class="str">"gemini-2.5-flash"</span>),
    ChatOpenAI(model=<span class="str">"gpt-4o"</span>),
]

<span class="kw">for</span> model <span class="kw">in</span> models:
    llm_with_tools = model.bind_tools([get_weather])
    ai_msg = llm_with_tools.invoke(<span class="str">"Weather in Tokyo?"</span>)
    <span class="cmt-good"># BENEFIT 3: Standardized ai_msg.tool_calls list across ALL providers!</span>
    print(type(model).__name__, <span class="str">"->"</span>, ai_msg.tool_calls)</pre>
      </div>

      <div class="callout callout-info">
        <strong>How LangChain &amp; MCP Complement Each Other:</strong><br />
        &bull; <strong>LangChain</strong> standardizes the <em>Model/LLM side</em> (one <code>bind_tools()</code> and <code>ai_msg.tool_calls</code> API across Groq, Gemini, and OpenAI).<br />
        &bull; <strong>MCP</strong> standardizes the <em>Tool/Server side</em> (hosting tools over HTTP/stdio so any framework or IDE—LangChain, raw SDKs, Claude Desktop, Cursor—can discover and call them).
      </div>
    </div>
  `
});
