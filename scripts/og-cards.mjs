// Renders each page's link preview card (scripts/og-cards.html) to public/og/<page>.jpg at 1200x630.
// The Skills card shows a capture of the Skills page, so run the dev server first (npm run dev).
// Usage: node scripts/og-cards.mjs [only,these,pages]
import { spawn, execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const dev = "http://localhost:5173/my-portfolio/";
const here = new URL(".", import.meta.url).pathname;
const out = path.join(decodeURIComponent(here), "../public/og");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ogc-"));
const tint = (b) => `color-mix(in srgb, ${b} 11%, #f7f7f5)`;
const ink = "#111111";
const cards = {
  home: { brand: ink, tag: "Portfolio", title: "Aadhavan M", line: "Complex features don’t need crowded screens. Six case studies from ecommerce and SaaS.", grid: ["/assets/superfans/overview.webp", "/assets/cart-abandonment.webp", "/assets/modern-cart.webp", "/assets/expenzo/card.webp"] },
  skills: { brand: ink, tag: "Skills", title: "Skills behind carts, feeds and dashboards", line: "Each skill, with the projects that show it.", img: "SKILLS", pos: "top left" },
  playground: { brand: ink, tag: "Playground", title: "Ideas I turned into working apps", line: "A chess table, a neighbourhood library and more.", grid: ["/assets/playground/touch-move/table.jpg", "/assets/playground/library/setup.webp", "/assets/playground/quanvas.webp", "/assets/playground/strip.webp"] },
  about: { brand: ink, tag: "About", title: "Hi, I’m Aadhavan", line: "I design products people can understand at a glance, and systems teams can build on.", photo: "/assets/aadhavan.webp" },
  "work-superfans-social-feed": { brand: "#915EE9", tag: "Case study · Superfans", title: "Social Feed", line: "A shopping video feed for brand apps, and the demo that signed 20+ brands.", img: "/assets/superfans/overview.webp" },
  "work-cart-abandonment-recovery": { brand: "#F06434", tag: "Case study · 300K+ installs", title: "Cart Abandonment Recovery", line: "How a three-tab plugin grew into a complete cart recovery product.", img: "/assets/cart-abandonment.webp" },
  "work-modern-cart": { brand: "#F06434", tag: "Case study · WooCommerce", title: "ModernCart", line: "A side cart I got ready to launch in one week.", img: "/assets/modern-cart.webp" },
  "work-expenzo": { brand: "#3F6E4E", tag: "Case study · Concept app", title: "Expenzo", line: "An expense tracker for owners who spend the end of every month typing bills into Excel.", img: "/assets/expenzo/card.webp", pos: "center" },
  "work-superfans-block-studio": { brand: "#915EE9", tag: "Case study · Superfans", title: "Block Studio", line: "An AI agent that builds custom blocks for people who don’t code.", img: "/assets/block-studio/overview.webp" },
  "work-cartflows-ai": { brand: "#F06434", tag: "Case study · CartFlows", title: "CartFlows AI", line: "One short brief becomes a full sales funnel, checked page by page.", img: "/assets/cartflows-ai/layout.webp" },
  "ideas-dreamteam": { brand: "#F92810", tag: "A concept for Dreamteam", title: "Keep the promises that win deals", line: "A Promises tab for the deal page, so nothing agreed on a call gets lost.", img: "/assets/ideas/dreamteam/demo.webp" },
  "playground-touch-move": { brand: "#81B64C", tag: "Playground", title: "Touch Move", line: "Over-the-board chess, with a real table, a real clock and someone across from you.", img: "/assets/playground/touch-move/table.jpg", pos: "center" },
  "playground-library": { brand: "#1F4D3F", tag: "Playground", title: "The Library", line: "A calm neighbourhood library you walk through, borrow from and read in.", img: "/assets/playground/library/setup.webp", pos: "left center" },
  "playground-shortlist": { brand: "#F06434", tag: "Playground", title: "Shortlist", line: "Daily job matches, a tailored resume for each one, and referrals from people inside.", img: "/assets/playground/shortlist-app.webp" },
  "playground-strip": { brand: "#E8573F", tag: "Playground", title: "Strip", line: "Track your tablets the way they look in your hand.", img: "/assets/playground/strip.webp", pos: "center" },
  "playground-quanvas": { brand: "#4A4DE6", tag: "Playground", title: "Quanvas", line: "A blank page that explains what you write, the photos you add and the links you paste.", img: "/assets/playground/quanvas.webp", pos: "left center" },
};
const only = process.argv[2]?.split(",");
const port = 9354;
const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", ["--headless=new", "--hide-scrollbars", "--allow-file-access-from-files", `--remote-debugging-port=${port}`, `--user-data-dir=${fs.mkdtempSync(path.join(os.tmpdir(), "ogp-"))}`, "about:blank"], { stdio: "ignore" });
for (let i = 0; i < 40; i++) { try { await fetch(`http://127.0.0.1:${port}/json/version`); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
async function shoot(url, width, height, file, clip, wait = 2500) {
  const tab = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: "PUT" })).json();
  const ws = new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const waiting = {};
  ws.onmessage = (e) => { const m = JSON.parse(e.data); waiting[m.id]?.(m.result); };
  const send = (method, params = {}) => new Promise((r) => { waiting[++id] = r; ws.send(JSON.stringify({ id, method, params })); });
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 2, mobile: false });
  await send("Page.navigate", { url });
  await new Promise((r) => setTimeout(r, wait));
  const shot = await send("Page.captureScreenshot", clip ? { clip: { ...clip, scale: 1 } } : {});
  fs.writeFileSync(file, Buffer.from(shot.data, "base64"));
  ws.close();
}
const skillsShot = path.join(tmp, "skills.png");
if (!only || only.includes("skills")) await shoot(`${dev}skills/`, 1280, 1000, skillsShot, { x: 64, y: 280, width: 1152, height: 700 }, 6000);
for (const [name, card] of Object.entries(cards)) {
  if (only && !only.includes(name)) continue;
  const data = { ...card, tint: tint(card.brand), img: card.img === "SKILLS" ? `file://${skillsShot}` : card.img };
  const png = path.join(tmp, `${name}.png`);
  await shoot(`file://${here}og-cards.html#${encodeURIComponent(JSON.stringify(data))}`, 1200, 630, png);
  execFileSync("/usr/bin/sips", ["-z", "630", "1200", "-s", "format", "jpeg", "-s", "formatOptions", "90", png, "--out", path.join(out, `${name}.jpg`)], { stdio: "ignore" });
}
chrome.kill();
process.exit();
