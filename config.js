// Fill these from Supabase: Project Settings -> API
const SUPABASE_URL = "https://tdfddzezyahgtsoiefbb.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_QrJRdv1TVxYL2j0XeA0rhg_MkZSPTLo";

// Event shown on QR cards and pages
const EVENT_NAME = "National Mathematics Day – 2K26";
const EVENT_DATE = "22 Dec 2026";
// Simple calendar line icon (inherits text colour)
const CAL_ICON = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';

// Base URL of the rate page (works on GitHub Pages automatically)
const RATE_URL = new URL("rate.html", location.href).href.split("?")[0];

// DEMO MODE: while the keys above are placeholders, data is kept in this browser only
// (with sample projects), so you can try every page without Supabase.
const DEMO = SUPABASE_URL.includes("YOUR-PROJECT.");
const sb = DEMO ? makeDemoClient() : supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

function makeDemoClient() {
  const K = "ss_demo_db";
  const seed = () => {
    const names = [["Ravi Kumar","8-A","Solar Water Heater"],["Priya & Anjali","9-B","Smart Irrigation"],
      ["Arjun Reddy","7-C","Volcano Model"],["Sneha Rao","10-A","Water Purifier"],["Kiran & Sai","8-B","Wind Mill Generator"],
      ["Divya Sri","9-A","Rain Water Harvesting"]];
    const projects = names.map((n, i) => ({ id: i + 1, student_name: n[0], roll_no: String(10 + i), class_section: n[1], project_title: n[2] }));
    const ratings = []; let rid = 1;
    projects.forEach(p => { const n = 3 + ((p.id * 7) % 9); for (let j = 0; j < n; j++)
      ratings.push({ id: rid++, project_id: p.id, rating: 4 + ((p.id * 3 + j * 5) % 7), device_id: "seed" + rid }); });
    return { projects, ratings };
  };
  const load = () => JSON.parse(localStorage.getItem(K) || "null") || seed();
  const save = db => localStorage.setItem(K, JSON.stringify(db));
  const results = db => db.projects.map(p => {
    const rs = db.ratings.filter(r => r.project_id === p.id);
    return { ...p, votes: rs.length, avg_rating: rs.length ? +(rs.reduce((s, r) => s + r.rating, 0) / rs.length).toFixed(2) : 0 };
  });
  const from = table => {
    let op = "select", payload, filters = [], single = false, order;
    const q = {
      select() { return q; }, order(c) { order = c; return q; },
      eq(c, v) { filters.push([c, v]); return q; },
      maybeSingle() { single = true; return q; },
      insert(rows) { op = "insert"; payload = [].concat(rows); return q; },
      delete() { op = "delete"; return q; },
      then(res, rej) { return Promise.resolve(run()).then(res, rej); }
    };
    const run = () => {
      const db = load(), match = r => filters.every(([c, v]) => r[c] == v);
      if (op === "insert") {
        const arr = db[table];
        for (const r of payload) {
          if (table === "ratings" && arr.some(x => x.project_id === r.project_id && x.device_id === r.device_id))
            return { error: { code: "23505", message: "duplicate" } };
          arr.push({ id: (arr.at(-1)?.id || 0) + 1, ...r });
        }
        save(db); return { error: null };
      }
      if (op === "delete") {
        db[table] = db[table].filter(r => !match(r));
        if (table === "projects") db.ratings = db.ratings.filter(r => db.projects.some(p => p.id === r.project_id));
        save(db); return { error: null };
      }
      let rows = (table === "project_results" ? results(db) : db[table]).filter(match);
      if (order) rows.sort((a, b) => a[order] - b[order]);
      return { data: single ? rows[0] || null : rows, error: null };
    };
    return q;
  };
  const auth = {
    async getSession() { return { data: { session: sessionStorage.getItem("ss_demo_login") ? {} : null } }; },
    async signInWithPassword() { sessionStorage.setItem("ss_demo_login", 1); return { error: null }; },
    async signOut() { sessionStorage.removeItem("ss_demo_login"); }
  };
  document.addEventListener("DOMContentLoaded", () => {
    const b = document.createElement("div");
    b.textContent = "DEMO MODE – sample data in this browser only. Add Supabase keys in config.js to go live.";
    b.style.cssText = "background:#fff3cd;color:#7a5b00;text-align:center;padding:6px;font-size:13px";
    document.body.prepend(b);
  });
  return { from, auth };
}

// Fill event name/date into any page elements that ask for it
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".event-name, .ev-name:empty").forEach(e => e.textContent = EVENT_NAME);
  document.querySelectorAll(".ev-date:empty").forEach(e => e.innerHTML = CAL_ICON + "<span>" + EVENT_DATE + "</span>");
  document.title = EVENT_NAME + " – " + document.title;
});
