import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, CalendarBlank, CaretRight, ChatCircle, EnvelopeSimple, Eye, Heart, MagnifyingGlass, Play, UsersThree, Wallet, WarningCircle, XCircle } from "@phosphor-icons/react";
import "./tracker.css";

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
  // What came back while it is still open: a confirmation email, none though one was expected, or nothing.
  stage?: "confirmed" | "unconfirmed" | "silent";
  applied?: string;
  via?: string;
  response?: { date: string; text: string };
  log?: { date: string; text: string }[];
  people?: { name: string; role: string; link: string; how: string; message?: string }[];
  emails?: { to: string; subject: string; note?: string }[];
  pay?: { range: string; ask: string; source?: string };
  told?: Told;
};
// What the form or email said, so an interview answer matches it.
type Told = {
  pay?: string;
  current?: string;
  notice?: string;
  // What to say about pay when they never asked, or anything to add when they did.
  say?: string;
  warn?: string;
  by?: string;
  resume?: string;
  answers?: Answer[];
  // Sent without the tracker's help, so nobody noted the answers.
  unknown?: boolean;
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
  // Set when the post's video and its cover are in the Worker's storage, under the post's id.
  video?: boolean;
  // The day to go back and read the numbers, two days after posting.
  checkOn?: string;
  checks?: PostCheck[];
  lesson?: string;
};
// A topic found by the daily search, with a first draft. Picking or skipping it is saved like a job's status.
type Idea = {
  id: string;
  title: string;
  kind?: string;
  added: string;
  // What makes it different from what others have said.
  why: string;
  // What to confirm yourself before it goes out.
  check?: string;
  text: string;
  sources?: { title: string; url: string }[];
};
type Posts = { updated?: string; lessons?: string[]; items: Post[]; ideas?: Idea[] };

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

const TABS = ["applied", "openings", "pitches"] as const;
type Tab = (typeof TABS)[number];
const tabFromHash = (): Tab => TABS.find((t) => location.hash === `#${t}`) || "applied";

// Everything that has been sent. The rest is still to apply for, or was passed on.
const SENT = ["applied", "interviewing", "offer", "rejected"];

// Where a sent application stands, best news first and rejections last. The list follows this order.
const STAGES = [
  ["offer", "Offer", "They want to hire you."],
  ["interviewing", "Interviewing", "They answered and want to talk."],
  ["confirmed", "Confirmed", "They emailed that they got it."],
  ["unconfirmed", "No confirmation email", "Sent on the company's site, but no email came."],
  ["silent", "No reply yet", "Sent on LinkedIn, Naukri or by email. Nothing back so far."],
  ["rejected", "Rejected", "They said no."],
] as const;
const stageLabel = (key: string) => STAGES.find(([k]) => k === key)?.[1] || key;

// Today in India, as YYYY-MM-DD, to match how the dates are saved.
const today = () => new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
const daysSince = (date: string) => Math.max(0, Math.round((Date.parse(today()) - Date.parse(date)) / 86400000));
const shortDate = (date?: string) =>
  date && /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short" })
    : date || "Not known";
// "26 December 2026" as the heading over everything sent that day.
const longDate = (date: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })
    : "Date not known";
const weekday = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { weekday: "short" });
const isFullDate = (date: string) => /^\d{4}-\d{2}-\d{2}$/.test(date);
// Out once its day and hour have passed in India. "11 AM" is how the time is saved.
const isOut = (post: Post) => {
  if (!isFullDate(post.date)) return true;
  const [, hour, minute, half] = post.time?.match(/^(\d{1,2})(?::(\d{2}))? (AM|PM)$/) || [];
  const at = hour ? `${String((Number(hour) % 12) + (half === "PM" ? 12 : 0)).padStart(2, "0")}:${minute || "00"}` : "00:00";
  return Date.now() >= Date.parse(`${post.date}T${at}:00+05:30`);
};
// "2026-08" as "Aug 2026".
const monthOnly = (date: string) => new Date(`${date}-01T00:00:00`).toLocaleDateString("en-GB", { month: "short", year: "numeric" });
const lastCheck = (post: Post) => post.checks?.[post.checks.length - 1];
const postStatus = (post: Post, current?: Post): { key: string; label: string } => {
  if (!isOut(post)) return { key: "scheduled", label: "Scheduled" };
  if (lastCheck(post)) return { key: "reviewed", label: "Reviewed" };
  if (post.checkOn && post.checkOn <= today()) return { key: "due", label: "Review due" };
  return post === current ? { key: "live", label: "Live now" } : { key: "due", label: "Waiting for review" };
};
const StatusTag = ({ status }: { status: { key: string; label: string } }) => <span className={`tk-tag tk-tag--${status.key}`}>{status.label}</span>;
const statusLabel = (value: string) => STATUSES.find(([v]) => v === value)?.[1] || "New";

const niceDate = (date: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : date;

const fitLabel = (fit: number) => (fit >= 80 ? "Strong fit" : fit >= 65 ? "Good fit" : "Stretch");
const fitTone = (fit: number) => (fit >= 80 ? "strong" : fit >= 65 ? "good" : "stretch");

// The jobs live at /tracker and the posts at /linkedin-posts. Both use the same password and the same data.
export default function TrackerPage({ page = "jobs" }: { page?: "jobs" | "posts" }) {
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
  const [postTab, setPostTab] = useState<"coming" | "posted" | "ideas">("coming");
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
    document.title = page === "posts" ? "LinkedIn posts" : "Job tracker";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, [page]);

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

  const stageOf = (job: Job): string => {
    const state = stateOf(job.id);
    return state === "applied" ? tracking[job.id]?.stage || "silent" : state;
  };
  const appliedOn = (job: Job) => tracking[job.id]?.applied || status[job.id]?.updated?.slice(0, 10) || "";
  const sent = jobs.filter((job) => SENT.includes(stateOf(job.id)));
  const toApply = jobs.filter((job) => !SENT.includes(stateOf(job.id)) && stateOf(job.id) !== "not-a-fit" && !job.closed);
  const shownSent = sent
    .filter((job) => (sentFilter === "all" || stageOf(job) === sentFilter) && (!city || job.location.includes(city)))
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
          <h1>{page === "posts" ? "LinkedIn posts" : "Job tracker"}</h1>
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
          <h1>{page === "posts" ? "LinkedIn posts" : "Job tracker"}</h1>
        </div>
        <button className="admin-logout" onClick={lock} type="button">Sign out</button>
      </header>

      {page === "posts" || openId ? null : <div className="admin-tabs tracker-tabs">
        <nav aria-label="Tracker" className="tracker-tabs__list">
          {([["applied", "Applied", sent.length], ["openings", "To apply", toApply.length], ["pitches", "To pitch", pitches.length]] as const).map(([value, label, n]) => (
            <button
              aria-current={tab === value ? "page" : undefined}
              key={value}
              onClick={(e) => {
                e.currentTarget.scrollIntoView({ block: "nearest", inline: "center" });
                setTab(value);
                history.replaceState(null, "", `#${value}`);
              }}
              type="button"
            >
              {label} <span>{n}</span>
            </button>
          ))}
        </nav>
      </div>}

      {error && <p className="admin-error" role="alert">{error}</p>}
      {page === "posts" ? (openPost ? postPage(posts.items.find((p) => p.id === openPost), posts.ideas?.find((i) => i.id === openPost)) : postList())
        : openId ? jobPage(openJob)
        : tab === "applied" ? sentList()
        : tab === "openings" ? openings()
        : pitchList()}
    </main>
  );

  // What came back, and how it reads: good, waiting, worth checking, or a no.
  // What came back, for the last step on a job's page.
  function reply(job: Job): { text: string; tone: "got" | "wait" | "check" | "no" } {
    const stage = stageOf(job);
    const date = appliedOn(job);
    const days = date ? daysSince(date) : 0;
    const silent = days > 0 ? `No reply yet, ${days} ${days === 1 ? "day" : "days"}` : "No reply yet";
    const tone = stage === "rejected" ? "no" : stage === "unconfirmed" ? "check" : stage === "silent" ? "wait" : "got";
    return { text: tracking[job.id]?.response?.text || silent, tone };
  }

  // One bar split by share, with its parts below as filters. Parts with nothing in them are left out.
  function shareBar(total: number, label: string, parts: { key: string; label: string; n: number }[], picked: string, pick: (key: string) => void) {
    return (
      <section className="tk-share">
        <p className="tk-share__total"><strong>{total}</strong> {label}</p>
        <div aria-hidden className="tk-share__bar">
          {parts.filter((x) => x.n).map((x) => <i className={`tk-tone--${x.key}`} key={x.key} style={{ flexGrow: x.n }} />)}
        </div>
        <div aria-label="Show" className="tk-share__parts" role="group">
          <button aria-pressed={!parts.some((x) => x.key === picked)} onClick={() => pick("all")} type="button">All <b>{total}</b></button>
          {parts.filter((x) => x.n).map((x) => (
            <button aria-pressed={picked === x.key} key={x.key} onClick={() => pick(picked === x.key ? "all" : x.key)} type="button">
              <i aria-hidden className={`tk-tone--${x.key}`} />{x.label} <b>{x.n}</b>
            </button>
          ))}
        </div>
      </section>
    );
  }

  function citySelect() {
    return (
      <select aria-label="City" onChange={(e) => setCity(e.target.value)} value={city}>
        <option value="">All cities</option>
        {CITIES.map((c) => <option key={c} value={c}>{c === "Bengaluru" ? "Bangalore" : c}</option>)}
      </select>
    );
  }

  function searchBox(label: string) {
    return (
      <label className="tk-search">
        <MagnifyingGlass aria-hidden size={18} />
        <input aria-label={label} onChange={(e) => setQuery(e.target.value)} placeholder="Search company or role" type="search" value={query} />
      </label>
    );
  }

  function sentList() {
    const inStage = (key: string, list: Job[]) => list.filter((job) => stageOf(job) === key);
    return (
      <div className="tk">
        {shareBar(sent.length, "applications sent", STAGES.map(([key, label]) => ({ key, label, n: inStage(key, sent).length })), sentFilter, setSentFilter)}
        <div className="tk-tools">{searchBox("Search applications")}{citySelect()}</div>
        {shownSent.length === 0 ? <p className="tk-none">Nothing matches. Clear the search or the filter.</p> : null}
        {STAGES.map(([key, label, about]) => {
          const list = inStage(key, shownSent);
          if (!list.length) return null;
          return (
            <section className="tk-day" key={key}>
              <div className="tk-stage">
                <h2><i aria-hidden className={`tk-tone--${key}`} />{label} <span>{list.length}</span></h2>
                <p>{about}</p>
              </div>
              <ul className="tk-list">
                {list.map((job) => (
                  <li key={job.id}>
                    <a className="tk-row tk-row--sent" href={`#job/${job.id}`}>
                      <Mark name={job.company} />
                      <span className="tk-row__main">
                        <b>{job.company}</b>
                        <span>{job.role}</span>
                      </span>
                      <span className="tk-row__dates">{toldPay(tracking[job.id]?.told)}<span>Applied {shortDate(appliedOn(job))}</span><span>{job.posted ? `Posted ${shortDate(job.posted)}` : "Post date not known"}</span></span>
                      <span className={`tk-tag tk-tag--${key}`}>{label}</span>
                      <CaretRight aria-hidden className="tk-row__go" size={16} weight="bold" />
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    );
  }

  function postList() {
    // Posts with only a month ("2026-08") are the old ones, from before the queue.
    const dated = posts.items.filter((p) => isFullDate(p.date)).sort((a, b) => a.date.localeCompare(b.date));
    const out = dated.filter(isOut);
    // The newest post stays on top until the next one goes live.
    const current = out[out.length - 1] || dated[0];
    const live = Boolean(current && isOut(current));
    const after = current ? dated[dated.indexOf(current) + 1] : undefined;
    const coming = dated.filter((p) => !isOut(p) && p !== current);
    const posted = posts.items
      .filter((p) => p !== current && !coming.includes(p))
      .sort((a, b) => b.date.localeCompare(a.date));
    const views = posted.filter(lastCheck).map((p) => lastCheck(p)!.impressions).sort((a, b) => a - b);
    const half = Math.floor(views.length / 2);
    const usual = views.length ? Math.round(views.length % 2 ? views[half] : (views[half - 1] + views[half]) / 2) : 0;
    const showPosted = postTab === "posted";
    const rows = showPosted ? posted : coming;
    const skipped = (i: Idea) => (ideaStatus(i).key === "skipped" ? 1 : 0);
    const ideas = [...(posts.ideas || [])].sort((a, b) => skipped(a) - skipped(b) || b.added.localeCompare(a.added));
    const tabs = [["coming", "Coming up", coming.length], ["posted", "Posted", posted.length], ["ideas", "New ideas", ideas.filter((i) => !skipped(i)).length]] as const;
    return (
      <div className="tk">
        {current ? hero(current, live, after, usual) : <p className="tk-none">No post is queued.</p>}
        <section className="tk-posts">
          <div aria-label="Other posts" className="tk-switch" role="group">
            {tabs.map(([value, label, n]) => (
              <button aria-pressed={postTab === value} key={value} onClick={() => setPostTab(value)} type="button">{label} <span>{n}</span></button>
            ))}
          </div>
          {postTab === "ideas" ? ideaTable(ideas) : rows.length ? (
            <table className={`tk-table${showPosted ? " tk-table--posted" : ""}`}>
              <caption className="tk-hide">{showPosted ? "Posts that are out, with their numbers" : "Posts that are scheduled"}</caption>
              <thead>
                <tr>
                  <th scope="col">Post</th>
                  <th scope="col">Status</th>
                  <th scope="col">Type</th>
                  <th scope="col">{showPosted ? "Posted" : "Goes live"}</th>
                  {showPosted
                    ? <><th scope="col">Views</th><th scope="col">Likes</th><th scope="col">Comments</th></>
                    : <th scope="col">Review</th>}
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => {
                  const c = lastCheck(p);
                  return (
                    <tr key={p.id}>
                      <th scope="row">
                        <a href={`#post/${p.id}`}>
                          {p.video ? <Cover id={p.id} password={password} title={p.title} /> : null}
                          <span>{p.title}</span>
                        </a>
                      </th>
                      <td className="tk-table__status"><StatusTag status={postStatus(p, current)} /></td>
                      <td>{p.kind || ""}</td>
                      <td>{isFullDate(p.date) ? `${weekday(p.date)} ${shortDate(p.date)}` : monthOnly(p.date)}</td>
                      {showPosted ? (
                        <>
                          <td data-label="Views">{c ? c.impressions.toLocaleString("en-IN") : "–"}</td>
                          <td data-label="Likes">{c ? c.likes : "–"}</td>
                          <td data-label="Comments">{c ? c.comments : "–"}</td>
                        </>
                      ) : <td data-label="Review">{shortDate(p.checkOn)}</td>}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : <p className="tk-none">{showPosted ? "Nothing is posted yet." : "Nothing else is queued."}</p>}
        </section>
        {posts.lessons?.length ? (
          <section className="tk-lessons">
            <h2>What the numbers say so far</h2>
            <ul>{posts.lessons.map((l) => <li key={l}>{l}</li>)}</ul>
          </section>
        ) : null}
      </div>
    );
  }

  function ideaStatus(idea: Idea) {
    const state = stateOf(idea.id);
    return state === "saved" ? { key: "picked", label: "Picked" } : state === "not-a-fit" ? { key: "skipped", label: "Skipped" } : { key: "idea", label: "New idea" };
  }

  function ideaTable(ideas: Idea[]) {
    if (!ideas.length) return <p className="tk-none">No ideas yet. New ones are added every day.</p>;
    return (
      <table className="tk-table tk-table--ideas">
        <caption className="tk-hide">Ideas for new posts</caption>
        <thead>
          <tr><th scope="col">Idea</th><th scope="col">Status</th><th scope="col">Type</th><th scope="col">Added</th></tr>
        </thead>
        <tbody>
          {ideas.map((i) => (
            <tr key={i.id}>
              <th scope="row"><a href={`#post/${i.id}`}><span>{i.title}<small>{i.why}</small></span></a></th>
              <td className="tk-table__status"><StatusTag status={ideaStatus(i)} /></td>
              <td>{i.kind || ""}</td>
              <td>{shortDate(i.added)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }

  function ideaPage(idea: Idea) {
    const state = stateOf(idea.id);
    const choose = (next: string) => save(idea.id, state === next ? "new" : next);
    return (
      <article className="job-page tk tk-post tk-post--plain">
        <a className="tk-back" href="#"><ArrowLeft aria-hidden size={16} weight="bold" />All posts</a>
        <header className="tk-head">
          <div>
            <h2>{idea.title}</h2>
            <p>Added {shortDate(idea.added)}{idea.kind ? ` · ${idea.kind}` : ""}</p>
          </div>
          <StatusTag status={ideaStatus(idea)} />
        </header>
        <div className="tk-choose">
          <button aria-pressed={state === "saved"} onClick={() => choose("saved")} type="button">{state === "saved" ? "Picked" : "Use this idea"}</button>
          <button aria-pressed={state === "not-a-fit"} className="is-quiet" onClick={() => choose("not-a-fit")} type="button">{state === "not-a-fit" ? "Skipped" : "Not for me"}</button>
        </div>
        <section className="tk-lessons">
          <h2>What's new about it</h2>
          <p>{idea.why}</p>
          {idea.check ? <><h2>Check this yourself first</h2><p>{idea.check}</p></> : null}
        </section>
        <section className="job-page__answers"><AnswerCard item={{ q: "First draft", a: idea.text }} /></section>
        {idea.sources?.length ? (
          <section className="tk-lessons">
            <h2>Where the facts come from</h2>
            <ul>{idea.sources.map((x) => <li key={x.url}><a href={x.url} rel="noreferrer" target="_blank">{x.title}</a></li>)}</ul>
          </section>
        ) : null}
      </article>
    );
  }

  // The post that is live now, or the first one to go out, with its own numbers beside it.
  function hero(post: Post, live: boolean, after: Post | undefined, usual: number) {
    const c = lastCheck(post);
    const days = Math.round((Date.parse(post.date) - Date.parse(today())) / 86400000);
    const when = live ? "Live now" : days <= 0 ? "Out today" : days === 1 ? "Out tomorrow" : `Out in ${days} days`;
    const times = c && usual ? c.impressions / usual : 0;
    return (
      <section aria-label={live ? "Live post" : "Next post"} className="tk-hero">
        <a className="tk-hero__post" href={`#post/${post.id}`}>
          {post.video ? <Cover id={post.id} password={password} title={post.title} /> : null}
          <span className="tk-hero__text">
            <span className={`tk-hero__when${live ? " is-live" : ""}`}>{when}</span>
            <b>{post.title}</b>
            <span className="tk-hero__date">{weekday(post.date)} {shortDate(post.date)}{post.time ? `, ${post.time}` : ""}{post.kind ? ` · ${post.kind}` : ""}</span>
            <span className="tk-hero__open">Open post<CaretRight aria-hidden size={16} weight="bold" /></span>
          </span>
        </a>
        <div className="tk-hero__side">
          <h2>{live ? "How it's doing" : "Numbers"}</h2>
          <dl className={`tk-hero__numbers${c ? "" : " is-empty"}`}>
            <div><dt><Eye aria-hidden size={18} />Views</dt><dd>{c ? c.impressions.toLocaleString("en-IN") : "–"}</dd></div>
            <div><dt><Heart aria-hidden size={18} />Likes</dt><dd>{c ? c.likes : "–"}</dd></div>
            <div><dt><ChatCircle aria-hidden size={18} />Comments</dt><dd>{c ? c.comments : "–"}</dd></div>
          </dl>
          {usual ? (
            <p className="tk-hero__usual">
              {c ? `${times >= 1.15 ? "Better than usual" : times <= 0.85 ? "Lower than usual" : "About the same as usual"}. ` : ""}
              Your posts usually get about {(Math.round(usual / 10) * 10).toLocaleString("en-IN")} views.
            </p>
          ) : null}
          <ol className="tk-steps">
            <li className={live ? "is-done" : ""}><b>{live ? "Went live" : "Goes live"}</b><span>{weekday(post.date)} {shortDate(post.date)}{post.time ? `, ${post.time}` : ""}</span></li>
            <li className={c ? "is-done" : ""}><b>{c ? "Reviewed" : "Review the numbers"}</b><span>{c ? post.lesson || `Read on ${shortDate(c.date)}` : post.checkOn ? `${weekday(post.checkOn)} ${shortDate(post.checkOn)}` : "Date not set"}</span></li>
            {after ? <li><b>Improve the next post</b><span>{after.title}, live on {weekday(after.date)} {shortDate(after.date)}</span></li> : null}
          </ol>
        </div>
      </section>
    );
  }

  function postPage(post?: Post, idea?: Idea) {
    if (idea) return ideaPage(idea);
    if (!post) {
      return (
        <div className="job-page">
          <a className="tk-back" href="#"><ArrowLeft aria-hidden size={16} weight="bold" />All posts</a>
          <p className="tk-none">This post isn't on the tracker.</p>
        </div>
      );
    }
    const c = post.checks?.[post.checks.length - 1];
    const liveNow = posts.items.filter((p) => isFullDate(p.date) && isOut(p)).sort((a, b) => b.date.localeCompare(a.date))[0];
    const older = post.checks?.slice(0, -1) || [];
    return (
      <article className={`job-page tk tk-post${post.video ? "" : " tk-post--plain"}`}>
        <a className="tk-back" href="#"><ArrowLeft aria-hidden size={16} weight="bold" />All posts</a>
        <header className="tk-head">
          <div>
            <h2>{post.title}</h2>
            <p>{isOut(post) ? "Posted" : "Goes out"} {post.when?.replace("About", "about") || longDate(post.date)}{post.time ? `, ${post.time}` : ""}{post.kind ? ` · ${post.kind}` : ""}</p>
          </div>
          <StatusTag status={postStatus(post, liveNow)} />
        </header>
        {post.video ? <PostVideo id={post.id} key={post.id} password={password} title={post.title} /> : null}
        <div className="tk-post__info">
        {c ? (
          <dl className="tk-numbers">
            <div><dt><Eye aria-hidden size={18} />Views</dt><dd>{c.impressions.toLocaleString("en-IN")}</dd></div>
            <div><dt><Heart aria-hidden size={18} />Likes</dt><dd>{c.likes}</dd></div>
            <div><dt><ChatCircle aria-hidden size={18} />Comments</dt><dd>{c.comments}</dd></div>
          </dl>
        ) : <p className="tk-callout"><CalendarBlank aria-hidden size={20} weight="fill" />The numbers get read on {post.checkOn ? longDate(post.checkOn) : "the next check"}.</p>}
        {c ? <p className="track-small">Read on {niceDate(c.date)}{c.note ? `. ${c.note}` : ""}</p> : null}
        {older.length ? <ul className="track-small">{older.map((o) => <li key={o.date}>{niceDate(o.date)}, {o.impressions.toLocaleString("en-IN")} views, {o.likes} likes, {o.comments} comments</li>)}</ul> : null}
        {post.lesson ? <section className="tk-lessons"><h2>What I take from it</h2><p>{post.lesson}</p></section> : null}
        <section className="job-page__answers"><AnswerCard item={{ q: "Post text", a: post.text }} /></section>
        {post.link ? <a className="jobs-card__open" href={post.link} rel="noreferrer" target="_blank">Open on LinkedIn</a> : null}
        </div>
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
        <div className="tk-tools tk-tools--pitch">{citySelect()}</div>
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
    const open = toApply;
    const tone = (key: string) => open.filter((j) => fitTone(j.fit) === key).length;
    const list = shown.filter((j) => !["strong", "good", "stretch"].includes(filter) || fitTone(j.fit) === filter);
    return (
      <div className="tk">
        {shareBar(open.length, "jobs to apply for", [["strong", "Strong fit"], ["good", "Good fit"], ["stretch", "Stretch"]].map(([key, label]) => ({ key, label, n: tone(key) })), filter, (key) => setFilter(key === "all" ? "open" : key))}
        <div className="tk-tools">
          {searchBox("Search jobs")}
          {citySelect()}
          <select aria-label="Show" onChange={(e) => setFilter(e.target.value)} value={["strong", "good", "stretch"].includes(filter) ? "open" : filter}>
            <option value="open">Open</option>
            <option value="saved">Saved</option>
            <option value="not-a-fit">Not a fit</option>
            <option value="all">Everything</option>
          </select>
          <select aria-label="Sort" onChange={(e) => setSort(e.target.value as "mode" | "fit" | "posted")} value={sort}>
            <option value="mode">On-site</option>
            <option value="fit">Best fit</option>
            <option value="posted">Newest</option>
          </select>
        </div>
        {list.length === 0 ? <p className="tk-none">{jobs.length ? "Nothing matches. Clear the search or the filter." : "No jobs yet."}</p> : (
          <ul className="tk-cards">
            {list.map((job) => {
              const t = tracking[job.id];
              const friend = t?.people?.find((x) => x.how.startsWith("You're already connected"));
              return (
                <li key={job.id}>
                  <a className="tk-card" href={`#job/${job.id}`}>
                    <span className="tk-card__head">
                      <Mark name={job.company} />
                      <span className="tk-row__main"><b>{job.role}</b><span>{job.company}</span></span>
                      <span className={`tk-fit tk-fit--${fitTone(job.fit)}`}><b>{job.fit}</b><span className="tk-hide">out of 100, {fitLabel(job.fit)}</span></span>
                    </span>
                    <span className="tk-card__meta">{[job.location, job.mode, job.experience].filter((x) => x && !x.startsWith("Not stated")).join(" · ")}</span>
                    <span className="tk-card__foot">
                      {job.closed ? <span className="tk-tag tk-tag--rejected">Closed</span> : null}
                      {t?.pay ? <span><Wallet aria-hidden size={18} />Ask {t.pay.ask}</span> : null}
                      {friend ? <span className="tk-friend"><UsersThree aria-hidden size={18} weight="fill" />You know {friend.name.split(" ")[0]}</span>
                        : t?.people?.length ? <span><UsersThree aria-hidden size={18} />{t.people.length} to ask</span> : null}
                      {job.posted ? <span>Posted {shortDate(job.posted)}</span> : null}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  }

  function jobPage(job?: Job) {
    if (!job) {
      return (
        <div className="job-page">
          <a className="tk-back" href="#openings"><ArrowLeft aria-hidden size={16} weight="bold" />Jobs to apply for</a>
          <p className="tk-none">This opening isn't on the tracker.</p>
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
      <article className="job-page tk">
        <a className="tk-back" href={back}><ArrowLeft aria-hidden size={16} weight="bold" />{wasSent ? "All applications" : "Jobs to apply for"}</a>
        <header className="tk-head">
          <Mark big name={job.company} />
          <div>
            <h2>{job.role}</h2>
            <p>{job.company}</p>
            <p>{[job.location, job.mode, job.experience, job.salary].filter((x) => x && !x.startsWith("Not stated")).join(" · ")}</p>
            {wasSent ? <p><span className={`tk-tag tk-tag--${stageOf(job)}`}>{stageLabel(stageOf(job))}</span></p> : null}
          </div>
          <span className={`tk-fit tk-fit--${fitTone(job.fit)}`}><b>{job.fit}</b><span>{fitLabel(job.fit)}</span></span>
        </header>
        {job.closed ? <p className="tk-callout tk-callout--check"><WarningCircle aria-hidden size={20} weight="fill" />{job.closed}</p> : null}
        <div className="job-page__links">
          {job.apply && !job.closed && !wasSent ? <a className="jobs-card__open" href={job.apply.url} rel="noreferrer" target="_blank">Open the application</a> : null}
          {job.apply?.url === job.url && !job.closed && !wasSent ? null : <a className="jobs-card__open job-page__second" href={job.url} rel="noreferrer" target="_blank">Read the posting</a>}
          {job.resume ? <a className="jobs-card__open job-page__second" href={job.resume} rel="noreferrer" target="_blank">Resume sent</a> : null}
        </div>
        {track(job.id, `${job.role} at ${job.company}`, STATUSES)}

        {wasSent && t?.told ? toldSection(t.told, t.pay) : t?.pay ? (
          <section className="tk-pay">
            <Wallet aria-hidden size={24} weight="fill" />
            <div>
              <h3>{wasSent ? "Pay to ask for" : "Ask for"} {t.pay.ask}</h3>
              <p>{t.pay.range}</p>
              {t.pay.source ? <p className="track-small">{t.pay.source}</p> : null}
            </div>
          </section>
        ) : null}

        {wasSent ? (
          <section className="track-section">
            <h3>Your application</h3>
            <ol className="tk-steps">
              {job.posted ? <li><b>Job posted</b><span>{niceDate(job.posted)}</span></li> : null}
              {appliedOn(job) ? <li className="is-done"><b>Applied{t?.via ? ` ${t.via}` : ""}</b><span>{niceDate(appliedOn(job))}</span></li> : null}
              {t?.log?.map((l) => <li className="is-done" key={l.date + l.text}><b>{l.text}</b><span>{niceDate(l.date)}</span></li>)}
              <li className={`is-${reply(job).tone}`}><b>{reply(job).text}</b>{t?.response ? <span>{niceDate(t.response.date)}</span> : null}</li>
            </ol>
          </section>
        ) : null}

        {t?.people?.length ? (
          <section className="job-page__answers">
            <h3>People who can help</h3>
            {t.people.map((p) => (
              <div className="tk-person" key={p.link}>
                <div className="tk-person__who">
                  <Mark name={p.name} round />
                  <div>
                    <a href={p.link} rel="noreferrer" target="_blank">{p.name}</a>
                    <p>{p.role}</p>
                    <p className={p.how.startsWith("You're already connected") ? "tk-friend" : "track-small"}>{p.how}</p>
                  </div>
                </div>
                {p.message ? <AnswerCard item={{ q: "Message to send", a: p.message }} /> : null}
              </div>
            ))}
          </section>
        ) : null}

        {t?.emails?.length ? (
          <section className="track-section">
            <h3>Emails</h3>
            {t.emails.map((e) => (
              <p className="tk-callout" key={e.to}><EnvelopeSimple aria-hidden size={20} weight="fill" /><span><a className="tracker-email" href={`mailto:${e.to}`}>{e.to}</a><br />{e.subject}{e.note ? `. ${e.note}` : ""}</span></p>
            ))}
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

        {!job.closed && written.length && !(wasSent && t?.told) ? (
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

// The pay you asked for, short enough for the list.
function toldPay(told?: Told) {
  if (!told || told.unknown) return null;
  return told.pay ? <b>Asked {told.pay.split(",")[0]}</b> : <span>Pay not asked</span>;
}

function toldSection(told: Told, pay?: Tracking["pay"]) {
  if (told.unknown) {
    return (
      <section className="track-section tk-told">
        <h3>What you told them</h3>
        <p className="tk-callout"><WarningCircle aria-hidden size={20} weight="fill" /><span>You sent this one yourself, so I don't have your answers or the pay you gave. If you remember them, add them to the note above.</span></p>
      </section>
    );
  }
  const facts = [["Current pay", told.current], ["Notice period", told.notice], ["Resume sent", told.resume]].filter(([, value]) => value);
  return (
    <section className="track-section tk-told">
      <h3>What you told them</h3>
      <div className={`tk-pay${told.pay ? "" : " tk-pay--none"}`}>
        <Wallet aria-hidden size={24} weight="fill" />
        <div>
          <h4>{told.pay ? `You asked for ${told.pay}` : "You haven't given them a number"}</h4>
          {told.say ? <p>{told.say}</p> : null}
          {pay ? <p className="track-small">{pay.range} {pay.source}</p> : null}
        </div>
      </div>
      {told.warn ? <p className="tk-callout tk-callout--check"><WarningCircle aria-hidden size={20} weight="fill" /><span>{told.warn}</span></p> : null}
      {facts.length || told.answers?.length ? (
        <dl className="tk-told__list">
          {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          {told.answers?.map((item) => <div key={item.q}><dt>{item.q}</dt><dd>{item.a}</dd></div>)}
        </dl>
      ) : null}
      {told.by ? <p className="track-small">{told.by}</p> : null}
    </section>
  );
}

// Covers and videos of posts that aren't out yet, so they come through the locked Worker, not a public link.
const loaded = new Map<string, Promise<string>>();
function loadMedia(file: string, password: string) {
  let url = loaded.get(file);
  if (!url) {
    url = fetch(`${API}/media/${file}`, { headers: { Authorization: `Bearer ${password}` } }).then(async (res) => {
      if (!res.ok) throw new Error("Couldn't load it");
      return URL.createObjectURL(await res.blob());
    });
    url.catch(() => loaded.delete(file));
    loaded.set(file, url);
  }
  return url;
}

function Cover({ id, password, title }: { id: string; password: string; title: string }) {
  const [src, setSrc] = useState("");
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let live = true;
    // Only fetched once it is about to be seen.
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      seen.disconnect();
      loadMedia(`${id}.jpg`, password).then((url) => live && setSrc(url)).catch(() => {});
    }, { rootMargin: "300px" });
    if (box.current) seen.observe(box.current);
    return () => { live = false; seen.disconnect(); };
  }, [id, password]);
  return <span className="tk-cover" ref={box}>{src ? <img alt={`A frame from the video for ${title}`} src={src} /> : null}</span>;
}

// Starts by itself, without sound. If the phone blocks that, the play button in the controls still works.
function PostVideo({ id, password, title }: { id: string; password: string; title: string }) {
  const [src, setSrc] = useState("");
  const [failed, setFailed] = useState(false);
  const [tries, setTries] = useState(0);
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  useEffect(() => {
    let live = true;
    setFailed(false);
    loadMedia(`${id}.mp4`, password).then((url) => live && setSrc(url)).catch(() => live && setFailed(true));
    return () => { live = false; };
  }, [id, password, tries]);
  if (src) return <video aria-label={`Video for ${title}`} autoPlay={!still} className="tk-video" controls loop muted playsInline src={src} />;
  return (
    <div className="tk-video tk-video--cover">
      <Cover id={id} password={password} title={title} />
      {failed
        ? <button className="tk-video__play" onClick={() => setTries((n) => n + 1)} type="button"><Play aria-hidden size={20} weight="fill" />Didn't load, try again</button>
        : <span className="tk-video__play" role="status">Loading video</span>}
    </div>
  );
}

// A company or person as two letters on a soft colour, always the same one for the same name.
function Mark({ name, big, round }: { name: string; big?: boolean; round?: boolean }) {
  const words = name.replace(/^Company not named.*through /, "").replace(/\(.*/, "").replace(/[^\p{L}\p{N} ]/gu, "").trim().split(/\s+/);
  const letters = (words.length > 1 ? words[0][0] + words[1][0] : (words[0] || "?").slice(0, 2)).toUpperCase();
  const tone = [...name].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 997, 7) % 6;
  return <span aria-hidden className={`tk-mark tk-mark--${tone}${big ? " tk-mark--big" : ""}${round ? " tk-mark--round" : ""}`}>{letters}</span>;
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
