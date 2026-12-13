# Prompt for Google Antigravity IDE

Paste this into Antigravity IDE's agent chat after opening the extracted `ai-engineering-cohort-workbench` folder:

> Initialize a new Git repository in this workspace, make an initial commit on `main` with all starter files, and verify that `index.html` renders all 4 cohort chapters cleanly.
>
> Going forward, whenever I ask to add a new bootcamp chapter (such as Multi-Agent LangGraph, AWS Bedrock Deployment, Context Engineering, or vLLM Inference), follow the modular plugin architecture in `chapters/` by creating a new `chapters/<topic>.js` file that pushes onto `window.COHORT_CHAPTERS` and registering its `<script>` tag in `index.html`—without rewriting existing chapter files or `styles.css`.
