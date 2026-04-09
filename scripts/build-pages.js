const fs = require("fs");
const path = require("path");
const vulnerabilities = require("../src/data/vulnerabilities");

const rootDir = path.join(__dirname, "..");
const outDir = path.join(rootDir, "docs");

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function cleanDir(dirPath) {
  fs.rmSync(dirPath, { recursive: true, force: true });
  ensureDir(dirPath);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function codeBlock(code, language, highlights) {
  const active = new Set(highlights || []);
  return `
    <div class="code-block" data-language="${escapeHtml(language || "text")}">
      ${code.split("\n").map((line, index) => {
        const lineNumber = index + 1;
        const classes = active.has(lineNumber) ? "code-line is-highlighted" : "code-line";
        return `<div class="${classes}"><span class="line-no">${lineNumber}</span><code>${escapeHtml(line || " ")}</code></div>`;
      }).join("")}
    </div>
  `;
}

function sidebar(currentSlug) {
  return `
    <aside class="sidebar">
      <div class="brand">
        <p class="eyebrow">Security Lab Docs</p>
        <h1>21 Vulnerabilities</h1>
        <p class="muted">Static mobile-friendly docs for GitHub Pages.</p>
      </div>
      <nav class="sidebar-nav">
        <a class="topic-link ${currentSlug === "" ? "is-active" : ""}" href="./index.html">
          <span class="topic-index">00</span>
          <span>Home</span>
        </a>
        ${vulnerabilities.map((item, index) => `
          <a class="topic-link ${currentSlug === item.slug ? "is-active" : ""}" href="./${item.slug}.html">
            <span class="topic-index">${String(index + 1).padStart(2, "0")}</span>
            <span>${escapeHtml(item.title)}</span>
          </a>
        `).join("")}
      </nav>
    </aside>
  `;
}

function mobileNav(currentSlug) {
  return `
    <details class="mobile-nav">
      <summary>Open Vulnerability List</summary>
      <div class="mobile-nav-panel">
        ${sidebar(currentSlug)}
      </div>
    </details>
  `;
}

function shell(currentSlug, title, content) {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${escapeHtml(title)}</title>
    <link rel="stylesheet" href="./styles.css" />
  </head>
  <body>
    <div class="app-shell">
      ${sidebar(currentSlug)}
      <main class="content">
        ${mobileNav(currentSlug)}
        ${content}
      </main>
    </div>
  </body>
</html>`;
}

function hero(item) {
  return `
    <section class="hero">
      <p class="eyebrow">${escapeHtml(item.family)}</p>
      <h2>${escapeHtml(item.title)}</h2>
      <p class="hero-copy">${escapeHtml(item.summary)}</p>
    </section>
  `;
}

function listPanel(title, items) {
  return `
    <article class="panel">
      <div class="panel-header"><h3>${escapeHtml(title)}</h3></div>
      <ul class="clean-list">
        ${items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    </article>
  `;
}

function glossary(item) {
  return `
    <section class="panel">
      <div class="panel-header"><h3>Jargon, In Plain English</h3></div>
      <div class="glossary">
        ${item.jargon.map((entry) => `
          <article class="glossary-item">
            <h4>${escapeHtml(entry.term)}</h4>
            <p>${escapeHtml(entry.meaning)}</p>
          </article>
        `).join("")}
      </div>
    </section>
  `;
}

function topicPage(item) {
  return `
    ${hero(item)}
    <section class="grid two-up">
      ${listPanel("What To Try", item.tryIt)}
      ${listPanel("What Changed In Safe Code", item.changed)}
    </section>
    <section class="grid compare-grid">
      <article class="panel">
        <div class="panel-header"><h3>Vulnerable Source</h3><span class="status danger">Unsafe</span></div>
        <p class="panel-copy">${escapeHtml(item.vulnerable.explanation)}</p>
        ${codeBlock(item.vulnerable.code, item.vulnerable.language, item.vulnerable.highlights)}
      </article>
      <article class="panel">
        <div class="panel-header"><h3>Safe Source</h3><span class="status success">Defended</span></div>
        <p class="panel-copy">${escapeHtml(item.safe.explanation)}</p>
        ${codeBlock(item.safe.code, item.safe.language, item.safe.highlights)}
      </article>
    </section>
    ${glossary(item)}
  `;
}

function homePage() {
  return `
    <section class="hero">
      <p class="eyebrow">GitHub Pages Ready</p>
      <h2>Security Lab Showcase</h2>
      <p class="hero-copy">A static mobile-friendly documentation site for 21 vulnerabilities, ready to publish anywhere with GitHub Pages.</p>
    </section>
    <section class="panel">
      <div class="panel-header"><h3>How To Publish</h3></div>
      <ol class="clean-list">
        <li>Push this repo to GitHub.</li>
        <li>Open repository Settings, then Pages.</li>
        <li>Select Deploy from a branch.</li>
        <li>Choose the main branch and the <code>/docs</code> folder.</li>
        <li>Save and open the public Pages URL on mobile.</li>
      </ol>
    </section>
    <section class="card-grid">
      ${vulnerabilities.map((item, index) => `
        <article class="topic-card">
          <p class="topic-index">${String(index + 1).padStart(2, "0")}</p>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.summary)}</p>
          <div class="card-actions">
            <a class="button" href="./${item.slug}.html">Open Topic</a>
          </div>
        </article>
      `).join("")}
    </section>
  `;
}

function styles() {
  return `:root {
  --bg: #0e141b;
  --panel: rgba(18, 25, 34, 0.94);
  --ink: #eef4fb;
  --muted: #9aa9bc;
  --line: #263243;
  --danger: #ff9a9a;
  --danger-soft: rgba(106, 33, 33, 0.36);
  --success: #91e0af;
  --success-soft: rgba(18, 86, 52, 0.38);
  --shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
  --radius: 20px;
}

* { box-sizing: border-box; }
body {
  margin: 0;
  font-family: Georgia, "Times New Roman", serif;
  color: var(--ink);
  background:
    radial-gradient(circle at top left, rgba(33, 65, 101, 0.42) 0, rgba(33, 65, 101, 0.3) 16%, transparent 38%),
    radial-gradient(circle at bottom right, rgba(20, 108, 92, 0.22) 0, transparent 28%),
    linear-gradient(180deg, #0b1117 0%, #0e141b 52%, #121b23 100%);
}
a { color: inherit; text-decoration: none; }
.app-shell { display: grid; grid-template-columns: 320px minmax(0, 1fr); min-height: 100vh; }
.mobile-nav { display: none; }
.sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  overflow: auto;
  border-right: 1px solid var(--line);
  background: rgba(10, 16, 24, 0.92);
  padding: 28px 20px;
}
.brand h1, .hero h2, .topic-card h3, .panel-header h3, .glossary-item h4 {
  font-family: "Palatino Linotype", "Book Antiqua", Palatino, serif;
  margin: 0;
}
.eyebrow { margin: 0 0 10px; letter-spacing: 0.14em; text-transform: uppercase; font-size: 0.76rem; color: var(--muted); }
.muted, .hero-copy, .panel-copy, .topic-card p, .glossary-item p { color: var(--muted); }
.sidebar-nav { display: grid; gap: 8px; margin-top: 24px; }
.topic-link {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid transparent;
  border-radius: 14px;
}
.topic-link:hover, .topic-link.is-active { background: rgba(24, 33, 45, 0.98); border-color: var(--line); box-shadow: var(--shadow); }
.topic-index { font-size: 0.8rem; min-width: 28px; color: var(--muted); }
.content { padding: 34px; min-width: 0; }
.hero, .panel, .topic-card {
  background: var(--panel);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}
.hero { padding: 30px; margin-bottom: 24px; }
.hero h2 { font-size: clamp(2rem, 3vw, 3rem); }
.hero-actions, .card-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 20px; }
.button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42px;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: #16202c;
}
.button.danger { background: var(--danger-soft); border-color: #7f3737; }
.button.success { background: var(--success-soft); border-color: #2b6c49; }
.grid { display: grid; gap: 24px; margin-bottom: 24px; }
.two-up, .compare-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.panel { padding: 24px; }
.panel-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 12px;
}
.status {
  padding: 6px 10px;
  border-radius: 999px;
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.status.danger { background: var(--danger-soft); color: var(--danger); }
.status.success { background: var(--success-soft); color: var(--success); }
.clean-list { margin: 0; padding-left: 20px; display: grid; gap: 10px; }
.code-block {
  margin-top: 16px;
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid #314051;
  background: #0a0f15;
  color: #edf2f7;
}
.code-block::before {
  content: attr(data-language);
  display: block;
  padding: 10px 14px;
  background: #121922;
  color: #9eb0c8;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.72rem;
}
.code-line {
  display: grid;
  grid-template-columns: 52px minmax(0, 1fr);
  gap: 14px;
  padding: 0 14px;
  min-height: 28px;
  align-items: start;
}
.code-line.is-highlighted {
  background: rgba(234, 179, 8, 0.16);
  border-left: 4px solid #facc15;
  padding-left: 10px;
}
.line-no {
  display: inline-block;
  padding: 6px 0;
  color: #6f839d;
  text-align: right;
  user-select: none;
}
.code-line code {
  display: block;
  padding: 6px 0;
  white-space: pre-wrap;
  word-break: break-word;
  font-family: Consolas, "Courier New", monospace;
  font-size: 0.92rem;
}
.glossary { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.glossary-item { padding: 18px; border-radius: 16px; background: rgba(14, 20, 28, 0.98); border: 1px solid var(--line); }
.card-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
.topic-card { padding: 22px; }
@media (max-width: 1100px) {
  .app-shell, .two-up, .compare-grid, .glossary, .card-grid { grid-template-columns: 1fr; }
  .sidebar { display: none; }
  .mobile-nav {
    display: block;
    margin-bottom: 18px;
    border: 1px solid var(--line);
    border-radius: 18px;
    background: var(--panel);
    box-shadow: var(--shadow);
    overflow: hidden;
  }
  .mobile-nav summary {
    cursor: pointer;
    list-style: none;
    padding: 16px 18px;
    font-weight: 700;
  }
  .mobile-nav summary::-webkit-details-marker { display: none; }
  .mobile-nav-panel .sidebar {
    display: block;
    position: relative;
    height: auto;
    border-right: 0;
    background: transparent;
    padding: 0 16px 16px;
    box-shadow: none;
  }
  .mobile-nav-panel .brand { display: none; }
  .content { padding: 24px; }
}
@media (max-width: 700px) {
  .content { padding: 16px; }
  .hero, .panel, .topic-card { border-radius: 16px; }
  .hero, .panel, .topic-card { padding-left: 16px; padding-right: 16px; }
  .hero { padding-top: 22px; padding-bottom: 22px; }
  .panel { padding-top: 18px; padding-bottom: 18px; }
  .hero h2 { font-size: 1.7rem; line-height: 1.15; }
  .hero-actions, .card-actions { gap: 8px; }
  .button { width: 100%; }
  .panel-header { align-items: flex-start; flex-direction: column; }
  .code-block { border-radius: 14px; }
  .code-line { grid-template-columns: 38px minmax(0, 1fr); gap: 10px; padding: 0 10px; }
  .code-line code { font-size: 0.82rem; }
  .line-no { font-size: 0.74rem; }
  .clean-list { padding-left: 18px; }
}`;
}

cleanDir(outDir);
fs.writeFileSync(path.join(outDir, "styles.css"), styles());
fs.writeFileSync(path.join(outDir, "index.html"), shell("", "Security Lab Showcase", homePage()));

vulnerabilities.forEach((item) => {
  fs.writeFileSync(
    path.join(outDir, `${item.slug}.html`),
    shell(item.slug, item.title, topicPage(item))
  );
});

fs.writeFileSync(path.join(outDir, ".nojekyll"), "");
console.log(`Static Pages site written to ${outDir}`);
