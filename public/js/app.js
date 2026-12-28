// Learning Website SPA — hash routing, no build step.
//
// Routes:
//   #/                          dashboard (53-week roadmap + progress)
//   #/week/<n>?tab=lesson|notes|exam|resources
//   #/deep-learning             Deep Theory + Harry Yan Track (+ future
//                               collections from library.deepCollections)
//   #/library                   PDFs, cheat sheets, glossary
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
    for (const mod of content.modules || []) {
      for (const q of mod.quiz || []) {
        total++;
        if (Store.get(`quiz:week${pad(n)}:${q.id}`) === q.answer) done++;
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
        <div class="q">${esc(q.question)}</div>
        <div class="quiz-options">
          ${q.options.map((opt, i) => {
            let cls = "";
            if (chosen !== undefined) {
              if (i === q.answer) cls = "correct";
              else if (i === chosen) cls = "wrong";
            }
            return `<button type="button" class="quiz-option ${cls}" data-quiz-option="${i}">${esc(opt)}</button>`;
          }).join("")}
        </div>
        <div class="quiz-feedback ${chosen !== undefined ? "show " + (chosen === q.answer ? "ok" : "no") : ""}">
          ${chosen !== undefined ? (chosen === q.answer ? "✅ မှန်တယ်။ " : "❌ မမှန်သေးဘူး။ ") + esc(q.explain) : ""}
        </div>
      </div>`;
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
    const w = roadmap.weeks.find((x) => x.week === n);
    if (!w) { app.innerHTML = `<div class="card"><h2>Week Not Found</h2><p><a href="#/">Dashboard ကို ပြန်သွား</a></p></div>`; return; }
    const content = w.status === "available" ? await loadWeekContent(n) : null;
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
            });
            const fb = box.querySelector(".quiz-feedback");
            fb.className = "quiz-feedback show " + (chosen === q.answer ? "ok" : "no");
            fb.textContent = (chosen === q.answer ? "✅ မှန်တယ်။ " : "❌ မမှန်သေးဘူး။ ") + q.explain;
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
    for (const m of library.harryTrack || []) {
      if (hit(m.title) || hit(m.summary)) results.push({
        where: "Deep Learning · Harry Yan Track · Module " + m.module, title: m.title,
        snippet: m.summary, href: "#/harry/" + m.id,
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
    else if (parts[0] === "deep" && parts[1]) { setActiveNav("deep"); await renderDeep(parts[1]); }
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
