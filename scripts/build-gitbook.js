const fs = require("fs");
const path = require("path");
const vulnerabilities = require("../src/data/vulnerabilities");

const rootDir = path.join(__dirname, "..");
const outDir = path.join(rootDir, "gitbook");
const chaptersDir = path.join(outDir, "chapters");

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function cleanDir(dirPath) {
  fs.rmSync(dirPath, { recursive: true, force: true });
  ensureDir(dirPath);
}

function toFileName(index, slug) {
  return `${String(index + 1).padStart(2, "0")}-${slug}.md`;
}

function mdEscape(value) {
  return String(value).replace(/\|/g, "\\|");
}

function codeBlock(language, code, highlights) {
  const marked = new Set(highlights || []);
  const lines = code.split("\n").map((line, index) => {
    const prefix = marked.has(index + 1) ? ">> " : "   ";
    return `${prefix}${line}`;
  }).join("\n");

  return [
    `\`\`\`${language || ""}`.trimEnd(),
    lines,
    "```"
  ].join("\n");
}

function buildIntro() {
  return `# Security Lab GitBook

This GitBook version of the project is optimized for mobile reading and interview prep.

## What is inside

- 21 web vulnerabilities
- vulnerable code example for each one
- safe code example for each one
- highlighted fix lines using the \`>>\` marker inside code blocks
- plain-English jargon explanations
- short talking points for testing and interview answers

## How to read the code blocks

- Lines prefixed with \`>>\` are the important changed lines
- The vulnerable block shows the unsafe pattern
- The safe block shows the defended pattern

## Best mobile use

Publish this folder with GitBook, GitHub Pages, Netlify, or any static docs host.
`;
}

function buildSummary() {
  const lines = [
    "# Summary",
    "",
    "* [Introduction](README.md)"
  ];

  vulnerabilities.forEach((item, index) => {
    lines.push(`* [${item.title}](chapters/${toFileName(index, item.slug)})`);
  });

  return `${lines.join("\n")}\n`;
}

function buildChapter(item, index) {
  const jargonTable = [
    "| Term | Meaning |",
    "| --- | --- |",
    ...item.jargon.map((entry) => `| ${mdEscape(entry.term)} | ${mdEscape(entry.meaning)} |`)
  ].join("\n");

  return `# ${item.title}

**Family:** ${item.family}

${item.summary}

## What to try

${item.tryIt.map((point) => `- ${point}`).join("\n")}

## What changed in the safe code

${item.changed.map((point) => `- ${point}`).join("\n")}

## Vulnerable source

${item.vulnerable.explanation}

${codeBlock(item.vulnerable.language, item.vulnerable.code, item.vulnerable.highlights)}

## Safe source

${item.safe.explanation}

${codeBlock(item.safe.language, item.safe.code, item.safe.highlights)}

## Jargon in plain English

${jargonTable}

## Interview one-liner

In ${item.title}, the core issue is that untrusted input crosses a trust boundary without enough control, and the safe fix is to separate data from code or sensitive behavior with validation, allowlists, least privilege, and defense-in-depth.
`;
}

cleanDir(outDir);
ensureDir(chaptersDir);

fs.writeFileSync(path.join(outDir, "README.md"), buildIntro());
fs.writeFileSync(path.join(outDir, "SUMMARY.md"), buildSummary());

vulnerabilities.forEach((item, index) => {
  fs.writeFileSync(
    path.join(chaptersDir, toFileName(index, item.slug)),
    buildChapter(item, index)
  );
});

console.log(`GitBook content written to ${outDir}`);
