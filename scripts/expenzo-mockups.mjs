// Renders scripts/expenzo-mockups.html to PNG files. Usage: node scripts/expenzo-mockups.mjs OUT_DIR
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const out = process.argv[2];
const port = 9351;
const profile = fs.mkdtempSync(path.join(os.tmpdir(), "mock-"));
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--allow-file-access-from-files", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 2500));
const page = new URL("./expenzo-mockups.html", import.meta.url).href;
for (const [name, width, height] of [["offline", 392, 850], ["match", 392, 850], ["board", 1400, 788]]) {
  const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const waiting = {};
  ws.onmessage = (e) => { const m = JSON.parse(e.data); waiting[m.id]?.(m.result); };
  const send = (method, params = {}) => new Promise((r) => { waiting[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 2, mobile: false });
  await send("Page.navigate", { url: `${page}#${name}` });
  await new Promise((r) => setTimeout(r, 3000));
  const shot = await send("Page.captureScreenshot", {});
  fs.writeFileSync(path.join(out, `${name}.png`), Buffer.from(shot.data, "base64"));
}
chrome.kill();
process.exit();
