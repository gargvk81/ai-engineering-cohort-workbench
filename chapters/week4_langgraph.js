window.COHORT_CHAPTERS.push({
  id: "week4-langgraph",
  weekLabel: "Week 4 • Session 7",
  title: "3. LangGraph State Machines",
  subtitle: "StateGraph, ToolNode & ReAct loops",
  html: `
    <div class="card">
      <div class="card-top">
        <span class="badge badge-purple">Week 4 • Session 7: Agent Orchestration with LangGraph</span>
      </div>
      <h2>Replacing Manual <code>while True:</code> Loops with a LangGraph <code>StateGraph</code></h2>
      <p class="lead">In production, raw <code>while True:</code> loops lack state persistence, human-in-the-loop interrupts, streaming, and cycle limits. <strong>LangGraph</strong> models your ReAct loop as an explicit directed graph of <strong>Nodes</strong> and <strong>Conditional Edges</strong>.</p>

      <div class="grid-2">
        <div class="mini-card">
          <h3>Graph Topology</h3>
          <pre style="padding: 6px 0; background: transparent; font-size: 0.82rem;">START
  &darr;
[ agent_node ]  &larr; invokes LLM with tools
  &darr;
&lt; tools_condition &gt;
  |-- has tool_calls &rarr; [ tools_node ] --+
  |                                      |
  +&lt;--- loops back with ToolMessage -----+
  |
  +-- no tool_calls &rarr; END (Final Answer)</pre>
        </div>
        <div class="mini-card">
          <h3>Why Use LangGraph Over Raw Loops?</h3>
          <ul style="margin: 6px 0 0; padding-left: 18px; color: #cbd5e1; font-size: 0.86rem;">
            <li><strong>Typed Shared State:</strong> <code>MessagesState</code> appends messages automatically via <code>add_messages</code>.</li>
            <li><strong>Prebuilt <code>ToolNode</code>:</strong> Executes multiple parallel tool calls (e.g., Tokyo + Mumbai in one turn) automatically.</li>
            <li><strong>Checkpointing &amp; HITL:</strong> Pause before risky tools (e.g., sending email/payments) and resume from Postgres/Redis.</li>
            <li><strong>MCP Ready:</strong> Pass <code>await mcp_client.get_tools()</code> straight into <code>ToolNode(tools)</code>!</li>
          </ul>
        </div>
      </div>

      <div class="code-wrapper">
        <div class="code-header">
          <span>langgraph_mcp_react.py — Production LangGraph ReAct Graph wired to HTTP MCP</span>
          <span>Session 7 + Session 12</span>
        </div>
        <pre><span class="kw">import</span> asyncio
<span class="kw">from</span> langgraph.graph <span class="kw">import</span> StateGraph, MessagesState, START, END
<span class="kw">from</span> langgraph.prebuilt <span class="kw">import</span> ToolNode, tools_condition
<span class="kw">from</span> langchain_mcp_adapters.client <span class="kw">import</span> MultiServerMCPClient
<span class="kw">from</span> langchain_groq <span class="kw">import</span> ChatGroq

<span class="kw">async def</span> <span class="fn">main</span>():
    <span class="cmt-good"># 1. Connect to remote HTTP MCP server (zero local tool code)</span>
    mcp_client = MultiServerMCPClient({
        <span class="str">"weather"</span>: {<span class="str">"url"</span>: <span class="str">"http://localhost:8000/mcp"</span>, <span class="str">"transport"</span>: <span class="str">"streamable_http"</span>}
    })
    tools = <span class="kw">await</span> mcp_client.get_tools()

    llm = ChatGroq(model=<span class="str">"llama-3.3-70b-versatile"</span>).bind_tools(tools)

    <span class="cmt-good"># 2. Define Graph Node: calls the LLM on current conversation state</span>
    <span class="kw">async def</span> <span class="fn">agent_node</span>(state: MessagesState):
        response = <span class="kw">await</span> llm.ainvoke(state[<span class="str">"messages"</span>])
        <span class="kw">return</span> {<span class="str">"messages"</span>: [response]}

    <span class="cmt-good"># 3. Assemble StateGraph with conditional ReAct cycle</span>
    builder = StateGraph(MessagesState)
    builder.add_node(<span class="str">"agent"</span>, agent_node)
    builder.add_node(<span class="str">"tools"</span>, ToolNode(tools))  <span class="cmt"># Dispatches tool calls over HTTP MCP!</span>

    builder.add_edge(START, <span class="str">"agent"</span>)
    builder.add_conditional_edges(<span class="str">"agent"</span>, tools_condition)  <span class="cmt"># Routes to "tools" or END</span>
    builder.add_edge(<span class="str">"tools"</span>, <span class="str">"agent"</span>)  <span class="cmt"># Loops observations back to agent</span>

    graph = builder.compile()

    result = <span class="kw">await</span> graph.ainvoke({
        <span class="str">"messages"</span>: [(<span class="str">"user"</span>, <span class="str">"Compare weather in Tokyo and Mumbai in celsius. Which is better for a walk?"</span>)]
    })
    print(result[<span class="str">"messages"</span>][-1].content)

asyncio.run(main())</pre>
      </div>
    </div>
  `
});
