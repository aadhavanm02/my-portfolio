import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowUpRight, CalendarX, Check, Handshake } from "@phosphor-icons/react";
import "./idea.css";

// A short, unasked pitch for Dreamteam, meant to be read in one glance. It stands alone, without the site's menu or footer.
// The screens come from the demo (src/PromisesConcept.tsx), captured by scripts/dreamteam-shots.mjs.
const V = "2026-12-23c";
const home = import.meta.env.BASE_URL;
const demoHref = `${home}ideas/dreamteam/demo/`;

// One screen per step. `mark` is the part being explained (left, top, width and height, in percent of the screen, from marks.json),
// `phone` is a closer crop of the smaller screenshot, and `note` is where the explanation sits on top of it.
const steps: Array<{ image: string; phone?: [number, number, number, number]; mark: number[]; note: CSSProperties; title: string; what: string; why: string; alt: string }> = [
  {
    image: "list",
    phone: [0, 14, 51, 72],
    mark: [26.25, 21.5, 34.75, 66.63],
    note: { left: "64%", top: "30%", width: 340 },
    title: "Sally lists every promise",
    what: "Promises from every call and email sit in one tab on the deal page.",
    why: "Action items stay inside each meeting's summary today, so nobody sees them together.",
    alt: "The Promises tab, with the list of six promises marked.",
  },
  {
    image: "words",
    phone: [48, 44, 52, 52],
    mark: [62.8, 40.63, 34.47, 31.13],
    note: { left: "30%", top: "36%", width: 340 },
    title: "Karthik reads the exact words",
    what: "Each promise opens to show who said it, when, and in which call or email.",
    why: "A summary can be wrong. Here the customer was given two dates, and only the real words show that.",
    alt: "What was said on the product demo and in the next steps email, marked. The two dates are January 15 and the end of January.",
  },
  {
    image: "unclear",
    phone: [48, 4, 52, 90],
    mark: [61.32, 21.5, 37.43, 67.13],
    note: { left: "29%", top: "32%", width: 340 },
    title: "He settles the unclear ones",
    what: "Two dates, a broken rule or a maybe goes to the top. He confirms it, corrects it or asks for approval.",
    why: "Fixing it the day a deal is won is easier than weeks later, in front of the customer.",
    alt: "A promise of 60 days to pay, marked as outside the rules, with buttons to ask Naveen to approve or change it to 30 days.",
  },
  {
    image: "handover",
    mark: [26.25, 32.75, 72.5, 66],
    note: { left: "1.5%", top: "34%", width: "23.5%" },
    title: "Rohan takes over",
    what: "He gets the checked list. Each promise has an owner, a date and a button to mark it as kept.",
    why: "He wasn't on the calls. This way he can start without asking the customer to repeat anything.",
    alt: "Rohan's view of the deal, with five promises, their owners and dates marked.",
  },
  {
    image: "day",
    mark: [12.5, 32.75, 79.38, 32.75],
    note: { left: "12.5%", bottom: "3%", width: 660 },
    title: "My Day reminds him",
    what: "Promises appear in his task list, next to the day's meetings and emails.",
    why: "People already start their day there, so it needs no new page.",
    alt: "Rohan's My Day, with three promises in the marked task list.",
  },
];

function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} rel="noreferrer" target="_blank">
      {children}
    </a>
  );
}

function DemoLink({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <a className={className} href={demoHref} rel="noreferrer" target="_blank">
      {children}
    </a>
  );
}

const shot = (name: string) => `${home}assets/ideas/dreamteam/${name}.webp?v=${V}`;

// On a wide screen the walkthrough happens on the mock-up. One part stays sharp, the rest is blurred, and the reader moves on when ready.
function Tour() {
  const [active, setActive] = useState(0);
  const step = steps[active];
  const [x, y, w, h] = step.mark;

  return (
    <div className="idea-tour">
      {steps.map((item, index) => (
        <div aria-hidden={index !== active} className={index === active ? "is-on" : undefined} key={item.image}>
          <img alt="" className="idea-tour__soft" src={shot(`wide-${item.image}`)} />
          <img
            alt={item.alt}
            src={shot(`wide-${item.image}`)}
            style={{ clipPath: `inset(${item.mark[1]}% ${100 - item.mark[0] - item.mark[2]}% ${100 - item.mark[1] - item.mark[3]}% ${item.mark[0]}% round 14px)` }}
          />
        </div>
      ))}
      <span aria-hidden="true" className="idea-tour__ring" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` }} />
      <div className="idea-tour__note" style={step.note}>
        <div aria-live="polite">
          <small>
            {active + 1} of {steps.length}
          </small>
          <h3>{step.title}</h3>
          <p>{step.what}</p>
          <p>
            <b>Why</b> {step.why}
          </p>
        </div>
        <div className="idea-tour__move">
          {active > 0 ? (
            <button onClick={() => setActive(active - 1)} type="button">
              Back
            </button>
          ) : null}
          {active < steps.length - 1 ? (
            <button className="is-main" onClick={() => setActive(active + 1)} type="button">
              Next
            </button>
          ) : (
            <DemoLink className="is-main">Try the demo</DemoLink>
          )}
        </div>
      </div>
    </div>
  );
}

const phoneCrop = ([x, y, w, h] = [0, 0, 100, 100]) =>
  ({ "--ratio": (w * 4) / (h * 3), "--zoom": `${10000 / w}%`, "--left": `${(-x / w) * 100}%`, "--top": `${(-y / h) * 100}%` }) as CSSProperties;

// Phones and tablets get the same steps one below the other, with closer screenshots.
function Steps() {
  return (
    <ol className="idea-steps">
      {steps.map((step, index) => (
        <li key={step.image}>
          <h3>
            <i>{index + 1}</i>
            {step.title}
          </h3>
          <p>{step.what}</p>
          <p>
            <b>Why</b> {step.why}
          </p>
          <div style={phoneCrop(step.phone)}>
            <img alt={step.alt} height={1290} loading={index ? "lazy" : undefined} src={shot(step.image)} width={1720} />
          </div>
        </li>
      ))}
    </ol>
  );
}

function Walkthrough() {
  const [isWide, setIsWide] = useState(() => window.matchMedia("(min-width: 1100px)").matches);

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1100px)");
    const update = () => setIsWide(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  return isWide ? (
    <Tour />
  ) : (
    <>
      <Steps />
      <DemoLink className="idea-button">Try the demo</DemoLink>
    </>
  );
}

export default function DreamteamIdea() {
  useEffect(() => {
    document.title = "Promises for Dreamteam | Aadhavan M";
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    document.head.append(robots);
    return () => robots.remove();
  }, []);

  return (
    <main className="idea">
      <p className="idea-by">
        <b>A concept for Dreamteam</b> by Aadhavan M, Product Designer
      </p>

      <header className="idea-top">
        <h1>
          Keep the <em>promises</em> that win deals
        </h1>
        <div>
          <p>
            When a deal is won, a new team often takes over, and what was promised on calls gets lost. I added a <b>Promises tab</b> to your deal page, so each
            promise moves on with an owner and a date.
          </p>
          <div className="idea-actions">
            <a className="idea-button" href="#walkthrough">
              See the walkthrough
            </a>
            <DemoLink>or try the demo</DemoLink>
          </div>
        </div>
      </header>

      <img alt="The Promises tab on a deal page, with six promises made to Harbour Clinics." className="idea-screen" height={1250} src={shot("demo")} width={2000} />
      <p className="idea-note">I made this on my own, using only your public pages. Every name and deal in it is made up.</p>

      <section id="walkthrough">
        <h2>Walkthrough</h2>
        <p className="idea-lead">Karthik has just won a deal. Follow one of his promises until it reaches Rohan, who takes over.</p>
        <Walkthrough />
      </section>

      <section>
        <h2>One promise, two endings</h2>
        <div className="idea-paths">
          <article className="idea-call">
            <blockquote>Your old bookings will be moved over by January 15.</blockquote>
            <p>
              <b>Karthik in sales</b> says this on a call, and the deal is won.
            </p>
          </article>

          <div className="idea-path">
            <h3>Often today</h3>
            <article>
              <div aria-hidden="true" className="idea-summary">
                <span>Meeting summary</span>
                <i />
                <i />
                <i />
              </div>
              <p>
                It stays in one meeting's summary. <b>Rohan in onboarding</b> wasn't there.
              </p>
            </article>
            <article>
              <div aria-hidden="true" className="idea-missed">
                <CalendarX size={26} />
                Jan 15 missed
              </div>
              <p>Nobody notices until the customer asks.</p>
            </article>
          </div>

          <div className="idea-path is-new">
            <h3>With Promises</h3>
            <article>
              <div aria-hidden="true" className="idea-row">
                <Check size={18} weight="bold" />
                <b>Move old bookings</b>
                <span>Rohan</span>
              </div>
              <p>Sally lists it and Karthik confirms it. Rohan can read the exact words.</p>
            </article>
            <article>
              <div aria-hidden="true" className="idea-row">
                <Handshake size={18} />
                <b>Move old bookings</b>
                <span>In 4 days</span>
              </div>
              <p>It shows up in Rohan's My Day before it's due.</p>
            </article>
          </div>
        </div>
      </section>

      <section>
        <h2>Three decisions</h2>
        <div className="idea-three">
          <article>
            <div aria-hidden="true" className="idea-pic">
              <div className="idea-row is-done">
                <Check size={18} weight="bold" />
                <b>10% off</b>
                <span>Kept</span>
              </div>
              <div className="idea-row">
                <i />
                <b>Train the front desk</b>
                <span>Jan 22</span>
              </div>
            </div>
            <h3>A list, not a note</h3>
            <p>A handover note is read once. A list shows what's still open.</p>
            <dl>
              <dt>Dropped</dt>
              <dd>A handover note written by AI. Lightfield has a template for one.</dd>
              <dt>Trade-off</dt>
              <dd>It only helps companies where another team takes over.</dd>
            </dl>
          </article>
          <article>
            <div aria-hidden="true" className="idea-pic">
              <div className="idea-tabs">
                <span>Debrief</span>
                <b>
                  Promises <i>6</i>
                </b>
                <span>Properties</span>
              </div>
            </div>
            <h3>A tab, not a new page</h3>
            <p>The deal page already holds the calls and emails, so there's no new place to learn.</p>
            <dl>
              <dt>Dropped</dt>
              <dd>A Handovers page in the menu. People would have to leave the deal to use it.</dd>
              <dt>Trade-off</dt>
              <dd>The deal page goes from six tabs to seven.</dd>
            </dl>
          </article>
          <article>
            <div aria-hidden="true" className="idea-pic">
              <q>Not today, but we could look at it.</q>
              <div className="idea-ask">
                <b>I promised this</b>
                <span>Not a promise</span>
              </div>
            </div>
            <h3>A person checks, not only AI</h3>
            <p>AI can mistake a maybe for a promise, and the next team would work on it.</p>
            <dl>
              <dt>Dropped</dt>
              <dd>One button to confirm everything. It's easy to click without reading.</dd>
              <dt>Trade-off</dt>
              <dd>One more step for sales, so a clear promise takes one click.</dd>
            </dl>
          </article>
        </div>
      </section>

      <section>
        <h2>Why it fits Dreamteam</h2>
        <div className="idea-three idea-facts">
          <article>
            <strong>47%</strong>
            <p>
              Under half of customer leaders call their handover from sales excellent, in a <Out href="https://onramp.us/2026-customer-engagement-report">survey of 182</Out>.
              Your <Out href="https://dreamteam.ai/blog/introducing-dreamteam">launch post</Out> names forgotten promises too.
            </p>
          </article>
          <article>
            <strong>0 of 5</strong>
            <p>
              No rival CRM I checked shows a promise list that sales confirms and the next team works through. <Out href="https://lightfield.app/">Lightfield</Out> comes
              closest.
            </p>
          </article>
          <article>
            <strong>Next step</strong>
            <p>
              You plan to <Out href="https://techcrunch.com/2026/11/16/freshworks-alums-raise-53m-to-take-on-salesforce-hubspot-with-ai-native-crm/">cover onboarding</Out>{" "}
              after sales. The handover is where it begins, and it could bring more paid seats.
            </p>
          </article>
        </div>
      </section>

      <section className="idea-ends">
        <div>
          <h2>What I'd ask you first</h2>
          <ul>
            <li>Will salespeople check the list right after a win?</li>
            <li>How often would Sally get a promise wrong?</li>
            <li>Should an onboarding team need paid seats to mark promises as kept?</li>
          </ul>
        </div>
        <div className="idea-more">
          <h2>Want to see more of my work?</h2>
          <a href={home}>
            Open my portfolio
            <ArrowUpRight aria-hidden="true" size={20} weight="bold" />
          </a>
        </div>
      </section>
    </main>
  );
}
