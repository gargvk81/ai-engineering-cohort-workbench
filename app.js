let currentVersion = 1;
let activeChapterIndex = 0;

function ensurePopoverSupport() {
  if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
    const polyfill = document.createElement("script");
    polyfill.src = "https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js";
    document.head.appendChild(polyfill);
  }
}

function updateActiveChapterLabel(chapters, index) {
  const label = document.getElementById("active-chapter-label");
  if (!label) return;
  const active = chapters[index];
  label.textContent = active ? `Chapters: ${active.title}` : "Chapters";
}

function initWorkbench() {
  ensurePopoverSupport();

  const chapters = window.COHORT_CHAPTERS || [];
  const bar = document.getElementById("chapter-bar");
  const viewport = document.getElementById("chapter-viewport");
  const countEl = document.getElementById("chapter-menu-count");
  const menu = document.getElementById("chapter-menu");
  const menuBtn = document.getElementById("chapter-menu-btn");

  bar.innerHTML = "";
  viewport.innerHTML = "";

  if (countEl) {
    countEl.textContent = `${chapters.length} ${chapters.length === 1 ? "module" : "modules"}`;
  }

  chapters.forEach((chap, idx) => {
    const isDefault = idx === chapters.length - 1;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "chap-btn" + (isDefault ? " active" : "");
    if (isDefault) btn.setAttribute("aria-current", "page");
    btn.onclick = () => selectChapter(idx);
    btn.innerHTML = `
      <span class="chap-week">${chap.weekLabel}</span>
      <span class="chap-name">${chap.title}</span>
      <span class="chap-desc">${chap.subtitle}</span>
    `;
    bar.appendChild(btn);

    const section = document.createElement("section");
    section.className = "chapter-panel" + (isDefault ? "" : " hidden");
    section.id = `chap-${idx}`;
    section.innerHTML = chap.html;
    viewport.appendChild(section);
  });

  if (menu && menuBtn) {
    menu.addEventListener("toggle", (event) => {
      menuBtn.setAttribute("aria-expanded", String(event.newState === "open"));
    });
  }

  activeChapterIndex = Math.max(0, chapters.length - 1);
  updateActiveChapterLabel(chapters, activeChapterIndex);
  applyVersionVisibility();
}

function selectChapter(index) {
  const chapters = window.COHORT_CHAPTERS || [];
  activeChapterIndex = index;
  document.querySelectorAll(".chap-btn").forEach((btn, i) => {
    const isActive = i === index;
    btn.classList.toggle("active", isActive);
    if (isActive) {
      btn.setAttribute("aria-current", "page");
    } else {
      btn.removeAttribute("aria-current");
    }
  });
  document.querySelectorAll(".chapter-panel").forEach((panel, i) => {
    panel.classList.toggle("hidden", i !== index);
  });
  updateActiveChapterLabel(chapters, index);

  const menu = document.getElementById("chapter-menu");
  if (menu && typeof menu.hidePopover === "function" && menu.matches(":popover-open")) {
    menu.hidePopover();
  }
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
