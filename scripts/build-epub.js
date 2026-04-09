const fs = require("fs");
const path = require("path");
const vulnerabilities = require("../src/data/vulnerabilities");

const rootDir = path.join(__dirname, "..");
const buildDir = path.join(rootDir, "dist", "epub-build");
const oebpsDir = path.join(buildDir, "OEBPS");
const metaInfDir = path.join(buildDir, "META-INF");

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function cleanDir(dirPath) {
  fs.rmSync(dirPath, { recursive: true, force: true });
  ensureDir(dirPath);
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function slugToFile(slug) {
  return `${slug}.xhtml`;
}

function renderCodeBlock(title, code, highlights) {
  const active = new Set(highlights || []);
  const rows = code.split("\n").map((line, index) => {
    const className = active.has(index + 1) ? "code-line highlighted" : "code-line";
    return `<div class="${className}"><span class="ln">${index + 1}</span><code>${escapeXml(line || " ")}</code></div>`;
  }).join("");

  return `
    <section class="code-card">
      <h3>${escapeXml(title)}</h3>
      <div class="code-block">${rows}</div>
    </section>
  `;
}

function renderList(title, items) {
  return `
    <section class="text-card">
      <h3>${escapeXml(title)}</h3>
      <ul>
        ${items.map((item) => `<li>${escapeXml(item)}</li>`).join("")}
      </ul>
    </section>
  `;
}

function renderGlossary(entries) {
  return `
    <section class="text-card">
      <h3>Jargon, In Plain English</h3>
      ${entries.map((entry) => `
        <div class="glossary-item">
          <h4>${escapeXml(entry.term)}</h4>
          <p>${escapeXml(entry.meaning)}</p>
        </div>
      `).join("")}
    </section>
  `;
}

function renderChapter(item, index) {
  return `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
  <head>
    <title>${escapeXml(item.title)}</title>
    <link rel="stylesheet" type="text/css" href="styles.css" />
  </head>
  <body>
    <section class="chapter">
      <p class="eyebrow">Topic ${index + 1} of ${vulnerabilities.length} • ${escapeXml(item.family)}</p>
      <h1>${escapeXml(item.title)}</h1>
      <p class="summary">${escapeXml(item.summary)}</p>

      <section class="text-card">
        <h2>What Changes Between Vulnerable and Safe Code</h2>
        <p>The vulnerable code block shows the insecure pattern. The highlighted lines in the safe block show the core fixes you should talk through in an interview.</p>
      </section>

      ${renderList("What To Try", item.tryIt)}
      ${renderList("What Changed In Safe Code", item.changed)}
      ${renderCodeBlock("Vulnerable Source", item.vulnerable.code, item.vulnerable.highlights)}
      ${renderCodeBlock("Safe Source", item.safe.code, item.safe.highlights)}
      ${renderGlossary(item.jargon)}
    </section>
  </body>
</html>`;
}

function buildStyles() {
  return `body {
  margin: 0;
  padding: 0;
  font-family: Georgia, "Times New Roman", serif;
  background: #0f141b;
  color: #eef4fb;
  line-height: 1.6;
}

.chapter {
  padding: 1.1rem;
}

.eyebrow {
  color: #9ab0c7;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.78rem;
  margin-bottom: 0.5rem;
}

h1, h2, h3, h4 {
  font-family: "Palatino Linotype", "Book Antiqua", Palatino, serif;
  margin: 0 0 0.7rem;
}

h1 {
  font-size: 1.9rem;
  line-height: 1.2;
}

h2 {
  font-size: 1.25rem;
}

h3 {
  font-size: 1.08rem;
}

.summary {
  color: #d6e2ee;
  font-size: 1rem;
}

.text-card,
.code-card {
  background: #17212c;
  border: 1px solid #2d3a4c;
  border-radius: 14px;
  padding: 0.95rem;
  margin: 0 0 1rem;
}

ul {
  margin: 0;
  padding-left: 1.2rem;
}

li {
  margin-bottom: 0.55rem;
}

.glossary-item + .glossary-item {
  margin-top: 0.9rem;
  padding-top: 0.9rem;
  border-top: 1px solid #2d3a4c;
}

.glossary-item p {
  margin: 0;
}

.code-block {
  background: #0a1016;
  border: 1px solid #314051;
  border-radius: 12px;
  overflow: hidden;
}

.code-line {
  display: grid;
  grid-template-columns: 2.2rem 1fr;
  gap: 0.6rem;
  padding: 0 0.7rem;
}

.code-line.highlighted {
  background: rgba(250, 204, 21, 0.14);
  border-left: 4px solid #facc15;
  padding-left: 0.45rem;
}

.ln {
  color: #6f839d;
  padding: 0.35rem 0;
  text-align: right;
  font-size: 0.78rem;
}

code {
  white-space: pre-wrap;
  word-break: break-word;
  font-family: Consolas, "Courier New", monospace;
  font-size: 0.8rem;
  padding: 0.35rem 0;
}
`;
}

function buildIndex() {
  return `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
  <head>
    <title>Security Lab Showcase</title>
    <link rel="stylesheet" type="text/css" href="styles.css" />
  </head>
  <body>
    <section class="chapter">
      <p class="eyebrow">Mobile-Friendly EPUB</p>
      <h1>Security Lab Showcase</h1>
      <p class="summary">An interview-ready ebook covering 21 web vulnerabilities with vulnerable and safe source examples, highlighted fixes, and plain-English jargon.</p>
      <section class="text-card">
        <h2>Contents</h2>
        <ol>
          ${vulnerabilities.map((item) => `<li><a href="${escapeXml(slugToFile(item.slug))}">${escapeXml(item.title)}</a></li>`).join("")}
        </ol>
      </section>
    </section>
  </body>
</html>`;
}

function buildNav() {
  return `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="en">
  <head>
    <title>Navigation</title>
  </head>
  <body>
    <nav epub:type="toc" id="toc">
      <h1>Contents</h1>
      <ol>
        <li><a href="index.xhtml">Introduction</a></li>
        ${vulnerabilities.map((item) => `<li><a href="${escapeXml(slugToFile(item.slug))}">${escapeXml(item.title)}</a></li>`).join("")}
      </ol>
    </nav>
  </body>
</html>`;
}

function buildOpf() {
  const manifestItems = vulnerabilities.map((item, index) => `
    <item id="chapter-${index + 1}" href="${slugToFile(item.slug)}" media-type="application/xhtml+xml" />`).join("");

  const spineItems = vulnerabilities.map((_, index) => `
    <itemref idref="chapter-${index + 1}" />`).join("");

  return `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="bookid">
  <metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
    <dc:identifier id="bookid">urn:uuid:security-lab-showcase-epub</dc:identifier>
    <dc:title>Security Lab Showcase</dc:title>
    <dc:language>en</dc:language>
    <dc:creator>OpenAI Codex</dc:creator>
    <meta property="dcterms:modified">2026-04-09T00:00:00Z</meta>
  </metadata>
  <manifest>
    <item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav" />
    <item id="index" href="index.xhtml" media-type="application/xhtml+xml" />
    <item id="styles" href="styles.css" media-type="text/css" />
    ${manifestItems}
  </manifest>
  <spine>
    <itemref idref="nav" linear="no" />
    <itemref idref="index" />
    ${spineItems}
  </spine>
</package>`;
}

cleanDir(buildDir);
ensureDir(oebpsDir);
ensureDir(metaInfDir);

fs.writeFileSync(path.join(buildDir, "mimetype"), "application/epub+zip");
fs.writeFileSync(path.join(metaInfDir, "container.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
  <rootfiles>
    <rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/>
  </rootfiles>
</container>`);

fs.writeFileSync(path.join(oebpsDir, "styles.css"), buildStyles());
fs.writeFileSync(path.join(oebpsDir, "index.xhtml"), buildIndex());
fs.writeFileSync(path.join(oebpsDir, "nav.xhtml"), buildNav());
fs.writeFileSync(path.join(oebpsDir, "content.opf"), buildOpf());

vulnerabilities.forEach((item, index) => {
  fs.writeFileSync(path.join(oebpsDir, slugToFile(item.slug)), renderChapter(item, index));
});

console.log(`EPUB source files written to ${buildDir}`);
