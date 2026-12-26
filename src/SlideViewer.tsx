import { useCallback, useEffect, useLayoutEffect, useRef, useState, type TouchEvent } from "react";
import { ArrowsInSimple, ArrowsOutSimple, CaretLeft, CaretRight, Desktop, MagnifyingGlassMinus, MagnifyingGlassPlus, Pause, Play, X } from "@phosphor-icons/react";
import SlideFlow, { flowSlide } from "./SlideFlow";
import { slideDecks, slidesVersion } from "./slides";
import { slideScreens } from "./slideScreens";
import { useSlideZoom } from "./useSlideZoom";
import "./slides.css";

const NOTE_KEY = "slides-phone-note-seen";
const base = import.meta.env.BASE_URL.replace(/\/$/, "");
const portrait = "(orientation: portrait)";

// A phone, held either way. Tablets and small laptop windows get the normal viewer.
function isPhone() {
  return window.matchMedia("(hover: none) and (pointer: coarse)").matches && Math.min(window.innerWidth, window.innerHeight) < 600;
}

function noteSeen() {
  try {
    return window.sessionStorage.getItem(NOTE_KEY) === "1";
  } catch {
    return false;
  }
}

export default function SlideViewer({
  slug,
  title,
  caseHref,
  onClose,
  copyLink,
}: {
  slug: string;
  title: string;
  caseHref: string;
  onClose: () => void;
  copyLink: () => Promise<boolean>;
}) {
  const slides = slideDecks[slug];
  const last = slides.length - 1;
  const dialog = useRef<HTMLDialogElement | null>(null);
  const stage = useRef<HTMLDivElement | null>(null);
  const track = useRef<HTMLDivElement | null>(null);
  const indexRef = useRef(0);
  const jump = useRef({ to: 0, at: 0 });
  const [index, setIndex] = useState(0);
  // Slides are loaded a little ahead of the reader, and stay loaded.
  const [reached, setReached] = useState(0);
  const [phone] = useState(isPhone);
  const [note, setNote] = useState(() => isPhone() && !noteSeen());
  const [copied, setCopied] = useState(false);
  const [upright, setUpright] = useState(() => window.matchMedia(portrait).matches);
  const [full, setFull] = useState(false);
  const [awake, setAwake] = useState(true);
  // A phone held upright shows the slides sideways, so they fill the screen once the phone is turned.
  const turned = phone && upright;
  // The slide that was zoomed last keeps its original pictures on top until the reader moves on.
  const [sharp, setSharp] = useState(-1);
  const { zoomed, zoomedRef, step, pan, reset } = useSlideZoom({ track, index: indexRef, slug, turned, onZoom: setSharp });
  const [still] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [paused, setPaused] = useState(false);
  const flowAt = still ? -1 : flowSlide(slug);

  const go = useCallback(
    (target: number | ((from: number) => number)) => {
      const node = track.current;
      if (!node) return;
      // Quick presses add up, even while the last move is still gliding.
      const from = Date.now() - jump.current.at < 500 ? jump.current.to : indexRef.current;
      const to = Math.min(last, Math.max(0, typeof target === "number" ? target : target(from)));
      jump.current = { to, at: Date.now() };
      if (to !== indexRef.current) reset(false);
      setReached((value) => Math.max(value, to));
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      node.scrollTo({ left: to * node.clientWidth, behavior: still ? "instant" : "smooth" });
    },
    [last, reset],
  );

  // Open as a modal window: the page behind is out of reach, and focus goes back to the button afterwards.
  // A layout effect, because the window has to close before React takes it off the page for that to work.
  useLayoutEffect(() => {
    const node = dialog.current!;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    if (!node.open) node.showModal();
    return () => {
      document.body.style.overflow = overflow;
      node.close();
    };
  }, []);

  useEffect(() => {
    const media = window.matchMedia(portrait);
    const onTurn = () => setUpright(media.matches);
    const onFull = () => setFull(document.fullscreenElement === stage.current);
    media.addEventListener("change", onTurn);
    document.addEventListener("fullscreenchange", onFull);
    return () => {
      media.removeEventListener("change", onTurn);
      document.removeEventListener("fullscreenchange", onFull);
    };
  }, []);

  // Turning the phone or going full screen changes the slide width, so stay on the same slide.
  useEffect(() => {
    const node = track.current!;
    const observer = new ResizeObserver(() => {
      reset(false);
      node.scrollTo({ left: indexRef.current * node.clientWidth, behavior: "instant" });
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [reset]);

  // The slides sit side by side. A sideways swipe scrolls them by itself; an up or down scroll moves one slide
  // each time. A trackpad keeps sending movement after the fingers lift, so that tail is ignored.
  useEffect(() => {
    const node = track.current!;
    let lastMove = 0;
    let lastEvent = 0;
    let lastSize = 0;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || zoomedRef.current || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      event.preventDefault();
      const size = Math.abs(event.deltaY);
      const fresh = event.timeStamp - lastEvent > 140 || size > lastSize * 1.4 + 4;
      lastEvent = event.timeStamp;
      lastSize = size;
      if (!fresh || size < 4 || event.timeStamp - lastMove < 420) return;
      lastMove = event.timeStamp;
      go((from) => from + (event.deltaY > 0 ? 1 : -1));
    };
    node.addEventListener("wheel", onWheel, { passive: false });
    return () => node.removeEventListener("wheel", onWheel);
  }, [go, zoomedRef]);

  const toggleFull = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    else void stage.current?.requestFullscreen?.().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (note) return;
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const onControl = (event.target as Element | null)?.closest?.("button, a");
      if (event.key === " " && onControl) return;
      const back = event.key === " " && event.shiftKey;
      const far = track.current!.clientWidth * 0.15;
      if (event.key === "+" || event.key === "=") step(true);
      else if (event.key === "-" || event.key === "_") step(false);
      else if (event.key === "0") reset();
      else if (zoomedRef.current && event.key.startsWith("Arrow"))
        pan(event.key === "ArrowLeft" ? far : event.key === "ArrowRight" ? -far : 0, event.key === "ArrowUp" ? far : event.key === "ArrowDown" ? -far : 0, true);
      else if (back || ["ArrowLeft", "ArrowUp", "PageUp"].includes(event.key)) go((from) => from - 1);
      else if ([" ", "ArrowRight", "ArrowDown", "PageDown"].includes(event.key)) go((from) => from + 1);
      else if (event.key === "Home") go(0);
      else if (event.key === "End") go(last);
      else if (event.key.toLowerCase() === "f") toggleFull();
      else return;
      event.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, last, note, pan, reset, step, toggleFull, zoomedRef]);

  // Keep the keyboard on the slides, not on a button, so arrow keys don't bring the controls back in full screen.
  useEffect(() => {
    if (!note) track.current?.focus({ preventScroll: true });
  }, [note, full]);

  // In full screen the controls step aside, and come back when the mouse moves.
  useEffect(() => {
    if (!full) return;
    let timer = 0;
    const wake = () => {
      setAwake(true);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setAwake(false), 2200);
    };
    wake();
    window.addEventListener("pointermove", wake);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", wake);
      setAwake(true);
    };
  }, [full]);

  // While the slides are shown sideways the browser can't scroll them for us, so read the swipe here.
  // Seen sideways, the phone's top edge is the left of the slide.
  const start = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (event: TouchEvent) => {
    start.current = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
  };
  const onTouchEnd = (event: TouchEvent) => {
    if (!turned || zoomedRef.current || !start.current) return;
    const touch = event.changedTouches[0];
    const across = touch.clientY - start.current.y;
    const down = start.current.x - touch.clientX;
    start.current = null;
    const move = Math.abs(across) > Math.abs(down) ? across : down;
    if (Math.abs(move) > 36) go((from) => from + (move < 0 ? 1 : -1));
  };

  const src = (i: number, small = false) => `${base}/assets/slides/${slug}/${String(i + 1).padStart(2, "0")}${small ? "-1280" : ""}.webp?v=${slidesVersion}`;

  return (
    <dialog
      aria-label={`${title}, slides`}
      className="slides"
      onCancel={(event) => {
        event.preventDefault();
        if (zoomedRef.current) reset();
        else onClose();
      }}
      ref={dialog}
    >
      {note ? (
        <div className="slides__note">
          <div className="desktop-tip">
            <button aria-label="Close" className="desktop-tip__close" onClick={onClose} type="button">
              <X aria-hidden="true" size={16} weight="bold" />
            </button>
            <span aria-hidden="true" className="desktop-tip__icon">
              <Desktop size={22} weight="duotone" />
            </span>
            <div className="desktop-tip__text">
              <strong>Slides are better on a desktop</strong>
              <p>The screenshots have small details that need a bigger screen. If you continue here, the slides open sideways, so turn your phone, swipe to move and tap a screenshot to zoom in.</p>
            </div>
            <div className="desktop-tip__actions">
              <button className="desktop-tip__copy" onClick={async () => setCopied(await copyLink())} type="button">
                {copied ? "Link copied" : "Copy link for later"}
              </button>
              <button
                className="desktop-tip__stay"
                onClick={() => {
                  setNote(false);
                  try {
                    window.sessionStorage.setItem(NOTE_KEY, "1");
                  } catch {
                    // Private browsing: the note shows again for the next deck.
                  }
                }}
                type="button"
              >
                Continue on mobile
              </button>
            </div>
          </div>
        </div>
      ) : null}

      <div
        className={`slides__stage${phone ? " is-phone" : ""}${turned ? " is-turned" : ""}${full ? " is-full" : ""}${awake ? "" : " is-idle"}`}
        inert={note}
        ref={stage}
      >
        <div className="slides__bar">
          <p className="slides__title">{title}</p>
          <div className="slides__pager">
            <button aria-label="Previous slide" disabled={index === 0} onClick={() => go((from) => from - 1)} type="button">
              <CaretLeft aria-hidden="true" size={18} weight="bold" />
            </button>
            <span className="slides__count">
              {index + 1} / {slides.length}
            </span>
            <button aria-label="Next slide" disabled={index === last} onClick={() => go((from) => from + 1)} type="button">
              <CaretRight aria-hidden="true" size={18} weight="bold" />
            </button>
          </div>
          <div className="slides__actions">
            <a href={caseHref}>Full case study</a>
            {index === flowAt ? (
              <button aria-label={paused ? "Play the steps" : "Pause the steps"} onClick={() => setPaused((value) => !value)} type="button">
                {paused ? <Play aria-hidden="true" size={18} weight="fill" /> : <Pause aria-hidden="true" size={18} weight="fill" />}
              </button>
            ) : null}
            {zoomed ? (
              <button aria-label="Zoom out" onClick={() => step(false)} type="button">
                <MagnifyingGlassMinus aria-hidden="true" size={18} weight="bold" />
              </button>
            ) : null}
            <button aria-label="Zoom in" onClick={() => step(true)} type="button">
              <MagnifyingGlassPlus aria-hidden="true" size={18} weight="bold" />
            </button>
            {document.fullscreenEnabled ? (
              <button aria-label={full ? "Leave full screen" : "Full screen"} onClick={toggleFull} type="button">
                {full ? <ArrowsInSimple aria-hidden="true" size={18} weight="bold" /> : <ArrowsOutSimple aria-hidden="true" size={18} weight="bold" />}
              </button>
            ) : null}
            <button aria-label="Close slides" className="slides__close" onClick={onClose} type="button">
              <X aria-hidden="true" size={18} weight="bold" />
            </button>
          </div>
        </div>

        <div
          className={`slides__track${zoomed ? " is-zoomed" : ""}`}
          onScroll={(event) => {
            const node = event.currentTarget;
            const next = Math.min(last, Math.max(0, Math.round(node.scrollLeft / node.clientWidth)));
            if (next === indexRef.current) return;
            indexRef.current = next;
            setIndex(next);
            setSharp(-1);
            setReached((value) => Math.max(value, next));
          }}
          onTouchEnd={onTouchEnd}
          onTouchStart={onTouchStart}
          ref={track}
          tabIndex={-1}
        >
          {slides.map(([section, heading], i) => (
            <div aria-hidden={i !== index} className="slides__page" key={heading + i}>
              <div className="slides__slide">
                {i <= reached + 2 ? (
                  <img
                    alt={`Slide ${i + 1}, ${section}. ${heading}`}
                    decoding="async"
                    draggable={false}
                    height={1440}
                    sizes={turned ? "min(100vh, 178vw)" : "min(100vw, 178vh)"}
                    src={src(i, true)}
                    srcSet={`${src(i, true)} 1280w, ${src(i)} 2560w`}
                    width={2560}
                  />
                ) : null}
                {i === sharp ? (
                  <div aria-hidden="true" className="slides__sharp">
                    {slideScreens[slug][i].map(([x, y, w, h, radius, original]) =>
                      original ? (
                        <img
                          alt=""
                          draggable={false}
                          key={`${x}-${y}`}
                          onLoad={(event) => event.currentTarget.classList.add("is-ready")}
                          src={`${base}/assets/${original}.webp`}
                          style={{ left: `${x / 19.2}%`, top: `${y / 10.8}%`, width: `${w / 19.2}%`, height: `${h / 10.8}%`, borderRadius: `${radius / 19.2}cqw` }}
                        />
                      ) : null,
                    )}
                  </div>
                ) : null}
                {i === flowAt && Math.abs(i - index) < 2 ? <SlideFlow base={base} paused={paused} running={i === index && !note} slug={slug} /> : null}
              </div>
            </div>
          ))}
        </div>
        <span aria-live="polite" className="sr-only">{`Slide ${index + 1} of ${slides.length}`}</span>
      </div>
    </dialog>
  );
}
