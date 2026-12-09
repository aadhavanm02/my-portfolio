// Light protection against casual copying. A determined person can still get around all of
// this (no website can stop screenshots or a look at its files), but it removes the easy ways:
// saving or dragging images, right-click menus on screenshots and videos, saving or printing
// the page, viewing source by shortcut, and showing the site inside someone else's frame.

const MEDIA = "img, video, picture, canvas, svg, .shot-image, .zoom-image";

// Returns false when the page sits inside a frame on another site; the app then doesn't render.
export function isFramedElsewhere() {
  if (window.self === window.top) return false;
  try {
    // Reading the parent's address only works when the parent is this same site.
    return window.top!.location.origin !== window.location.origin;
  } catch {
    return true;
  }
}

export function protectPage() {
  // No "Save image as" or "Copy image" on screenshots and videos.
  document.addEventListener("contextmenu", (event) => {
    if ((event.target as Element | null)?.closest?.(MEDIA)) event.preventDefault();
  });

  // Images and videos can't be dragged out to the desktop or another app.
  document.addEventListener("dragstart", (event) => {
    if ((event.target as Element | null)?.closest?.(MEDIA)) event.preventDefault();
  });

  document.addEventListener("keydown", (event) => {
    const mod = event.metaKey || event.ctrlKey;
    const key = event.key.toLowerCase();
    // Save page, print, view source.
    if (mod && (key === "s" || key === "p" || key === "u")) {
      event.preventDefault();
      return;
    }
    // Windows Print Screen: clear what it just put on the clipboard where the browser allows it.
    if (event.key === "PrintScreen") clearClipboard();
  });

  document.addEventListener("keyup", (event) => {
    if (event.key === "PrintScreen") clearClipboard();
  });
}

function clearClipboard() {
  navigator.clipboard?.writeText("").catch(() => undefined);
}
