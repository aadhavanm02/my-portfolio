import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";

// The job tracker at /tracker. Anyone with the address can read it. Openings and companies to pitch are
// researched and loaded into the Worker's storage. Saving a status asks for the admin password once per device,
// and private notes and application answers only come back with it. The Worker checks the password, not this page.
// Each opening has its own page at /tracker#job/<id>.

const API = "https://portfolio-clarity-stats.aadhavanm8.workers.dev";
const PASSWORD_KEY = "tracker-password";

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

const jobFromHash = () => (location.hash.startsWith("#job/") ? decodeURIComponent(location.hash.slice(5)) : "");

const niceDate = (date: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
    : date;

const fitLabel = (fit: number) => (fit >= 80 ? "Strong fit" : fit >= 65 ? "Good fit" : "Stretch");
const fitTone = (fit: number) => (fit >= 80 ? "strong" : fit >= 65 ? "good" : "stretch");

export default function TrackerPage() {
  const [password, setPassword] = useState(() => localStorage.getItem(PASSWORD_KEY) || "");
  const [unlocked, setUnlocked] = useState(false);
  const [asking, setAsking] = useState(false);
  const [typed, setTyped] = useState("");
  const [unlockError, setUnlockError] = useState("");
  const [tab, setTab] = useState<"openings" | "pitches">(() => (location.hash === "#pitches" ? "pitches" : "openings"));
  const [city, setCity] = useState("");
  const [jobs, setJobs] = useState<Job[]>([]);
  const [pitches, setPitches] = useState<Pitch[]>([]);
  const [updated, setUpdated] = useState<string | null>(null);
  const [status, setStatus] = useState<Record<string, Status>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("open");
  const [sort, setSort] = useState<"mode" | "fit" | "posted">("mode");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(jobFromHash);
  const [answers, setAnswers] = useState<Record<string, Answer[]>>({});

  const listScroll = useRef(0);

  // Opening a job and going back both move through the address, so the browser's back button works.
  useEffect(() => {
    const onHash = () => {
      const id = jobFromHash();
      // Still showing the list here, so this is where to come back to.
      if (id && !document.querySelector(".job-page")) listScroll.current = window.scrollY;
      setOpenId(id);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // A job opens at its top, and the list comes back where it was left.
  useLayoutEffect(() => {
    window.scrollTo({ top: openId ? 0 : listScroll.current, behavior: "instant" });
  }, [openId]);

  useEffect(() => {
    document.title = "Tracker";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  async function load(pass: string) {
    const res = await fetch(`${API}/jobs`, pass ? { headers: { Authorization: `Bearer ${pass}` } } : undefined);
    const body = await res.json();
    if (!res.ok) throw Object.assign(new Error(body.error || "Couldn't load the tracker"), { status: res.status });
    setJobs(body.jobs.items || []);
    setPitches(body.jobs.pitches || []);
    setUpdated(body.jobs.updated);
    setStatus(body.status || {});
    setAnswers(body.answers || {});
    setUnlocked(Boolean(body.unlocked));
  }

  function forget() {
    localStorage.removeItem(PASSWORD_KEY);
    setPassword("");
    setAnswers({});
    setUnlocked(false);
  }

  useEffect(() => {
    load(password)
      .catch((e) => {
        // A saved password that no longer works shouldn't stop the page from opening.
        if (!password || (e.status !== 401 && e.status !== 429)) throw e;
        forget();
        return load("");
      })
      .catch(() => setError("Couldn't load the tracker. Refresh to try again."))
      .finally(() => setLoading(false));
    // Only on first open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function unlock() {
    setUnlockError("");
    try {
      await load(typed);
      localStorage.setItem(PASSWORD_KEY, typed);
      setPassword(typed);
      setTyped("");
      setAsking(false);
    } catch (e) {
      setUnlockError(e instanceof Error ? e.message : "Couldn't check the password");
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

  const shownPitches = pitches.filter((p) => !city || p.city === city);
  const pitchCount = (...states: string[]) => pitches.filter((p) => states.includes(stateOf(p.id))).length;

  const track = (id: string, name: string, options: ReadonlyArray<readonly [string, string]>) =>
    unlocked ? (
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
    ) : (
      <p className="tracker-state">{options.find(([value]) => value === stateOf(id))?.[1]}</p>
    );

  const openJob = jobs.find((job) => job.id === openId);

  return (
    <main className="admin tracker">
      <header className="admin-head">
        <div>
          <h1>Tracker</h1>
          <p>Product design roles and companies to pitch in Chennai, Bangalore and Hyderabad.</p>
        </div>
        <button className="admin-logout" onClick={() => (unlocked ? (forget(), load("").catch(() => {})) : setAsking((v) => !v))} type="button">
          {unlocked ? "Lock editing" : "Unlock editing"}
        </button>
      </header>

      {asking && !unlocked && (
        <form
          className="tracker-unlock"
          onSubmit={(e) => {
            e.preventDefault();
            if (typed) unlock();
          }}
        >
          <input
            aria-label="Password"
            autoComplete="current-password"
            autoFocus
            onChange={(e) => setTyped(e.target.value)}
            placeholder="Your admin password"
            type="password"
            value={typed}
          />
          <button disabled={!typed} type="submit">Unlock</button>
          <p>{unlockError ? <span className="admin-error">{unlockError}</span> : "Asked once on this device. It lets you change statuses and see your notes and answers."}</p>
        </form>
      )}

      {openId ? null : <div className="admin-tabs tracker-tabs">
        {([["openings", "Openings", jobs.length], ["pitches", "Companies to pitch", pitches.length]] as const).map(([value, label, n]) => (
          <button
            aria-current={tab === value ? "page" : undefined}
            key={value}
            onClick={() => {
              setTab(value);
              history.replaceState(null, "", value === "pitches" ? "#pitches" : location.pathname);
            }}
            type="button"
          >
            {label}{loading ? "" : ` ${n}`}
          </button>
        ))}
        <select aria-label="City" onChange={(e) => setCity(e.target.value)} value={city}>
          <option value="">All three cities</option>
          {CITIES.map((c) => <option key={c} value={c}>{c === "Bengaluru" ? "Bangalore" : c}</option>)}
        </select>
      </div>}

      {error && <p className="admin-error">{error}</p>}
      {loading ? <p className="admin-empty">Loading...</p> : openId ? jobPage(openJob) : tab === "openings" ? openings() : pitchList()}
    </main>
  );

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
        <div><span>Open listings</span><strong>{jobs.filter((j) => !j.closed).length}</strong></div>
        <div><span>Strong fit</span><strong>{jobs.filter((j) => j.fit >= 80 && !j.closed).length}</strong></div>
        <div><span>Applied</span><strong>{(counts.applied || 0) + (counts.interviewing || 0) + (counts.offer || 0)}</strong></div>
        <div><span>Interviewing</span><strong>{counts.interviewing || 0}</strong></div>
      </section>

      <div className="jobs-toolbar">
        <div className="admin-range" role="group" aria-label="Show">
          {[["open", "Open"], ["all", "All"], ...STATUSES].map(([value, label]) => (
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
          <a className="job-page__back" href="#">All openings</a>
          <p className="admin-empty">This opening isn't on the tracker.</p>
        </div>
      );
    }
    const form = job.apply?.form || [];
    const mine = form.filter((f) => f.own);
    const asked = form.filter((f) => !f.own);
    const written = answers[job.id] || [];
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
        <a className="job-page__back" href="#">All openings</a>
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

        {job.about ? <p className="job-page__about">{job.about}</p> : null}
        <div className="job-page__cols">
          {list("What you'd do", job.doing)}
          {list("What they want", job.needs)}
          {list("Why you fit", job.why)}
          {list("Gaps to cover", job.gaps)}
        </div>
        {job.pitch ? <p className="jobs-card__pitch"><b>Lead with</b> {job.pitch}</p> : null}

        {job.apply && !job.closed ? (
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
            {!unlocked && (asked.length || job.apply) ? (
              <>
                {asked.length ? (
                  <>
                    <h4>They also ask</h4>
                    <ul className="job-page__asked">{asked.map((f) => <li key={f.label}>{f.label}</li>)}</ul>
                  </>
                ) : null}
                <button className="jobs-card__open" onClick={() => { setAsking(true); window.scrollTo(0, 0); }} type="button">Unlock to see your answers</button>
              </>
            ) : null}
          </section>
        ) : null}

        {unlocked && !job.closed && written.length ? (
          <section className="job-page__answers">
            <h3>Answers to copy</h3>
            {written.map((item) => <AnswerCard item={item} key={item.q} required={required(item.q)} />)}
          </section>
        ) : null}
        {unlocked && !job.closed && answers._common?.length ? (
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
