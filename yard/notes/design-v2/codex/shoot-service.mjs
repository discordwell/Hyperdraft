// Photographs Codex's mock screens with Playwright, outside Codex's sandbox.
//
// Chromium, Firefox and WebKit all die inside Codex's macOS seatbelt sandbox
// (Chromium: "bootstrap_check_in ... Permission denied (1100)"), so Codex cannot
// run Playwright itself. The operator runs this service beside the Codex run.
// Codex drops a request file into shoot/, this service renders it and writes the
// picture and a result file. It renders only HTML from Codex's own folders, writes
// only into them, and blocks every request that is not file: or data:, so a mock
// cannot reach the network.
//
//   node shoot-service.mjs            # runs until killed
//
// Request: shoot/<name>.json
//   { "html": "<path to .html>", "out": "<path to .png>",
//     "width": 1440, "height": 900, "waitMs": 400, "text": false }
// Paths are absolute or relative to the repository root.
// Result:  shoot/<name>.result.json
//   { ok, out, ms, error?, consoleErrors[], failedRequests[], textFile? }
// With "text": true it also writes <out>.text.json: every visible text node with its
// box, word count, and the nearest [data-region] and [data-rules] ancestors.
// The request moves to shoot/done/ once handled.

import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../../../..");
const QUEUE = path.join(HERE, "shoot");
const DONE = path.join(QUEUE, "done");
const LOG = path.join(QUEUE, "service.log");
const ALLOWED = [
  path.join(ROOT, "art-runs/yard-noir/review/ui-v2/codex") + path.sep,
  path.join(HERE, "scratch") + path.sep,
];

const require = createRequire(path.join(ROOT, "yard/packages/client/package.json"));
const { chromium } = require("@playwright/test");

fs.mkdirSync(DONE, { recursive: true });
fs.mkdirSync(path.join(HERE, "scratch"), { recursive: true });
const log = (s) => fs.appendFileSync(LOG, `${new Date().toISOString()} ${s}\n`);

function inside(p) {
  const abs = path.resolve(ROOT, p);
  let real = abs;
  try { real = fs.realpathSync(abs); } catch { real = path.join(fs.realpathSync(path.dirname(abs)), path.basename(abs)); }
  return ALLOWED.some((a) => real.startsWith(a)) ? real : null;
}

const clamp = (v, lo, hi, d) => (Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d);

const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
log(`service up, root ${ROOT}`);

async function shoot(req) {
  const html = inside(String(req.html ?? ""));
  if (!html || !html.endsWith(".html") || !fs.existsSync(html)) throw new Error(`html must be an existing .html under ${ALLOWED.join(" or ")}`);
  const outAbs = path.resolve(ROOT, String(req.out ?? ""));
  if (!ALLOWED.some((a) => outAbs.startsWith(a))) throw new Error(`out must be a .png under ${ALLOWED.join(" or ")}`);
  fs.mkdirSync(path.dirname(outAbs), { recursive: true });
  const out = inside(outAbs);
  if (!out || !out.endsWith(".png")) throw new Error(`out must be a .png under ${ALLOWED.join(" or ")}`);
  const width = clamp(Number(req.width), 320, 3000, 1440);
  const height = clamp(Number(req.height), 240, 3000, 900);
  const waitMs = clamp(Number(req.waitMs), 0, 5000, 400);
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const consoleErrors = [];
  const failedRequests = [];
  try {
    await ctx.route("**/*", (r) => {
      const u = r.request().url();
      if (u.startsWith("file:") || u.startsWith("data:") || u.startsWith("blob:")) return r.continue();
      failedRequests.push(`blocked (not a local file): ${u}`);
      return r.abort();
    });
    const page = await ctx.newPage();
    page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
    page.on("pageerror", (e) => consoleErrors.push(String(e)));
    page.on("requestfailed", (r) => failedRequests.push(`${r.url()} (${r.failure()?.errorText ?? "failed"})`));
    await page.goto(pathToFileURL(html).href, { waitUntil: "load", timeout: 30_000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(waitMs);
    await page.screenshot({ path: out, fullPage: false });
    let textFile;
    if (req.text) {
      const nodes = await page.evaluate(() => {
        const res = [];
        const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = w.nextNode(); n; n = w.nextNode()) {
          const t = n.textContent.replace(/\s+/g, " ").trim();
          if (!t) continue;
          const el = n.parentElement;
          const cs = getComputedStyle(el);
          if (cs.visibility === "hidden" || cs.display === "none" || Number(cs.opacity) === 0) continue;
          const range = document.createRange();
          range.selectNodeContents(n);
          const b = range.getBoundingClientRect();
          if (b.width === 0 || b.height === 0) continue;
          if (b.right < 0 || b.bottom < 0 || b.left > innerWidth || b.top > innerHeight) continue;
          res.push({
            text: t,
            words: t.split(" ").filter((x) => /[A-Za-z0-9]/.test(x)).length,
            box: [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)],
            region: el.closest("[data-region]")?.getAttribute("data-region") ?? null,
            rules: !!el.closest("[data-rules]"),
          });
        }
        return res;
      });
      textFile = out.replace(/\.png$/, ".text.json");
      fs.writeFileSync(textFile, JSON.stringify(nodes, null, 1));
    }
    return { ok: true, out, width, height, consoleErrors, failedRequests, textFile };
  } finally {
    await ctx.close();
  }
}

const busy = new Set();
async function tick() {
  for (const f of fs.readdirSync(QUEUE)) {
    if (!f.endsWith(".json") || f.endsWith(".result.json") || busy.has(f)) continue;
    const p = path.join(QUEUE, f);
    busy.add(f);
    const t0 = Date.now();
    let result;
    try {
      const req = JSON.parse(fs.readFileSync(p, "utf8"));
      result = await shoot(req);
    } catch (e) {
      result = { ok: false, error: String(e?.message ?? e) };
    }
    result.ms = Date.now() - t0;
    fs.writeFileSync(path.join(QUEUE, f.replace(/\.json$/, ".result.json")), JSON.stringify(result, null, 1));
    try { fs.renameSync(p, path.join(DONE, f)); } catch {}
    busy.delete(f);
    log(`${f}: ${result.ok ? "ok" : "error"} ${result.ms} ms ${result.ok ? result.out : result.error}`);
  }
}

process.on("SIGTERM", async () => { log("service down"); await browser.close(); process.exit(0); });
for (;;) {
  try { await tick(); } catch (e) { log(`tick: ${e}`); }
  await new Promise((r) => setTimeout(r, 400));
}
