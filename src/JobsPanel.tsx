import { useEffect, useMemo, useState } from "react";

// The Jobs tab of /admin. Listings are researched and loaded into the Worker's storage;
// where each application stands is saved back there, behind the same password.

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

const fitLabel = (fit: number) => (fit >= 80 ? "Strong fit" : fit >= 65 ? "Good fit" : "Stretch");
const fitTone = (fit: number) => (fit >= 80 ? "strong" : fit >= 65 ? "good" : "stretch");

export default function JobsPanel({ api, password }: { api: string; password: string }) {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [updated, setUpdated] = useState<string | null>(null);
  const [status, setStatus] = useState<Record<string, Status>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("open");
  const [sort, setSort] = useState<"fit" | "posted">("fit");
  const [query, setQuery] = useState("");

  useEffect(() => {
    fetch(`${api}/jobs`, { headers: { Authorization: `Bearer ${password}` } })
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error || "Couldn't load jobs");
        setJobs(body.jobs.items || []);
        setUpdated(body.jobs.updated);
        setStatus(body.status || {});
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Couldn't load jobs"))
      .finally(() => setLoading(false));
  }, [api, password]);

  async function save(id: string, next: string, note?: string) {
    const prev = status[id];
    const optimistic = { status: next, note: note ?? prev?.note ?? "", updated: new Date().toISOString() };
    setStatus((s) => ({ ...s, [id]: optimistic }));
    const res = await fetch(`${api}/jobs/status`, {
      method: "POST",
      headers: { Authorization: `Bearer ${password}`, "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: next, note: optimistic.note }),
    });
    if (!res.ok) {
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
        if (filter === "open" && (s === "rejected" || s === "not-a-fit")) return false;
        if (filter !== "open" && filter !== "all" && s !== filter) return false;
        if (!q) return true;
        return [job.role, job.company, job.location, job.domain, job.source].join(" ").toLowerCase().includes(q);
      })
      .sort((a, b) => (sort === "fit" ? b.fit - a.fit : (b.posted || "").localeCompare(a.posted || "")));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobs, status, filter, sort, query]);

  if (loading) return <p className="admin-empty">Loading jobs...</p>;

  return (
    <div className="jobs">
      <section className="admin-stats jobs-stats">
        <div><span>Listings</span><strong>{jobs.length}</strong></div>
        <div><span>Strong fit</span><strong>{jobs.filter((j) => j.fit >= 80).length}</strong></div>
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
          <select aria-label="Sort" onChange={(e) => setSort(e.target.value as "fit" | "posted")} value={sort}>
            <option value="fit">Best fit first</option>
            <option value="posted">Newest first</option>
          </select>
        </div>
      </div>

      {error && <p className="admin-error">{error}</p>}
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
                    <h3>{job.role}</h3>
                    <p className="jobs-card__company">{job.company}</p>
                  </div>
                  <div className="jobs-card__links">
                    {job.resume ? <a className="jobs-card__open" href={job.resume} rel="noreferrer" target="_blank">Resume sent</a> : null}
                    <a className="jobs-card__open" href={job.url} rel="noreferrer" target="_blank">Open posting</a>
                  </div>
                </div>
                <p className="jobs-card__meta">
                  {[job.location, job.mode, job.experience, job.salary].filter(Boolean).join(" · ")}
                </p>
                <p className="jobs-card__source">
                  <span>{job.source}</span>
                  {job.domain ? <span>{job.domain}</span> : null}
                  {job.posted ? <span>Posted {job.posted}</span> : null}
                </p>
                <div className="jobs-card__cols">
                  <div>
                    <h4>Why you fit</h4>
                    <ul>{job.why.map((w) => <li key={w}>{w}</li>)}</ul>
                  </div>
                  <div>
                    <h4>Gaps to cover</h4>
                    <ul>{job.gaps.length ? job.gaps.map((g) => <li key={g}>{g}</li>) : <li>None stand out</li>}</ul>
                  </div>
                </div>
                {job.pitch ? <p className="jobs-card__pitch"><b>Lead with</b> {job.pitch}</p> : null}
                <div className="jobs-card__track">
                  <select aria-label={`Status for ${job.role} at ${job.company}`} onChange={(e) => save(job.id, e.target.value)} value={stateOf(job.id)}>
                    {STATUSES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                  <input
                    aria-label="Note"
                    defaultValue={status[job.id]?.note || ""}
                    onBlur={(e) => {
                      if (e.target.value !== (status[job.id]?.note || "")) save(job.id, stateOf(job.id), e.target.value);
                    }}
                    placeholder="Note, like who referred you or the next step"
                  />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
