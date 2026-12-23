// deeds-cost.mjs DIST...: main-thread work of a build, in its own processor time (so a busy machine says the same): a page at rest for 6 s, and an answer from its press to the chart.
import { createServer } from "node:http"; import { readFile } from "node:fs/promises"; import { readFileSync } from "node:fs"; import { join, extname } from "node:path"; import { createRequire } from "node:module"; import { homedir } from "node:os";
const YARD = process.env.YARD ?? homedir() + "/w/foes/yard"; const req = createRequire(YARD + "/packages/shell/package.json"); const { chromium } = (() => { for (const n of ["playwright", "playwright-core", "@playwright/test"]) { try { return req(n); } catch {} } throw new Error("no playwright"); })();
const T = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".woff2": "font/woff2", ".mp3": "audio/mpeg", ".ogg": "audio/ogg" };
const [W, H, dpr] = (process.env.SIZE ?? "1728x934x1").split("x").map(Number);
for (const dist of process.argv.slice(2)) {
  const srv = createServer(async (q, r) => { let f = new URL(q.url, "http://x").pathname; if (f.endsWith("/")) f += "index.html"; try { const b = await readFile(join(dist, f)); r.writeHead(200, { "content-type": T[extname(f)] ?? "application/octet-stream" }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0, "127.0.0.1"); await new Promise((ok) => srv.once("listening", ok));
  const b = await chromium.launch({ headless: true, args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"] });
  const p = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: dpr, hasTouch: W < 1000, isMobile: W < 1000 })).newPage(), cdp = await p.context().newCDPSession(p);
  const span = async (name, does) => {
    const got = []; const on = (e) => got.push(...e.value); cdp.on("Tracing.dataCollected", on);
    await cdp.send("Tracing.start", { transferMode: "ReportEvents", traceConfig: { includedCategories: ["disabled-by-default-devtools.timeline", "devtools.timeline", "__metadata"] } });
    await does();
    const end = new Promise((ok) => cdp.once("Tracing.tracingComplete", ok)); await cdp.send("Tracing.end"); await end; cdp.off("Tracing.dataCollected", on);
    const main = new Set(got.filter((e) => e.name === "thread_name" && e.args.name === "CrRendererMain").map((e) => `${e.pid}.${e.tid}`));
    const tasks = got.filter((e) => e.name === "RunTask" && main.has(`${e.pid}.${e.tid}`) && e.tdur !== undefined).map((e) => e.tdur / 1000).sort((x, y) => y - x);
    if (process.env.WHY) { const by = {}; for (const e of got) if (e.tdur !== undefined && main.has(`${e.pid}.${e.tid}`)) { const b = by[e.name] ??= [0, 0]; b[0]++; b[1] += e.tdur / 1000; } console.log(Object.entries(by).sort((x, y) => y[1][1] - x[1][1]).slice(0, 16).map(([k, v]) => `${k} ${v[0]}x ${Math.round(v[1])}`).join("; ")); const fns = {}; for (const e of got) if (e.name === "FunctionCall" && main.has(`${e.pid}.${e.tid}`)) { const d = e.args.data ?? {}; const k = `${d.functionName} ${String(d.url).split("/").pop()}:${d.lineNumber}:${d.columnNumber}`; fns[k] = (fns[k] ?? 0) + 1; } console.log(JSON.stringify(Object.entries(fns).sort((x, y) => y[1] - x[1]).slice(0, 6))); const an = {}; for (const e of got) if (e.name === "Animation") { const d = e.args?.data ?? {}; const k = `${d.nodeName ?? d.name ?? ""} ${d.compositeFailed ?? ""} ${JSON.stringify(d.unsupportedProperties ?? "")}`; an[k] = (an[k] ?? 0) + 1; } console.log(JSON.stringify(an)); }
    console.log(dist.split("/").pop(), name, `all ${Math.round(tasks.reduce((n, x) => n + x, 0))} ms; longest ${tasks.slice(0, 6).map((x) => Math.round(x)).join(" ")}`);
  };
  await p.goto(`http://127.0.0.1:${srv.address().port}/?hooks=1&seed=11`); await p.waitForFunction(() => "__yard" in window); await p.waitForTimeout(3000);
  const load = (s) => p.evaluate((v) => { window.__yard.loadSave(v); }, JSON.parse(readFileSync(`${homedir()}/moth-tools/states/${s}.json`, "utf8")));
  for (const [s, key] of process.env.WHY ? [["ds-falselight", "take"]] : [["ds-falselight", "take"], ["ds-window", "read"], ["ds-keeper", "take"]]) {
    await span(`${s} comes`, async () => { await load(s); await p.waitForTimeout(process.env.WHY ? 9000 : 3000); });
    await span(`${s} rests`, () => p.waitForTimeout(6000));
    const k = await p.evaluate((x) => window.__yard.legal().map((l) => l.key).find((l) => l.startsWith("mech:wick:" + x)), key), g = await p.evaluate((x) => window.__yard.gesture(x), k);
    for (const v of g.via ?? []) if (!(await p.locator(g.at).count())) { await p.locator(v).first().click(); await p.waitForTimeout(500); }
    await span(`${s} ${key}`, async () => { await p.locator(g.at).first().click(); await p.waitForTimeout(2600); });
  }
  for (const s of process.env.WHY ? [] : ["s-cove", "shop6"]) { await load(s); await p.waitForTimeout(3000); await span(`${s} rests`, () => p.waitForTimeout(6000)); }
  await b.close(); srv.close();
}
process.exit(0);
