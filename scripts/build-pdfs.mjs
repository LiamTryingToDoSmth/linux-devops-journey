// Build-time PDF generation for the Learning Website.
//
// Why: binary PDFs cannot be pushed through the GitHub snapshot push,
// and chunked KV uploads need many approval prompts. So PDFs are
// generated during the Workers Builds build (`npm run build`) from the
// same content JSON + notes Markdown the website uses, written to
// public/files/week-<nn>-study.pdf, and served as static assets by
// `npx wrangler deploy` (Worker /files/* route: asset first, KV
// fallback for the original Week 1 upload).
//
// Tooling: Typst (proper Burmese text shaping — pdf-lib/fontkit do
// NOT shape Myanmar script correctly) + Noto Sans / Noto Sans Myanmar
// / Noto Sans Mono fonts. Binary + fonts are downloaded into
// .cache-build/ at build time; nothing binary lives in git.

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const cache = path.join(root, ".cache-build");
const fontsDir = path.join(cache, "fonts");
const outDir = path.join(root, "public", "files");
const TYPST_VERSION = "0.14.2";

const FONT_URLS = [
  "NotoSans-Regular.ttf",
  "NotoSans-Bold.ttf",
  "NotoSans-Italic.ttf",
].map((f) => [`https://raw.githubusercontent.com/googlefonts/noto-fonts/main/hinted/ttf/NotoSans/${f}`, f]).concat(
  ["NotoSansMyanmar-Regular.ttf", "NotoSansMyanmar-Bold.ttf"].map((f) =>
    [`https://raw.githubusercontent.com/googlefonts/noto-fonts/main/hinted/ttf/NotoSansMyanmar/${f}`, f]),
  ["NotoSansMono-Regular.ttf", "NotoSansMono-Bold.ttf"].map((f) =>
    [`https://raw.githubusercontent.com/googlefonts/noto-fonts/main/hinted/ttf/NotoSansMono/${f}`, f]),
);

async function download(url, dest) {
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) return;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`download failed ${res.status}: ${url}`);
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
}

async function ensureTooling() {
  fs.mkdirSync(fontsDir, { recursive: true });
  const arch = process.arch === "arm64" ? "aarch64" : "x86_64";
  const typstDir = path.join(cache, `typst-${arch}-unknown-linux-musl`);
  const typstBin = path.join(typstDir, "typst");
  if (!fs.existsSync(typstBin)) {
    const tarball = path.join(cache, "typst.tar.xz");
    await download(
      `https://github.com/typst/typst/releases/download/v${TYPST_VERSION}/typst-${arch}-unknown-linux-musl.tar.xz`,
      tarball,
    );
    execFileSync("tar", ["-xJf", tarball, "-C", cache], { stdio: "inherit" });
  }
  for (const [url, name] of FONT_URLS) {
    await download(url, path.join(fontsDir, name));
  }
  return typstBin;
}

// ---------- Typst text helpers ----------
function esc(s) {
  return String(s ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/([#$@<>\[\]*_`~])/g, "\\$1")
    .replace(/--/g, "-\\-")
    .replace(/\/\//g, "/\\/")
    .replace(/(^|\s)\/(?=\s|$)/g, "$1\\/")
    .replace(/\.\.\./g, ".\\.\\.");
}

// Inline markdown subset used in content: **bold**, `code`, [text](url)
function inline(s) {
  const parts = String(s ?? "").split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((p) => {
    if (p.startsWith("**") && p.endsWith("**")) return `#strong[${esc(p.slice(2, -2))}]`;
    if (p.startsWith("`") && p.endsWith("`")) return `#raw(${JSON.stringify(p.slice(1, -1))})`;
    const link = p.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) return esc(link[1]);
    return esc(p);
  }).join("");
}

const pad = (n) => String(n).padStart(2, "0");
const fmtDate = (iso) =>
  new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  });

// Markdown notes -> Typst (headings, code fences, tables, lists,
// blockquotes, paragraphs). Deliberately small and forgiving.
function mdToTypst(md) {
  const out = [];
  const lines = md.split("\n");
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("```")) {
      const buf = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]);
      i++;
      out.push(`#raw(${JSON.stringify(buf.join("\n"))}, block: true)`);
      continue;
    }
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      // Notes H1 becomes appendix-level heading; shift down one level.
      out.push(`${"=".repeat(Math.min(h[1].length + 1, 4))} ${inline(h[2])}`);
      i++; continue;
    }
    if (/^\|.*\|\s*$/.test(line) && i + 1 < lines.length && /^\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      const rows = [];
      while (i < lines.length && /^\|.*\|\s*$/.test(lines[i])) {
        rows.push(lines[i].replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
        i++;
      }
      const [head, , ...body] = rows;
      const cols = head.length;
      const cell = (c) => `[${inline(c)}]`;
      out.push(
        `#table(columns: ${cols}, inset: 6pt, stroke: 0.5pt + rgb("#d8d2c4"), ` +
        `fill: (_, row) => if row == 0 { rgb("#e4ebf0") }, ` +
        [...head, ...body.flat()].map(cell).join(", ") + `)`,
      );
      continue;
    }
    if (/^\s*[-*]\s+/.test(line)) {
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        out.push(`- ${inline(lines[i].replace(/^\s*[-*]\s+/, ""))}`);
        i++;
      }
      continue;
    }
    if (/^\s*\d+\.\s+/.test(line)) {
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        out.push(`+ ${inline(lines[i].replace(/^\s*\d+\.\s+/, ""))}`);
        i++;
      }
      continue;
    }
    if (line.startsWith("> ")) {
      const buf = [];
      while (i < lines.length && lines[i].startsWith("> ")) buf.push(lines[i++].slice(2));
      out.push(`#callout[${inline(buf.join(" "))}]`);
      continue;
    }
    if (line.trim() === "") { i++; continue; }
    const buf = [line.trim()];
    i++;
    while (i < lines.length && lines[i].trim() !== "" &&
           !/^(#{1,4}\s|```|\||\s*[-*]\s|\s*\d+\.\s|> )/.test(lines[i])) {
      buf.push(lines[i].trim()); i++;
    }
    out.push(inline(buf.join(" ")));
  }
  return out.join("\n\n");
}

function weekTypst(week, content, notesMd) {
  const L = [];
  L.push(`
#set document(title: ${JSON.stringify(`Week ${pad(week.week)} — ${content.title} | Linux, Cloud and DevOps`)})
#set page(paper: "a4", margin: (x: 1.9cm, y: 2cm),
  footer: context [
    #set text(size: 8.5pt, fill: rgb("#71828d"))
    Week ${pad(week.week)} — ${esc(content.title)} #h(1fr) #counter(page).display()
  ])
#set text(font: ("Noto Sans", "Noto Sans Myanmar"), size: 11pt, fill: rgb("#26363f"))
#set par(leading: 0.85em, spacing: 1.1em, justify: false)
#show heading: set text(fill: rgb("#243845"))
#show heading.where(level: 1): set text(size: 17pt)
#show heading.where(level: 2): set text(size: 13.5pt)
#show raw: set text(font: ("Noto Sans Mono", "Noto Sans Myanmar"), size: 9.5pt)
#show raw.where(block: true): it => block(
  fill: rgb("#243845"), inset: 12pt, radius: 8pt, width: 100%,
  text(fill: rgb("#e8f0f4"), it))
#let callout(body) = block(
  fill: rgb("#eef3f6"), inset: (x: 14pt, y: 10pt), radius: (right: 8pt),
  stroke: (left: 3pt + rgb("#d96f32")), width: 100%, body)
`);
  // Cover band (30% secondary) + accent rule (10%)
  L.push(`
#block(fill: rgb("#2f4858"), inset: 20pt, radius: 12pt, width: 100%)[
  #text(fill: rgb("#b9c9d3"), size: 10pt, weight: "bold")[WEEK ${pad(week.week)} · ${esc(week.phase.toUpperCase())}] \\
  #text(fill: white, size: 22pt, weight: "bold")[${esc(content.title)}] \\
  #text(fill: rgb("#cfe0e9"), size: 11pt)[${fmtDate(week.start)} – ${fmtDate(week.end)} · Linux, Cloud and DevOps — 53 Weeks]
]
#v(4pt)
#block(fill: rgb("#d96f32"), height: 4pt, radius: 2pt, width: 64pt)[]
`);
  L.push(inline(content.intro || week.goal));
  L.push(`= This Week at a Glance`);
  L.push(content.modules.map((m) => `- ${esc(m.title)}`).join("\n"));
  L.push(`#callout[#strong[Lab:] ${inline(week.lab.replace(/^Lab:\s*/, ""))}]`);
  L.push(`== By the End of This Week`);
  L.push(week.outcomes.map((o) => `- ${inline(o)}`).join("\n"));

  for (const m of content.modules) {
    L.push(`= ${esc(m.title)}`);
    for (const t of m.theory || []) L.push(inline(t));
    if (m.realLife) L.push(`#callout[${inline(m.realLife)}]`);
    for (const c of m.commands || []) {
      L.push(`#raw(${JSON.stringify("$ " + c.cmd)}, block: true)`);
      if (c.parts && c.parts.length) {
        L.push(c.parts.map((p) =>
          `- #raw(${JSON.stringify(p.text)}) — ${inline(p.label)}`).join("\n"));
      }
      L.push(inline(c.explain));
    }
    if (m.quiz && m.quiz.length) {
      L.push(`== Check Your Understanding`);
      m.quiz.forEach((q, qi) => {
        L.push(`#strong[Q${qi + 1}. ${inline(q.question)}]`);
        L.push(q.options.map((o, oi) =>
          `${oi === q.answer ? "- #strong[✓ " + inline(o) + "]" : "- " + inline(o)}`).join("\n"));
        L.push(inline(q.explain));
        (q.optionExplains || []).forEach((oe, oi) => {
          L.push(`- ${"ABCD"[oi] || oi + 1}: ${inline(oe)}`);
        });
      });
    }
  }

  if (content.terminalPractice && content.terminalPractice.length) {
    L.push(`= Terminal Practice`);
    L.push(content.terminalPractice.map((t) =>
      `- ${inline(t.prompt)} \\ #raw(${JSON.stringify(t.expected)})`).join("\n"));
  }
  if (content.checklist && content.checklist.length) {
    L.push(`= This Week's Checklist`);
    L.push(content.checklist.map((c) => `- ☐ ${inline(c.label)}`).join("\n"));
  }
  if (content.exam && content.exam.length) {
    L.push(`= Exam — Real-World Production Cases`);
    content.exam.forEach((e, i) => {
      L.push(`== Case ${i + 1}`);
      L.push(`#callout[${inline(e.case)}]`);
      if (e.guide) L.push(inline(e.guide));
    });
  }
  if (notesMd) {
    L.push(`#pagebreak()`);
    L.push(`= Week ${pad(week.week)} Notes`);
    // Drop the notes' own H1 (we just printed one).
    L.push(mdToTypst(notesMd.replace(/^#\s+.*\n/, "")));
  }
  return L.join("\n\n");
}

function harryTypst(mod, notesMd) {
  const L = [];
  L.push(`
#set document(title: ${JSON.stringify(`Harry Yan Track Module ${mod.module} — ${mod.title}`)})
#set page(paper: "a4", margin: (x: 1.9cm, y: 2cm),
  footer: context [
    #set text(size: 8.5pt, fill: rgb("#71828d"))
    Harry Yan Track · Module ${mod.module} #h(1fr) #counter(page).display()
  ])
#set text(font: ("Noto Sans", "Noto Sans Myanmar"), size: 11pt, fill: rgb("#26363f"))
#set par(leading: 0.85em, spacing: 1.1em, justify: false)
#show heading: set text(fill: rgb("#243845"))
#show heading.where(level: 1): set text(size: 17pt)
#show heading.where(level: 2): set text(size: 13.5pt)
#show raw: set text(font: ("Noto Sans Mono", "Noto Sans Myanmar"), size: 9.5pt)
#show raw.where(block: true): it => block(
  fill: rgb("#243845"), inset: 12pt, radius: 8pt, width: 100%,
  text(fill: rgb("#e8f0f4"), it))
#let callout(body) = block(
  fill: rgb("#eef3f6"), inset: (x: 14pt, y: 10pt), radius: (right: 8pt),
  stroke: (left: 3pt + rgb("#d96f32")), width: 100%, body)
`);
  L.push(`
#block(fill: rgb("#2f4858"), inset: 20pt, radius: 12pt, width: 100%)[
  #text(fill: rgb("#b9c9d3"), size: 10pt, weight: "bold")[HARRY YAN TRACK · MODULE ${mod.module} OF 18] \\
  #text(fill: white, size: 22pt, weight: "bold")[${esc(mod.title)}] \\
  #text(fill: rgb("#cfe0e9"), size: 11pt)[Based on Harry Yan's blog (harryyan.uk) and The Journey to DevOps — paraphrased with credit]
]
#v(4pt)
#block(fill: rgb("#d96f32"), height: 4pt, radius: 2pt, width: 64pt)[]
`);
  L.push(mdToTypst(notesMd.replace(/^#\s+.*\n/, "")));
  return L.join("\n\n");
}


async function main() {
  const typstBin = await ensureTooling();
  fs.mkdirSync(outDir, { recursive: true });
  const roadmap = JSON.parse(
    fs.readFileSync(path.join(root, "public/content/roadmap.json"), "utf8"));
  let built = 0;
  for (const week of roadmap.weeks) {
    if (week.status !== "available") continue;
    const contentPath = path.join(root, `public/content/week-${pad(week.week)}.json`);
    if (!fs.existsSync(contentPath)) {
      console.warn(`skip week ${week.week}: no content json`);
      continue;
    }
    const content = JSON.parse(fs.readFileSync(contentPath, "utf8"));
    const notesPath = path.join(root, `public/content/notes/week-${pad(week.week)}.md`);
    const notesMd = fs.existsSync(notesPath) ? fs.readFileSync(notesPath, "utf8") : null;
    const typPath = path.join(cache, `week-${pad(week.week)}.typ`);
    const pdfPath = path.join(outDir, `week-${pad(week.week)}-study.pdf`);
    fs.writeFileSync(typPath, weekTypst(week, content, notesMd));
    execFileSync(typstBin, ["compile", "--font-path", fontsDir, typPath, pdfPath],
      { stdio: "inherit" });
    console.log(`built ${path.relative(root, pdfPath)} (${fs.statSync(pdfPath).size} bytes)`);
    built++;
  }
  // Harry Yan Track module PDFs (notes-only, same Typst pipeline)
  const library = JSON.parse(
    fs.readFileSync(path.join(root, "public/content/library.json"), "utf8"));
  for (const mod of library.harryTrack || []) {
    const notesPath = path.join(root, `public/content/notes/${mod.file}`);
    if (!fs.existsSync(notesPath)) {
      console.warn(`skip harry module ${mod.module}: no notes`);
      continue;
    }
    const notesMd = fs.readFileSync(notesPath, "utf8");
    const typPath = path.join(cache, `harry-${mod.id}.typ`);
    const pdfPath = path.join(outDir, `harry-${mod.id}-study.pdf`);
    fs.writeFileSync(typPath, harryTypst(mod, notesMd));
    execFileSync(typstBin, ["compile", "--font-path", fontsDir, typPath, pdfPath],
      { stdio: "inherit" });
    console.log(`built ${path.relative(root, pdfPath)} (${fs.statSync(pdfPath).size} bytes)`);
    built++;
  }

  // Special Deep Learning lesson PDFs (notes-only, same Typst pipeline)
  for (const mod of library.specialLessons || []) {
    const notesPath = path.join(root, `public/content/notes/${mod.file}`);
    if (!fs.existsSync(notesPath)) { console.warn(`skip special ${mod.id}: no notes`); continue; }
    const notesMd = fs.readFileSync(notesPath, "utf8");
    const typPath = path.join(cache, `special-${mod.id}.typ`);
    const pdfPath = path.join(outDir, `special-${mod.id}-study.pdf`);
    fs.writeFileSync(typPath, harryTypst({ ...mod, module: "Special" }, notesMd)
      .replaceAll("Harry Yan Track", "Special Deep Learning")
      .replace("Based on Harry Yan's blog (harryyan.uk) and The Journey to DevOps — paraphrased with credit", "Special Deep Learning Lesson — 2 hours"));
    execFileSync(typstBin, ["compile", "--font-path", fontsDir, typPath, pdfPath], { stdio: "inherit" });
    console.log(`built ${path.relative(root, pdfPath)} (${fs.statSync(pdfPath).size} bytes)`);
    built++;
  }
  if (!built) throw new Error("no PDFs built");
}

main().catch((err) => { console.error(err); process.exit(1); });
