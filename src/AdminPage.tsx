import { useEffect, useMemo, useState } from "react";
import JobsPanel from "./JobsPanel";

// Private page at /admin. It shows the daily Microsoft Clarity numbers that the
// portfolio-clarity-stats Worker saves. The Worker checks the password, not this page.

const STATS_API = "https://portfolio-clarity-stats.aadhavanm8.workers.dev";
const CLARITY_DASHBOARD = "https://clarity.microsoft.com/projects/view/zsbhdnbr7e/dashboard";
const PASSWORD_KEY = "admin-password";

type Row = Record<string, unknown>;
type Metric = { metricName?: string; information?: Row[] };
type Day = { date: string; savedAt: string; data: Record<string, Metric[] | { error: string }> };

const num = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
};

const squash = (text: string) => text.toLowerCase().replace(/[^a-z]/g, "");

function metric(part: Day["data"][string] | undefined, name: string): Row[] {
  if (!Array.isArray(part)) return [];
  const found = part.find((m) => squash(m.metricName || "") === squash(name));
  return found?.information ?? [];
}

// Clarity names its fields differently per metric, so pick the first that fits.
function rowLabel(row: Row, breakdown?: string) {
  const preferred = [breakdown, "name", "url", "Url", "URL", "pageTitle", "PageTitle"].filter(Boolean) as string[];
  for (const key of preferred) if (typeof row[key] === "string" && row[key]) return row[key] as string;
  const text = Object.values(row).find((v) => typeof v === "string" && Number.isNaN(Number(v)));
  return (text as string) || "Unknown";
}

function rowCount(row: Row) {
  for (const key of ["sessionsCount", "totalSessionCount", "visitsCount", "count"]) if (key in row) return num(row[key]);
  const n = Object.values(row).find((v) => typeof v !== "string" || !Number.isNaN(Number(v)));
  return num(n);
}

function topList(days: Day[], part: string, name: string, breakdown?: string) {
  const totals = new Map<string, number>();
  for (const day of days) {
    for (const row of metric(day.data[part], name)) {
      const label = rowLabel(row, breakdown);
      totals.set(label, (totals.get(label) || 0) + rowCount(row));
    }
  }
  return [...totals.entries()].filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]).slice(0, 8);
}

function shortPage(label: string) {
  try {
    const url = new URL(label);
    return url.pathname.replace(/^\/my-portfolio/, "") || "/";
  } catch {
    return label;
  }
}

function formatTime(seconds: number) {
  if (!seconds) return "0s";
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return m ? `${m}m ${s}s` : `${s}s`;
}

function TopCard({ title, rows, format }: { title: string; rows: [string, number][]; format?: (label: string) => string }) {
  const max = rows[0]?.[1] || 1;
  return (
    <section className="admin-card">
      <h2>{title}</h2>
      {rows.length === 0 ? (
        <p className="admin-empty">No data yet</p>
      ) : (
        <ul className="admin-bars">
          {rows.map(([label, n]) => (
            <li key={label}>
              <span className="admin-bars__label" title={label}>{format ? format(label) : label}</span>
              <span className="admin-bars__track"><span style={{ width: `${(n / max) * 100}%` }} /></span>
              <span className="admin-bars__value">{n}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function AdminPage() {
  const [password, setPassword] = useState(() => sessionStorage.getItem(PASSWORD_KEY) || "");
  const [typed, setTyped] = useState("");
  const [days, setDays] = useState<Day[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [range, setRange] = useState<7 | 30 | 0>(7);
  const [note, setNote] = useState("");
  const [tab, setTab] = useState<"visitors" | "jobs">(() => (location.hash === "#jobs" ? "jobs" : "visitors"));

  useEffect(() => {
    document.title = "Admin";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  async function load(pass: string) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`${STATS_API}/stats`, { headers: { Authorization: `Bearer ${pass}` } });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || "Couldn't load the stats");
      sessionStorage.setItem(PASSWORD_KEY, pass);
      setPassword(pass);
      setDays(body.days);
    } catch (e) {
      sessionStorage.removeItem(PASSWORD_KEY);
      setPassword("");
      setError(e instanceof Error ? e.message : "Couldn't load the stats");
    } finally {
      setLoading(false);
    }
  }

  async function refresh() {
    setNote("Asking Clarity for today's numbers...");
    const res = await fetch(`${STATS_API}/refresh`, { method: "POST", headers: { Authorization: `Bearer ${password}` } });
    const body = await res.json().catch(() => ({}));
    setNote(res.ok ? "Today's numbers are saved." : body.error || "Refresh failed");
    if (res.ok) load(password);
  }

  useEffect(() => {
    if (password) load(password);
    // Only on first open, with a password saved in this browser tab.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const shown = useMemo(() => (days && range ? days.slice(-range) : days || []), [days, range]);

  const daily = shown.map((day) => {
    const traffic = metric(day.data.overview, "Traffic")[0] || {};
    return { date: day.date, sessions: num(traffic.totalSessionCount), users: num(traffic.distantUserCount) };
  });
  const totalSessions = daily.reduce((s, d) => s + d.sessions, 0);
  const totalUsers = daily.reduce((s, d) => s + d.users, 0);
  const average = (name: string, field: string) => {
    const values = shown.map((d) => num(metric(d.data.overview, name)[0]?.[field])).filter((n) => n > 0);
    return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
  };
  const sessionsWith = (name: string) =>
    shown.reduce((s, d) => s + num(metric(d.data.overview, name)[0]?.sessionsCount), 0);
  const maxDay = Math.max(1, ...daily.map((d) => d.sessions));

  if (!password || !days) {
    return (
      <main className="admin admin--login">
        <form
          className="admin-login"
          onSubmit={(e) => {
            e.preventDefault();
            if (typed) load(typed);
          }}
        >
          <h1>Admin</h1>
          <p>This page is private.</p>
          <input
            aria-label="Password"
            autoComplete="current-password"
            onChange={(e) => setTyped(e.target.value)}
            placeholder="Password"
            type="password"
            value={typed}
          />
          <button disabled={loading || !typed} type="submit">{loading ? "Checking..." : "Open"}</button>
          {error && <p className="admin-error">{error}</p>}
        </form>
      </main>
    );
  }

  return (
    <main className="admin">
      <nav className="admin-tabs" aria-label="Admin sections">
        {(["visitors", "jobs"] as const).map((t) => (
          <button
            aria-current={tab === t ? "page" : undefined}
            key={t}
            onClick={() => {
              setTab(t);
              history.replaceState(null, "", t === "jobs" ? "#jobs" : location.pathname);
            }}
            type="button"
          >
            {t === "jobs" ? "Job hunt" : "Visitor stats"}
          </button>
        ))}
        <button
          className="admin-logout"
          onClick={() => {
            sessionStorage.removeItem(PASSWORD_KEY);
            setPassword("");
            setDays(null);
          }}
          type="button"
        >
          Log out
        </button>
      </nav>
      {tab === "jobs" ? (
        <>
          <header className="admin-head">
            <div>
              <h1>Job hunt</h1>
              <p>Product design openings, scored against your work. Only you can see this.</p>
            </div>
          </header>
          <JobsPanel api={STATS_API} password={password} />
        </>
      ) : (
      <>
      <header className="admin-head">
        <div>
          <h1>Visitor stats</h1>
          <p>From Microsoft Clarity, saved once a day. Last saved {days.at(-1)?.date ?? "never"}.</p>
        </div>
        <div className="admin-actions">
          <div className="admin-range" role="group" aria-label="Date range">
            {([7, 30, 0] as const).map((r) => (
              <button aria-pressed={range === r} key={r} onClick={() => setRange(r)} type="button">
                {r ? `${r} days` : "All"}
              </button>
            ))}
          </div>
          <button onClick={refresh} type="button">Refresh today</button>
          <a href={CLARITY_DASHBOARD} rel="noreferrer" target="_blank">Recordings and heatmaps</a>
        </div>
      </header>
      {note && <p className="admin-note">{note}</p>}

      {days.length === 0 ? (
        <section className="admin-card">
          <h2>No days saved yet</h2>
          <p className="admin-empty">
            The first snapshot is saved tonight at 23:59. Or press Refresh today to save today's numbers now (once a day).
          </p>
        </section>
      ) : (
        <>
          <section className="admin-stats">
            <div><span>Visits</span><strong>{totalSessions}</strong></div>
            <div><span>Visitors</span><strong>{totalUsers}</strong></div>
            <div><span>Avg scroll depth</span><strong>{Math.round(average("ScrollDepth", "averageScrollDepth"))}%</strong></div>
            <div><span>Avg active time</span><strong>{formatTime(average("EngagementTime", "activeTime"))}</strong></div>
          </section>

          <section className="admin-card">
            <h2>Visits per day</h2>
            <div className="admin-chart">
              {daily.map((d) => (
                <div className="admin-chart__col" key={d.date} title={`${d.date}: ${d.sessions} visits`}>
                  <span className="admin-chart__value">{d.sessions}</span>
                  <span className="admin-chart__bar" style={{ height: `${(d.sessions / maxDay) * 100}%` }} />
                  <span className="admin-chart__date">{d.date.slice(5)}</span>
                </div>
              ))}
            </div>
          </section>

          <div className="admin-grid">
            <TopCard title="Pages" rows={topList(shown, "URL", "Traffic", "URL")} format={shortPage} />
            <TopCard title="Where visitors came from" rows={topList(shown, "Source", "Traffic", "Source")} />
            <TopCard title="Channels" rows={topList(shown, "Channel", "Traffic", "Channel")} />
            <TopCard title="Countries" rows={topList(shown, "overview", "Country")} />
            <TopCard title="Devices" rows={topList(shown, "overview", "Device")} />
            <TopCard title="Browsers" rows={topList(shown, "overview", "Browser")} />
          </div>

          <section className="admin-card">
            <h2>Signs of frustration</h2>
            <div className="admin-stats admin-stats--small">
              <div><span>Rage clicks</span><strong>{sessionsWith("RageClickCount")}</strong></div>
              <div><span>Dead clicks</span><strong>{sessionsWith("DeadClickCount")}</strong></div>
              <div><span>Quick backs</span><strong>{sessionsWith("QuickbackClick")}</strong></div>
              <div><span>Excessive scrolling</span><strong>{sessionsWith("ExcessiveScroll")}</strong></div>
              <div><span>Script errors</span><strong>{sessionsWith("ScriptErrorCount")}</strong></div>
            </div>
            <p className="admin-empty">Visits where each happened. Watch those visits in Clarity's recordings.</p>
          </section>

          <details className="admin-card admin-raw">
            <summary>Raw data from Clarity</summary>
            <pre>{JSON.stringify(days.at(-1), null, 2)}</pre>
          </details>
        </>
      )}
      </>
      )}
    </main>
  );
}
