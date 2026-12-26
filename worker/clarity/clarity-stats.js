// Cloudflare Worker behind the portfolio's /admin and /tracker pages.
//
// Clarity's Data Export API only returns the last 1 to 3 days and allows about 10 calls a day,
// so this Worker asks once a day (cron) and keeps every day's answer in KV. That builds the history.
// The Clarity token (CLARITY_API_TOKEN) and the admin password (ADMIN_PASSWORD) are Worker secrets.
//
// GET  /stats    Authorization: Bearer <password>  -> { days: [{ date, savedAt, data }] }
// POST /refresh  Authorization: Bearer <password>  -> saves today's snapshot now (once a day at most)
// GET  /jobs     Authorization: Bearer <password>  -> { jobs, status, answers, tracking, posts, unlocked: true }
//                (all but status are loaded with wrangler kv put)
// GET  /media/<file>  Authorization: Bearer <password>  -> a LinkedIn post's cover or video
// POST /jobs/status { id, status, note }  password -> saves where an application or a pitch stands

const ALLOWED_ORIGINS = ["https://aadhavanm02.github.io", "http://localhost:5173"];
const CLARITY_URL = "https://www.clarity.ms/export-data/api/v1/project-live-insights";
// One call without a breakdown, then one per breakdown. Four calls a day, well under the limit.
const BREAKDOWNS = [null, "Channel", "Source", "URL"];
const MAX_FAILED_LOGINS = 10; // per visitor address, per hour
const JOB_STATUSES = [
  "new", "saved", "applied", "interviewing", "offer", "rejected", "not-a-fit", // openings
  "building", "ready", "emailed", "replied", "passed", // pitches
];

function cors(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store", ...cors(origin) },
  });
}

// Today's date in India, as YYYY-MM-DD.
function indiaDate(now = new Date()) {
  return new Date(now.getTime() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
}

async function sameText(a, b) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  return crypto.subtle.timingSafeEqual(x, y);
}

async function isAdmin(request, env) {
  const header = request.headers.get("Authorization") || "";
  const given = header.startsWith("Bearer ") ? header.slice(7) : "";
  // Nothing was typed, so it isn't a failed try.
  if (!given) return { ok: false, locked: false };

  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const hour = new Date().toISOString().slice(0, 13);
  const failKey = `fail:${ip}:${hour}`;
  const fails = Number((await env.STATS.get(failKey)) || 0);
  if (fails >= MAX_FAILED_LOGINS) return { ok: false, locked: true };

  if (env.ADMIN_PASSWORD && (await sameText(given, env.ADMIN_PASSWORD))) return { ok: true };

  await env.STATS.put(failKey, String(fails + 1), { expirationTtl: 3600 });
  return { ok: false, locked: false };
}

async function askClarity(env, breakdown) {
  const url = new URL(CLARITY_URL);
  url.searchParams.set("numOfDays", "1");
  if (breakdown) url.searchParams.set("dimension1", breakdown);
  const res = await fetch(url, { headers: { Authorization: `Bearer ${env.CLARITY_API_TOKEN}` } });
  if (!res.ok) return { error: `Clarity answered ${res.status}` };
  return res.json();
}

async function saveSnapshot(env) {
  if (!env.CLARITY_API_TOKEN) return { error: "The Clarity token isn't set yet" };
  const data = {};
  for (const breakdown of BREAKDOWNS) {
    data[breakdown || "overview"] = await askClarity(env, breakdown);
  }
  const date = indiaDate();
  await env.STATS.put(`day:${date}`, JSON.stringify({ date, savedAt: new Date().toISOString(), data }));
  return { date };
}

async function readDays(env) {
  const keys = [];
  let cursor;
  do {
    const page = await env.STATS.list({ prefix: "day:", cursor });
    keys.push(...page.keys.map((k) => k.name));
    cursor = page.list_complete ? undefined : page.cursor;
  } while (cursor);
  const days = await Promise.all(keys.map((k) => env.STATS.get(k, "json")));
  return days.filter(Boolean).sort((a, b) => a.date.localeCompare(b.date));
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    if (!ALLOWED_ORIGINS.includes(origin)) return new Response("Not allowed", { status: 403 });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });

    const path = new URL(request.url).pathname;
    const auth = await isAdmin(request, env);
    if (!auth.ok) {
      return json({ error: auth.locked ? "Too many tries. Wait an hour." : "Wrong password" }, auth.locked ? 429 : 401, origin);
    }

    if (path === "/jobs" && request.method === "GET") {
      const [jobs, status, answers, tracking, posts] = await Promise.all([
        env.STATS.get("jobs", "json"),
        env.STATS.get("job-status", "json"),
        env.STATS.get("job-answers", "json"),
        env.STATS.get("job-tracking", "json"),
        env.STATS.get("linkedin-posts", "json"),
      ]);
      return json({ jobs: jobs || { updated: null, items: [] }, status: status || {}, answers: answers || {}, tracking: tracking || {}, posts: posts || { items: [] }, unlocked: true }, 200, origin);
    }
    if (path.startsWith("/media/") && request.method === "GET") {
      // A post's cover or video. Kept here, not on the public site, because most posts aren't out yet.
      const file = path.slice(7);
      if (!/^[a-z0-9-]+\.(jpg|mp4)$/.test(file)) return json({ error: "Not found" }, 404, origin);
      const body = await env.STATS.get(`media:${file}`, "stream");
      if (!body) return json({ error: "Not found" }, 404, origin);
      const type = file.endsWith(".mp4") ? "video/mp4" : "image/jpeg";
      return new Response(body, { headers: { "Content-Type": type, "Cache-Control": "private, max-age=86400", ...cors(origin) } });
    }
    if (path === "/stats" && request.method === "GET") {
      return json({ days: await readDays(env), today: indiaDate() }, 200, origin);
    }
    if (path === "/refresh" && request.method === "POST") {
      // Manual refresh is allowed once a day, so it can't use up Clarity's daily limit.
      if (!env.CLARITY_API_TOKEN) return json({ error: "The Clarity token isn't set yet" }, 503, origin);
      const lockKey = `refresh:${indiaDate()}`;
      if (await env.STATS.get(lockKey)) return json({ error: "Already refreshed today" }, 429, origin);
      await env.STATS.put(lockKey, "1", { expirationTtl: 2 * 86400 });
      const result = await saveSnapshot(env);
      return json(result, result.error ? 502 : 200, origin);
    }
    if (path === "/jobs/status" && request.method === "POST") {
      let body;
      try {
        body = await request.json();
      } catch {
        return json({ error: "Send JSON" }, 400, origin);
      }
      const { id, status: next, note } = body || {};
      if (typeof id !== "string" || id.length > 120 || !JOB_STATUSES.includes(next)) {
        return json({ error: "Unknown job or status" }, 400, origin);
      }
      const all = (await env.STATS.get("job-status", "json")) || {};
      all[id] = { status: next, note: typeof note === "string" ? note.slice(0, 1000) : all[id]?.note || "", updated: new Date().toISOString() };
      await env.STATS.put("job-status", JSON.stringify(all));
      return json({ ok: true, saved: all[id] }, 200, origin);
    }
    return json({ error: "Not found" }, 404, origin);
  },

  async scheduled(_event, env, ctx) {
    ctx.waitUntil(saveSnapshot(env));
  },
};
