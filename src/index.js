// Private Learning Website — Cloudflare Worker.
//
// Routes:
//   GET    /api/health            -> { ok, db, files } capability probe
//   GET    /api/progress          -> { items: { key: {value, updated_at} } }
//   PUT    /api/progress          -> { key, value } upsert one item
//   DELETE /api/progress?key=...  -> delete one item
//   GET    /files/<name>          -> stream file from KV (PDFs)
//   everything else               -> static assets (SPA fallback)
//
// Auth is expected to be Cloudflare Access in front of the whole site
// (see README). There is deliberately no login code here: Access
// rejects unauthenticated requests before they reach this Worker.
//
// If the D1 / KV bindings are not configured yet, the API answers 501
// and the frontend transparently falls back to localStorage.

const JSON_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

const KEY_RE = /^[a-z0-9:_-]{1,200}$/i;

async function handleProgress(request, env) {
  if (!env.DB) {
    return json({ error: "D1 binding DB not configured yet" }, 501);
  }

  if (request.method === "GET") {
    const { results } = await env.DB.prepare(
      "SELECT key, value, updated_at FROM progress"
    ).all();
    const items = {};
    for (const row of results) {
      let value;
      try { value = JSON.parse(row.value); } catch { value = row.value; }
      items[row.key] = { value, updated_at: row.updated_at };
    }
    return json({ items });
  }

  if (request.method === "PUT") {
    let body;
    try { body = await request.json(); } catch {
      return json({ error: "invalid JSON body" }, 400);
    }
    const { key, value } = body ?? {};
    if (typeof key !== "string" || !KEY_RE.test(key)) {
      return json({ error: "invalid key" }, 400);
    }
    const encoded = JSON.stringify(value ?? null);
    if (encoded.length > 50000) {
      return json({ error: "value too large" }, 413);
    }
    await env.DB.prepare(
      `INSERT INTO progress (key, value, updated_at)
       VALUES (?, ?, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET value = excluded.value,
                                      updated_at = excluded.updated_at`
    ).bind(key, encoded).run();
    return json({ ok: true, key });
  }

  if (request.method === "DELETE") {
    const key = new URL(request.url).searchParams.get("key") ?? "";
    if (!KEY_RE.test(key)) return json({ error: "invalid key" }, 400);
    await env.DB.prepare("DELETE FROM progress WHERE key = ?").bind(key).run();
    return json({ ok: true, key });
  }

  return json({ error: "method not allowed" }, 405);
}

const CONTENT_TYPES = {
  pdf: "application/pdf",
  md: "text/markdown; charset=utf-8",
  txt: "text/plain; charset=utf-8",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  zip: "application/zip",
};

async function handleFile(request, env, pathname) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return json({ error: "method not allowed" }, 405);
  }
  if (!env.FILES) {
    return json({ error: "KV binding FILES not configured yet" }, 501);
  }
  const name = decodeURIComponent(pathname.slice("/files/".length));
  // No directory traversal, no nested tricks: flat file names only.
  if (!name || name.includes("/") || name.includes("..")) {
    return json({ error: "invalid file name" }, 400);
  }
  let data = await env.FILES.get(name, { type: "arrayBuffer" });
  if (!data) {
    // Large files may be stored in chunks: <name>.parts = count,
    // <name>.part0 .. <name>.partN-1 = raw bytes.
    const count = parseInt(await env.FILES.get(`${name}.parts`) ?? "0", 10);
    if (count > 0 && count <= 200) {
      const chunks = await Promise.all(
        Array.from({ length: count }, (_, i) =>
          env.FILES.get(`${name}.part${i}`, { type: "arrayBuffer" }))
      );
      if (chunks.every(Boolean)) {
        const total = chunks.reduce((n, c) => n + c.byteLength, 0);
        const merged = new Uint8Array(total);
        let offset = 0;
        for (const c of chunks) { merged.set(new Uint8Array(c), offset); offset += c.byteLength; }
        data = merged.buffer;
      }
    }
  }
  if (!data) return json({ error: "file not found", name }, 404);

  const ext = name.split(".").pop().toLowerCase();
  const headers = new Headers();
  headers.set("content-type", CONTENT_TYPES[ext] || "application/octet-stream");
  headers.set("content-disposition", `inline; filename="${name}"`);
  headers.set("content-length", String(data.byteLength));
  // Private site: let the browser cache, never shared caches.
  headers.set("cache-control", "private, max-age=3600");
  return new Response(request.method === "HEAD" ? null : data, { headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;

    try {
      if (pathname === "/api/health") {
        return json({ ok: true, db: Boolean(env.DB), files: Boolean(env.FILES) });
      }
      if (pathname === "/api/progress") {
        return await handleProgress(request, env);
      }
      if (pathname.startsWith("/api/")) {
        return json({ error: "unknown API route" }, 404);
      }
      if (pathname.startsWith("/files/")) {
        return await handleFile(request, env, pathname);
      }
    } catch (err) {
      return json({ error: "internal error", detail: String(err?.message ?? err) }, 500);
    }

    // Static assets + SPA fallback (configured in wrangler.jsonc).
    return env.ASSETS.fetch(request);
  },
};
