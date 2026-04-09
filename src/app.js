const express = require("express");
const path = require("path");
const vulnerabilities = require("./data/vulnerabilities");

const app = express();
const port = process.env.PORT || 3000;

app.use("/static", express.static(path.join(__dirname, "..", "public")));

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderCodeBlock(code, language, highlights) {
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

function renderSidebar(currentSlug, currentMode) {
  return `
    <aside class="sidebar">
      <div class="brand">
        <p class="eyebrow">Interview Security Lab</p>
        <h1>21 Vulnerabilities</h1>
        <p class="muted">Open each topic and compare the vulnerable and safe source.</p>
      </div>
      <nav class="sidebar-nav">
        ${vulnerabilities.map((item, index) => {
          const isActive = item.slug === currentSlug;
          const href = currentMode === "vulnerable"
            ? `/view/vulnerable/${item.slug}`
            : currentMode === "safe"
              ? `/view/safe/${item.slug}`
              : `/compare/${item.slug}`;
          return `
            <a class="topic-link ${isActive ? "is-active" : ""}" href="${href}">
              <span class="topic-index">${String(index + 1).padStart(2, "0")}</span>
              <span>${escapeHtml(item.title)}</span>
            </a>
          `;
        }).join("")}
      </nav>
    </aside>
  `;
}

function renderMobileNav(currentSlug, currentMode) {
  return `
    <details class="mobile-nav">
      <summary>Open Vulnerability List</summary>
      <div class="mobile-nav-panel">
        ${renderSidebar(currentSlug, currentMode)}
      </div>
    </details>
  `;
}

function renderShell(currentSlug, currentMode, content, pageTitle) {
  return `
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>${escapeHtml(pageTitle)}</title>
        <link rel="stylesheet" href="/static/styles.css" />
      </head>
      <body>
        <div class="app-shell">
          ${renderSidebar(currentSlug, currentMode)}
          <main class="content">
            ${renderMobileNav(currentSlug, currentMode)}
            ${content}
          </main>
        </div>
      </body>
    </html>
  `;
}

function renderHero(item, mode) {
  return `
    <section class="hero">
      <p class="eyebrow">${escapeHtml(item.family)}</p>
      <h2>${escapeHtml(item.title)}</h2>
      <p class="hero-copy">${escapeHtml(item.summary)}</p>
      <div class="hero-actions">
        <a class="button ${mode === "compare" ? "is-selected" : ""}" href="/compare/${item.slug}">Compare</a>
        <a class="button danger ${mode === "vulnerable" ? "is-selected" : ""}" href="/view/vulnerable/${item.slug}">Vulnerable Page</a>
        <a class="button success ${mode === "safe" ? "is-selected" : ""}" href="/view/safe/${item.slug}">Safe Page</a>
      </div>
    </section>
  `;
}

function renderJargon(item) {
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

function renderChecklist(item) {
  return `
    <section class="grid two-up">
      <article class="panel">
        <div class="panel-header"><h3>What To Try</h3></div>
        <ul class="clean-list">${item.tryIt.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul>
      </article>
      <article class="panel">
        <div class="panel-header"><h3>What Changed In Safe Code</h3></div>
        <ul class="clean-list">${item.changed.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul>
      </article>
    </section>
  `;
}

function renderCompare(item) {
  return `
    ${renderHero(item, "compare")}
    ${renderChecklist(item)}
    <section class="grid compare-grid">
      <article class="panel">
        <div class="panel-header"><h3>Vulnerable Source</h3><span class="status danger">Unsafe</span></div>
        <p class="panel-copy">${escapeHtml(item.vulnerable.explanation)}</p>
        ${renderCodeBlock(item.vulnerable.code, item.vulnerable.language, item.vulnerable.highlights)}
      </article>
      <article class="panel">
        <div class="panel-header"><h3>Safe Source</h3><span class="status success">Defended</span></div>
        <p class="panel-copy">${escapeHtml(item.safe.explanation)}</p>
        ${renderCodeBlock(item.safe.code, item.safe.language, item.safe.highlights)}
      </article>
    </section>
    ${renderJargon(item)}
  `;
}

function renderSingle(item, mode) {
  const example = item[mode];
  const notes = mode === "vulnerable" ? item.tryIt : item.changed;
  const badge = mode === "vulnerable" ? "danger" : "success";
  const label = mode === "vulnerable" ? "Vulnerable Page" : "Safe Page";

  return `
    ${renderHero(item, mode)}
    <section class="grid two-up">
      <article class="panel">
        <div class="panel-header"><h3>${label}</h3><span class="status ${badge}">${mode === "vulnerable" ? "Unsafe" : "Defended"}</span></div>
        <p class="panel-copy">${escapeHtml(example.explanation)}</p>
        ${renderCodeBlock(example.code, example.language, example.highlights)}
      </article>
      <article class="panel">
        <div class="panel-header"><h3>${mode === "vulnerable" ? "Attack Notes" : "Defense Notes"}</h3></div>
        <ul class="clean-list">${notes.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul>
      </article>
    </section>
    ${renderJargon(item)}
  `;
}

app.get("/", (req, res) => {
  res.send(renderShell("", "compare", `
    <section class="hero">
      <p class="eyebrow">Security Demo Repo</p>
      <h2>Vulnerable vs Safe Webpages</h2>
      <p class="hero-copy">Browse 21 interview-focused vulnerabilities. Every topic includes a side-by-side comparison, highlighted source lines, and plain-English jargon.</p>
    </section>
    <section class="card-grid">
      ${vulnerabilities.map((item, index) => `
        <article class="topic-card">
          <p class="topic-index">${String(index + 1).padStart(2, "0")}</p>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.summary)}</p>
          <div class="card-actions">
            <a class="button" href="/compare/${item.slug}">Compare</a>
            <a class="button danger" href="/view/vulnerable/${item.slug}">Vulnerable</a>
            <a class="button success" href="/view/safe/${item.slug}">Safe</a>
          </div>
        </article>
      `).join("")}
    </section>
  `, "Security Lab Showcase"));
});

app.get("/compare/:slug", (req, res) => {
  const item = vulnerabilities.find((entry) => entry.slug === req.params.slug);
  if (!item) return res.status(404).send("Topic not found");
  res.send(renderShell(item.slug, "compare", renderCompare(item), `${item.title} Comparison`));
});

app.get("/view/:mode/:slug", (req, res) => {
  const item = vulnerabilities.find((entry) => entry.slug === req.params.slug);
  const mode = req.params.mode;
  if (!item || !["vulnerable", "safe"].includes(mode)) return res.status(404).send("Page not found");
  res.send(renderShell(item.slug, mode, renderSingle(item, mode), `${item.title} ${mode}`));
});

app.listen(port, () => {
  console.log(`Security lab showcase listening on http://localhost:${port}`);
});
