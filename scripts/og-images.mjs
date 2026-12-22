// Captures the top of every page as its link preview image (a 1280 wide window, saved at 1200x630), from a running dev server.
// Usage: npm run dev, then node scripts/og-images.mjs [BASE_URL]. Writes public/og/<page>.jpg.
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const base = process.argv[2] || "http://localhost:5173/my-portfolio/";
const out = new URL("../public/og/", import.meta.url).pathname;
const routes = ["", "skills", "playground", "about",
  "work/superfans-social-feed", "work/cart-abandonment-recovery", "work/modern-cart", "work/expenzo",
  "playground/touch-move", "playground/library", "playground/shortlist", "playground/strip", "playground/quanvas"];
const port = 9353;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "og-"));
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
for (let i = 0; i < 40; i++) { try { await fetch(`http://127.0.0.1:${port}/json/version`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
for (const route of process.argv[3] ? process.argv[3].split(",") : routes) {
  const name = route ? route.replace("/", "-") : "home";
  const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const waiting = {};
  ws.onmessage = (e) => { const m = JSON.parse(e.data); waiting[m.id]?.(m.result); };
  const send = (method, params = {}) => new Promise((r) => { waiting[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  await send("Emulation.setDeviceMetricsOverride", { width: 1280, height: 672, deviceScaleFactor: 2, mobile: false });
  await send("Page.navigate", { url: base + (route ? route + "/" : "") });
  await new Promise((r) => setTimeout(r, 6000));
  const shot = await send("Page.captureScreenshot", { format: "png" });
  const png = path.join(os.tmpdir(), `og-${name}.png`);
  fs.writeFileSync(png, Buffer.from(shot.data, "base64"));
  execFileSync("sips", ["-z", "630", "1200", "-s", "format", "jpeg", "-s", "formatOptions", "88", png, "--out", path.join(out, `${name}.jpg`)], { stdio: "ignore" });
  ws.close();
}
chrome.kill();
process.exit();
