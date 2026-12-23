// Films the Dreamteam demo in Chrome for its pitch page. Run the dev server first (npm run dev).
// Usage: node scripts/dreamteam-tour.mjs OUT_DIR, then python3 scripts/overview-tours.py dreamteam public/assets/videos/dreamteam-tour.mp4
// OUT_DIR gets a PNG of the window after each click, clicks.json with where each click landed, and still-*.png for the page.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const out = process.argv[2];
fs.mkdirSync(out, { recursive: true });
const port = 9356;
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--hide-scrollbars", `--remote-debugging-port=${port}`, `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), "dt-"))}`, "about:blank"], { stdio: "ignore" });
for (let i = 0; i < 40; i++) { try { await fetch(`http://127.0.0.1:${port}/json/version`); break; } catch { await new Promise((r) => setTimeout(r, 250)); } }
const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
const ws = new WebSocket(tab.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let id = 0;
const waiting = {};
ws.onmessage = (e) => { const m = JSON.parse(e.data); waiting[m.id]?.(m.result); };
const send = (method, params = {}) => new Promise((r) => { waiting[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
const run = async (expression) => {
  const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
  return result.value;
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Date fields follow this computer's language, so show them the American way, like the rest of the screen.
const usDates = `document.querySelectorAll(".pm input[type=date]").forEach((el) => { const [y, m, d] = el.value.split("-"); el.type = "text"; el.value = d ? m + "/" + d + "/" + y : "mm/dd/yyyy"; })`;
const save = async (name, clip) => (await run(usDates), fs.writeFileSync(path.join(out, `${name}.png`), Buffer.from((await send("Page.captureScreenshot", { ...(clip ? { clip: { ...clip, scale: 1 }, captureBeyondViewport: true } : {}) })).data, "base64")));

async function open(width, height, scale, strip) {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile: false });
  await send("Page.navigate", { url: "http://localhost:5173/my-portfolio/ideas/dreamteam/demo" });
  await wait(2500);
  if (!strip) await run(`(() => { const s = document.createElement("style"); s.textContent = ".pm-concept{display:none!important}.pm-app{min-height:100vh!important}"; document.head.append(s); })()`);
  await run("document.fonts.ready.then(() => 1)");
}
// Clicks the nth visible control containing the text, and reports the middle of it.
const click = (text, nth = 0) => run(`(() => {
  const all = [...document.querySelectorAll(".pm button, .pm-choices label")].filter((b) => b.offsetParent && (b.textContent + (b.getAttribute("aria-label") ?? "")).includes(${JSON.stringify(text)}));
  const el = all[${nth}];
  if (!el || el.disabled) throw new Error("Can't click " + ${JSON.stringify(text)});
  const r = el.getBoundingClientRect();
  el.click();
  return [Math.round(r.x + r.width / 2), Math.round(r.y + r.height / 2)];
})()`);
const clip = (selector) => run(`(() => { const r = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, width: r.width, height: r.height }; })()`);

// The tour.
await open(1400, 875, 10 / 7, false);
const clicks = [];
await save("s0");
for (const [text, nth] of [["Jan 15"], ["Confirm promise"], ["Ask Naveen"], ["Not a promise"], ["Confirm promise"], ["Confirm promise"], ["Confirm promise"], ["Hand over"], ["Mark as kept", 2], ["My Day"]]) {
  clicks.push(await click(text, nth));
  await wait(200);
  await save(`s${clicks.length}`);
}
fs.writeFileSync(path.join(out, "clicks.json"), JSON.stringify(clicks));

// The stills, larger and without the panels around them.
await open(1340, 875, 2, false);
await save("still-check", await clip(".pm-main > :last-child"));
await click("60 days"); await wait(150); await save("still-rule", await clip(".pm-main > :last-child"));
await click("Send reminders"); await wait(150); await save("still-not-sure", await clip(".pm-main > :last-child"));
await open(1440, 900, 2, true);
await save("still-demo");
await open(1240, 875, 2, true);
await click("Rohan takes over"); await wait(200); await save("still-team", await clip(".pm-main > :last-child"));
await click("My Day"); await wait(200); const day = await clip(".pm-day");
const tasks = await clip(".pm-tasks");
await save("still-day", { ...day, height: tasks.y + tasks.height + 48 - day.y });
chrome.kill();
process.exit();
