// Progress store: API-first (D1 via /api/progress), localStorage fallback.
//
// Every write goes to localStorage immediately (so nothing is ever lost
// on this device) and is then pushed to the API when available. On load,
// remote items are merged in — the newer updated_at wins per key.
// This makes the site fully usable before D1/Access are set up, and
// syncs across phone/computer once they are.
(function () {
  const LS_KEY = "learning-progress-v1";
  let items = {}; // key -> { value, updated_at }
  let apiAvailable = false;
  let listeners = [];

  function loadLocal() {
    try {
      items = JSON.parse(localStorage.getItem(LS_KEY) || "{}") || {};
    } catch {
      items = {};
    }
  }

  function saveLocal() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(items)); } catch { /* full/blocked */ }
  }

  function emit() {
    for (const fn of listeners) { try { fn(); } catch { /* ignore */ } }
    updateSyncBadge();
  }

  function updateSyncBadge() {
    const el = document.getElementById("sync-status");
    if (!el) return;
    el.textContent = apiAvailable
      ? "Progress: synced (cloud)"
      : "Progress: saved on this device";
    el.classList.toggle("synced", apiAvailable);
  }

  async function pushRemote(key) {
    if (!apiAvailable) return;
    try {
      const res = await fetch("/api/progress", {
        method: "PUT",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key, value: items[key]?.value ?? null }),
      });
      if (!res.ok) throw new Error(String(res.status));
    } catch {
      apiAvailable = false;
      updateSyncBadge();
    }
  }

  async function init() {
    loadLocal();
    try {
      const res = await fetch("/api/progress");
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      apiAvailable = true;
      const remote = data.items || {};
      const toPush = [];
      for (const [key, entry] of Object.entries(remote)) {
        const local = items[key];
        if (!local || (entry.updated_at || "") >= (local.updated_at || "")) {
          items[key] = entry;
        } else {
          toPush.push(key);
        }
      }
      for (const key of Object.keys(items)) {
        if (!(key in remote)) toPush.push(key);
      }
      saveLocal();
      for (const key of toPush) pushRemote(key);
    } catch {
      apiAvailable = false; // local-only mode; everything still works
    }
    emit();
  }

  window.Store = {
    init,
    onChange(fn) { listeners.push(fn); },
    get(key, fallback = undefined) {
      return key in items ? items[key].value : fallback;
    },
    set(key, value) {
      items[key] = { value, updated_at: new Date().toISOString() };
      saveLocal();
      pushRemote(key);
      emit();
    },
    all() { return items; },
    get apiAvailable() { return apiAvailable; },
  };
})();
