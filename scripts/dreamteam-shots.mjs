// Captures the Dreamteam demo for its pitch page, one screen per walkthrough step. Run the dev server first (npm run dev).
// Usage: node scripts/dreamteam-shots.mjs OUT_DIR. Each step marks the part it explains in Dreamteam's red.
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

async function open(width, height, scale) {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile: false });
  await send("Page.navigate", { url: "http://localhost:5173/my-portfolio/ideas/dreamteam/demo" });
  await wait(2500);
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

// Rohan's screens come after the real handover.
const handOver = async () => {
  for (const text of ["Jan 15", "Confirm promise", "Ask Naveen", "Not a promise", "Confirm promise", "Confirm promise", "Confirm promise", "Hand over"]) {
    await click(text);
    await wait(120);
  }
};

// Large screens get the whole window, and marks.json says which part each step explains, in percent of the window.
const marks = {};
const mark = async (name, target) => {
  await wait(150);
  const b = await clip(target);
  const pc = (n, of) => Math.round((n / of) * 10000) / 100;
  marks[name] = [pc(b.x - 8, 1280), pc(b.y - 8, 800), pc(b.width + 16, 1280), pc(b.height + 16, 800)];
  await save(`wide-${name}`);
};
await open(1280, 800, 2);
await mark("list", ".pm-split > :first-child");
await mark("words", ".pm-sources");
await click("60 days");
await mark("unclear", ".pm-panel");
await click("Move their old");
await handOver();
await mark("handover", ".pm-rows");
await click("My Day");
await mark("day", ".pm-tasks");
fs.writeFileSync(path.join(out, "marks.json"), JSON.stringify(marks));

// Phones and tablets get a closer crop with the part already marked. It starts `skip` pixels down `frame` and is 4 wide by 3 high.
const step = async (name, target, skip = 0, frame = ".pm-main") => {
  await wait(200);
  await run(`(() => {
    const nodes = [${JSON.stringify(target)}].flat().map((s) => document.querySelector(s));
    const boxes = nodes.map((n) => n.getBoundingClientRect());
    const x = Math.min(...boxes.map((b) => b.left)), y = Math.min(...boxes.map((b) => b.top));
    const mark = document.createElement("div");
    mark.id = "mark";
    mark.style.cssText = "position:absolute;z-index:99;border:3px solid #f92810;border-radius:14px;box-shadow:0 0 0 4000px rgb(27 29 31 / 0.16);left:" + (x - 8) + "px;top:" + (y + scrollY - 8) + "px;width:" + (Math.max(...boxes.map((b) => b.right)) - x + 16) + "px;height:" + (Math.max(...boxes.map((b) => b.bottom)) - y + 16) + "px";
    document.body.append(mark);
  })()`);
  const box = await clip(frame);
  await save(name, { ...box, y: box.y + skip, height: Math.round(box.width * 0.75) });
  await run(`document.getElementById("mark").remove()`);
};

await open(1340, 900, 2);
await step("list", ".pm-split > :first-child");
await open(1180, 900, 2);
await step("words", ".pm-sources");
await click("60 days");
await step("unclear", ".pm-panel", 130);
await open(1180, 900, 2);
await handOver();
await step("handover", ".pm-rows", 110);
await open(960, 900, 2);
await handOver();
await click("My Day");
await step("day", ".pm-tasks", 0, ".pm-day");
await open(1440, 900, 2);
await save("demo");
chrome.kill();
process.exit();
