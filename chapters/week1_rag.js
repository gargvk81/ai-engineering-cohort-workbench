window.COHORT_CHAPTERS.push({
  id: "week1-rag",
  weekLabel: "Weeks 1–3 • Sessions 1–5",
  title: "1. Foundations & RAG",
  subtitle: "Groq API, Qdrant Vector DB, LCEL & Chunking",
  html: `
    <div class="card">
      <div class="card-top">
        <span class="badge badge-info">Weeks 1–3 • Sessions 1–5 (Python, Groq, Qdrant &amp; LangChain RAG)</span>
      </div>
      <h2>Cohort Roadmap &amp; RAG Pipeline Foundation</h2>
      <p class="lead">Before building autonomous agents and MCP servers, the bootcamp establishes deterministic retrieval pipelines using <strong>Groq</strong>, <strong>Qdrant</strong>, <strong>Docling</strong>, and <strong>LangChain LCEL</strong>.</p>

      <table>
        <thead>
          <tr>
            <th>Cohort Phase</th>
            <th>Sessions &amp; Topics</th>
            <th>Core Stack &amp; Deliverable</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Week 1–2</strong><br/>Foundations &amp; Vectors</td>
            <td>Session 1–3: Python OOP, Groq API, Tokenization, Embeddings, Cosine Similarity, Qdrant Vector DB</td>
            <td>Streamlit + Groq App; Semantic Search over Qdrant collections</td>
          </tr>
          <tr>
            <td><strong>Week 3</strong><br/>RAG Engineering</td>
            <td>Session 4–5: LangChain LCEL, Docling Parsing, Hierarchical Chunking, Hybrid &amp; SQL/Graph RAG</td>
            <td>Production RAG Q&amp;A Pipeline with Smart Chunking</td>
          </tr>
          <tr>
            <td><strong>Week 4–5</strong><br/>Agentic AI &amp; LangGraph</td>
            <td>Session 6–9: Tool Calling, ReAct Loop, LangGraph StateGraph, Conditional Routing, Memory</td>
            <td>Multi-step Tool-Calling &amp; Self-Correcting Agents</td>
          </tr>
          <tr>
            <td><strong>Week 6</strong><br/>Multimodal &amp; AWS</td>
            <td>Session 10–11: Vision Transformers, Multimodal RAG, AWS Bedrock &amp; AgentCore Deployment</td>
            <td>Cloud-deployed Multimodal Agent</td>
          </tr>
          <tr>
            <td><strong>Week 7</strong><br/>MCP &amp; Context Eng.</td>
            <td>Session 12–13: Model Context Protocol (Servers, Clients, Tools/Resources/Prompts), Context Harness</td>
            <td>Decoupled Streamable HTTP MCP Server &amp; Clients</td>
          </tr>
          <tr>
            <td><strong>Weeks 8–11</strong><br/>Fine-Tuning, Voice &amp; Scale</td>
            <td>Session 14–21: LoRA/QLoRA, OWASP AI Security, Semantic Caching, Real-Time Voice (&lt;800ms), vLLM</td>
            <td>Production Capstone &amp; vLLM Inference Router</td>
          </tr>
        </tbody>
      </table>

      <div class="code-wrapper">
        <div class="code-header">
          <span>week3_rag_lcel.py — LangChain Expression Language (LCEL) RAG Pattern</span>
          <span>Session 4</span>
        </div>
        <pre><span class="kw">from</span> langchain_core.prompts <span class="kw">import</span> ChatPromptTemplate
<span class="kw">from</span> langchain_core.output_parsers <span class="kw">import</span> StrOutputParser
<span class="kw">from</span> langchain_core.runnables <span class="kw">import</span> RunnablePassthrough
<span class="kw">from</span> langchain_groq <span class="kw">import</span> ChatGroq

<span class="cmt"># LCEL pipes retriever -> prompt -> LLM -> parser in a single declarative chain</span>
prompt = ChatPromptTemplate.from_template(
    <span class="str">"Answer using ONLY this context:\n{context}\n\nQuestion: {question}"</span>
)
llm = ChatGroq(model=<span class="str">"llama-3.3-70b-versatile"</span>)

<span class="kw">def</span> <span class="fn">build_rag_chain</span>(qdrant_retriever):
    <span class="kw">return</span> (
        {<span class="str">"context"</span>: qdrant_retriever, <span class="str">"question"</span>: RunnablePassthrough()}
        | prompt
        | llm
        | StrOutputParser()
    )</pre>
      </div>
    </div>
  `
});
