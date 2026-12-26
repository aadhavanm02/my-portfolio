import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

// The job tracker at /tracker, private behind the admin password, which is asked once per device.
// Openings, answers and companies to pitch are researched and loaded into the Worker's storage.
// The Worker checks the password, not this page, so nothing arrives without it.
// Each opening has its own page at /tracker#job/<id>.

// VITE_TRACKER_API points at a local copy of the Worker while testing.
const API = import.meta.env.VITE_TRACKER_API || "https://portfolio-clarity-stats.aadhavanm8.workers.dev";
const PASSWORD_KEY = "tracker-password";
// Set by /admin while its tab is open. It is the same password, so it opens this page too.
const ADMIN_KEY = "admin-password";

export type Job = {
  id: string;
  role: string;
  company: string;
  location: string;
  mode?: "Remote" | "Hybrid" | "On-site";
  experience?: string;
  salary?: string;
  domain?: string;
  // Where it was found: a LinkedIn hiring post, a LinkedIn job, a company careers page or a job board.
  source: string;
  url: string;
  posted?: string;
  fit: number;
  why: string[];
  gaps: string[];
  pitch?: string;
  // The resume sent with this application, as a link that opens it.
  resume?: string;
  // The rest shows on the opening's own page.
  about?: string;
  doing?: string[];
  needs?: string[];
  apply?: { url: string; how: string; form: { label: string; required: boolean; own?: boolean }[] };
  // Set once the posting has gone, with when that was checked.
  closed?: string;
};

// Written for the user to copy into an application. check is a reminder to the user, never part of the answer.
type Answer = { q: string; a: string; check?: string };

// A funded company with no design opening. The plan is to build a base version of an idea and email it.
export type Pitch = {
  id: string;
  company: string;
  city: string;
  about: string;
  raised: string;
  founders?: string;
  website: string;
  // Only addresses the company publishes itself. contact says what that address is for.
  email?: string;
  contact: string;
  idea: string;
  first?: boolean;
  // Filled in once they exist: the idea's page on this site.
  page?: string;
};

type Status = { status: string; note: string; updated: string };

// What happened after applying, who can help, and the pay to ask for. Only the Worker's locked route sends it.
type Tracking = {
  applied?: string;
  via?: string;
  response?: { date: string; text: string };
  log?: { date: string; text: string }[];
  people?: { name: string; role: string; link: string; how: string; message?: string }[];
  emails?: { to: string; subject: string; note?: string }[];
  pay?: { range: string; ask: string; source?: string };
};

type PostCheck = { date: string; impressions: number; likes: number; comments: number; note?: string };
type Post = {
  id: string;
  title: string;
  kind?: string;
  date: string;
  // Shown in place of the date when only the month is known.
  when?: string;
  time?: string;
  text: string;
  link?: string;
  // The day to go back and read the numbers, two days after posting.
  checkOn?: string;
  checks?: PostCheck[];
  lesson?: string;
};
type Posts = { updated?: string; lessons?: string[]; items: Post[] };

const STATUSES = [
  ["new", "New"],
  ["saved", "Saved"],
  ["applied", "Applied"],
  ["interviewing", "Interviewing"],
  ["offer", "Offer"],
  ["rejected", "Rejected"],
  ["not-a-fit", "Not a fit"],
] as const;

const PITCH_STATUSES = [
  ["new", "To build"],
  ["building", "Building"],
  ["ready", "Page ready"],
  ["emailed", "Emailed"],
  ["replied", "Replied"],
  ["passed", "Passed"],
] as const;

const CITIES = ["Chennai", "Bengaluru", "Hyderabad"] as const;

// On-site first, then hybrid or not stated, and remote last.
const modeRank = (job: Job) => (job.mode === "On-site" ? 0 : job.mode === "Remote" ? 2 : 1);

const idFromHash = (kind: "job" | "post") =>
  location.hash.startsWith(`#${kind}/`) ? decodeURIComponent(location.hash.slice(kind.length + 2)) : "";

const TABS = ["applied", "openings", "posts", "pitches"] as const;
type Tab = (typeof TABS)[number];
const tabFromHash = (): Tab => TABS.find((t) => location.hash === `#${t}`) || (idFromHash("post") ? "posts" : "applied");

// Everything that has been sent. The rest is still to apply for, or was passed on.
const SENT = ["applied", "interviewing", "offer", "rejected"];

// Today in India, as YYYY-MM-DD, to match how the dates are saved.
const today = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
const daysSince = (date: string) => Math.max(0, Math.round((Date.parse(today()) - Date.parse(date)) / 86400000));
const shortDate = (date?: string) =>
  date && /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" })
    : date || "Not known";
const statusLabel = (value: string) => STATUSES.find(([v]) => v === value)?.[1] || "New";

const niceDate = (date: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : date;

const fitLabel = (fit: number) => (fit >= 80 ? "Strong fit" : fit >= 65 ? "Good fit" : "Stretch");
const fitTone = (fit: number) => (fit >= 80 ? "strong" : fit >= 65 ? "good" : "stretch");

export default function TrackerPage() {
  const [password, setPassword] = useState(() => localStorage.getItem(PASSWORD_KEY) || sessionStorage.getItem(ADMIN_KEY) || "");
  const [unlocked, setUnlocked] = useState(false);
  const [typed, setTyped] = useState("");
  const [checking, setChecking] = useState(false);
  const [tab, setTab] = useState<Tab>(tabFromHash);
  const [city, setCity] = useState("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [updated, setUpdated] = useState<string | null>(null);
  const [status, setStatus] = useState<Record<string, Status>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(Boolean(password));
  const [filter, setFilter] = useState<string>("open");
  const [sort, setSort] = useState<"mode" | "fit" | "posted">("mode");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(() => idFromHash("job"));
  const [openPost, setOpenPost] = useState(() => idFromHash("post"));
  const [tracking, setTracking] = useState<Record<string, Tracking>>({});
  const [posts, setPosts] = useState<Posts>({ items: [] });
  const [sentFilter, setSentFilter] = useState("all");
  const [answers, setAnswers] = useState<Record<string, Answer[]>>({});

  const listScroll = useRef(0);

  // Opening a job and going back both move through the address, so the browser's back button works.
  useEffect(() => {
    const onHash = () => {
      const id = idFromHash("job");
      const post = idFromHash("post");
      // Still showing the list here, so this is where to come back to.
      if ((id || post) && !document.querySelector(".job-page")) listScroll.current = window.scrollY;
      setOpenId(id);
      setOpenPost(post);
      if (TABS.some((t) => location.hash === `#${t}`)) setTab(tabFromHash());
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // A job opens at its top, and the list comes back where it was left.
  useLayoutEffect(() => {
    window.scrollTo({ top: openId || openPost ? 0 : listScroll.current, behavior: "instant" });
  }, [openId, openPost]);

  useEffect(() => {
    document.title = "Tracker";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  async function load(pass: string) {
    const res = await fetch(`${API}/jobs`, { headers: { Authorization: `Bearer ${pass}` } }).catch(() => null);
    const body = await res?.json().catch(() => null);
    if (!res?.ok || !body) {
      throw Object.assign(new Error(body?.error || "Couldn't load the tracker. Try again."), { status: res?.status });
    }
    setJobs(body.jobs.items || []);
    setPitches(body.jobs.pitches || []);
    setUpdated(body.jobs.updated);
    setStatus(body.status || {});
    setAnswers(body.answers || {});
    setTracking(body.tracking || {});
    setPosts(body.posts?.items ? body.posts : { items: [] });
    localStorage.setItem(PASSWORD_KEY, pass);
    setPassword(pass);
    setUnlocked(true);
  }

  function lock() {
    localStorage.removeItem(PASSWORD_KEY);
    sessionStorage.removeItem(ADMIN_KEY);
    setPassword("");
    setUnlocked(false);
    setJobs([]);
    setPitches([]);
    setStatus({});
    setAnswers({});
    setTracking({});
    setPosts({ items: [] });
    setError("");
  }

  useEffect(() => {
    if (!password) return;
    load(password)
      .catch((e) => {
        // A saved password that no longer works is forgotten. A lost connection keeps it.
        if (e.status === 401) lock();
        setError(e.message);
      })
      .finally(() => setLoading(false));
    // Only on first open, with a password saved on this device.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function signIn() {
    setError("");
    setChecking(true);
    try {
      await load(typed);
      setTyped("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't check the password");
    } finally {
      setChecking(false);
    }
  }

  async function save(id: string, next: string, note?: string) {
    const prev = status[id];
    const optimistic = { status: next, note: note ?? prev?.note ?? "", updated: new Date().toISOString() };
    setError("");
    setStatus((s) => ({ ...s, [id]: optimistic }));
    const res = await fetch(`${API}/jobs/status`, {
      method: "POST",
      headers: { Authorization: `Bearer ${password}`, "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: next, note: optimistic.note }),
    }).catch(() => null);
    if (!res?.ok) {
      setStatus((s) => ({ ...s, [id]: prev }));
      setError("Couldn't save that change. Try again.");
    }
  }

  const stateOf = (id: string) => status[id]?.status || "new";

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const job of jobs) c[stateOf(job.id)] = (c[stateOf(job.id)] || 0) + 1;
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobs, status]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs
      .filter((job) => {
        const s = stateOf(job.id);
        if (SENT.includes(s)) return false;
        if (filter === "open" && (s === "rejected" || s === "not-a-fit" || (job.closed && s === "new"))) return false;
        if (filter !== "open" && filter !== "all" && s !== filter) return false;
        if (city && !job.location.includes(city)) return false;
        if (!q) return true;
        return [job.role, job.company, job.location, job.domain, job.source].join(" ").toLowerCase().includes(q);
      })
      .sort((a, b) => {
        if (sort === "posted") return (b.posted || "").localeCompare(a.posted || "");
        return (sort === "mode" ? modeRank(a) - modeRank(b) : 0) || b.fit - a.fit;
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobs, status, filter, sort, query, city]);

  const appliedOn = (job: Job) => tracking[job.id]?.applied || status[job.id]?.updated?.slice(0, 10) || "";
  const sent = jobs.filter((job) => SENT.includes(stateOf(job.id)));
  const toApply = jobs.filter((job) => !SENT.includes(stateOf(job.id)) && stateOf(job.id) !== "not-a-fit" && !job.closed);
  const shownSent = sent
    .filter((job) => (sentFilter === "all" || stateOf(job.id) === sentFilter) && (!city || job.location.includes(city)))
    .filter((job) => [job.role, job.company].join(" ").toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => appliedOn(b).localeCompare(appliedOn(a)) || a.company.localeCompare(b.company));

  const shownPitches = pitches.filter((p) => !city || p.city === city);
  const pitchCount = (...states: string[]) => pitches.filter((p) => states.includes(stateOf(p.id))).length;

  const track = (id: string, name: string, options: ReadonlyArray<readonly [string, string]>) => (
    <div className="jobs-card__track">
      <select aria-label={`Status for ${name}`} onChange={(e) => save(id, e.target.value)} value={stateOf(id)}>
        {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      <input
        aria-label={`Note for ${name}`}
        defaultValue={status[id]?.note || ""}
        onBlur={(e) => {
          if (e.target.value !== (status[id]?.note || "")) save(id, stateOf(id), e.target.value);
        }}
        placeholder="Private note, like the next step"
      />
    </div>
  );

  const openJob = jobs.find((job) => job.id === openId);

  if (loading) return <main className="admin tracker"><p className="admin-empty">Loading...</p></main>;

  if (!unlocked) {
    return (
      <main className="admin admin--login">
        <form
          className="admin-login"
          onSubmit={(e) => {
            e.preventDefault();
            if (typed) signIn();
          }}
        >
          <h1>Tracker</h1>
          <p>This page is private. You only need to sign in once on this device.</p>
          <input
            aria-label="Password"
            autoComplete="current-password"
            onChange={(e) => setTyped(e.target.value)}
            placeholder="Admin password"
            type="password"
            value={typed}
          />
          <button disabled={checking || !typed} type="submit">{checking ? "Checking..." : "Open"}</button>
          {error && <p className="admin-error" role="alert">{error}</p>}
        </form>
      </main>
    );
  }

  return (
    <main className="admin tracker">
      <header className="admin-head">
        <div>
          <h1>Tracker</h1>
          <p>Applications, jobs to apply for, and LinkedIn posts.</p>
        </div>
        <button className="admin-logout" onClick={lock} type="button">Sign out</button>
      </header>

      {openId || openPost ? null : <div className="admin-tabs tracker-tabs">
        <nav aria-label="Tracker" className="tracker-tabs__list">
          {([["applied", "Applied", sent.length], ["openings", "To apply", toApply.length], ["posts", "LinkedIn posts", posts.items.length], ["pitches", "Companies to pitch", pitches.length]] as const).map(([value, label, n]) => (
            <button
              aria-current={tab === value ? "page" : undefined}
              key={value}
              onClick={() => {
                setTab(value);
                history.replaceState(null, "", `#${value}`);
              }}
              type="button"
            >
              {label} {n}
            </button>
          ))}
        </nav>
        {tab === "posts" ? null : (
          <select aria-label="City" onChange={(e) => setCity(e.target.value)} value={city}>
            <option value="">All three cities</option>
            {CITIES.map((c) => <option key={c} value={c}>{c === "Bengaluru" ? "Bangalore" : c}</option>)}
          </select>
        )}
      </div>}

      {error && <p className="admin-error" role="alert">{error}</p>}
      {openId ? jobPage(openJob)
        : openPost ? postPage(posts.items.find((p) => p.id === openPost))
        : tab === "applied" ? sentList()
        : tab === "openings" ? openings()
        : tab === "posts" ? postList()
        : pitchList()}
    </main>
  );

  function reply(job: Job) {
    const t = tracking[job.id];
    if (t?.response) return t.response.text;
    const date = appliedOn(job);
    const days = date ? daysSince(date) : 0;
    return days > 0 ? `No reply yet, ${days} ${days === 1 ? "day" : "days"}` : "No reply yet";
  }

  function sentList() {
    return (
      <div className="jobs">
        <section className="admin-stats jobs-stats">
          <div><span>Sent</span><strong>{sent.length}</strong></div>
          <div><span>Waiting</span><strong>{counts.applied || 0}</strong></div>
          <div><span>Interviewing</span><strong>{(counts.interviewing || 0) + (counts.offer || 0)}</strong></div>
          <div><span>Rejected</span><strong>{counts.rejected || 0}</strong></div>
        </section>
        <div className="jobs-toolbar">
          <div aria-label="Show" className="admin-range" role="group">
            {[["all", "All"], ...STATUSES.filter(([v]) => SENT.includes(v))].map(([value, label]) => (
              <button aria-pressed={sentFilter === value} key={value} onClick={() => setSentFilter(value)} type="button">{label}</button>
            ))}
          </div>
          <div className="jobs-toolbar__right">
            <input aria-label="Search applications" onChange={(e) => setQuery(e.target.value)} placeholder="Search role or company" value={query} />
          </div>
        </div>
        {shownSent.length === 0 ? (
          <section className="admin-card"><p className="admin-empty">Nothing here with this filter.</p></section>
        ) : (
          <table className="track-table">
            <thead>
              <tr><th scope="col">Company and role</th><th scope="col">Status</th><th scope="col">Posted</th><th scope="col">Applied</th><th scope="col">Response</th></tr>
            </thead>
            <tbody>
              {shownSent.map((job) => (
                <tr key={job.id}>
                  <th scope="row">
                    <a href={`#job/${job.id}`}>{job.company}</a>
                    <span>{job.role}</span>
                  </th>
                  <td><span className={`track-pill track-pill--${stateOf(job.id)}`}>{statusLabel(stateOf(job.id))}</span></td>
                  <td data-label="Posted">{shortDate(job.posted)}</td>
                  <td data-label="Applied">{shortDate(appliedOn(job))}</td>
                  <td data-label="Response">{reply(job)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    );
  }

  function postList() {
    const now = today();
    const items = [...posts.items].sort((a, b) => a.date.localeCompare(b.date));
    const last = (p: Post) => p.checks?.[p.checks.length - 1];
    const next = items.find((p) => p.date >= now);
    const due = items.find((p) => p.checkOn && p.date <= now && !p.checks?.length);
    const best = items.reduce((max, p) => Math.max(max, last(p)?.impressions || 0), 0);
    // Coming up first in date order, then the published ones, newest first.
    const ordered = [...items.filter((p) => p.date >= now), ...items.filter((p) => p.date < now).reverse()];
    return (
      <div className="jobs">
        <section className="admin-stats jobs-stats">
          <div><span>Next post</span><strong>{next ? shortDate(next.date) : "None"}</strong></div>
          <div><span>Next check</span><strong>{due ? shortDate(due.checkOn) : next ? shortDate(next.checkOn) : "None"}</strong></div>
          <div><span>Published</span><strong>{items.filter((p) => last(p)).length}</strong></div>
          <div><span>Most views</span><strong>{best.toLocaleString("en-IN")}</strong></div>
        </section>
        {posts.lessons?.length ? (
          <section className="job-page__apply track-lessons">
            <h3>What the numbers say so far</h3>
            <ul>{posts.lessons.map((l) => <li key={l}>{l}</li>)}</ul>
          </section>
        ) : null}
        {ordered.length === 0 ? (
          <section className="admin-card"><p className="admin-empty">No posts here yet.</p></section>
        ) : (
          <table className="track-table track-table--posts">
            <thead>
              <tr><th scope="col">Post</th><th scope="col">Date</th><th scope="col">Check on</th><th scope="col">Views</th><th scope="col">Likes</th><th scope="col">Comments</th></tr>
            </thead>
            <tbody>
              {ordered.map((p) => (
                <tr key={p.id}>
                  <th scope="row"><a href={`#post/${p.id}`}>{p.title}</a>{p.kind ? <span>{p.kind}</span> : null}</th>
                  <td data-label="Date">{p.when || shortDate(p.date)}</td>
                  <td data-label="Check on">{last(p) ? "Checked" : shortDate(p.checkOn)}</td>
                  <td className={last(p) ? undefined : "track-table__none"} data-label="Views">{last(p)?.impressions.toLocaleString("en-IN") ?? "–"}</td>
                  <td className={last(p) ? undefined : "track-table__none"} data-label="Likes">{last(p)?.likes ?? "–"}</td>
                  <td className={last(p) ? undefined : "track-table__none"} data-label="Comments">{last(p)?.comments ?? "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    );
  }

  function postPage(post?: Post) {
    if (!post) {
      return (
        <div className="job-page">
          <a className="job-page__back" href="#posts">All posts</a>
          <p className="admin-empty">This post isn't on the tracker.</p>
        </div>
      );
    }
    return (
      <article className="job-page">
        <a className="job-page__back" href="#posts">All posts</a>
        <h2>{post.title}</h2>
        <p className="jobs-card__source">
          {post.kind ? <span>{post.kind}</span> : null}
          <span>{post.date > today() ? "Goes out" : "Posted"} {post.when?.replace("About", "about") || niceDate(post.date)}{post.time ? `, ${post.time}` : ""}</span>
          {post.checkOn && !post.checks?.length ? <span>Check on {niceDate(post.checkOn)}</span> : null}
        </p>
        {post.link ? <div className="job-page__links"><a className="jobs-card__open" href={post.link} rel="noreferrer" target="_blank">Open on LinkedIn</a></div> : null}
        <section className="track-section">
          <h3>Numbers</h3>
          {post.checks?.length ? (
            <ul className="track-log">
              {post.checks.map((c) => (
                <li key={c.date}>
                  <b>{niceDate(c.date)}</b>
                  <span>{c.impressions.toLocaleString("en-IN")} views, {c.likes} likes, {c.comments} comments{c.note ? `. ${c.note}` : ""}</span>
                </li>
              ))}
            </ul>
          ) : <p className="admin-empty">No numbers yet.{post.checkOn ? ` They get read on ${niceDate(post.checkOn)}.` : ""}</p>}
        </section>
        {post.lesson ? <p className="jobs-card__pitch"><b>Lesson</b> {post.lesson}</p> : null}
        <section className="job-page__answers">
          <h3>Post text</h3>
          <AnswerCard item={{ q: post.title, a: post.text }} />
        </section>
      </article>
    );
  }

  function pitchList() {
    return (
      <div className="jobs">
        <section className="admin-stats jobs-stats">
          <div><span>Companies</span><strong>{pitches.length}</strong></div>
          <div><span>Building</span><strong>{pitchCount("building", "ready")}</strong></div>
          <div><span>Emailed</span><strong>{pitchCount("emailed", "replied")}</strong></div>
          <div><span>Replied</span><strong>{pitchCount("replied")}</strong></div>
        </section>
        <p className="admin-empty jobs-updated">Funded recently, with no product design opening found on 23 Dec 2026.</p>
        {shownPitches.length === 0 ? (
          <section className="admin-card"><p className="admin-empty">No companies here yet.</p></section>
        ) : (
          <ul className="jobs-list">
            {shownPitches.map((p) => (
              <li className="jobs-card jobs-card--pitch" key={p.id}>
                <div className="jobs-card__head">
                  <div>
                    <h3>{p.company}</h3>
                    <p className="jobs-card__company">{p.about}</p>
                  </div>
                  <div className="jobs-card__links">
                    {p.page ? <a className="jobs-card__open" href={p.page}>Idea page</a> : null}
                    <a className="jobs-card__open" href={p.website} rel="noreferrer" target="_blank">Website</a>
                  </div>
                </div>
                <p className="jobs-card__source">
                  {p.first ? <span className="tracker-first">Start here</span> : null}
                  <span>{p.city === "Bengaluru" ? "Bangalore" : p.city}</span>
                  <span>{p.raised}</span>
                </p>
                <div className="jobs-card__cols">
                  <div>
                    <h4>Who to write to</h4>
                    {p.email ? <p><a className="tracker-email" href={`mailto:${p.email}`}>{p.email}</a></p> : null}
                    <p>{p.contact}</p>
                    {p.founders ? <p>Founded by {p.founders}</p> : null}
                  </div>
                  <div>
                    <h4>Idea to build</h4>
                    <p>{p.idea}</p>
                  </div>
                </div>
                {track(p.id, p.company, PITCH_STATUSES)}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  function openings() {
    return (
    <div className="jobs">
      <section className="admin-stats jobs-stats">
        <div><span>To apply</span><strong>{toApply.length}</strong></div>
        <div><span>Strong fit</span><strong>{toApply.filter((j) => j.fit >= 80).length}</strong></div>
        <div><span>On-site</span><strong>{toApply.filter((j) => j.mode === "On-site").length}</strong></div>
        <div><span>With a contact</span><strong>{toApply.filter((j) => tracking[j.id]?.people?.length || tracking[j.id]?.emails?.length).length}</strong></div>
      </section>

      <div className="jobs-toolbar">
        <div className="admin-range" role="group" aria-label="Show">
          {[["open", "Open"], ["saved", "Saved"], ["not-a-fit", "Not a fit"], ["all", "All"]].map(([value, label]) => (
            <button aria-pressed={filter === value} key={value} onClick={() => setFilter(value)} type="button">
              {label}
              {value !== "open" && value !== "all" && counts[value] ? <em>{counts[value]}</em> : null}
            </button>
          ))}
        </div>
        <div className="jobs-toolbar__right">
          <input aria-label="Search jobs" onChange={(e) => setQuery(e.target.value)} placeholder="Search role, company, city" value={query} />
          <select aria-label="Sort" onChange={(e) => setSort(e.target.value as "mode" | "fit" | "posted")} value={sort}>
            <option value="mode">On-site first</option>
            <option value="fit">Best fit first</option>
            <option value="posted">Newest first</option>
          </select>
        </div>
      </div>

      {updated && <p className="admin-empty jobs-updated">Listings last researched {updated}.</p>}

      {shown.length === 0 ? (
        <section className="admin-card"><p className="admin-empty">{jobs.length ? "Nothing here with this filter." : "No listings yet."}</p></section>
      ) : (
        <ul className="jobs-list">
          {shown.map((job) => (
            <li className="jobs-card" key={job.id}>
              <div className={`jobs-fit jobs-fit--${fitTone(job.fit)}`}>
                <strong>{job.fit}</strong>
                <span>{fitLabel(job.fit)}</span>
              </div>
              <div className="jobs-card__body">
                <div className="jobs-card__head">
                  <div>
                    <h3><a className="jobs-card__title" href={`#job/${job.id}`}>{job.role}</a></h3>
                    <p className="jobs-card__company">{job.company}</p>
                  </div>
                  <a aria-label={`Details for ${job.role} at ${job.company}`} className="jobs-card__open" href={`#job/${job.id}`}>View details</a>
                </div>
                {meta(job)}
                {track(job.id, `${job.role} at ${job.company}`, STATUSES)}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
  }

  function meta(job: Job) {
    return (
      <>
        <p className="jobs-card__meta">{[job.location, job.mode, job.experience, job.salary].filter((part) => part && !part.startsWith("Not stated")).join(" · ")}</p>
        <p className="jobs-card__source">
          {job.closed ? <span className="tracker-closed">Closed</span> : null}
          <span>{job.source}</span>
          {job.domain ? <span>{job.domain}</span> : null}
          {job.posted ? <span>Posted {niceDate(job.posted)}</span> : null}
        </p>
      </>
    );
  }

  function jobPage(job?: Job) {
    if (!job) {
      return (
        <div className="job-page">
          <a className="job-page__back" href="#openings">Jobs to apply for</a>
          <p className="admin-empty">This opening isn't on the tracker.</p>
        </div>
      );
    }
    const form = job.apply?.form || [];
    const mine = form.filter((f) => f.own);
    const asked = form.filter((f) => !f.own);
    const written = answers[job.id] || [];
    const t = tracking[job.id];
    const wasSent = SENT.includes(stateOf(job.id));
    const back = wasSent ? "#applied" : "#openings";
    const required = (q: string) => asked.some((f) => f.label === q && f.required);
    const list = (title: string, items?: string[]) =>
      items?.length ? (
        <section>
          <h3>{title}</h3>
          <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>
      ) : null;

    return (
      <article className="job-page">
        <a className="job-page__back" href={back}>{wasSent ? "All applications" : "Jobs to apply for"}</a>
        <header className="job-page__head">
          <div>
            <h2>{job.role}</h2>
            <p className="jobs-card__company">{job.company}</p>
            {meta(job)}
          </div>
          <div className={`jobs-fit jobs-fit--${fitTone(job.fit)}`}>
            <strong>{job.fit}</strong>
            <span>{fitLabel(job.fit)}</span>
          </div>
        </header>
        {job.closed ? <p className="job-page__closed">{job.closed}</p> : null}
        <div className="job-page__links">
          {job.apply && !job.closed ? <a className="jobs-card__open" href={job.apply.url} rel="noreferrer" target="_blank">Open the application</a> : null}
          {job.apply?.url === job.url && !job.closed ? null : <a className="jobs-card__open job-page__second" href={job.url} rel="noreferrer" target="_blank">Read the posting</a>}
          {job.resume ? <a className="jobs-card__open job-page__second" href={job.resume} rel="noreferrer" target="_blank">Resume sent</a> : null}
        </div>
        {track(job.id, `${job.role} at ${job.company}`, STATUSES)}

        {wasSent ? (
          <section className="track-section">
            <h3>Your application</h3>
            <ul className="track-log">
              {job.posted ? <li><b>{niceDate(job.posted)}</b><span>Job posted</span></li> : null}
              {appliedOn(job) ? <li><b>{niceDate(appliedOn(job))}</b><span>Applied{t?.via ? ` ${t.via}` : ""}</span></li> : null}
              {t?.log?.map((l) => <li key={l.date + l.text}><b>{niceDate(l.date)}</b><span>{l.text}</span></li>)}
              {t?.response ? <li><b>{niceDate(t.response.date)}</b><span>{t.response.text}</span></li> : <li><b>Response</b><span>{reply(job)}</span></li>}
            </ul>
          </section>
        ) : null}

        {t?.pay ? (
          <section className="track-section">
            <h3>Pay</h3>
            <p><b>Ask for {t.pay.ask}.</b> {t.pay.range}</p>
            {t.pay.source ? <p className="track-small">{t.pay.source}</p> : null}
          </section>
        ) : null}

        {t?.people?.length ? (
          <section className="job-page__answers">
            <h3>People who can help</h3>
            {t.people.map((p) => (
              <div className="track-person" key={p.link}>
                <div>
                  <a href={p.link} rel="noreferrer" target="_blank">{p.name}</a>
                  <p>{p.role}</p>
                  <p className="track-small">{p.how}</p>
                </div>
                {p.message ? <AnswerCard item={{ q: `Message to ${p.name.split(" ")[0]}`, a: p.message }} /> : null}
              </div>
            ))}
          </section>
        ) : null}

        {t?.emails?.length ? (
          <section className="track-section">
            <h3>Emails</h3>
            <ul className="track-log">
              {t.emails.map((e) => (
                <li key={e.to}><b><a className="tracker-email" href={`mailto:${e.to}`}>{e.to}</a></b><span>{e.subject}{e.note ? `. ${e.note}` : ""}</span></li>
              ))}
            </ul>
          </section>
        ) : null}

        {job.about ? <p className="job-page__about">{job.about}</p> : null}
        <div className="job-page__cols">
          {list("What you'd do", job.doing)}
          {list("What they want", job.needs)}
          {list("Why you fit", job.why)}
          {list("Gaps to cover", job.gaps)}
        </div>
        {job.pitch ? <p className="jobs-card__pitch"><b>Lead with</b> {job.pitch}</p> : null}

        {job.apply && !job.closed && !wasSent ? (
          <section className="job-page__apply">
            <h3>Applying</h3>
            <p>{job.apply.how}</p>
            {mine.length ? (
              <>
                <h4>Fill in yourself</h4>
                <ul className="job-page__fields">
                  {mine.map((f) => <li key={f.label}>{f.label}{f.required ? null : <em> optional</em>}</li>)}
                </ul>
              </>
            ) : null}
          </section>
        ) : null}

        {!job.closed && written.length ? (
          <section className="job-page__answers">
            <h3>Answers to copy</h3>
            {written.map((item) => <AnswerCard item={item} key={item.q} required={required(item.q)} />)}
          </section>
        ) : null}
        {!job.closed && answers._common?.length ? (
          <details className="job-page__answers">
            <summary>If they ask something else</summary>
            {answers._common.map((item) => <AnswerCard item={item} key={item.q} />)}
          </details>
        ) : null}
      </article>
    );
  }
}

function AnswerCard({ item, required }: { item: Answer; required?: boolean }) {
  const [state, setState] = useState<"" | "copied" | "failed">("");
  return (
    <div className="answer-card">
      <div className="answer-card__head">
        <h4>{item.q}{required ? <em>Required</em> : null}</h4>
        <button
          aria-label={`Copy the answer to ${item.q}`}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(item.a);
              setState("copied");
            } catch {
              setState("failed");
            }
            setTimeout(() => setState(""), 2000);
          }}
          type="button"
        >
          <span aria-live="polite">{state === "copied" ? "Copied" : state === "failed" ? "Select it" : "Copy"}</span>
        </button>
      </div>
      <p className="answer-card__text">{item.a}</p>
      {item.check ? <p className="answer-card__check">{item.check}</p> : null}
    </div>
  );
}
