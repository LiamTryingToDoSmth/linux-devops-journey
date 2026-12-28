# Linux · Cloud · DevOps — Private Learning Website

One website for all 53 weeks of William's Linux / Cloud / DevOps study
(Week 1 = 28 Dec 2026 – 3 Jan 2027 … Week 53 = 27 Dec 2027 – 2 Jan 2028,
~7h/week): dashboard with roadmap + progress, per-week interactive
lesson / notes / exam / resources, a **Deep Learning** tab (Deep
Theory notes + Harry Yan Track modules, plus future deep-learn
collections), a **Case Studies** tab (one case per week in Harry Yan's
approach, 20–30 interactive tests + open questions to answer in chat),
a library (PDFs, cheat sheets, glossary) and search. Explanations in Burmese, technical terms in
English, light theme, mobile-friendly.

**Stack:** Cloudflare Workers + Static Assets, D1 (progress sync),
KV (legacy PDF fallback), Cloudflare Access (private login).
Plain HTML/CSS/JS in `public/`; the only build step generates the
week PDFs (see below).

**Design:** 60-30-10 colours — 60% warm ivory `#FAF8F4` background,
30% slate `#2F4858` (top bar, hero, code blocks, headings),
10% orange `#D96F32` accent (buttons, active tab, progress).
All headings/titles in English; body explanations in Burmese with
English technical terms.

```
learning-website/
├── wrangler.jsonc          Worker + assets + D1/KV bindings
├── schema.sql              D1 schema (progress key/value table)
├── src/index.js            Worker: /api/* (D1), /files/* (KV), else assets
├── scripts/
│   └── build-pdfs.mjs      build-time PDF generation (Typst)
├── public/
│   ├── index.html          SPA shell
│   ├── css/styles.css
│   ├── js/app.js           router + dashboard/week/deep-learning/cases/library/search
│   ├── js/store.js         progress: API-first, localStorage fallback
│   ├── js/markdown.js      tiny Markdown renderer for notes
│   └── content/
│       ├── roadmap.json    all 53 weeks (phases, dates, lessons, labs…)
│       ├── week-01.json    Week 1 full interactive lesson
│       ├── week-02.json    Week 2 full interactive lesson
│       ├── notes/week-01.md, week-02.md
│       ├── cases/          week-01..53.json case studies + index.json
│       └── library.json    PDFs, cheat sheets, glossary, deepTheory,
│                       harryTrack, deepCollections (Deep Learning tab:
│                       add a collection = items array + one entry here)
└── r2-files/               ⚠️ NOT in git (.gitignore) — PDFs for KV upload
    └── week-01-study.pdf
```

> **PDFs are generated at build time — never committed, never
> uploaded by hand.** `npm run build` (scripts/build-pdfs.mjs)
> downloads Typst + Noto fonts into `.cache-build/`, renders
> `public/files/week-<nn>-study.pdf` for every available week from
> its content JSON + notes Markdown, and `wrangler deploy` serves
> them as static assets. Typst is used because it shapes Myanmar
> script correctly (pdf-lib/fontkit do not). The Worker `/files/*`
> route serves the static asset first and falls back to the KV
> namespace (original Week 1 PDF, chunked <name>.part0… uploads).
> Generated PDFs are gitignored.

## Deploy

### 1. Create the Cloudflare resources (once)

```bash
npx wrangler login
npx wrangler d1 create learning-progress     # prints database_id
# KV namespace learning-files already created: 4876c158ecbb45d8b7a988780005009d
```

Paste the printed `database_id` into `wrangler.jsonc`, then create
the table:

```bash
npm run db:init:remote
```

Until D1/KV exist the site still works: `/api/*` and `/files/*`
return 501 and progress falls back to localStorage on each device.

### 2a. Deploy via Workers Builds (recommended — auto-deploy on push)

Cloudflare dashboard → Workers & Pages → Create → Workers →
**Import a repository** → pick this private GitHub repo.
Build command: **`npm run build`** (generates the week PDFs —
this must be set in Workers Builds settings; it was empty before).
Deploy command: `npx wrangler deploy`.
Every push to `main` then redeploys automatically.

### 2b. Or deploy manually

```bash
npm install
npm run build         # generate PDFs into public/files/
npm run deploy        # npx wrangler deploy
```

Local dev: `npm run dev` (wrangler dev, with local D1/KV emulation;
run `npm run db:init:local` once first).

### 3. Make it private — Cloudflare Access

The repo is private, but the `*.workers.dev` URL is public until
Access is in front of it. Dashboard → Zero Trust → Access →
Applications → Add an application → Self-hosted → the Worker's
hostname → policy: Allow, Emails = William's email only
(one-time PIN login; session lasts days). Do the same after attaching
a custom domain (Workers → Settings → Domains & Routes, e.g.
`learn.<domain>`), and add that hostname to the Access app.

There is deliberately **no login code in the Worker** — Access rejects
unauthenticated requests before they reach it.

## How progress sync works

Checklist ticks, quiz answers, terminal-practice solves, exam answers
and "week complete" are key/value items (`check:week01:…`,
`quiz:week01:…`, `term:week01:…`, `exam:week01:…`, `week:01:complete`).
The frontend writes to localStorage immediately and PUTs to
`/api/progress` (D1) when available; on load it merges remote + local,
newer `updated_at` wins. Footer shows "synced (cloud)" or
"saved on this device".

## Adding a new week

1. Create `public/content/week-<nn>.json` (copy `week-01.json` shape:
   `modules[]` with theory/commands/quiz, `terminalPractice[]`,
   `checklist[]`, `exam[]`, `resources[]`).
2. Create `public/content/notes/week-<nn>.md` (Markdown).
3. In `public/content/roadmap.json`, set that week's
   `"status": "available"`.
4. PDF: nothing to upload — add
   `{ "type": "pdf", "file": "week-<nn>-study.pdf", ... }` to the
   week's `resources` and to `library.json` → `pdfs`; the build
   generates the PDF from the content JSON + notes.
5. Commit + push → Workers Builds redeploys. Done.

Weeks without full content automatically show a preview (lessons, lab,
outcomes, exam case) from `roadmap.json`, marked "Coming soon".

## Content rules

- No secrets, no real server IPs/domains — examples use
  `203.0.113.10` / `example.com` style placeholders.
- All headings/titles in English. Burmese body explanations,
  English technical terms, light/casual tone, lots of examples,
  real-world production exam cases.
- Commands shown one at a time, large, with part-by-part breakdown.
