import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  Briefcase,
  Buildings,
  CalendarBlank,
  CaretRight,
  ChartBar,
  Check,
  CheckCircle,
  Circle,
  EnvelopeSimple,
  Handshake,
  MagnifyingGlass,
  Phone,
  Question,
  UsersThree,
  VideoCamera,
  Warning,
} from "@phosphor-icons/react";
import "./promises.css";

// An unasked concept for Dreamteam's CRM. It follows their public help centre screenshots and adds one thing,
// a Promises tab on the deal page. Tidewell, Harbour Clinics and everyone here are made up.

type View = "check" | "team" | "day";
type Line = { who: string; text: string; promise?: boolean };
type Source = { kind: "call" | "email"; title: string; date: string; at?: string; lines: Line[] };
type PromiseItem = {
  id: string;
  title: string;
  owner: string;
  due: string;
  issue?: { kind: "dates" | "rule" | "unsure"; label: string; text: string };
  sources: Source[];
};
type Answer = { status: "confirmed" | "dismissed"; title: string; owner: string; due: string; approval?: boolean };
type Answers = Record<string, Answer>;

const PEOPLE = ["Rohan", "Karthik", "Naveen"];
const TODAY = "2027-01-11";

const PROMISES: PromiseItem[] = [
  {
    id: "bookings",
    title: "Move their old bookings into Tidewell",
    owner: "Rohan",
    due: "",
    issue: { kind: "dates", label: "Two dates", text: "Arvind was given two different dates. Pick the one you agreed." },
    sources: [
      {
        kind: "call",
        title: "Product demo",
        date: "Dec\u00a03",
        at: "24:10",
        lines: [
          { who: "Arvind", text: "We have six years of bookings. I can't lose those." },
          { who: "Karthik", text: "You won't. We'll have all of it moved over by January\u00a015.", promise: true },
        ],
      },
      {
        kind: "email",
        title: "Next steps email",
        date: "Dec\u00a010",
        lines: [{ who: "Karthik", text: "Your old bookings will be in Tidewell by the end of\u00a0January.", promise: true }],
      },
    ],
  },
  {
    id: "terms",
    title: "60 days to pay each invoice",
    owner: "Naveen",
    due: "2027-01-12",
    issue: { kind: "rule", label: "Outside your rules", text: "Tidewell allows 30 days. Anything longer needs a yes from Naveen in finance." },
    sources: [
      {
        kind: "call",
        title: "Pricing call",
        date: "Dec\u00a014",
        at: "11:42",
        lines: [
          { who: "Arvind", text: "Our accounts team pays every two months." },
          { who: "Karthik", text: "That's fine, we can do 60 days.", promise: true },
        ],
      },
    ],
  },
  {
    id: "whatsapp",
    title: "Send reminders on WhatsApp",
    owner: "Rohan",
    due: "",
    issue: { kind: "unsure", label: "Not sure", text: "This might only be an idea. You were on the call, so you decide." },
    sources: [
      {
        kind: "call",
        title: "Product demo",
        date: "Dec\u00a03",
        at: "31:55",
        lines: [
          { who: "Arvind", text: "Half our patients never open text messages. Do you do WhatsApp?" },
          { who: "Karthik", text: "Not today, but we could look at it.", promise: true },
        ],
      },
    ],
  },
  {
    id: "discount",
    title: "10% off for the first year",
    owner: "Karthik",
    due: "2027-01-12",
    sources: [
      {
        kind: "call",
        title: "Pricing call",
        date: "Dec\u00a014",
        at: "08:20",
        lines: [
          { who: "Arvind", text: "With four clinics, I'd expect a better price." },
          { who: "Karthik", text: "I'll take 10% off your first year.", promise: true },
        ],
      },
    ],
  },
  {
    id: "contact",
    title: "One person to call for the first three months",
    owner: "Rohan",
    due: "2027-01-13",
    sources: [
      {
        kind: "call",
        title: "Pricing call",
        date: "Dec\u00a014",
        at: "19:03",
        lines: [
          { who: "Arvind", text: "Last time we got a new person every week." },
          { who: "Karthik", text: "You'll have one person for the first three months.", promise: true },
        ],
      },
    ],
  },
  {
    id: "training",
    title: "Train the front desk at all four clinics",
    owner: "Rohan",
    due: "2027-01-22",
    sources: [
      {
        kind: "call",
        title: "Product demo",
        date: "Dec\u00a03",
        at: "38:27",
        lines: [
          { who: "Arvind", text: "The front desk will need help with this." },
          { who: "Karthik", text: "We'll train the front desk at each of your clinics.", promise: true },
        ],
      },
    ],
  },
];

// What the later screens show for anything the visitor hasn't answered yet.
const EXAMPLE: Answers = Object.fromEntries(
  PROMISES.map((p): [string, Answer] => [
    p.id,
    {
      status: p.id === "whatsapp" ? "dismissed" : "confirmed",
      title: p.title,
      owner: p.owner,
      due: p.id === "bookings" ? "2027-01-15" : p.due,
      approval: p.id === "terms",
    },
  ]),
);

const day = (iso: string) => new Date(`${iso}T00:00:00Z`);
const shortDate = (iso: string) => day(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const daysLeft = (iso: string) => Math.round((day(iso).getTime() - day(TODAY).getTime()) / 86400000);
const relative = (iso: string) => {
  const n = daysLeft(iso);
  if (n < 0) return "Late";
  return n === 0 ? "Today" : n === 1 ? "Tomorrow" : `In ${n} days`;
};

function useNarrow() {
  const query = "(max-width: 1099px)";
  const [narrow, setNarrow] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setNarrow(media.matches);
    // The width can change between the first render and this effect, so check once more.
    update();
    media.addEventListener("change", update);
    window.addEventListener("resize", update);
    return () => {
      media.removeEventListener("change", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return narrow;
}

const Avatar = ({ name, tone = "grey" }: { name: string; tone?: string }) => (
  <span className={`pm-avatar pm-avatar-${tone}`} aria-hidden="true">
    {name.split(" ").map((part) => part[0]).join("").slice(0, 2)}
  </span>
);

function Evidence({ item }: { item: PromiseItem }) {
  return (
    <div className="pm-sources">
      {item.sources.map((source) => (
        <figure className="pm-source" key={source.title + source.date}>
          <figcaption>
            {source.kind === "call" ? <VideoCamera size={16} /> : <EnvelopeSimple size={16} />}
            <strong>{source.title}</strong>
            <span>
              {source.date}
              {source.at && ` at ${source.at}`}
            </span>
          </figcaption>
          {source.lines.map((line) => (
            <p key={line.text} className={line.promise ? "is-promise" : undefined}>
              <b>{line.who}</b>
              <span>{line.text}</span>
            </p>
          ))}
        </figure>
      ))}
    </div>
  );
}

function CheckPanel({ item, answer, onAnswer, onUndo }: { item: PromiseItem; answer?: Answer; onAnswer: (a: Answer) => void; onUndo: () => void }) {
  const [title, setTitle] = useState(answer?.title ?? item.title);
  const [owner, setOwner] = useState(answer?.owner ?? item.owner);
  const [due, setDue] = useState(answer?.due ?? item.due);
  const kind = item.issue?.kind;
  const confirm = (extra: Partial<Answer> = {}) => onAnswer({ status: "confirmed", title: title.trim() || item.title, owner, due, ...extra });
  const needsDate = !due;

  return (
    <section className="pm-panel" aria-label={item.title}>
      {item.issue && !answer && (
        <div className={`pm-issue pm-issue-${kind}`}>
          {kind === "unsure" ? <Question size={18} /> : <Warning size={18} />}
          <div>
            <strong>{item.issue.label}</strong>
            <p>{item.issue.text}</p>
          </div>
        </div>
      )}
      <h3>What was said</h3>
      <Evidence item={item} />
      {answer ? (
        <div className="pm-done">
          <CheckCircle size={20} weight="fill" />
          <p>
            {answer.status === "dismissed"
              ? "Marked as not a promise. The next team won't see it."
              : answer.approval
                ? "Naveen will be asked to approve 60 days."
                : `${answer.owner} will own this, due ${shortDate(answer.due)}.`}
          </p>
          <button type="button" className="pm-link" onClick={onUndo}>
            Undo
          </button>
        </div>
      ) : (
        <>
          <h3>What the next team will see</h3>
          <div className="pm-fields">
            <label className="pm-wide">
              Promise
              <input value={title} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label>
              Owner
              <select value={owner} onChange={(e) => setOwner(e.target.value)}>
                {PEOPLE.map((person) => (
                  <option key={person}>{person}</option>
                ))}
              </select>
            </label>
            {kind === "dates" ? (
              <fieldset className="pm-wide">
                <legend>Which date did you agree?</legend>
                <div className="pm-choices">
                  {[
                    ["2027-01-15", "Jan 15", "Said on the demo"],
                    ["2027-01-31", "Jan 31", "Written in the email"],
                  ].map(([value, label, note]) => (
                    <label key={value} className={due === value ? "is-on" : undefined}>
                      <input type="radio" name="agreed-date" checked={due === value} onChange={() => setDue(value)} />
                      <span>
                        <b>{label}</b>
                        {note}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ) : (
              <label>
                Due
                <input type="date" value={due} onChange={(e) => setDue(e.target.value)} />
              </label>
            )}
          </div>
          <div className="pm-actions">
            {kind === "rule" ? (
              <>
                <button type="button" className="pm-btn pm-btn-dark" disabled={needsDate} onClick={() => confirm({ approval: true, owner: "Naveen" })}>
                  Ask Naveen to approve
                </button>
                <button
                  type="button"
                  className="pm-btn"
                  disabled={needsDate}
                  onClick={() => confirm({ title: "Tell Arvind it's 30 days to pay, not 60", owner: "Karthik" })}
                >
                  Change to 30 days
                </button>
              </>
            ) : (
              <>
                <button type="button" className="pm-btn pm-btn-dark" disabled={needsDate} onClick={() => confirm()}>
                  {kind === "unsure" ? "Yes, I promised this" : "Confirm promise"}
                </button>
                <button type="button" className="pm-btn" onClick={() => onAnswer({ status: "dismissed", title, owner, due })}>
                  Not a promise
                </button>
              </>
            )}
          </div>
          {needsDate && <p className="pm-hint">{kind === "dates" ? "Pick a date to confirm this." : "If you promised it, add a date to confirm."}</p>}
        </>
      )}
    </section>
  );
}

function CheckTab({ answers, setAnswers, onHandOver }: { answers: Answers; setAnswers: (fn: (a: Answers) => Answers) => void; onHandOver: () => void }) {
  const narrow = useNarrow();
  const [selected, setSelected] = useState<string>(() => PROMISES.find((p) => !answers[p.id])?.id ?? PROMISES[0].id);
  const checked = PROMISES.filter((p) => answers[p.id]).length;
  const allDone = checked === PROMISES.length;

  const answer = (id: string, value: Answer) => {
    const next = { ...answers, [id]: value };
    setAnswers(() => next);
    const following = PROMISES.find((p) => !next[p.id]);
    if (following) setSelected(following.id);
  };
  const undo = (id: string) =>
    setAnswers((all) => {
      const { [id]: _gone, ...rest } = all;
      return rest;
    });

  const panel = (item: PromiseItem) => (
    <CheckPanel
      key={item.id + (answers[item.id] ? "-done" : "")}
      item={item}
      answer={answers[item.id]}
      onAnswer={(value) => answer(item.id, value)}
      onUndo={() => undo(item.id)}
    />
  );
  const group = (title: string, items: PromiseItem[]) => (
    <div className="pm-group">
      <h3>
        {title} <span>{items.length}</span>
      </h3>
      <ul>
        {items.map((item) => {
          const done = answers[item.id];
          const on = selected === item.id;
          return (
            <li key={item.id}>
              <button type="button" className={`pm-item${on ? " is-on" : ""}`} aria-pressed={on} onClick={() => setSelected(item.id)}>
                {done ? <CheckCircle size={20} weight="fill" className="pm-green" /> : <Circle size={20} className="pm-muted" />}
                <span className="pm-item-text">
                  <strong className={done?.status === "dismissed" ? "is-struck" : undefined}>{done?.title ?? item.title}</strong>
                  <span>
                    {done?.status === "dismissed" ? "Not a promise" : item.sources.map((s) => `${s.title}, ${s.date}`).join(" and ")}
                  </span>
                </span>
                {item.issue && !done && <span className={`pm-chip pm-chip-${item.issue.kind}`}>{item.issue.label}</span>}
              </button>
              {narrow && on && panel(item)}
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <>
      <header className="pm-tab-head">
        <div>
          <h2>What we promised Harbour Clinics</h2>
          <p>Sally read 3 calls and 9 emails, and found these 6. Check them before Rohan takes over.</p>
        </div>
        <div className="pm-progress">
          <span aria-live="polite">
            {checked} of {PROMISES.length} checked
          </span>
          <button type="button" className="pm-btn pm-btn-dark" disabled={!allDone} onClick={onHandOver}>
            Hand over to Rohan <ArrowRight size={16} />
          </button>
        </div>
      </header>
      <div className="pm-split">
        <div className="pm-list">
          {group("Needs your answer", PROMISES.filter((p) => p.issue))}
          {group("Ready to confirm", PROMISES.filter((p) => !p.issue))}
        </div>
        {!narrow && panel(PROMISES.find((p) => p.id === selected)!)}
      </div>
    </>
  );
}

function TeamTab({ promises, kept, toggleKept, open, setOpen }: { promises: Array<PromiseItem & { answer: Answer }>; kept: string[]; toggleKept: (id: string) => void; open: string; setOpen: (id: string) => void }) {
  return (
    <>
      <header className="pm-tab-head">
        <div>
          <h2>What we promised Harbour Clinics</h2>
          <p>Checked by Karthik on Dec 18. Open a promise to read the exact words.</p>
        </div>
        <span className="pm-count" aria-live="polite">
          {kept.filter((id) => promises.some((p) => p.id === id)).length} of {promises.length} kept
        </span>
      </header>
      <div className="pm-why">
        <Handshake size={20} />
        <p>
          <strong>Why they bought</strong>
          Their four clinics each kept a separate diary, and patients were being booked twice.
        </p>
      </div>
      <ul className="pm-rows">
        {promises.map((p) => {
          const isKept = kept.includes(p.id);
          const isOpen = open === p.id;
          return (
            <li key={p.id} className={isKept ? "is-kept" : undefined}>
              <div className="pm-row">
                <button type="button" className="pm-row-main" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? "" : p.id)}>
                  <CaretRight size={14} className={isOpen ? "is-open" : undefined} />
                  <strong>{p.answer.title}</strong>
                </button>
                <span className="pm-row-owner">
                  <Avatar name={p.answer.owner} /> {p.answer.owner}
                </span>
                <span className={`pm-row-due${!isKept && daysLeft(p.answer.due) <= 1 ? " is-soon" : ""}`}>
                  {shortDate(p.answer.due)} <span>({relative(p.answer.due)})</span>
                </span>
                <span className="pm-row-state">
                  {p.answer.approval && !isKept ? (
                    <span className="pm-chip pm-chip-rule">Waiting for approval</span>
                  ) : (
                    <button type="button" className={`pm-btn pm-btn-small${isKept ? " is-kept" : ""}`} aria-pressed={isKept} onClick={() => toggleKept(p.id)}>
                      {isKept && <Check size={14} weight="bold" />}
                      {isKept ? "Kept" : "Mark as kept"}
                    </button>
                  )}
                </span>
              </div>
              {isOpen && (
                <div className="pm-row-open">
                  {p.issue?.kind === "dates" && (
                    <p>
                      <CheckCircle size={18} weight="fill" /> Karthik confirmed {shortDate(p.answer.due)} as the agreed date.
                    </p>
                  )}
                  <Evidence item={p} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}

const Rail = ({ view, go }: { view: View; go: (v: View) => void }) => (
  <nav className="pm-rail" aria-label="App">
    <button type="button" className={`pm-rail-home${view === "day" ? " is-on" : ""}`} aria-label="My Day" onClick={() => go("day")}>
      C
    </button>
    <button type="button" className={view !== "day" ? "is-on" : undefined} aria-label="Deals" onClick={() => go(view === "day" ? "team" : view)}>
      <Briefcase size={19} />
    </button>
    <span><UsersThree size={19} /></span>
    <span><Buildings size={19} /></span>
    <span><ChartBar size={19} /></span>
  </nav>
);

const TABS = ["Overview", "Conversations", "Contacts", "Qualification", "Debrief", "Promises", "Properties"];

function DealPage({ owner, children, open }: { owner: string; children: ReactNode; open: number }) {
  const [tab, setTab] = useState("Promises");
  const strip = useRef<HTMLDivElement>(null);
  // On small screens the tabs scroll sideways, so bring the new one into view.
  useEffect(() => {
    const el = strip.current;
    const on = el?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (el && on) el.scrollLeft = on.offsetLeft - (el.clientWidth - on.offsetWidth) / 2;
  }, [tab]);
  return (
    <div className="pm-deal">
      <div className="pm-crumbs">
        Deals <CaretRight size={12} /> <strong>Harbour Clinics</strong>
      </div>
      <aside className="pm-side">
        <div className="pm-side-top">
          <span className="pm-logo" aria-hidden="true">HC</span>
          <span className="pm-side-value">
            <span className="pm-chip pm-chip-won">Closed Won</span>
            <b>$48,000</b>
          </span>
        </div>
        <h1>Harbour Clinics</h1>
        <p className="pm-side-sub">Booking software for four clinics</p>
        <div className="pm-side-icons" aria-hidden="true">
          <span><Phone size={16} /></span>
          <span><EnvelopeSimple size={16} /></span>
          <span><CalendarBlank size={16} /></span>
        </div>
        <h2>Deal Properties</h2>
        <dl>
          <div><dt>Amount</dt><dd>$48,000</dd></div>
          <div><dt>Deal Close Date</dt><dd>Dec 18, 2026</dd></div>
          <div><dt>Owner</dt><dd>{owner}</dd></div>
        </dl>
        <h2>Key Contacts</h2>
        <p className="pm-person">
          <Avatar name="Arvind Rao" tone="violet" />
          <span><strong>Arvind Rao</strong>Head of Operations</span>
        </p>
      </aside>
      <div className="pm-main">
        <div className="pm-tabs" role="tablist" aria-label="Deal" ref={strip}>
          {TABS.map((name) => (
            <button key={name} type="button" role="tab" aria-selected={tab === name} onClick={() => setTab(name)}>
              {name}
              {name === "Promises" && open > 0 && <span className="pm-badge">{open}</span>}
            </button>
          ))}
        </div>
        <div className="pm-body" role="tabpanel" aria-label={tab}>
          {tab === "Promises" ? children : <p className="pm-same">The {tab} tab stays the way it is today.</p>}
        </div>
      </div>
    </div>
  );
}

function MyDay({ promises, kept, openPromise }: { promises: Array<PromiseItem & { answer: Answer }>; kept: string[]; openPromise: (id: string) => void }) {
  const mine = promises.filter((p) => p.answer.owner === "Rohan" && !kept.includes(p.id)).sort((a, b) => a.answer.due.localeCompare(b.answer.due));
  const soon = mine.filter((p) => daysLeft(p.answer.due) <= 4).length;
  const others = [
    { due: "2027-01-11", time: "2:00 PM", label: "Pre-Meeting Brief", title: "First call with Harbour Clinics", icon: "meeting" },
    { due: "2027-01-14", label: "Email Follow-up", title: "Lakeside Dental asked about adding a clinic", icon: "email" },
  ];
  const rows = [
    ...others.map((o) => ({ ...o, id: "" })),
    ...mine.map((p) => ({ id: p.id, due: p.answer.due, label: "Promise", title: p.answer.title, icon: "promise", time: "" })),
  ].sort((a, b) => a.due.localeCompare(b.due));

  return (
    <div className="pm-day">
      <p className="pm-day-date">Monday, Jan 11</p>
      <div className="pm-day-head">
        <h1>Rohan, a few priorities your team surfaced for you</h1>
        <span className="pm-side-icons" aria-hidden="true">
          <span><CalendarBlank size={16} /></span>
          <span><MagnifyingGlass size={16} /></span>
        </span>
      </div>
      <div className="pm-cards">
        <article>
          <Avatar name="Sally" tone="violet" />
          <div>
            <span><strong>Sally</strong> · Sales</span>
            <p>
              {soon > 0 ? (
                <>
                  <button type="button" className="pm-link pm-amber" onClick={() => openPromise(mine[0].id)}>
                    {soon} {soon === 1 ? "promise is" : "promises are"}
                  </button>{" "}
                  due this week for Harbour Clinics. I&rsquo;ve also prepped <b>1 meeting</b>.
                </>
              ) : (
                <>No promises are due this week. I&rsquo;ve prepped <b>1 meeting</b>.</>
              )}
            </p>
          </div>
        </article>
        <article>
          <Avatar name="Rachel" tone="amber" />
          <div>
            <span><strong>Rachel</strong> · Research</span>
            <p>I&rsquo;ve updated the brief on <b>Lakeside Dental</b> for you.</p>
          </div>
        </article>
      </div>
      <h2>Tasks prioritized for you</h2>
      <ul className="pm-tasks">
        {rows.map((row) => {
          const inner = (
            <>
              <span className={`pm-task-icon pm-task-${row.icon}`}>
                {row.icon === "promise" ? <Handshake size={16} /> : row.icon === "email" ? <EnvelopeSimple size={16} /> : <CalendarBlank size={16} />}
              </span>
              <span className={`pm-chip${row.icon === "promise" ? " pm-chip-promise" : ""}`}>{row.label}</span>
              <span className="pm-task-title">
                <strong>{row.title}</strong>
                {row.icon === "promise" && <span>Harbour Clinics</span>}
              </span>
              <span className={`pm-row-due${daysLeft(row.due) <= 1 ? " is-soon" : ""}`}>
                {shortDate(row.due)} <span>({relative(row.due)})</span> {row.time}
              </span>
            </>
          );
          return <li key={row.title}>{row.id ? <button type="button" onClick={() => openPromise(row.id)}>{inner}</button> : <div>{inner}</div>}</li>;
        })}
      </ul>
    </div>
  );
}

export default function PromisesConcept() {
  const [view, setView] = useState<View>("check");
  const [answers, setAnswers] = useState<Answers>({});
  const [kept, setKept] = useState<string[]>([]);
  const [open, setOpen] = useState("bookings");

  useEffect(() => {
    document.title = "Promises, a concept for Dreamteam | Aadhavan M";
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    document.head.append(robots);
    return () => robots.remove();
  }, []);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  const promises = PROMISES.map((p) => ({ ...p, answer: answers[p.id] ?? EXAMPLE[p.id] })).filter((p) => p.answer.status === "confirmed");
  const steps: Array<[View, string]> = [
    ["check", "Karthik checks"],
    ["team", "Rohan takes over"],
    ["day", "My Day"],
  ];

  return (
    <div className="pm">
      <div className="pm-concept">
        <p>
          <strong>A concept by Aadhavan M</strong>
          <span>Not made with Dreamteam. All names are made up.</span>
        </p>
        <div className="pm-steps" role="group" aria-label="Screens">
          {steps.map(([id, label], i) => (
            <button key={id} type="button" aria-pressed={view === id} onClick={() => setView(id)}>
              <span>{i + 1}</span> {label}
            </button>
          ))}
        </div>
      </div>
      <div className="pm-app">
        <Rail view={view} go={setView} />
        {view === "day" ? (
          <MyDay promises={promises} kept={kept} openPromise={(id) => { setOpen(id); setView("team"); }} />
        ) : (
          <DealPage
            key={view}
            owner={view === "check" ? "Karthik" : "Rohan"}
            open={view === "check" ? PROMISES.length - Object.keys(answers).length : promises.filter((p) => !kept.includes(p.id)).length}
          >
            {view === "check" ? (
              <CheckTab answers={answers} setAnswers={setAnswers} onHandOver={() => setView("team")} />
            ) : (
              <TeamTab
                promises={promises}
                kept={kept}
                toggleKept={(id) => setKept((all) => (all.includes(id) ? all.filter((k) => k !== id) : [...all, id]))}
                open={open}
                setOpen={setOpen}
              />
            )}
          </DealPage>
        )}
      </div>
    </div>
  );
}
