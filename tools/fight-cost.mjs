// fight-cost.mjs DIST...: a fight's main-thread work per frame drawn, in its own processor time (so a busy machine says the same): at rest for 5 s in each state of STATES, then one card and one end of turn.
import { createServer } from "node:http"; import { readFile } from "node:fs/promises"; import { readFileSync } from "node:fs"; import { join, extname } from "node:path"; import { createRequire } from "node:module"; import { homedir } from "node:os";
const YARD = process.env.YARD ?? homedir() + "/w/foes/yard"; const req = createRequire(YARD + "/packages/shell/package.json"); const { chromium } = (() => { for (const n of ["playwright", "playwright-core", "@playwright/test"]) { try { return req(n); } catch {} } throw new Error("no playwright"); })();
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2" };
const states = (process.env.STATES ?? "silk0,silk12,hurt-15,rise").split(",");
await Promise.all(process.argv.slice(2).map(async (dist) => {
  const srv = createServer(async (q, r) => { let f = new URL(q.url, "http://x").pathname; if (f.endsWith("/")) f += "index.html"; try { const b = await readFile(join(dist, f)); r.writeHead(200, { "content-type": T[extname(f)] ?? "application/octet-stream" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0, "127.0.0.1"); await new Promise((ok) => srv.once("listening", ok));
  const b = await chromium.launch({ headless: true, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"] });
  const p = await (await b.newContext({ viewport: { width: 1728, height: 934 } })).newPage(), cdp = await p.context().newCDPSession(p), out = [];
  const span = async (name, does) => {
    const got = []; const on = (e) => got.push(...e.value); cdp.on("Tracing.dataCollected", on);
    await cdp.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["disabled-by-default-devtools.timeline", "devtools.timeline", "__metadata"] } });
    await does();
    const end = new Promise((ok) => cdp.once("Tracing.tracingComplete", ok)); await cdp.send("Tracing.end"); await end; cdp.off("Tracing.dataCollected", on);
    const main = new Set(got.filter((e) => e.name === "thread_name" && e.args.name === "CrRendererMain").map((e) => `${e.pid}.${e.tid}`)), mine = got.filter((e) => e.tdur !== undefined && main.has(`${e.pid}.${e.tid}`));
    const sum = (n) => mine.filter((e) => e.name === n).reduce((s, e) => s + e.tdur / 1000, 0), frames = mine.filter((e) => e.name === "FireAnimationFrame").length || 1;
    const tasks = mine.filter((e) => e.name === "RunTask").map((e) => e.tdur / 1000).sort((x, y) => y - x);
    out.push(`${name.padEnd(16)} frames ${String(frames).padStart(3)}  per frame: all ${(sum("RunTask") / frames).toFixed(1)} ms, script ${(sum("FireAnimationFrame") / frames).toFixed(1)}, style ${(sum("UpdateLayoutTree") / frames).toFixed(1)}, layout ${(sum("Layout") / frames).toFixed(1)}, paint ${(sum("Paint") / frames).toFixed(1)}; longest ${tasks.slice(0, 5).map((x) => Math.round(x)).join(" ")}`);
  };
  await p.goto(`http://127.0.0.1:${srv.address().port}/?hooks=1&seed=11`); await p.waitForFunction(() => "__yard" in window); await p.waitForTimeout(3000);
  for (const s of states) {
    await p.evaluate((v) => { window.__yard.loadSave(v); }, JSON.parse(readFileSync(`${homedir()}/moth-tools/states/${s}.json`, "utf8"))); await p.waitForTimeout(6000);
    await span(`${s} rests`, () => p.waitForTimeout(5000));
  }
  console.log([dist.split("/").pop(), ...out].join("\n")); await b.close(); srv.close();
}));
process.exit(0);
