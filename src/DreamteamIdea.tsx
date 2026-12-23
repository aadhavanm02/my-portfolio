import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { ArrowUpRight, CalendarX, Check, Handshake, Pause, Play } from "@phosphor-icons/react";
import "./idea.css";

// A short, unasked pitch for Dreamteam, meant to be read in one glance. It stands alone, without the site's menu or footer.
// The looping film comes from the demo (src/PromisesConcept.tsx), captured by scripts/dreamteam-tour.mjs.
const V = "2026-12-23";
const home = import.meta.env.BASE_URL;
const demoHref = `${home}ideas/dreamteam/demo/`;

// The demo is drawn at desktop size and scaled to fit. Smaller screens open it on its own page.
const DEMO = { width: 1440, height: 900 };

function Out({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} rel="noreferrer" target="_blank">
      {children}
    </a>
  );
}

export default function DreamteamIdea() {
  const stage = useRef<HTMLDivElement | null>(null);
  const film = useRef<HTMLVideoElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [scale, setScale] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    document.title = "Promises for Dreamteam | Aadhavan M";
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    document.head.append(robots);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) void film.current?.play().catch(() => {});
    const box = stage.current!;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / DEMO.width));
    observer.observe(box);
    return () => {
      robots.remove();
      observer.disconnect();
    };
  }, []);

  const openDemo = (event: MouseEvent) => {
    if (window.innerWidth < 900 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    setIsOpen(true);
    stage.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  };

  const toggleFilm = () => {
    const video = film.current;
    if (video?.paused) void video.play();
    else video?.pause();
  };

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
          <a className="idea-button" href={demoHref} onClick={openDemo}>
            Try the demo
          </a>
        </div>
      </header>

      <div className="idea-stage" ref={stage}>
        {isOpen ? (
          <iframe height={DEMO.height} src={demoHref} style={{ transform: `scale(${scale})` }} title="Promises demo" width={DEMO.width} />
        ) : (
          <>
            <video
              aria-label="Karthik checks each promise and hands the deal over. Rohan then sees them on the deal page and in My Day."
              loop
              muted
              onPause={() => setIsPlaying(false)}
              onPlay={() => setIsPlaying(true)}
              playsInline
              poster={`${home}assets/videos/dreamteam-tour.jpg?v=${V}`}
              ref={film}
              src={`${home}assets/videos/dreamteam-tour.mp4?v=${V}`}
            />
            <button aria-label={isPlaying ? "Pause" : "Play"} onClick={toggleFilm} type="button">
              {isPlaying ? <Pause size={18} weight="fill" /> : <Play size={18} weight="fill" />}
            </button>
          </>
        )}
      </div>
      <p className="idea-note">I made this on my own, using only your public pages. Every name and deal in it is made up.</p>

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
            <p>AI can mistake a maybe for a promise. It's an extra step for sales, so a clear one takes one click.</p>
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
