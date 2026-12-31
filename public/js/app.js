// Learning Website SPA — hash routing, no build step.
//
// Routes:
//   #/                          dashboard (53-week roadmap + progress)
//   #/week/<n>?tab=lesson|notes|exam|resources
//   #/deep-learning             Deep Theory + Harry Yan Track (+ future
//                               collections from library.deepCollections)
//   #/library                   PDFs, cheat sheets, glossary
//   #/cases                     Case Studies tab (one case per week)
//   #/case/<n>                  one case + interactive tests
//   #/deep/<id>                 one Deep Theory note (notes/deep-<id>.md)
//   #/harry/<id>                one Harry Yan Track module (notes/harry-<id>.md)
//   #/search?q=<query>
//
// Content: public/content/roadmap.json (all 53 weeks),
// public/content/week-<nn>.json (full lesson, when available),
// public/content/notes/week-<nn>.md, public/content/library.json.
// Adding a week = drop week-<nn>.json + notes md, flip its status
// in roadmap.json to "available". See README.

(function () {
  const app = document.getElementById("app");
  const { esc, inline } = window.Markdown;
  let roadmap = null;
  let library = null;
  const weekCache = {}; // week number -> full content json | null
  const notesCache = {};

  const pad = (n) => String(n).padStart(2, "0");
  const fmtDate = (iso) => {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  };

  async function fetchJson(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(url + " " + res.status);
    return res.json();
  }

  async function loadWeekContent(n) {
    if (n in weekCache) return weekCache[n];
    try {
      weekCache[n] = await fetchJson(`/content/week-${pad(n)}.json`);
    } catch {
      weekCache[n] = null;
    }
    return weekCache[n];
  }

  async function loadNotes(n) {
    if (n in notesCache) return notesCache[n];
    try {
      const res = await fetch(`/content/notes/week-${pad(n)}.md`);
      notesCache[n] = res.ok ? await res.text() : null;
    } catch {
      notesCache[n] = null;
    }
    return notesCache[n];
  }

  // ---- progress helpers -------------------------------------------------
  // Trackable items for a week with full content: checklist + quiz
  // (answered correctly) + terminal practice (solved) + exam (answered).
  function weekProgress(n, content) {
    if (!content) {
      return { done: Store.get(`week:${pad(n)}:complete`) ? 1 : 0, total: 1 };
    }
    let done = 0, total = 0;
    for (const item of content.checklist || []) {
      total++; if (Store.get(`check:week${pad(n)}:${item.id}`)) done++;
    }
    const quizStale = content.quizVersion &&
      Store.get(`quiz:week${pad(n)}:ver`) !== content.quizVersion;
    for (const mod of content.modules || []) {
      for (const q of mod.quiz || []) {
        total++;
        if (!quizStale && Store.get(`quiz:week${pad(n)}:${q.id}`) === q.answer) done++;
      }
    }
    for (const t of content.terminalPractice || []) {
      total++; if (Store.get(`term:week${pad(n)}:${t.id}`)) done++;
    }
    for (const e of content.exam || []) {
      total++;
      const v = Store.get(`exam:week${pad(n)}:${e.id}`);
      if (typeof v === "string" && v.trim().length >= 20) done++;
    }
    return { done, total };
  }

  function currentWeekNumber() {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    for (const w of roadmap.weeks) {
      if (today <= new Date(w.end + "T23:59:59")) return w.week;
    }
    return 53;
  }

  // ---- dashboard --------------------------------------------------------
  async function renderDashboard() {
    const cur = currentWeekNumber();
    const contents = {};
    for (const w of roadmap.weeks) {
      if (w.status === "available") contents[w.week] = await loadWeekContent(w.week);
    }
    let done = 0, total = 0, weeksDone = 0;
    for (const w of roadmap.weeks) {
      const p = weekProgress(w.week, contents[w.week]);
      done += p.done; total += p.total;
      if (Store.get(`week:${pad(w.week)}:complete`)) weeksDone++;
    }
    const pct = total ? Math.round((done / total) * 100) : 0;

    const phases = [];
    for (const w of roadmap.weeks) {
      let ph = phases.find((p) => p.name === w.phase);
      if (!ph) { ph = { name: w.phase, weeks: [] }; phases.push(ph); }
      ph.weeks.push(w);
    }

    app.innerHTML = `
      <section class="hero">
        <h1>Linux · Cloud · DevOps — 53 Weeks</h1>
        <p>တစ်ပတ် ၇ နာရီ၊ production confidence ကနေ certification နဲ့ job-ready အထိ။ အခု <b>Week ${cur}</b> ရောက်နေပြီ။</p>
        <div class="hero-stats">
          <div class="hero-stat"><b>${pct}%</b><span>overall progress (${done}/${total} items)</span></div>
          <div class="hero-stat"><b>${weeksDone}/53</b><span>weeks completed</span></div>
          <div class="hero-stat"><b>Week ${cur}</b><span>current week</span></div>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
      </section>
      ${phases.map((ph) => `
        <h2 class="phase-title">${esc(ph.name)}
          <span class="muted">· Week ${ph.weeks[0].week}–${ph.weeks[ph.weeks.length - 1].week}</span>
        </h2>
        <div class="week-grid">
          ${ph.weeks.map((w) => {
            const p = weekProgress(w.week, contents[w.week]);
            const wpct = p.total ? Math.round((p.done / p.total) * 100) : 0;
            const isDone = Store.get(`week:${pad(w.week)}:complete`);
            return `
            <a class="week-card ${w.status}" href="#/week/${w.week}">
              <span class="wk">Week ${pad(w.week)}${w.week === cur ? " · This week" : ""}</span>
              ${isDone ? '<span class="badge done">Done</span>'
                : w.status === "available" ? '<span class="badge available">Available</span>'
                : '<span class="badge coming">Coming soon</span>'}
              <h3>${esc(w.title)}</h3>
              <div class="dates">${fmtDate(w.start)} – ${fmtDate(w.end)}</div>
              ${w.status === "available" ? `
                <div class="progress-track light"><div class="progress-fill" style="width:${wpct}%"></div></div>
                <div class="dates">${p.done}/${p.total} items · ${wpct}%</div>` : ""}
              <span class="open-cue">Open Week →</span>
            </a>`;
          }).join("")}
        </div>`).join("")}`;
  }

  // ---- week page --------------------------------------------------------
  function tabBar(n, tab) {
    const tabs = [
      ["lesson", "Interactive Lesson"],
      ["notes", "Notes"],
      ["exam", "Exam"],
      ["resources", "Resources"],
    ];
    return `<nav class="tabs">${tabs.map(([id, label]) =>
      `<a href="#/week/${n}?tab=${id}" class="${tab === id ? "active" : ""}">${label}</a>`).join("")}</nav>`;
  }

  function previewHtml(w) {
    return `
      <div class="card">
        <h2>What You Will Study This Week <span class="badge coming">Lesson coming soon</span></h2>
        <p>${esc(w.goal)}</p>
        ${w.lessons.map((l, i) => `
          <h3>Lesson ${i + 1} — ${esc(l.title)}</h3>
          <ul>${l.bullets.map((b) => `<li>${inline(b)}</li>`).join("")}</ul>`).join("")}
        <div class="callout blue"><b>Lab:</b> ${esc(w.lab)}</div>
        <h3>By the End of This Week</h3>
        <ul>${w.outcomes.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>
        <h3>Exam Case (Preview)</h3>
        <blockquote>${esc(w.examCase)}</blockquote>
      </div>`;
  }

  function commandCard(c) {
    return `
      <div class="cmd-card">
        <div class="cmd-head">
          <span class="cmd-text">$ ${esc(c.cmd)}</span>
          <button class="copy-btn" data-copy="${esc(c.cmd)}" type="button">Copy</button>
        </div>
        <div class="cmd-body">
          ${c.parts && c.parts.length ? `<div class="cmd-parts">${c.parts.map((p) =>
            `<span class="cmd-part"><code>${esc(p.text)}</code> <span>— ${esc(p.label)}</span></span>`).join("")}</div>` : ""}
          <p style="margin:6px 0 2px">${inline(c.explain)}</p>
        </div>
      </div>`;
  }

  function quizHtml(n, q) {
    const chosen = Store.get(`quiz:week${pad(n)}:${q.id}`);
    return `
      <div class="quiz" data-quiz="${q.id}">
        <div class="q">${inline(q.question)}</div>
        <div class="quiz-options">
          ${q.options.map((opt, i) => {
            let cls = "";
            if (chosen !== undefined) {
              if (i === q.answer) cls = "correct";
              else if (i === chosen) cls = "wrong";
            }
            const mark = chosen === undefined ? ""
              : i === q.answer ? "✓" : i === chosen ? "✕" : "";
            return `<button type="button" class="quiz-option case-option ${cls}${i === chosen ? " chosen" : ""}" data-quiz-option="${i}">
              <span class="opt-letter">${OPT_LETTERS[i] || i + 1}</span>
              <span class="opt-text">${inline(opt)}</span>
              ${mark ? `<span class="opt-mark" aria-hidden="true">${mark}</span>` : ""}
            </button>`;
          }).join("")}
        </div>
        <div class="quiz-feedback case-feedback ${chosen !== undefined ? "show" : ""}">
          ${chosen !== undefined ? feedbackHtml(q, chosen, "scenario") : ""}
        </div>
      </div>`;
  }

  // When a week's quizVersion changes, saved answers belong to the old
  // questions — clear quiz answers once (checklist/terminal/exam kept).
  function syncQuizVersion(n, content) {
    if (!content) return;
    const ver = content.quizVersion || 1;
    if (Store.get(`quiz:week${pad(n)}:ver`) === ver) return;
    for (const m of content.modules || []) {
      for (const q of m.quiz || []) Store.delete(`quiz:week${pad(n)}:${q.id}`);
    }
    Store.set(`quiz:week${pad(n)}:ver`, ver);
  }

  function lessonHtml(n, w, content) {
    if (!content) return previewHtml(w);
    const p = weekProgress(n, content);
    const pct = p.total ? Math.round((p.done / p.total) * 100) : 0;
    return `
      <div class="card">
        <p style="margin-top:0">${esc(content.intro || w.goal)}</p>
        <div class="progress-track light"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="muted" style="font-size:13px">Week progress: ${p.done}/${p.total} items · ${pct}%</div>
      </div>
      ${content.modules.map((m) => `
        <section class="card">
          <h2>${esc(m.title)}</h2>
          ${(m.theory || []).map((t) => `<p>${inline(t)}</p>`).join("")}
          ${m.realLife ? `<div class="callout">${inline(m.realLife)}</div>` : ""}
          ${(m.commands || []).map(commandCard).join("")}
          ${(m.quiz || []).map((q) => quizHtml(n, q)).join("")}
        </section>`).join("")}
      ${content.terminalPractice && content.terminalPractice.length ? `
        <section class="card">
          <h2>Terminal Practice — Type It Yourself</h2>
          <p class="muted">Command ကို မကြည့်ဘဲ ရိုက်နိုင်အောင် လေ့ကျင့်ပါ။ မှန်ရင် အလိုအလျောက် မှတ်ထားပေးမယ်။</p>
          ${content.terminalPractice.map((t) => {
            const solved = Store.get(`term:week${pad(n)}:${t.id}`);
            return `
            <div class="term" data-term="${t.id}">
              <div class="prompt-label">william@lab:~$</div>
              <div class="task">${esc(t.prompt)} ${solved ? "✅" : ""}</div>
              <div class="term-row">
                <input type="text" autocomplete="off" autocapitalize="off" spellcheck="false"
                       placeholder="Type the command…" aria-label="${esc(t.prompt)}">
                <button type="button" class="btn" data-term-check>Check</button>
              </div>
              <div class="term-feedback ${solved ? "ok" : ""}">${solved ? "✅ မှန်ပြီးသား — ထပ်ရိုက်ပြီး လေ့ကျင့်လို့ရတယ်။" : ""}</div>
              ${t.hint ? `<div class="hint">Hint: ${esc(t.hint)}</div>` : ""}
            </div>`;
          }).join("")}
        </section>` : ""}
      ${content.checklist && content.checklist.length ? `
        <section class="card">
          <h2>This Week's Checklist</h2>
          <ul class="checklist">
            ${content.checklist.map((item) => {
              const checked = Boolean(Store.get(`check:week${pad(n)}:${item.id}`));
              return `<li><label class="${checked ? "checked" : ""}">
                <input type="checkbox" data-check="${item.id}" ${checked ? "checked" : ""}>
                <span>${esc(item.label)}</span>
              </label></li>`;
            }).join("")}
          </ul>
          <p style="margin-top:16px">
            <button type="button" class="btn ${Store.get(`week:${pad(n)}:complete`) ? "secondary" : ""}" id="week-complete-btn">
              ${Store.get(`week:${pad(n)}:complete`) ? "Week Complete — Undo" : "Mark Week as Complete"}
            </button>
          </p>
        </section>` : ""}`;
  }

  async function notesHtml(n, w, content) {
    const md = await loadNotes(n);
    if (md) return `<article class="card notes-body">${Markdown.render(md)}</article>`;
    return `<div class="card"><h2>Notes</h2><p class="muted">ဒီအပတ်အတွက် notes မကြာမီ လာမယ်။ အဲဒီအတောအတွင်း lesson preview ကို ကြည့်ထားပါ။</p></div>` + previewHtml(w);
  }

  function examHtml(n, w, content) {
    const cases = content && content.exam && content.exam.length
      ? content.exam
      : [{ id: "exam1", case: w.examCase, guide: "အဖြေကို အစဉ်လိုက် စဉ်းစားပြီး ရေးပါ။" }];
    return `
      <div class="card">
        <h2>Exam — Real-World Production Cases</h2>
        <p class="muted">အဖြေကို ကိုယ့်စကားနဲ့ ရေးပါ။ ရေးနေရင်း အလိုအလျောက် သိမ်းပေးတယ်${Store.apiAvailable ? " (cloud sync ဖြစ်တယ်)" : " (ဒီ device မှာ သိမ်းထားတယ်)"}။</p>
        ${cases.map((e) => {
          const v = Store.get(`exam:week${pad(n)}:${e.id}`) || "";
          return `
          <div class="exam-case">
            <blockquote style="margin-top:0">${esc(e.case)}</blockquote>
            ${e.guide ? `<p class="muted">${esc(e.guide)}</p>` : ""}
            <textarea data-exam="${e.id}" placeholder="Write your answer here…">${esc(v)}</textarea>
            <div class="save-note ${v ? "saved" : ""}">${v ? "✓ သိမ်းပြီးသား" : "မရေးရသေးဘူး"}</div>
          </div>`;
        }).join("")}
      </div>`;
  }

  function resourcesHtml(n, w, content) {
    const items = (content && content.resources) || [];
    return `
      <div class="card">
        <h2>Resources</h2>
        ${items.length ? `<ul class="pdf-list">${items.map((r) => {
          if (r.type === "pdf") {
            return `<li><a class="pdf-link" href="/files/${encodeURIComponent(r.file)}" target="_blank" rel="noopener">
              <span class="pdf-badge">PDF</span>
              <span>${esc(r.title)}<span class="pdf-meta">Browser မှာ ဖွင့်ဖတ်လို့ရတယ်၊ download လည်း လုပ်လို့ရတယ်</span></span>
              <span class="pdf-open">Open PDF →</span></a></li>`;
          }
          if (r.tab) return `<li><a class="pdf-link" href="#/week/${n}?tab=${r.tab}"><span>${esc(r.title)}</span><span class="pdf-open">Open →</span></a></li>`;
          if (r.url) return `<li><a class="pdf-link" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer"><span>${esc(r.title)}</span><span class="pdf-open">Open →</span></a></li>`;
          return `<li>${esc(r.title)}</li>`;
        }).join("")}</ul>`
        : `<p class="muted">ဒီအပတ်အတွက် resource မကြာမီ လာမယ်။ PDF တွေ၊ cheat sheet တွေ အားလုံးကို Library မှာလည်း စုထားတယ်။</p><p><a class="back-btn" href="#/library">Open Library →</a></p>`}
        <h3>Lab</h3>
        <div class="callout blue">${esc(w.lab)}</div>
        <h3>By the End of This Week</h3>
        <ul>${w.outcomes.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>
      </div>`;
  }

  async function renderWeek(n, tab) {
    const w = roadmap.weeks.find((x) => x.week === parseInt(n, 10));
    if (!w) { app.innerHTML = `<div class="card"><h2>Week Not Found</h2><p><a href="#/">Dashboard ကို ပြန်သွား</a></p></div>`; return; }
    const content = w.status === "available" ? await loadWeekContent(n) : null;
    syncQuizVersion(n, content);
    let body;
    if (tab === "notes") body = await notesHtml(n, w, content);
    else if (tab === "exam") body = examHtml(n, w, content);
    else if (tab === "resources") body = resourcesHtml(n, w, content);
    else body = lessonHtml(n, w, content);

    app.innerHTML = `
      <div class="week-head">
        <span class="wk">Week ${pad(n)} · ${esc(w.phase)}</span>
        ${w.status === "available" ? '<span class="badge available">Available</span>' : '<span class="badge coming">Coming soon</span>'}
        <h1>${esc(w.title)}</h1>
        <div class="muted">${fmtDate(w.start)} – ${fmtDate(w.end)} · ${esc(w.goal)}</div>
      </div>
      ${tabBar(n, tab)}
      ${body}
      <p class="prev-next">
        ${n > 1 ? `<a class="btn secondary" href="#/week/${n - 1}">← Week ${pad(n - 1)}</a>` : "<span></span>"}
        ${n < 53 ? `<a class="btn" href="#/week/${n + 1}">Week ${pad(n + 1)} →</a>` : "<span></span>"}
      </p>`;

    wireWeekInteractions(n, content);
  }

  function wireWeekInteractions(n, content) {
    // Copy buttons
    app.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = "Copied ✓"; }
        catch { btn.textContent = "Copy failed"; }
        setTimeout(() => { btn.textContent = "Copy"; }, 1500);
      });
    });

    // Quiz
    if (content) {
      const quizById = {};
      for (const m of content.modules || []) for (const q of m.quiz || []) quizById[q.id] = q;
      app.querySelectorAll("[data-quiz]").forEach((box) => {
        const q = quizById[box.dataset.quiz];
        box.querySelectorAll("[data-quiz-option]").forEach((btn) => {
          btn.addEventListener("click", () => {
            const chosen = Number(btn.dataset.quizOption);
            Store.set(`quiz:week${pad(n)}:${q.id}`, chosen);
            box.querySelectorAll("[data-quiz-option]").forEach((b, i) => {
              b.classList.toggle("correct", i === q.answer);
              b.classList.toggle("wrong", i === chosen && chosen !== q.answer);
              b.classList.toggle("chosen", i === chosen);
              let mark = b.querySelector(".opt-mark");
              const markText = i === q.answer ? "✓" : i === chosen ? "✕" : "";
              if (markText && !mark) {
                mark = document.createElement("span");
                mark.className = "opt-mark";
                mark.setAttribute("aria-hidden", "true");
                b.appendChild(mark);
              }
              if (mark) mark.textContent = markText;
            });
            const fb = box.querySelector(".quiz-feedback");
            fb.className = "quiz-feedback case-feedback show";
            fb.innerHTML = feedbackHtml(q, chosen, "scenario");
          });
        });
      });

      // Terminal practice
      const termById = {};
      for (const t of content.terminalPractice || []) termById[t.id] = t;
      const normalize = (s) => s.trim().replace(/\s+/g, " ");
      app.querySelectorAll("[data-term]").forEach((box) => {
        const t = termById[box.dataset.term];
        const input = box.querySelector("input");
        const fb = box.querySelector(".term-feedback");
        const check = () => {
          if (normalize(input.value) === normalize(t.expected)) {
            Store.set(`term:week${pad(n)}:${t.id}`, 1);
            fb.className = "term-feedback ok";
            fb.textContent = "✅ မှန်တယ်! " + t.expected;
          } else {
            fb.className = "term-feedback no";
            fb.textContent = "❌ မမှန်သေးဘူး — hint ကိုကြည့်ပြီး ထပ်ကြိုးစားပါ။";
          }
        };
        box.querySelector("[data-term-check]").addEventListener("click", check);
        input.addEventListener("keydown", (e) => { if (e.key === "Enter") check(); });
      });
    }

    // Checklist
    app.querySelectorAll("[data-check]").forEach((box) => {
      box.addEventListener("change", () => {
        Store.set(`check:week${pad(n)}:${box.dataset.check}`, box.checked ? 1 : 0);
        box.closest("label").classList.toggle("checked", box.checked);
      });
    });

    const completeBtn = document.getElementById("week-complete-btn");
    if (completeBtn) {
      completeBtn.addEventListener("click", () => {
        const now = Store.get(`week:${pad(n)}:complete`) ? 0 : 1;
        Store.set(`week:${pad(n)}:complete`, now);
        route(); // re-render
      });
    }

    // Exam autosave (debounced)
    app.querySelectorAll("[data-exam]").forEach((ta) => {
      const note = ta.parentElement.querySelector(".save-note");
      let timer = null;
      ta.addEventListener("input", () => {
        note.textContent = "ရေးနေတယ်…";
        note.classList.remove("saved");
        clearTimeout(timer);
        timer = setTimeout(() => {
          Store.set(`exam:week${pad(n)}:${ta.dataset.exam}`, ta.value);
          note.textContent = Store.apiAvailable ? "✓ သိမ်းပြီး (cloud sync)" : "✓ သိမ်းပြီး (ဒီ device မှာ)";
          note.classList.add("saved");
        }, 600);
      });
    });
  }

  // ---- deep learning ----------------------------------------------------
  // Collections are data-driven: library.deepCollections lists each
  // collection (title, subtitle, items source key in library.json,
  // route prefix). Add a future deep-learn collection by adding its
  // items array + one deepCollections entry — no code change needed.
  function deepCollections() {
    if (Array.isArray(library.deepCollections) && library.deepCollections.length) {
      return library.deepCollections;
    }
    return [
      { id: "deep-theory", source: "deepTheory", routePrefix: "deep",
        title: "Deep Theory — Learn Like the Teachers", cta: "Read Deep Theory", badge: "Deep Theory" },
      { id: "harry-yan-track", source: "harryTrack", routePrefix: "harry",
        title: "Harry Yan Track — The Journey to DevOps, In Depth", cta: "Start Module",
        badge: "Harry Yan Track", numbered: "Module",
        pdfPattern: "harry-{id}-study.pdf", progressPrefix: "harry" },
    ];
  }

  function deepCard(col, item) {
    const done = col.progressPrefix
      ? Boolean(Store.get(`${col.progressPrefix}:${item.id}:complete`)) : false;
    const meta = [
      item.teacher || null,
      item.articles ? `${item.articles.length} articles` : null,
      item.weeks && item.weeks.length ? `Deepens Week ${item.weeks.join(", ")}` : null,
    ].filter(Boolean).join(" · ");
    const pdf = col.pdfPattern
      ? `<a class="card-pdf-btn" href="/files/${col.pdfPattern.replace("{id}", encodeURIComponent(item.id))}" target="_blank" rel="noopener"><span class="pdf-badge">PDF</span> Open PDF →</a>`
      : "";
    return `
      <article class="deep-card${done ? " done" : ""}">
        <div class="deep-card-top">
          <span class="badge available">${esc(col.badge || col.title)}</span>
          ${done ? '<span class="badge done">✓ Complete</span>' : ""}
        </div>
        <h3><a class="card-main-link" href="#/${col.routePrefix}/${esc(item.id)}">${col.numbered && item.module ? `${esc(col.numbered)} ${item.module} — ` : ""}${esc(item.title)}</a></h3>
        <p>${esc(item.summary || "")}</p>
        ${meta ? `<p class="muted deep-meta">${esc(meta)}</p>` : ""}
        <div class="deep-card-actions">
          <span class="open-btn">${esc(col.cta || "Open")} →</span>
          ${pdf}
        </div>
      </article>`;
  }

  function renderDeepLearning() {
    const cols = deepCollections();
    const total = cols.reduce((n, c) => n + (library[c.source] || []).length, 0);
    app.innerHTML = `
      <h1 class="page-title">Deep Learning</h1>
      <p class="muted">Theory ကို အနက်ရှိုင်းဆုံး လေ့လာဖို့ နေရာ — collection ${cols.length} ခု၊ lesson ${total} ခု။ Card ကို နှိပ်လိုက်ရုံနဲ့ ဖွင့်ဖတ်လို့ရတယ်။</p>
      ${cols.map((col) => {
        const items = library[col.source] || [];
        const doneCount = col.progressPrefix
          ? items.filter((i) => Store.get(`${col.progressPrefix}:${i.id}:complete`)).length : 0;
        return `
        <h2 class="phase-title">${esc(col.title)}
          <span class="muted">· ${items.length} lessons${col.progressPrefix ? ` · ${doneCount}/${items.length} complete` : ""}</span>
        </h2>
        ${col.subtitle ? `<p class="muted">${esc(col.subtitle)}</p>` : ""}
        <div class="lib-grid">
          ${items.map((item) => deepCard(col, item)).join("")}
        </div>`;
      }).join("")}`;
  }

  // ---- library ----------------------------------------------------------
  function renderLibrary() {
    app.innerHTML = `
      <h1 class="page-title">Library</h1>
      <p class="muted">PDF resource တွေ၊ cheat sheet တွေ၊ glossary — အကုန် တစ်နေရာတည်း။ နှိပ်လို့ရတာတွေကို ခလုတ်ပုံစံနဲ့ ပြထားတယ်။</p>

      <a class="deep-banner" href="#/deep-learning">
        <span><b>Deep Learning</b><span class="pdf-meta">Deep Theory 9 ခုနဲ့ Harry Yan Track module 18 ခုက ဒီ tab အသစ်မှာ ရှိတယ်</span></span>
        <span class="open-btn">Open Deep Learning →</span>
      </a>

      <a class="deep-banner" href="#/cases">
        <span><b>Case Studies</b><span class="pdf-meta">Week တိုင်းအတွက် case တစ်ခု — famous postmortem တွေ၊ Harry Yan ရဲ့ case တွေ၊ interactive test တွေနဲ့</span></span>
        <span class="open-btn">Open Case Studies →</span>
      </a>

      <h2 class="phase-title">PDF Resources <span class="muted">· ${library.pdfs.length} PDFs</span></h2>
      <p class="muted">PDF တစ်ခုချင်းစီကို နှိပ်ရင် browser မှာ ဖွင့်ဖတ်လို့ရတယ်။</p>
      <div class="card">
        ${library.pdfs.length ? `<ul class="pdf-list">${library.pdfs.map((p) =>
          `<li><a class="pdf-link" href="/files/${encodeURIComponent(p.file)}" target="_blank" rel="noopener">
           <span class="pdf-badge">PDF</span>
           <span>${esc(p.title)}<span class="pdf-meta">Week ${pad(p.week)}</span></span>
           <span class="pdf-open">Open PDF →</span></a></li>`).join("")}</ul>`
          : '<p class="muted">PDF မရှိသေးဘူး။</p>'}
      </div>

      <h2 class="phase-title">Cheat Sheets <span class="muted">· ${library.cheatSheets.length} sheets</span></h2>
      <p class="muted">Cheat sheet နာမည်ကို နှိပ်ရင် အထဲက command တွေ ပွင့်လာမယ်။</p>
      <div class="cheat-list">
        ${library.cheatSheets.map((cs) => `
          <details class="cheat-sheet">
            <summary><span>${esc(cs.title)}</span><span class="cheat-toggle">Open ▾</span></summary>
            <div class="table-wrap"><table class="cheat-lines"><tbody>
              ${cs.lines.map(([cmd, what]) => `<tr><td>${esc(cmd)}</td><td>${esc(what)}</td></tr>`).join("")}
            </tbody></table></div>
          </details>`).join("")}
      </div>

      <h2 class="phase-title">Glossary — Technical Terms <span class="muted">· ${library.glossary.length} terms</span></h2>
      <div class="card">
        <input id="glossary-filter" class="glossary-filter" type="search"
               placeholder="Filter terms — ဥပမာ ssh, docker, dns…" aria-label="Filter glossary terms">
        <p class="muted" id="glossary-count"></p>
        <dl class="glossary" id="glossary-list">
          ${library.glossary.map((g) => `<div class="glossary-item" data-term="${esc((g.term + " " + g.meaning).toLowerCase())}"><dt>${esc(g.term)}</dt><dd>${esc(g.meaning)}</dd></div>`).join("")}
        </dl>
      </div>`;

    const filter = document.getElementById("glossary-filter");
    const count = document.getElementById("glossary-count");
    const items = [...app.querySelectorAll(".glossary-item")];
    const applyFilter = () => {
      const q = filter.value.trim().toLowerCase();
      let shown = 0;
      for (const el of items) {
        const show = !q || el.dataset.term.includes(q);
        el.style.display = show ? "" : "none";
        if (show) shown++;
      }
      count.textContent = q ? `${shown} term${shown === 1 ? "" : "s"} တွေ့တယ်` : "";
    };
    filter.addEventListener("input", applyFilter);
    applyFilter();
  }

  // ---- deep theory ------------------------------------------------------
  async function renderDeep(id) {
    const entry = (library.deepTheory || []).find((d) => d.id === id);
    if (!entry) {
      app.innerHTML = `<div class="card"><h2>Deep Theory</h2><p class="muted">ဒီ note ကို မတွေ့ဘူး။ <a href="#/deep-learning">Deep Learning</a> ကနေ ရွေးဖတ်ပါ။</p></div>`;
      return;
    }
    let md = null;
    try {
      const res = await fetch(`/content/notes/${entry.file}`);
      if (res.ok) md = await res.text();
    } catch { /* handled below */ }
    app.innerHTML = `
      <p><a class="back-btn" href="#/deep-learning">← Deep Learning</a></p>
      ${md ? `<article class="card notes-body">${Markdown.render(md)}</article>`
           : `<div class="card"><h2>${esc(entry.title)}</h2><p class="muted">Note ကို load လုပ်လို့မရဘူး။</p></div>`}`;
  }

  // ---- Harry Yan Track --------------------------------------------------
  async function renderHarry(id) {
    const track = library.harryTrack || [];
    const idx = track.findIndex((m) => m.id === id);
    const entry = track[idx];
    if (!entry) {
      app.innerHTML = `<div class="card"><h2>Harry Yan Track</h2><p class="muted">ဒီ module ကို မတွေ့ဘူး။ <a href="#/deep-learning">Deep Learning</a> ကနေ ရွေးဖတ်ပါ။</p></div>`;
      return;
    }
    let md = null;
    try {
      const res = await fetch(`/content/notes/${entry.file}`);
      if (res.ok) md = await res.text();
    } catch { /* handled below */ }
    const prev = track[idx - 1], next = track[idx + 1];
    const done = Boolean(Store.get(`harry:${entry.id}:complete`));
    app.innerHTML = `
      <p><a class="back-btn" href="#/deep-learning">← Deep Learning</a></p>
      ${md ? `<article class="card notes-body">${Markdown.render(md)}</article>`
           : `<div class="card"><h2>${esc(entry.title)}</h2><p class="muted">Module ကို load လုပ်လို့မရဘူး။</p></div>`}
      <div class="card">
        <button type="button" class="btn ${done ? "secondary" : ""}" id="harry-complete-btn">
          ${done ? "Module Complete — Undo" : "Mark Module as Complete"}</button>
        <p class="prev-next">
          ${prev ? `<a class="btn secondary" href="#/harry/${esc(prev.id)}">← Module ${prev.module}</a>` : "<span></span>"}
          ${next ? `<a class="btn" href="#/harry/${esc(next.id)}">Module ${next.module} →</a>` : "<span></span>"}
        </p>
      </div>`;
    document.getElementById("harry-complete-btn").addEventListener("click", () => {
      Store.set(`harry:${entry.id}:complete`, done ? 0 : 1);
      renderHarry(id);
    });
  }



  // ---- special deep learning lessons ------------------------------------
  async function renderSpecial(id) {
    const entry = (library.specialLessons || []).find((d) => d.id === id);
    if (!entry) {
      app.innerHTML = `<div class="card"><h2>Special Lesson</h2><p class="muted">ဒီ lesson ကို မတွေ့ဘူး။ <a href="#/deep-learning">Deep Learning</a> ကနေ ရွေးဖတ်ပါ။</p></div>`;
      return;
    }
    let md = null, data = { tests: [], openQuestions: [] };
    try { const r = await fetch(`/content/notes/${entry.file}`); if (r.ok) md = await r.text(); } catch {}
    try { data = await fetchJson(`/content/${entry.testsFile}`); } catch {}
    const tests = data.tests || [];
    const scoreOf = () => {
      let correct = 0, answered = 0;
      for (const t of tests) {
        const c = Store.get(`special:${id}:q${t.id}`);
        if (c !== undefined) { answered++; if (c === t.answer) correct++; }
      }
      return { correct, answered, total: tests.length };
    };
    const sc = scoreOf();
    const pct = sc.total ? Math.round((sc.answered / sc.total) * 100) : 0;
    const done = Boolean(Store.get(`special:${id}:complete`));
    app.innerHTML = `
      <p><a class="back-btn" href="#/deep-learning">← Deep Learning</a></p>
      ${md ? `<article class="card notes-body">${Markdown.render(md)}</article>`
           : `<div class="card"><h2>${esc(entry.title)}</h2><p class="muted">Lesson ကို load လုပ်လို့မရဘူး။</p></div>`}
      <section class="card" id="special-tests">
        <h2>Interactive Tests — Challenge Yourself</h2>
        <p class="muted">Test ${sc.total} ခု။ အဖြေနှိပ်တာနဲ့ မှန်/မှားနဲ့ ရှင်းလင်းချက် ချက်ချင်းပြမယ်။</p>
        <div class="progress-track light"><div class="progress-fill" id="special-test-fill" style="width:${pct}%"></div></div>
        <div class="muted" id="special-test-line">Answered ${sc.answered}/${sc.total} · Correct ${sc.correct}</div>
        ${tests.map((t, i) => {
          const chosen = Store.get(`special:${id}:q${t.id}`);
          return `<div class="quiz case-test" data-special-test="${esc(t.id)}">
            <div class="case-test-head"><span class="muted">Test ${i + 1}</span></div>
            <div class="q">${inline(t.question)}</div>
            <div class="quiz-options">
              ${t.options.map((opt, oi) => {
                let cls = "";
                if (chosen !== undefined) cls = oi === t.answer ? "correct" : oi === chosen ? "wrong" : "";
                const mark = chosen === undefined ? "" : oi === t.answer ? "✓" : oi === chosen ? "✕" : "";
                return `<button type="button" class="quiz-option case-option ${cls}${oi === chosen ? " chosen" : ""}" data-special-option="${oi}">
                  <span class="opt-letter">${OPT_LETTERS[oi] || oi + 1}</span>
                  <span class="opt-text">${inline(opt)}</span>
                  ${mark ? `<span class="opt-mark" aria-hidden="true">${mark}</span>` : ""}
                </button>`;
              }).join("")}
            </div>
            <div class="quiz-feedback case-feedback ${chosen !== undefined ? "show" : ""}">
              ${chosen !== undefined ? feedbackHtml(t, chosen, "case") : ""}
            </div>
          </div>`;
        }).join("")}
        <p style="margin-top:16px"><button type="button" class="btn secondary" id="special-reset-btn">Reset Tests — Try Again</button></p>
      </section>
      ${(data.openQuestions || []).length ? `<section class="card">
        <h2>Open Questions — Answer in Chat</h2>
        <p class="muted">Prompt ကို copy လုပ်ပြီး Muse နဲ့ chat မှာ ဖြေပါ — result နဲ့ explanation ပြန်ပေးလိမ့်မယ်။</p>
        ${data.openQuestions.map((oq, i) => {
          const q = typeof oq === "string" ? oq : oq.question;
          const prompt = typeof oq === "string" ? oq : (oq.prompt || oq.question);
          return `<div class="open-question"><h3>Open Question ${i + 1}</h3><p>${inline(q)}</p>
            <div class="case-prompt"><code>${esc(prompt)}</code>
            <button type="button" class="copy-btn" data-copy="${esc(prompt)}">Copy Prompt</button></div></div>`;
        }).join("")}
      </section>` : ""}
      <div class="card">
        <button type="button" class="btn ${done ? "secondary" : ""}" id="special-complete-btn">
          ${done ? "Lesson Complete — Undo" : "Mark Lesson as Complete"}</button>
      </div>`;
    const byId = {}; for (const t of tests) byId[t.id] = t;
    app.querySelectorAll("[data-special-test]").forEach((box) => {
      const t = byId[box.dataset.specialTest]; if (!t) return;
      box.querySelectorAll("[data-special-option]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const chosen = Number(btn.dataset.specialOption);
          Store.set(`special:${id}:q${t.id}`, chosen);
          box.querySelectorAll("[data-special-option]").forEach((b, i) => {
            b.classList.toggle("correct", i === t.answer);
            b.classList.toggle("wrong", i === chosen && chosen !== t.answer);
            b.classList.toggle("chosen", i === chosen);
          });
          const fb = box.querySelector(".quiz-feedback");
          fb.className = "quiz-feedback case-feedback show";
          fb.innerHTML = feedbackHtml(t, chosen, "case");
          const s2 = scoreOf();
          Store.set(`special:${id}:score`, s2);
          const line = document.getElementById("special-test-line");
          const fill = document.getElementById("special-test-fill");
          if (line) line.textContent = `Answered ${s2.answered}/${s2.total} · Correct ${s2.correct}`;
          if (fill) fill.style.width = (s2.total ? Math.round((s2.answered / s2.total) * 100) : 0) + "%";
        });
      });
    });
    const rb = document.getElementById("special-reset-btn");
    if (rb) rb.addEventListener("click", () => {
      for (const t of tests) Store.delete(`special:${id}:q${t.id}`);
      renderSpecial(id);
    });
    app.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = "Copied ✓"; }
        catch { btn.textContent = "Copy failed"; }
        setTimeout(() => { btn.textContent = "Copy Prompt"; }, 1500);
      });
    });
    document.getElementById("special-complete-btn").addEventListener("click", () => {
      Store.set(`special:${id}:complete`, done ? 0 : 1);
      renderSpecial(id);
    });
  }

  // ---- case studies -----------------------------------------------------
  // One case per week: public/content/cases/week-<nn>.json, indexed by
  // public/content/cases/index.json. Harry Yan's approach: approach ->
  // investigate -> evaluate -> solve -> why this solution. Each case has
  // 20-30 interactive tests (immediate feedback) + open questions to
  // answer in chat with Muse. Progress keys (per-user via Store):
  //   case:week<nn>:q<test-id>   chosen option index
  //   case:week<nn>:score        { correct, total, answered }
  //   case:week<nn>:complete     1 when every test is answered
  //   case:week<nn>:open:<id>    1 when open question discussed in chat
  //   case:week<nn>:ver          testsVersion the saved answers belong to;
  //                              a version bump clears old answers once
  let caseIndex = null;
  const caseCache = {};

  async function loadCaseIndex() {
    if (caseIndex) return caseIndex;
    try {
      const data = await fetchJson("/content/cases/index.json");
      caseIndex = Array.isArray(data) ? data : data.cases || [];
    } catch {
      caseIndex = [];
    }
    return caseIndex;
  }

  async function loadCase(n) {
    if (n in caseCache) return caseCache[n];
    try {
      caseCache[n] = await fetchJson(`/content/cases/week-${pad(n)}.json`);
    } catch {
      caseCache[n] = null;
    }
    return caseCache[n];
  }

  const SOURCE_LABELS = {
    famous: "Famous Case",
    harry: "Harry Yan",
    scenario: "Production Scenario",
    real: "Real Incident",
  };

  function caseScore(n, tests) {
    let correct = 0, answered = 0;
    for (const t of tests || []) {
      const chosen = Store.get(`case:week${pad(n)}:q${t.id}`);
      if (chosen !== undefined) {
        answered++;
        if (chosen === t.answer) correct++;
      }
    }
    return { correct, answered, total: (tests || []).length };
  }

  function caseCard(entry) {
    const n = entry.id || entry.week;
    const stale = entry.testsVersion &&
      Store.get(`case:week${pad(n)}:ver`) !== entry.testsVersion;
    const saved = stale ? null : Store.get(`case:week${pad(n)}:score`);
    const complete = !stale && Boolean(Store.get(`case:week${pad(n)}:complete`));
    const scoreText = saved && saved.answered
      ? `Score ${saved.correct}/${saved.total} · answered ${saved.answered}/${saved.total}`
      : `${entry.tests} tests`;
    return `
      <article class="deep-card case-card${complete ? " done" : ""}">
        <div class="deep-card-top">
          <span class="badge available">Week ${pad(entry.week)} Case</span>
          <span class="badge case-source case-source-${esc(entry.sourceType || "scenario")}">${esc(SOURCE_LABELS[entry.sourceType] || "Case Study")}</span>
          ${complete ? '<span class="badge done">✓ Complete</span>' : ""}
        </div>
        <h3><a class="card-main-link" href="#/case/${n}">${esc(entry.title)}</a></h3>
        <p>${esc(entry.subtitle || entry.summary || "")}</p>
        <p class="muted deep-meta">${esc(entry.sourceName || "")}${entry.complexity ? " · " + esc(entry.complexity) : ""} · ${esc(scoreText)}</p>
        <div class="deep-card-actions">
          <span class="open-btn">${complete ? "Review Case" : saved && saved.answered ? "Continue Case" : "Start Case"} →</span>
        </div>
      </article>`;
  }

  async function renderCases() {
    const cases = await loadCaseIndex();
    const byWeek = {};
    for (const c of cases) (byWeek[c.week] = byWeek[c.week] || []).push(c);
    const phases = [];
    for (const w of roadmap.weeks) {
      let ph = phases.find((p) => p.name === w.phase);
      if (!ph) { ph = { name: w.phase, weeks: [] }; phases.push(ph); }
      ph.weeks.push(w);
    }
    const doneCount = cases.filter((c) =>
      Store.get(`case:week${pad(c.id || c.week)}:complete`)).length;
    const totalTests = cases.reduce((sum, c) => sum + (c.tests || 0), 0);
    app.innerHTML = `
      <h1 class="page-title">Case Studies</h1>
      <p class="muted">Week တိုင်းအတွက် case တစ်ခု — Harry Yan ရဲ့ ချဉ်းကပ်ပုံအတိုင်း: ဘယ်လိုချဉ်းကပ်၊ လေ့လာ၊ အကဲဖြတ်၊ ဖြေရှင်း၊ ဘာကြောင့် ဒီနည်းနဲ့ ဖြေရှင်းတာလဲ။ Case ${cases.length} ခု · interactive test ${totalTests} ခု · ပြီးတာ ${doneCount}/${cases.length}။ Card ကို နှိပ်လိုက်ရုံနဲ့ ဖွင့်လို့ရတယ်။</p>
      ${phases.map((ph) => {
        const entries = ph.weeks.flatMap((w) => byWeek[w.week] || []);
        if (!entries.length) return "";
        return `
        <h2 class="phase-title">${esc(ph.name)}
          <span class="muted">· Week ${ph.weeks[0].week}–${ph.weeks[ph.weeks.length - 1].week} · ${entries.length} cases</span>
        </h2>
        <div class="lib-grid">
          ${entries.map(caseCard).join("")}
        </div>`;
      }).join("")}`;
  }


  // Per-option explanations, laid out for easy reading:
  //   result banner -> your pick (clean card) -> key point ->
  //   expandable cards for the other options.
  // Each wrong option is useful in some other case; when its
  // explanation ends with a "...case..." sentence, that sentence is
  // shown as a labelled "Useful when" row and the rest as
  // "Why not here". Otherwise the text is shown as-is.
  const OPT_LETTERS = ["A", "B", "C", "D", "E", "F"];

  function splitExplain(text, isAnswer) {
    const clean = String(text || "").trim();
    if (!clean) return "";
    if (isAnswer) {
      return `<div class="fb-row"><span class="fb-row-label ok">Why it fits</span><p>${esc(clean)}</p></div>`;
    }
    const parts = clean.split("။").map((x) => x.trim()).filter(Boolean);
    if (parts.length >= 2 && /case/i.test(parts[parts.length - 1])) {
      const useful = parts.pop() + "။";
      const whyNot = parts.join("။ ") + "။";
      return `<div class="fb-row"><span class="fb-row-label no">Why not here</span><p>${esc(whyNot)}</p></div>`
        + `<div class="fb-row"><span class="fb-row-label alt">Useful when</span><p>${esc(useful)}</p></div>`;
    }
    return `<div class="fb-row"><span class="fb-row-label no">Why not here</span><p>${esc(clean)}</p></div>`;
  }

  function fbOptionCard(t, oi, per, tag, tagCls) {
    return `
      <div class="fb-option ${tagCls}">
        <div class="fb-option-head">
          <span class="fb-letter">${OPT_LETTERS[oi] || oi + 1}</span>
          <span class="fb-tag ${tagCls}">${tag}</span>
        </div>
        <p class="fb-option-text">${inline(t.options[oi])}</p>
        ${splitExplain(per[oi], oi === t.answer)}
      </div>`;
  }

  function feedbackHtml(t, chosen, kind = "case") {
    const right = chosen === t.answer;
    const per = Array.isArray(t.optionExplains) ? t.optionExplains : [];
    let html = `
      <div class="fb-banner ${right ? "ok" : "no"}">
        <span class="fb-banner-icon" aria-hidden="true">${right ? "✓" : "✕"}</span>
        <span class="fb-banner-text">
          <strong>${right ? "Correct — မှန်တယ်" : "Not quite — မမှန်သေးဘူး"}</strong>
          <span>${right
            ? `ဒီ ${kind} အတွက် အကောင်းဆုံး အဖြေကို ရွေးလိုက်တာပဲ။`
            : `အဖြေမှန်က ${OPT_LETTERS[t.answer]} ပါ။ အောက်မှာ ဘာကြောင့်လဲ ကြည့်ပါ။`}</span>
        </span>
      </div>`;
    if (per[chosen]) {
      html += fbOptionCard(t, chosen, per,
        right ? `Your pick · Correct for this ${kind}` : "Your pick",
        right ? "is-correct" : "is-wrong");
    } else if (t.explain) {
      html += `<div class="fb-option"><div class="fb-row"><p>${esc(t.explain)}</p></div></div>`;
    }
    if (t.explain && per[chosen] && t.explain !== per[chosen]) {
      html += `
      <div class="fb-keypoint">
        <span class="fb-row-label key">Key point</span>
        <p>${esc(t.explain)}</p>
      </div>`;
    }
    const others = t.options
      .map((opt, oi) => oi)
      .filter((oi) => oi !== chosen && per[oi]);
    if (others.length) {
      // Correct option first so the right reasoning is easy to find.
      others.sort((a, b) => (b === t.answer) - (a === t.answer));
      html += `
      <details class="case-why-others">
        <summary>
          <span>Why the other options don't fit here</span>
          <span class="fb-count">${others.length} options</span>
          <span class="fb-chevron" aria-hidden="true">▾</span>
        </summary>
        <div class="fb-others">
          ${others.map((oi) => fbOptionCard(t, oi, per,
            oi === t.answer ? `Correct for this ${kind}` : "Useful elsewhere",
            oi === t.answer ? "is-correct" : "is-alt")).join("")}
        </div>
      </details>`;
    }
    return html;
  }

  function caseFeedbackHtml(t, chosen) { return feedbackHtml(t, chosen, "case"); }

  // When a case's testsVersion changes, saved answers belong to the old
  // questions — clear them once so scores stay honest.
  function syncCaseVersion(n, data) {
    const ver = data.testsVersion || 1;
    if (Store.get(`case:week${pad(n)}:ver`) === ver) return;
    for (const t of data.tests || []) {
      Store.delete(`case:week${pad(n)}:q${t.id}`);
    }
    Store.set(`case:week${pad(n)}:score`,
      { correct: 0, answered: 0, total: (data.tests || []).length });
    Store.set(`case:week${pad(n)}:complete`, 0);
    Store.set(`case:week${pad(n)}:ver`, ver);
  }

  function caseTestHtml(n, t, i) {
    const chosen = Store.get(`case:week${pad(n)}:q${t.id}`);
    return `
      <div class="quiz case-test" data-case-test="${esc(t.id)}">
        <div class="case-test-head">
          <span class="badge case-topic">${esc(t.topic || "Theory")}</span>
          <span class="muted">Test ${i + 1}</span>
        </div>
        <div class="q">${inline(t.question)}</div>
        <div class="quiz-options">
          ${t.options.map((opt, oi) => {
            let cls = "";
            if (chosen !== undefined) {
              if (oi === t.answer) cls = "correct";
              else if (oi === chosen) cls = "wrong";
            }
            const mark = chosen === undefined ? ""
              : oi === t.answer ? "✓" : oi === chosen ? "✕" : "";
            return `<button type="button" class="quiz-option case-option ${cls}${oi === chosen ? " chosen" : ""}" data-case-option="${oi}">
              <span class="opt-letter">${OPT_LETTERS[oi] || oi + 1}</span>
              <span class="opt-text">${inline(opt)}</span>
              ${mark ? `<span class="opt-mark" aria-hidden="true">${mark}</span>` : ""}
            </button>`;
          }).join("")}
        </div>
        <div class="quiz-feedback case-feedback ${chosen !== undefined ? "show" : ""}">
          ${chosen !== undefined ? caseFeedbackHtml(t, chosen) : ""}
        </div>
      </div>`;
  }

  async function renderCase(n) {
    const data = await loadCase(n);
    if (!data) {
      app.innerHTML = `<div class="card"><h2>Case Study</h2><p class="muted">ဒီ case ကို မတွေ့ဘူး။ <a href="#/cases">Case Studies</a> ကနေ ရွေးဖတ်ပါ။</p></div>`;
      return;
    }
    syncCaseVersion(n, data);
    const w = roadmap.weeks.find((x) => x.week === parseInt(n, 10));
    const score = caseScore(n, data.tests);
    const pct = score.total ? Math.round((score.answered / score.total) * 100) : 0;
    app.innerHTML = `
      <p><a class="back-btn" href="#/cases">← Case Studies</a></p>
      <section class="card case-hero">
        <div class="deep-card-top">
          <span class="badge available">Week ${pad(parseInt(n, 10))} Case</span>
          <span class="badge case-source case-source-${esc(data.sourceType || "scenario")}">${esc(SOURCE_LABELS[data.sourceType] || "Case Study")}</span>
          ${data.complexity ? `<span class="badge coming">${esc(data.complexity)}</span>` : ""}
        </div>
        <h1 class="case-title">${esc(data.title)}</h1>
        ${data.subtitle ? `<p class="case-subtitle">${esc(data.subtitle)}</p>` : ""}
        ${data.summary ? `<p>${inline(data.summary)}</p>` : ""}
        <p class="muted">${w ? esc(w.title) + " · " : ""}${esc(data.sourceName || "")}
          ${data.sourceUrl ? ` · <a href="${esc(data.sourceUrl)}" target="_blank" rel="noopener noreferrer">Source →</a>` : ""}
          · <a href="#/week/${parseInt(n, 10)}">Week ${pad(parseInt(n, 10))} lesson →</a></p>
        <div class="progress-track light"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="muted" id="case-score-line">Tests: answered ${score.answered}/${score.total} · correct ${score.correct}/${score.total}</div>
      </section>

      ${(data.sections || []).map((sec) => `
        <section class="card">
          <h2>${esc(sec.heading)}</h2>
          ${(sec.body || []).map((para) => `<p>${inline(para)}</p>`).join("")}
        </section>`).join("")}

      <section class="card" id="case-tests">
        <h2>Interactive Tests — Challenge Yourself</h2>
        <p class="muted">Test ${score.total} ခု။ အဖြေကို နှိပ်လိုက်တာနဲ့ မှန်/မှား နဲ့ ရှင်းလင်းချက်ကို ချက်ချင်းပြမယ်။ Score က အလိုအလျောက် သိမ်းထားတယ်။</p>
        <div class="progress-track light"><div class="progress-fill" id="case-test-fill" style="width:${pct}%"></div></div>
        <div class="muted" id="case-test-line">Answered ${score.answered}/${score.total} · Correct ${score.correct}</div>
        ${(data.tests || []).map((t, i) => caseTestHtml(n, t, i)).join("")}
        <p style="margin-top:16px">
          <button type="button" class="btn secondary" id="case-reset-btn">Reset Tests — Try Again</button>
        </p>
      </section>

      ${(data.openQuestions || []).length ? `
      <section class="card">
        <h2>Open Questions — Answer in Chat</h2>
        <p class="muted">ဒီမေးခွန်းတွေက auto-grade လုပ်လို့မရဘူး။ Prompt ကို copy လုပ်ပြီး Muse နဲ့ chat မှာ အဖြေပြောပါ — Muse က result နဲ့ explanation ပြန်ပေးလိမ့်မယ်။ ဆွေးနွေးပြီးရင် checkbox ကို အမှန်ခြစ်ထားပါ။</p>
        ${data.openQuestions.map((oq, i) => {
          const doneOpen = Boolean(Store.get(`case:week${pad(n)}:open:${oq.id}`));
          return `
          <div class="open-question">
            <h3>Open Question ${i + 1}</h3>
            <p>${inline(oq.question)}</p>
            <div class="case-prompt"><code>${esc(oq.prompt)}</code>
              <button type="button" class="copy-btn" data-copy="${esc(oq.prompt)}">Copy Prompt</button>
            </div>
            <label class="open-done ${doneOpen ? "checked" : ""}">
              <input type="checkbox" data-case-open="${esc(oq.id)}" ${doneOpen ? "checked" : ""}>
              <span>Chat မှာ ဖြေပြီး Muse က grade လုပ်ပြီးပြီ</span>
            </label>
          </div>`;
        }).join("")}
      </section>` : ""}

      <p class="prev-next">
        ${typeof n === "number" && n > 1 ? `<a class="btn secondary" href="#/case/${n - 1}">← Week ${pad(n - 1)} Case</a>` : "<span></span>"}
        ${typeof n === "number" && n < 53 ? `<a class="btn" href="#/case/${n + 1}">Week ${pad(n + 1)} Case →</a>` : "<span></span>"}
      </p>`;

    wireCaseInteractions(n, data);
  }

  function wireCaseInteractions(n, data) {
    const testById = {};
    for (const t of data.tests || []) testById[t.id] = t;

    const updateScore = () => {
      const s = caseScore(n, data.tests);
      Store.set(`case:week${pad(n)}:score`, s);
      Store.set(`case:week${pad(n)}:complete`,
        s.total > 0 && s.answered === s.total ? 1 : 0);
      const pct = s.total ? Math.round((s.answered / s.total) * 100) : 0;
      const line = document.getElementById("case-test-line");
      const fill = document.getElementById("case-test-fill");
      const heroLine = document.getElementById("case-score-line");
      if (line) line.textContent = `Answered ${s.answered}/${s.total} · Correct ${s.correct}`;
      if (fill) fill.style.width = pct + "%";
      if (heroLine) heroLine.textContent =
        `Tests: answered ${s.answered}/${s.total} · correct ${s.correct}/${s.total}`;
    };

    app.querySelectorAll("[data-case-test]").forEach((box) => {
      const t = testById[box.dataset.caseTest];
      if (!t) return;
      box.querySelectorAll("[data-case-option]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const chosen = Number(btn.dataset.caseOption);
          Store.set(`case:week${pad(n)}:q${t.id}`, chosen);
          box.querySelectorAll("[data-case-option]").forEach((b, i) => {
            b.classList.toggle("correct", i === t.answer);
            b.classList.toggle("wrong", i === chosen && chosen !== t.answer);
            b.classList.toggle("chosen", i === chosen);
            const markEl = b.querySelector(".opt-mark");
            const mark = i === t.answer ? "✓" : i === chosen ? "✕" : "";
            if (mark && !markEl) {
              const span = document.createElement("span");
              span.className = "opt-mark"; span.setAttribute("aria-hidden", "true");
              span.textContent = mark; b.appendChild(span);
            } else if (markEl) {
              if (mark) markEl.textContent = mark; else markEl.remove();
            }
          });
          const fb = box.querySelector(".quiz-feedback");
          fb.className = "quiz-feedback case-feedback show";
          fb.innerHTML = caseFeedbackHtml(t, chosen);
          updateScore();
        });
      });
    });

    const resetBtn = document.getElementById("case-reset-btn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        for (const t of data.tests || []) {
          Store.delete(`case:week${pad(n)}:q${t.id}`);
        }
        Store.set(`case:week${pad(n)}:score`, { correct: 0, answered: 0, total: (data.tests || []).length });
        Store.set(`case:week${pad(n)}:complete`, 0);
        renderCase(n);
      });
    }

    app.querySelectorAll("[data-copy]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        try { await navigator.clipboard.writeText(btn.dataset.copy); btn.textContent = "Copied ✓"; }
        catch { btn.textContent = "Copy failed"; }
        setTimeout(() => { btn.textContent = "Copy Prompt"; }, 1500);
      });
    });

    app.querySelectorAll("[data-case-open]").forEach((box) => {
      box.addEventListener("change", () => {
        Store.set(`case:week${pad(n)}:open:${box.dataset.caseOpen}`, box.checked ? 1 : 0);
        box.closest("label").classList.toggle("checked", box.checked);
      });
    });
  }

  // ---- search -----------------------------------------------------------
  async function renderSearch(query) {
    const q = query.trim().toLowerCase();
    if (!q) {
      app.innerHTML = `<div class="card"><h2>Search</h2><p class="muted">Command တစ်ခု ဒါမှမဟုတ် topic တစ်ခု ရိုက်ရှာပါ — ဥပမာ <code>ssh</code>, <code>docker</code>, <code>kubernetes</code>။</p></div>`;
      return;
    }
    const results = [];
    const hit = (text) => text && text.toLowerCase().includes(q);

    for (const w of roadmap.weeks) {
      const fields = [w.title, w.phase, w.goal, w.lab, w.examCase,
        ...w.lessons.flatMap((l) => [l.title, ...l.bullets]), ...w.outcomes];
      const found = fields.find(hit);
      if (found) {
        results.push({
          where: `Week ${pad(w.week)} · ${w.phase}`,
          title: w.title,
          snippet: found,
          href: `#/week/${w.week}`,
        });
      }
      if (w.status === "available") {
        const content = await loadWeekContent(w.week);
        if (content) {
          for (const m of content.modules || []) {
            const texts = [m.title, ...(m.theory || []),
              ...(m.commands || []).map((c) => c.cmd + " — " + c.explain)];
            const f = texts.find(hit);
            if (f) results.push({
              where: `Week ${pad(w.week)} · Lesson`,
              title: m.title, snippet: f, href: `#/week/${w.week}?tab=lesson`,
            });
          }
        }
        const md = await loadNotes(w.week);
        if (md) {
          const line = md.split("\n").find(hit);
          if (line) results.push({
            where: `Week ${pad(w.week)} · Notes`,
            title: "Week " + pad(w.week) + " Notes",
            snippet: line.replace(/^#+\s*/, ""),
            href: `#/week/${w.week}?tab=notes`,
          });
        }
      }
    }
    for (const d of library.deepTheory || []) {
      if (hit(d.title) || hit(d.summary) || hit(d.teacher)) results.push({
        where: "Deep Learning · Deep Theory", title: d.title,
        snippet: d.summary, href: "#/deep/" + d.id,
      });
    }
    for (const m of library.specialLessons || []) {
      if (hit(m.title) || hit(m.summary)) results.push({
        where: "Deep Learning · Special Lesson", title: m.title,
        snippet: m.summary, href: "#/special/" + m.id,
      });
    }
    for (const m of library.harryTrack || []) {
      if (hit(m.title) || hit(m.summary)) results.push({
        where: "Deep Learning · Harry Yan Track · Module " + m.module, title: m.title,
        snippet: m.summary, href: "#/harry/" + m.id,
      });
    }
    for (const c of await loadCaseIndex()) {
      if (hit(c.title) || hit(c.subtitle) || hit(c.summary) || hit(c.sourceName)) results.push({
        where: "Case Studies · Week " + pad(c.week), title: c.title,
        snippet: c.summary || c.subtitle || "", href: "#/case/" + (c.id || c.week),
      });
    }
    for (const cs of library.cheatSheets) {
      const line = cs.lines.find(([cmd, what]) => hit(cmd) || hit(what));
      if (line) results.push({
        where: "Library · Cheat Sheet", title: cs.title,
        snippet: line[0] + " — " + line[1], href: "#/library",
      });
    }
    for (const g of library.glossary) {
      if (hit(g.term) || hit(g.meaning)) results.push({
        where: "Library · Glossary", title: g.term, snippet: g.meaning, href: "#/library",
      });
    }

    const highlight = (s) => {
      const idx = s.toLowerCase().indexOf(q);
      if (idx < 0) return esc(s);
      return esc(s.slice(0, idx)) + "<mark>" + esc(s.slice(idx, idx + q.length)) + "</mark>" + esc(s.slice(idx + q.length));
    };

    app.innerHTML = `
      <h1 class="page-title">Search: “${esc(query)}”</h1>
      <p class="muted">${results.length} result${results.length === 1 ? "" : "s"} တွေ့တယ်။</p>
      ${results.length ? results.map((r) => `
        <a class="search-result" href="${r.href}">
          <div class="where">${esc(r.where)}</div>
          <b>${esc(r.title)}</b>
          <div class="muted">${highlight(r.snippet.slice(0, 220))}</div>
          <span class="open-cue">Open →</span>
        </a>`).join("")
        : `<div class="card"><p>ဘာမှ မတွေ့ဘူး။ စာလုံးပေါင်း စစ်ပြီး ထပ်ရှာကြည့်ပါ။</p></div>`}`;
  }

  // ---- router -----------------------------------------------------------
  function setActiveNav(name) {
    document.querySelectorAll("[data-nav]").forEach((a) =>
      a.classList.toggle("active", a.dataset.nav === name));
  }

  async function route() {
    const hash = location.hash || "#/";
    const [path, queryString] = hash.slice(1).split("?");
    const params = new URLSearchParams(queryString || "");
    const parts = path.split("/").filter(Boolean);
    window.scrollTo(0, 0);

    if (parts.length === 0) { setActiveNav("home"); await renderDashboard(); }
    else if (parts[0] === "week" && parts[1]) {
      setActiveNav("");
      await renderWeek(Number(parts[1]), params.get("tab") || "lesson");
    }
    else if (parts[0] === "library") { setActiveNav("library"); renderLibrary(); }
    else if (parts[0] === "deep-learning") { setActiveNav("deep"); renderDeepLearning(); }
    else if (parts[0] === "cases") { setActiveNav("cases"); await renderCases(); }
    else if (parts[0] === "case" && parts[1]) { setActiveNav("cases"); await renderCase(/\d/.test(parts[1]) && /[a-z]/i.test(parts[1]) ? parts[1] : Number(parts[1])); }
    else if (parts[0] === "deep" && parts[1]) { setActiveNav("deep"); await renderDeep(parts[1]); }
    else if (parts[0] === "special" && parts[1]) { setActiveNav("deep"); await renderSpecial(parts[1]); }
    else if (parts[0] === "harry" && parts[1]) { setActiveNav("deep"); await renderHarry(parts[1]); }
    else if (parts[0] === "search") { setActiveNav(""); await renderSearch(params.get("q") || ""); }
    else { setActiveNav("home"); await renderDashboard(); }
  }

  document.getElementById("search-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = document.getElementById("search-input").value.trim();
    if (q) location.hash = "#/search?q=" + encodeURIComponent(q);
  });

  window.addEventListener("hashchange", route);

  (async function boot() {
    try {
      [roadmap, library] = await Promise.all([
        fetchJson("/content/roadmap.json"),
        fetchJson("/content/library.json"),
      ]);
    } catch (err) {
      app.innerHTML = `<div class="card"><h2>Could Not Load Content</h2><p class="muted">${esc(String(err.message || err))}</p></div>`;
      return;
    }
    await Store.init();
    await route();
  })();
})();

  // ---- top bar: search toggle (mobile) + hide on scroll down ----
  (function () {
    const bar = document.querySelector(".topbar");
    const toggle = document.getElementById("search-toggle");
    const form = document.getElementById("search-form");
    const input = document.getElementById("search-input");
    if (toggle && form) {
      toggle.addEventListener("click", () => {
        const open = form.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(open));
        if (open && input) input.focus();
      });
      form.addEventListener("submit", () => form.classList.remove("open"));
    }
    if (bar) {
      let lastY = window.scrollY;
      window.addEventListener("scroll", () => {
        const y = window.scrollY;
        const searching = form && form.classList.contains("open");
        if (!searching && y > 120 && y > lastY + 4) bar.classList.add("hidden");
        else if (y < lastY - 4 || y <= 120) bar.classList.remove("hidden");
        lastY = y;
      }, { passive: true });
    }
  })();
