let currentVersion = 1;
let activeChapterIndex = 0;

function initWorkbench() {
  const chapters = window.COHORT_CHAPTERS || [];
  const bar = document.getElementById("chapter-bar");
  const viewport = document.getElementById("chapter-viewport");

  bar.innerHTML = "";
  viewport.innerHTML = "";

  chapters.forEach((chap, idx) => {
    const btn = document.createElement("button");
    btn.className = "chap-btn" + (idx === chapters.length - 1 ? " active" : "");
    btn.onclick = () => selectChapter(idx);
    btn.innerHTML = `
      <span class="chap-week">${chap.weekLabel}</span>
      <span class="chap-name">${chap.title}</span>
      <span class="chap-desc">${chap.subtitle}</span>
    `;
    bar.appendChild(btn);

    const section = document.createElement("section");
    section.className = "chapter-panel" + (idx === chapters.length - 1 ? "" : " hidden");
    section.id = `chap-${idx}`;
    section.innerHTML = chap.html;
    viewport.appendChild(section);
  });

  activeChapterIndex = Math.max(0, chapters.length - 1);
  applyVersionVisibility();
}

function selectChapter(index) {
  activeChapterIndex = index;
  document.querySelectorAll(".chap-btn").forEach((btn, i) => {
    btn.classList.toggle("active", i === index);
  });
  document.querySelectorAll(".chapter-panel").forEach((panel, i) => {
    panel.classList.toggle("hidden", i !== index);
  });
}

function goToMcpStep(index) {
  document.querySelectorAll(".sub-step-btn").forEach((btn, i) => {
    btn.classList.toggle("active", i === index);
  });
  document.querySelectorAll(".mcp-stage").forEach((stage, i) => {
    stage.classList.toggle("hidden", i !== index);
  });
}

function setVersion(ver) {
  currentVersion = ver;
  document.getElementById("ver-btn-1").classList.toggle("active", ver === 1);
  document.getElementById("ver-btn-2").classList.toggle("active", ver === 2);
  applyVersionVisibility();
}

function applyVersionVisibility() {
  document.querySelectorAll(".v1-code").forEach((el) => {
    el.classList.toggle("hidden", currentVersion !== 1);
  });
  document.querySelectorAll(".v2-code").forEach((el) => {
    el.classList.toggle("hidden", currentVersion !== 2);
  });
}

function selectSubTab(prefix, index, clickedBtn) {
  const siblings = clickedBtn.parentElement.querySelectorAll(".tab-btn");
  siblings.forEach((btn) => btn.classList.remove("active"));
  clickedBtn.classList.add("active");

  let i = 0;
  while (true) {
    const el = document.getElementById(`${prefix}-${i}`);
    if (!el) break;
    el.classList.toggle("hidden", i !== index);
    i++;
  }
}

function toggleComments() {
  document.body.classList.toggle("hide-comments");
}

document.addEventListener("DOMContentLoaded", initWorkbench);
