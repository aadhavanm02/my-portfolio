import { useEffect, useMemo, useState } from "react";
import { slidesVersion } from "./slides";

// A point on the screen, as a share of its width and height.
type Spot = readonly [across: number, down: number];
type Shot = {
  src: string;
  // Clicked one after another before the next screen shows.
  clicks?: Spot[];
  // How it arrives, when it isn't a plain change of screen.
  enter?: "up";
  // A side panel shown over the right edge of the screen.
  side?: string;
  // Moves down the page after a moment.
  scroll?: boolean;
  // Stays a little longer.
  hold?: number;
};

// The happy flow on the Final Solution slide. One screen changes as people click through it, and the six lines
// beside it light up in turn. The lines are part of the slide image, so keep both in the same order.
const flows: Record<string, { screen: number; steps: Shot[][] }> = {
  "superfans-social-feed": {
    screen: 807,
    steps: [
      [{ src: "superfans/d-linked", clicks: [[0.584, 0.653]] }, { src: "superfans/d-import", clicks: [[0.681, 0.862]] }],
      [{ src: "superfans/d-grid", clicks: [[0.29, 0.34]] }, { src: "superfans/d-newpost", clicks: [[0.897, 0.2]] }],
      [{ src: "superfans/ac-v2", clicks: [[0.293, 0.467]] }, { src: "superfans/ac-only", hold: 500 }],
      [{ src: "superfans/p-feed" }, { src: "superfans/u-posted", enter: "up", clicks: [[0.36, 0.803]] }, { src: "superfans/pdp-full", enter: "up", hold: 500 }],
      [{ src: "superfans/p-comments", clicks: [[0.5, 0.46]] }, { src: "superfans/p-report", clicks: [[0.5, 0.917]] }, { src: "superfans/p-report2" }],
      [{ src: "superfans/m-reported", clicks: [[0.28, 0.262]] }, { src: "superfans/m-review", clicks: [[0.686, 0.754]] }, { src: "superfans/m-reviewed" }],
    ],
  },
  "cart-abandonment-recovery": {
    screen: 891,
    steps: [
      [{ src: "cart-abandonment/full/dashboard", hold: 900, clicks: [[0.155, 0.034]] }],
      [{ src: "cart-abandonment/full/email-list", hold: 600, clicks: [[0.924, 0.246]] }],
      [{ src: "cart-abandonment/email-drawer", clicks: [[0.68, 0.958], [0.914, 0.038]] }],
      [{ src: "cart-abandonment/rohan-product", clicks: [[0.5, 0.805]] }, { src: "cart-abandonment/rohan-popup", enter: "up", clicks: [[0.5, 0.672]] }, { src: "cart-abandonment/rohan-checkout-typed", hold: 400 }],
      [{ src: "cart-abandonment/rohan-lockscreen", clicks: [[0.5, 0.45]] }, { src: "cart-abandonment/rohan-mail", clicks: [[0.36, 0.47]] }, { src: "cart-abandonment/rohan-restored", clicks: [[0.5, 0.74]] }, { src: "cart-abandonment/rohan-thanks" }],
      [{ src: "cart-abandonment/full/email-report", clicks: [[0.901, 0.257]] }, { src: "cart-abandonment/full/email-logs", scroll: true }],
    ],
  },
  "modern-cart": {
    screen: 960,
    steps: [
      [{ src: "modern-cart/full/general", clicks: [[0.834, 0.276], [0.075, 0.273]] }],
      [{ src: "modern-cart/full/text-label", hold: 700, clicks: [[0.085, 0.331]] }],
      [{ src: "modern-cart/full/floating", clicks: [[0.835, 0.277], [0.068, 0.395]] }],
      [{ src: "modern-cart/full/styling", hold: 300, clicks: [[0.836, 0.335], [0.885, 0.335]] }],
      [{ src: "modern-cart/slideout-full", side: "modern-cart/cart-empty-panel", clicks: [[0.866, 0.744]] }, { src: "modern-cart/slideout-full", clicks: [[0.952, 0.692]] }],
      [{ src: "modern-cart/slideout-full", side: "modern-cart/cart-two-panel", hold: 700, clicks: [[0.93, 0.917]] }],
    ],
  },
  "superfans-block-studio": {
    screen: 823,
    steps: [
      [{ src: "block-studio/flow/start", hold: 300, clicks: [[0.208, 0.488]] }, { src: "block-studio/flow/typed", hold: 500, clicks: [[0.324, 0.945]] }],
      [{ src: "block-studio/flow/asks", hold: 700, clicks: [[0.296, 0.543]] }, { src: "block-studio/flow/answers" }],
      [{ src: "block-studio/flow/options", hold: 300, clicks: [[0.274, 0.510]] }, { src: "block-studio/flow/grid", hold: 400, clicks: [[0.140, 0.510]] }, { src: "block-studio/flow/options", clicks: [[0.283, 0.825]] }],
      [{ src: "block-studio/flow/spec", hold: 400, clicks: [[0.109, 0.555]] }, { src: "block-studio/flow/rules", hold: 800, clicks: [[0.109, 0.555]] }, { src: "block-studio/flow/spec", clicks: [[0.282, 0.770]] }],
      [{ src: "block-studio/flow/building" }, { src: "block-studio/flow/proposed", hold: 500, clicks: [[0.297, 0.824]] }, { src: "block-studio/flow/accepted", clicks: [[0.474, 0.043]] }],
      [{ src: "block-studio/flow/settings", hold: 500, clicks: [[0.330, 0.043]] }, { src: "block-studio/flow/save", hold: 300, clicks: [[0.625, 0.693]] }, { src: "block-studio/flow/published", hold: 500 }],
    ],
  },
  "cartflows-ai": {
    screen: 844,
    steps: [
      [{ src: "cartflows-ai/flow/business", hold: 300, clicks: [[0.692, 0.71]] }, { src: "cartflows-ai/flow/add-products", hold: 200, clicks: [[0.66, 0.333]] }],
      [{ src: "cartflows-ai/flow/products", hold: 300, clicks: [[0.703, 0.67]] }, { src: "cartflows-ai/flow/questions", hold: 500, clicks: [[0.52, 0.595]] }],
      [{ src: "cartflows-ai/flow/designs", hold: 500, clicks: [[0.745, 0.927]] }, { src: "cartflows-ai/flow/preview", clicks: [[0.917, 0.108]] }],
      [{ src: "cartflows-ai/flow/colours-before", clicks: [[0.088, 0.375]] }, { src: "cartflows-ai/flow/colours", hold: 300, clicks: [[0.925, 0.108]] }, { src: "cartflows-ai/flow/logo", hold: 150 }, { src: "cartflows-ai/flow/photos", hold: 300, clicks: [[0.173, 0.862]] }, { src: "cartflows-ai/flow/photo-picked", hold: 300 }],
      [{ src: "cartflows-ai/flow/brief", hold: 600, clicks: [[0.682, 0.646]] }, { src: "cartflows-ai/flow/layout", hold: 300, clicks: [[0.873, 0.932]] }, { src: "cartflows-ai/flow/offers", hold: 300 }],
      [{ src: "cartflows-ai/flow/review", hold: 300, clicks: [[0.462, 0.653]] }, { src: "cartflows-ai/flow/lines", hold: 400, clicks: [[0.962, 0.965]] }, { src: "cartflows-ai/flow/live", hold: 350 }],
    ],
  },
  expenzo: {
    screen: 277,
    steps: [
      [{ src: "expenzo/home", clicks: [[0.5, 0.934]] }, { src: "expenzo/camera-bill", hold: 300, clicks: [[0.5, 0.903]] }],
      [{ src: "expenzo/scan-status", hold: 500 }, { src: "expenzo/scan-done", hold: 300, clicks: [[0.5, 0.11]] }],
      [{ src: "expenzo/record", hold: 1000, clicks: [[0.3, 0.777]] }],
      [{ src: "expenzo/record-category-sheet", clicks: [[0.905, 0.505]] }, { src: "expenzo/add-category", clicks: [[0.5, 0.938]] }, { src: "expenzo/record-category" }],
      [{ src: "expenzo/repeat-edit", clicks: [[0.925, 0.1]] }, { src: "expenzo/repeat-edit-sheet", clicks: [[0.5, 0.885]] }, { src: "expenzo/repeat-set" }],
      [{ src: "expenzo/analytics", clicks: [[0.925, 0.098]] }, { src: "expenzo/export", hold: 300, clicks: [[0.5, 0.935]] }],
    ],
  },
};

// Block Studio has one problem slide, so its Final Solution comes a slide earlier.
export const flowSlide = (slug: string) => (slug in flows ? (slug === "superfans-block-studio" ? 3 : 4) : -1);

// Everything below is in the slide's own 1920 by 1080 units.
const PANEL = { x: 96, y: 316, w: 1080, h: 688 };
const TALL = 600;
const PHONE = 277;
const wide = (value: number) => `${(value / 1920) * 100}cqw`;
const isPhone = (shot: Shot) => /^expenzo\/|\/(p-|u-|pdp-|rohan-)/.test(shot.src);

// A move takes the pointer to a click, a press makes it, and a look gives time to read.
// While close, the screen is zoomed in around that spot.
type Beat = { shot: number; do: "look" | "move" | "press" | "scroll"; at?: Spot; close?: boolean; ms: number };

const CLOSE = 1.7;
const CLOSE_PHONE = 1.35;
const near = (a: Spot | undefined, b: Spot) => !!a && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05;
// How far the zoomed picture moves. It aims halfway between the spot and the middle of the screen, so what's around
// a button in the corner stays in view, and it never shows past the edges.
const shift = (at: number, zoom: number) => Math.min(0, Math.max(1 - zoom, 0.5 - ((at + 0.5) / 2) * zoom));

export default function SlideFlow({ slug, base, running, paused }: { slug: string; base: string; running: boolean; paused: boolean }) {
  const { screen, steps } = flows[slug];
  const { shots, beats } = useMemo(() => {
    const all: Array<Shot & { step: number }> = [];
    const list: Beat[] = [];
    steps.forEach((step, n) => {
      let clicked: Spot | undefined;
      const from = list.length;
      step.forEach((shot) => {
        const at = all.push({ ...shot, step: n }) - 1;
        list.push({ shot: at, do: "look", ms: (shot.clicks ? 1050 : 1500) + (shot.hold ?? 0) });
        shot.clicks?.forEach((spot, i) => {
          if (i) list.push({ ...list[list.length - 1], do: "look", ms: 350 });
          // Clicking the same button again and again would zoom in and out each time, so only the first one does.
          const close = !near(clicked, spot);
          clicked = spot;
          list.push({ shot: at, do: "move", at: spot, close, ms: 950 }, { shot: at, do: "press", at: spot, close, ms: 480 });
        });
        if (shot.scroll) list.push({ shot: at, do: "scroll", ms: 3200 });
      });
      // Each line stays lit long enough to be read.
      const time = list.slice(from).reduce((sum, beat) => sum + beat.ms, 0);
      list[from].ms += Math.max(0, 3300 - time);
    });
    list[list.length - 1].ms += 900;
    return { shots: all, beats: list };
  }, [steps]);
  const [at, setAt] = useState(0);

  useEffect(() => {
    if (!running) setAt(0);
  }, [running]);

  useEffect(() => {
    if (!running || paused) return;
    const timer = window.setTimeout(() => setAt((value) => (value + 1) % beats.length), beats[at].ms);
    return () => window.clearTimeout(timer);
  }, [at, beats, paused, running]);

  const beat = beats[at];
  const now = shots[beat.shot];
  const sizeOf = (shot: Shot) => {
    const w = isPhone(shot) ? PHONE : screen;
    const h = TALL;
    return { w, h, x: (PANEL.w - w) / 2, y: (PANEL.h - h) / 2 };
  };
  // The pointer waits where it last clicked, or in the middle of the screen.
  const box = sizeOf(now);
  const last = beats.slice(0, at + 1).reverse().find((item) => item.at);
  const from = last ? sizeOf(shots[last.shot]) : box;
  const spot = last?.at ?? [0.6, 0.62];
  const phone = isPhone(now);
  const zoom = beat.close ? (phone ? CLOSE_PHONE : CLOSE) : 1;
  const [left, top] = [shift(spot[0], zoom), shift(spot[1], zoom)];

  return (
    <div aria-hidden="true" className={`flow${running ? " is-running" : ""}`} data-deck={slug} data-step={now.step + 1}>
      <div className="flow__panel" style={{ left: wide(PANEL.x), top: wide(PANEL.y), width: wide(PANEL.w), height: wide(PANEL.h) }}>
        {shots.map((shot, i) => {
          const { w, h, x, y } = sizeOf(shot);
          const on = i === beat.shot;
          const before = i === beat.shot - 1;
          const same = before && isPhone(shot) === phone && h === box.h;
          return (
            <div
              className={`flow__shot${isPhone(shot) ? " is-phone" : ""}${on ? " is-on" : same ? " is-under" : before ? " is-leaving" : ""}${shot.enter ? " is-up" : ""}`}
              key={i}
              style={{ left: wide(x), top: wide(y), width: wide(w), height: wide(h) }}
            >
              <div className="flow__zoom" style={{ transform: `translate(${left * 100}%, ${top * 100}%) scale(${zoom})` }}>
                <img alt="" className={shot.scroll && on && beat.do === "scroll" ? "is-scrolled" : ""} draggable={false} src={`${base}/assets/${shot.src}.webp?v=${slidesVersion}`} />
                {shot.side ? <img alt="" className="flow__side" draggable={false} src={`${base}/assets/${shot.side}.webp?v=${slidesVersion}`} /> : null}
              </div>
            </div>
          );
        })}
        <span
          className={`flow__pointer${phone ? " is-finger" : ""}${beat.do === "press" ? " is-pressing" : ""}${phone && beat.do !== "move" && beat.do !== "press" ? " is-away" : ""}`}
          style={{ left: wide(from.x + (left + spot[0] * zoom) * from.w), top: wide(from.y + (top + spot[1] * zoom) * from.h) }}
        >
          <i />
          <svg viewBox="0 0 16 22">
            <path d="M1.5 1.5v17l4-3.6 2.6 6 2.8-1.2-2.6-5.9h5.2z" fill="#111" stroke="#fff" strokeLinejoin="round" strokeWidth="1.6" />
          </svg>
        </span>
      </div>
      {steps.map((_, i) => (
        <span
          className={i === now.step ? "flow__line is-on" : "flow__line"}
          key={i}
          style={{ left: wide(1200), top: wide(PANEL.y + (PANEL.h / 6) * i + 4), width: wide(624), height: wide(PANEL.h / 6 - 8) }}
        />
      ))}
    </div>
  );
}
