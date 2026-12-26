import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { slideScreens } from "./slideScreens";

const MOST = 8;
type Point = { x: number; y: number };

// Zoom and pan for the slide in view. Points are measured from the middle of the viewer, along the slide,
// so the same sums work when a phone shows the slides sideways.
export function useSlideZoom({
  track,
  index,
  slug,
  turned,
  onZoom,
}: {
  track: RefObject<HTMLDivElement | null>;
  index: RefObject<number>;
  slug: string;
  turned: boolean;
  onZoom: (slide: number) => void;
}) {
  const view = useRef({ s: 1, x: 0, y: 0 });
  const zoomedRef = useRef(false);
  const [zoomed, setZoomed] = useState(false);

  const show = useCallback(
    (s: number, x: number, y: number, smooth: boolean) => {
      const node = track.current;
      const slide = node?.children[index.current]?.firstElementChild as HTMLElement | null | undefined;
      if (!node || !slide) return;
      const next = Math.min(MOST, s);
      const on = next > 1.005;
      const roomX = Math.max(0, (slide.offsetWidth * next - node.clientWidth) / 2);
      const roomY = Math.max(0, (slide.offsetHeight * next - node.clientHeight) / 2);
      view.current = on ? { s: next, x: Math.min(roomX, Math.max(-roomX, x)), y: Math.min(roomY, Math.max(-roomY, y)) } : { s: 1, x: 0, y: 0 };
      slide.style.transition = smooth && !window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "transform 0.32s cubic-bezier(0.2, 0, 0, 1)" : "none";
      slide.style.transform = on ? `translate(${view.current.x}px, ${view.current.y}px) scale(${next})` : "";
      if (on !== zoomedRef.current) {
        zoomedRef.current = on;
        setZoomed(on);
        if (on) onZoom(index.current);
      }
    },
    [index, onZoom, track],
  );

  // Zoom while keeping the same spot of the slide under the pointer.
  const zoomAt = useCallback(
    (point: Point, s: number, smooth: boolean) => {
      const from = view.current;
      const to = Math.min(MOST, Math.max(1, s));
      show(to, point.x - ((point.x - from.x) * to) / from.s, point.y - ((point.y - from.y) * to) / from.s, smooth);
    },
    [show],
  );

  const reset = useCallback((smooth = true) => show(1, 0, 0, smooth), [show]);
  const step = useCallback(
    (closer: boolean) => {
      const to = view.current.s * (closer ? 1.6 : 1 / 1.6);
      zoomAt({ x: 0, y: 0 }, to < 1.15 ? 1 : to, true);
    },
    [zoomAt],
  );
  const pan = useCallback((x: number, y: number, smooth = false) => show(view.current.s, view.current.x + x, view.current.y + y, smooth), [show]);

  useEffect(() => {
    const node = track.current!;
    const toPoint = (clientX: number, clientY: number): Point => {
      const box = node.getBoundingClientRect();
      const x = turned ? clientY - box.top : clientX - box.left;
      const y = turned ? box.right - clientX : clientY - box.top;
      return { x: x - node.clientWidth / 2, y: y - node.clientHeight / 2 };
    };

    // A click zooms into the screenshot under it, or into that part of the slide. Another click zooms back out.
    let moved = false;
    const onClick = (event: MouseEvent) => {
      if (moved) {
        moved = false;
        return;
      }
      if (zoomedRef.current) {
        reset();
        return;
      }
      const slide = node.children[index.current]?.firstElementChild as HTMLElement | undefined;
      if (!slide) return;
      const point = toPoint(event.clientX, event.clientY);
      const unit = slide.offsetWidth / 1920;
      const at = { x: point.x / unit + 960, y: point.y / unit + 540 };
      if (at.x < 0 || at.y < 0 || at.x > 1920 || at.y > 1080) return;
      const hit = slideScreens[slug]?.[index.current]?.find(([x, y, w, h]) => at.x >= x && at.x <= x + w && at.y >= y && at.y <= y + h);
      if (hit) {
        const [x, y, w, h] = hit;
        const width = Math.min(1920, x + w) - x;
        const height = Math.min(1080, y + h) - y;
        const s = Math.min((node.clientWidth * 0.97) / (width * unit), (node.clientHeight * 0.95) / (height * unit), MOST);
        if (s > 1.5) {
          show(s, -(x + width / 2 - 960) * unit * s, -(y + height / 2 - 540) * unit * s, true);
          return;
        }
      }
      zoomAt(point, 2, true);
    };

    // A pinch that ends almost at normal size settles back to it.
    const settle = () => {
      if (zoomedRef.current && view.current.s < 1.15) reset();
    };
    let settling = 0;
    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey) {
        // A pinch on a trackpad arrives as a wheel with Ctrl held.
        event.preventDefault();
        zoomAt(toPoint(event.clientX, event.clientY), view.current.s * Math.exp(-Math.max(-40, Math.min(40, event.deltaY)) * 0.012), false);
        window.clearTimeout(settling);
        settling = window.setTimeout(settle, 220);
      } else if (zoomedRef.current) {
        event.preventDefault();
        pan(-event.deltaX, -event.deltaY);
      }
    };

    let held: Point | null = null;
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "touch" || event.button !== 0) return;
      moved = false;
      held = zoomedRef.current ? { x: event.clientX, y: event.clientY } : null;
    };
    const onMove = (event: PointerEvent) => {
      if (!held || event.pointerType === "touch") return;
      const x = event.clientX - held.x;
      const y = event.clientY - held.y;
      if (!moved && Math.hypot(x, y) < 5) return;
      moved = true;
      node.dataset.held = "";
      held = { x: event.clientX, y: event.clientY };
      pan(x, y);
    };
    const onUp = () => {
      held = null;
      delete node.dataset.held;
    };

    let fingers: { mid: Point; gap: number } | null = null;
    let touching = false;
    const read = (event: TouchEvent) => {
      const points = Array.from(event.touches).slice(0, 2).map((touch) => toPoint(touch.clientX, touch.clientY));
      if (!points.length) return null;
      const other = points[1] ?? points[0];
      return { mid: { x: (points[0].x + other.x) / 2, y: (points[0].y + other.y) / 2 }, gap: Math.hypot(points[0].x - other.x, points[0].y - other.y) };
    };
    const onTouchStart = (event: TouchEvent) => {
      if (event.touches.length === 1) moved = false;
      touching = true;
      fingers = read(event);
    };
    const onTouchMove = (event: TouchEvent) => {
      const next = read(event);
      if (!next || !fingers) return;
      const pinch = event.touches.length > 1;
      if (!pinch && !zoomedRef.current) return;
      if (event.cancelable) event.preventDefault();
      const x = next.mid.x - fingers.mid.x;
      const y = next.mid.y - fingers.mid.y;
      if (!pinch && !moved && Math.hypot(x, y) < 6) return;
      moved = true;
      if (pinch && fingers.gap > 0) {
        // Follow the fingers below 1 as well, but never show a slide smaller than its place.
        zoomAt(fingers.mid, (view.current.s * next.gap) / fingers.gap, false);
      }
      if (zoomedRef.current) pan(x, y);
      // Until the pinch is wide enough to count as a zoom, keep measuring from where it began.
      if (zoomedRef.current || !pinch || next.gap < fingers.gap) fingers = next;
    };
    const onTouchEnd = (event: TouchEvent) => {
      fingers = read(event);
      touching = event.touches.length > 0;
      if (!touching) settle();
    };

    // Safari on a Mac reports a trackpad pinch as its own kind of event.
    let gestureFrom = 1;
    const onGestureStart = (event: Event) => {
      event.preventDefault();
      gestureFrom = view.current.s;
    };
    const onGestureChange = (event: Event) => {
      event.preventDefault();
      if (touching) return;
      const gesture = event as Event & { scale: number; clientX: number; clientY: number };
      zoomAt(toPoint(gesture.clientX, gesture.clientY), gestureFrom * gesture.scale, false);
    };

    const active = { passive: false } as const;
    node.addEventListener("click", onClick);
    node.addEventListener("wheel", onWheel, active);
    node.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    node.addEventListener("touchstart", onTouchStart, { passive: true });
    node.addEventListener("touchmove", onTouchMove, active);
    node.addEventListener("touchend", onTouchEnd);
    node.addEventListener("touchcancel", onTouchEnd);
    node.addEventListener("gesturestart", onGestureStart, active);
    node.addEventListener("gesturechange", onGestureChange, active);
    return () => {
      window.clearTimeout(settling);
      node.removeEventListener("click", onClick);
      node.removeEventListener("wheel", onWheel);
      node.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      node.removeEventListener("touchstart", onTouchStart);
      node.removeEventListener("touchmove", onTouchMove);
      node.removeEventListener("touchend", onTouchEnd);
      node.removeEventListener("touchcancel", onTouchEnd);
      node.removeEventListener("gesturestart", onGestureStart);
      node.removeEventListener("gesturechange", onGestureChange);
    };
  }, [index, pan, reset, show, slug, track, turned, zoomAt]);

  return { zoomed, zoomedRef, step, pan, reset };
}
