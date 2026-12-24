// The page on a slow line: how long the first scene takes to stand whole after NEW RUN, and what is fetched up to the
// end of the first fight. One fresh browser a reading, the line held by the browser itself (Network.emulateNetworkConditions).
//
//   node packages/client/gfx/line.ts <build folder, or the page's address where it is served> [--port 9780] [--wait 0,5]
//                                    [--mbit 10] [--ms 60] [--runs 1] [--no-fight] [--again] [--shots <folder>] [--list]
//                                    [--phone] [--sharp 0.1] [--after <older build folder>] [--go-on]
//
// `--after`: the browser had the older build: it was opened there on a line without end, a run begun and everything
// fetched that a page fetches ahead, and then the build stands at the same address. `--go-on`: read once more, going on
// with the run that visit left (CONTINUE) in place of a new one.
//
// `--again`: after each reading the same browser comes back, waits as long, starts a run again, and says what it still
// asks the line for.
//
// `--wait`: seconds the title is looked at before NEW RUN. The scene is whole when the stage shows the place's own
// painting (`place`: when the page first shows it, before its stage has come), every figure it
// stands is drawn in his own body (`everybody`), and every picture on the page has come. The server sends scripts, style sheets and JSON
// pressed with brotli as the site's build presses them (frontend/press.mjs on main), gzips what else the site's proxy gzips
// (caddy.conf), and says of keeping a file what the site's server says
// (src/server/cache_headers.py on main). `--mbit 0` holds the line to nothing: what is left is the machine's own
// time. `--list` prints every file in the order it was asked for. `--no-fight` stops at the scene, and reads the page as a
// player's comes, without the test hooks' code.

import { createHash, X509Certificate } from "node:crypto";
import { cpSync, createReadStream, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { execFileSync } from "node:child_process";
import type { Http2SecureServer } from "node:http2";
import { createSecureServer } from "node:http2";
import { tmpdir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";
import { parseArgs } from "node:util";
import { brotliCompressSync, gzipSync } from "node:zlib";
import { chromium } from "@playwright/test";

const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    port: { type: "string", default: "9780" },
    wait: { type: "string", default: "0,5" },
    mbit: { type: "string", default: "10" },
    ms: { type: "string", default: "60" },
    runs: { type: "string", default: "1" },
    "no-fight": { type: "boolean", default: false },
    shots: { type: "string" },
    sharp: { type: "string", default: "0.1" },
    list: { type: "boolean", default: false },
    phone: { type: "boolean", default: false },
    again: { type: "boolean", default: false },
    after: { type: "string" },
    "go-on": { type: "boolean", default: false },
  },
});
const served = /^https?:/.test(positionals[0] ?? "") ? positionals[0]!.replace(/\/?$/, "/") : null;
/** The folder that stands at the address now. */
let root = served ?? resolve(positionals[0] ?? "packages/client/dist");
if (served === null && !existsSync(join(root, "index.html"))) throw new Error(`no index.html in ${root}: build first`);

const TYPES: Readonly<Record<string, string>> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".woff": "font/woff", ".wav": "audio/wav", ".webm": "audio/webm", ".m4a": "audio/mp4" };
const TEXT = new Set([".html", ".js", ".css", ".json", ".webmanifest", ".svg"]);
const packed = new Map<string, Buffer>();

/** A key of this reading's own: the site answers over HTTP/2, which asks for many small files as readily as for one, and a browser speaks that only behind a certificate. */
const key = (() => {
  const dir = mkdtempSync(join(tmpdir(), "line-key-"));
  try {
    execFileSync("openssl", ["req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:prime256v1", "-nodes", "-days", "2", "-subj", "/CN=127.0.0.1", "-addext", "subjectAltName=IP:127.0.0.1", "-keyout", `${dir}/key`, "-out", `${dir}/cert`], { stdio: "ignore" });
    const cert = readFileSync(`${dir}/cert`, "utf8");
    // The browser takes the certificate for a good one by its key's sum: it keeps no file of a site whose certificate it doubts.
    return { key: readFileSync(`${dir}/key`, "utf8"), cert, sum: createHash("sha256").update(new X509Certificate(cert).publicKey.export({ type: "spki", format: "der" })).digest("base64") };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
})();

/** What the site's build presses with brotli: done before the first page asks, or its waiting would be read as the line's. */
const PRESSED = /\.(js|css|svg|json|wasm)$/;

function press(dir: string): void {
  for (const f of readdirSync(dir, { recursive: true, encoding: "utf8" })) if (PRESSED.test(f)) packed.set(join(dir, f), brotliCompressSync(readFileSync(join(dir, f))));
}

function site(port: number): Promise<Http2SecureServer> {
  press(root);
  const s = createSecureServer({ key: key.key, cert: key.cert, allowHTTP1: true }, (q, r) => {
    const rel = decodeURIComponent(new URL(q.url ?? "/", "http://x").pathname).replace(/^\/game\//, "") || "index.html";
    const file = normalize(join(root, rel));
    if (q.method === "POST") return void q.resume().on("end", () => r.writeHead(204).end());
    if (!file.startsWith(root) || !existsSync(file) || !statSync(file).isFile()) return void r.writeHead(rel === "favicon.ico" ? 204 : 404).end();
    const ext = extname(file);
    const etag = `"${statSync(file).mtimeMs}-${statSync(file).size}"`;
    const keep = rel.startsWith("assets/") ? "public, max-age=31536000, immutable" : ext === ".html" || ext === ".json" ? "no-cache" : "public, max-age=0, stale-while-revalidate=2592000";
    const head = { "content-type": TYPES[ext] ?? "application/octet-stream", etag, "cache-control": keep };
    if (q.headers["if-none-match"] === etag) return void r.writeHead(304, { etag, "cache-control": keep }).end();
    if (TEXT.has(ext)) {
      const br = PRESSED.test(file);
      let b = packed.get(file);
      if (b === undefined) packed.set(file, (b = gzipSync(readFileSync(file))));
      return void r.writeHead(200, { ...head, "content-encoding": br ? "br" : "gzip", "content-length": b.length }).end(b);
    }
    const size = statSync(file).size;
    const range = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range ?? "");
    if (range !== null) {
      const from = Number(range[1]);
      const to = range[2] === "" ? size - 1 : Math.min(size - 1, Number(range[2]));
      r.writeHead(206, { ...head, "accept-ranges": "bytes", "content-range": `bytes ${from}-${to}/${size}`, "content-length": to - from + 1 });
      return void createReadStream(file, { start: from, end: to }).pipe(r);
    }
    r.writeHead(200, { ...head, "accept-ranges": "bytes", "content-length": size });
    createReadStream(file).pipe(r);
  });
  return new Promise((done) => s.listen(port, "127.0.0.1", () => done(s)));
}

type Got = { url: string; at: number; done: number | null; bytes: number; kind: string; kept: boolean };
const pathOf = (url: string): string => (served !== null && url.startsWith(served) ? url.slice(served.length) : url.replace(/^.*\/game\//, ""));
/** What a file is, for the sums. */
const kindOf = (url: string): string => {
  const p = pathOf(url).replace(/^assets\/(?=\w+\/)/, "").split("?")[0]!;
  if (p.startsWith("audio/sfx")) return "sounds";
  if (p.startsWith("audio/music")) return "music";
  if (p.startsWith("relief/")) return "reliefs";
  if (/^art\/[^/]+\/.*\.(webp|png|avif)$/.test(p)) return "pictures";
  if (/\.woff2?$/.test(p)) return "fonts";
  if (/\.js$/.test(p)) return "script";
  return "other";
};

/** A browser that keeps what it fetches in `kept`. */
async function browserWith(kept: string, shots: string | null) {
  const args = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--mute-audio", `--ignore-certificate-errors-spki-list=${key.sum}`, ...(shots === null ? ["--disable-gpu-compositing", "--disable-accelerated-2d-canvas"] : [])];
  return chromium.launchPersistentContext(kept, { args, ...(opt.phone ? { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 } : { viewport: { width: 1728, height: 934 } }) });
}

/** What a browser keeps that had `older` at the address: its title, a run begun and all that a page fetches ahead there. */
async function visited(url: string, older: string): Promise<string> {
  const newer = root;
  const kept = mkdtempSync(join(tmpdir(), "line-kept-"));
  root = older;
  press(older);
  const ctx = await browserWith(kept, null);
  const page = await ctx.newPage();
  let last = Date.now();
  let open = 0;
  page.on("request", () => { open++; last = Date.now(); });
  for (const e of ["requestfinished", "requestfailed"] as const) page.on(e as "requestfinished", () => { open--; last = Date.now(); });
  /** Until nothing was asked for in six seconds, a minute at most. */
  const still = async () => { for (const from = Date.now(); Date.now() - last < 6000 && Date.now() - from < 60_000; ) await page.waitForTimeout(500); };
  await page.goto(`${url}?hooks=stage&sharp=${opt.sharp}`, { waitUntil: "commit" });
  await page.locator("[data-control=new-run]").waitFor({ timeout: 300_000 });
  await still();
  await page.locator("[data-control=new-run]").click({ force: true });
  await page.locator("[data-control=hard]").click({ force: true });
  await page.waitForFunction(() => document.body.dataset["screen"] === "encounter", null, { timeout: 300_000 });
  await still();
  if (open > 0) console.log(`(${open} files still under way as the older build's visit ended)`);
  await ctx.close();
  root = newer;
  return kept;
}

async function reading(url: string, wait: number, shots: string | null, had: string | null, goOn: boolean) {
  const kept = mkdtempSync(join(tmpdir(), "line-"));
  if (had !== null) cpSync(had, kept, { recursive: true });
  const ctx = await browserWith(kept, shots);
  try {
    // Nothing is drawn but for pictures of the page: a machine that draws in software takes ten seconds over what a
    // graphics card does in a blink, and that is not the line's time.
    if (shots === null)
      await ctx.addInitScript(() => {
        for (const c of [WebGLRenderingContext, WebGL2RenderingContext] as unknown as { prototype: Record<string, unknown> }[])
          for (const f of ["drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced", "drawRangeElements"]) if (f in c.prototype) c.prototype[f] = () => {};
      });
    // The browser's drawing process is up before the page is asked for, as it is on a machine with a graphics card: in
    // software its first start alone takes seconds.
    const first = await ctx.newPage();
    await first.evaluate(() => { const gl = document.createElement("canvas").getContext("webgl2"); gl?.clear(gl.COLOR_BUFFER_BIT); gl?.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); });
    await first.close();
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Network.enable");
    const bps = Number(opt.mbit) === 0 ? -1 : (Number(opt.mbit) * 1e6) / 8;
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: bps < 0 ? 0 : Number(opt.ms), downloadThroughput: bps, uploadThroughput: bps });
    const got = new Map<string, Got>();
    let zero = 0;
    cdp.on("Network.requestWillBeSent", (e) => {
      if (e.request.url.startsWith("data:") || e.request.url.startsWith("blob:")) return;
      if (zero === 0) zero = e.timestamp;
      got.set(e.requestId, { url: e.request.url, at: e.timestamp - zero, done: null, bytes: 0, kind: kindOf(e.request.url), kept: false });
    });
    cdp.on("Network.requestServedFromCache", (e) => { const g = got.get(e.requestId); if (g !== undefined) g.kept = true; });
    cdp.on("Network.responseReceived", (e) => { const g = got.get(e.requestId); if (g !== undefined && e.response.fromDiskCache === true) g.kept = true; });
    cdp.on("Network.dataReceived", (e) => { const g = got.get(e.requestId); if (g !== undefined) g.bytes += e.encodedDataLength; });
    cdp.on("Network.loadingFinished", (e) => { const g = got.get(e.requestId); if (g !== undefined) { g.done = e.timestamp - zero; g.bytes = Math.max(g.bytes, e.encodedDataLength); } });
    const total = () => [...got.values()].reduce((n, g) => n + g.bytes, 0);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));
    const t0 = Date.now();
    await page.goto(`${url}?hooks=${opt["no-fight"] ? "stage" : "1"}&sharp=${opt.sharp}`, { waitUntil: "commit" });
    await page.locator("[data-control=new-run]").waitFor({ timeout: 300_000 });
    const title = (Date.now() - t0) / 1000;
    const titleBytes = total();
    await page.waitForTimeout(wait * 1000);
    // The page's own clock from the press on: a wait on the test's side would count the slow frames of software drawing twice.
    await page.evaluate(() => {
      const w = window as unknown as { __line: { from: number; place: number; people: number; whole: number; first: number } };
      w.__line = { from: 0, place: 0, people: 0, whole: 0, first: 0 };
      const stage = () => (globalThis as { __yardStage?: { probe(): { plate: { key: string } | null; figures: { box: unknown; alpha: number; coming?: boolean }[] } } }).__yardStage;
      const look = () => {
        const l = w.__line;
        if (l.from > 0 && document.body.dataset["screen"] === "encounter") {
          const now = performance.now();
          const p = stage()?.probe();
          if (l.first === 0) l.first = now;
          const under = document.querySelector<HTMLImageElement>("[data-soft-place] img");
          if (l.place === 0 && (p?.plate != null || (under !== null && under.complete && under.naturalWidth > 0))) l.place = now;
          if (p?.plate != null && p.figures.length > 1 && p.figures.every((f) => f.box !== null && f.coming !== true) && l.people === 0) l.people = now;
          if (l.people > 0 && [...document.images].every((i) => i.complete && !i.hasAttribute("data-waits"))) { l.whole = now; return; }
        }
        setTimeout(look, 15);
      };
      document.addEventListener("pointerdown", () => { if (w.__line.from === 0) w.__line.from = performance.now(); }, { capture: true });
      look();
    });
    if (goOn) await page.locator("[data-control=continue]").click({ force: true });
    else {
      await page.locator("[data-control=new-run]").click({ force: true });
      await page.locator("[data-control=hard]").click({ force: true });
    }
    if (shots !== null) for (const at of [300, 1000, 2500]) { await page.waitForTimeout(at === 300 ? 300 : 700); await page.screenshot({ path: `${shots}/wait${wait}-${at}.png` }).catch(() => {}); }
    await page.waitForFunction(() => (window as unknown as { __line: { whole: number } }).__line.whole > 0, null, { timeout: 300_000 });
    const l = await page.evaluate(() => (window as unknown as { __line: { from: number; place: number; people: number; whole: number; first: number } }).__line);
    const wholeBytes = total();
    if (shots !== null) await page.screenshot({ path: `${shots}/wait${wait}-whole.png` });
    let fight: { s: number; bytes: number; ended: boolean } | null = null;
    if (!opt["no-fight"]) {
      const f0 = Date.now();
      for (let i = 0; i < 12 && (await page.locator("[data-region=prologue]").count()) > 0; i++) { await page.keyboard.press("Escape"); await page.waitForTimeout(300); }
      const ended = await page.evaluate(() => {
        const y = (window as unknown as { __yard: { setSpeed(s: string): void; driveTo(v: string): Promise<boolean> } }).__yard;
        y.setSpeed("fast");
        return Promise.race([y.driveTo("reward"), new Promise<boolean>((r) => setTimeout(() => r(false), 400_000))]);
      });
      fight = { s: (Date.now() - f0) / 1000, bytes: total(), ended };
    }
    const by: Record<string, [number, number]> = {};
    for (const g of got.values()) { const k = (by[g.kind] ??= [0, 0]); k[0]++; k[1] += g.bytes; }
    if (opt.list) for (const g of got.values()) console.log(`${g.at.toFixed(2).padStart(7)} ${(g.done ?? NaN).toFixed(2).padStart(7)} ${(g.bytes / 1000).toFixed(0).padStart(6)} KB  ${pathOf(g.url)}`);
    let again: { readonly title: number; readonly asked: readonly string[]; readonly kept: number } | null = null;
    if (opt.again) {
      const n = got.size;
      const t = Date.now();
      await page.goto(`${url}?hooks=${opt["no-fight"] ? "stage" : "1"}&sharp=${opt.sharp}`, { waitUntil: "commit" });
      await page.locator("[data-control=new-run]").waitFor({ timeout: 300_000 });
      const up = (Date.now() - t) / 1000;
      await page.waitForTimeout(wait * 1000);
      await page.locator("[data-control=new-run]").click({ force: true });
      await page.locator("[data-control=hard]").click({ force: true });
      await page.waitForTimeout(6000);
      const late = [...got.values()].slice(n);
      again = { title: up, kept: late.filter((g) => g.kept).length, asked: late.filter((g) => !g.kept).map((g) => `${pathOf(g.url).split("?")[0] || "the page"} ${(g.bytes / 1000).toFixed(1)} KB`) };
    }
    return { again, wait, title, titleKB: titleBytes / 1000, place: (l.place - l.from) / 1000, people: (l.people - l.from) / 1000, whole: (l.whole - l.from) / 1000, wholeKB: wholeBytes / 1000, fight, by, errors };
  } finally {
    await ctx.close();
    rmSync(kept, { recursive: true, force: true });
  }
}

const port = Number(opt.port);
const server = served === null ? await site(port) : null;
const address = served ?? `https://127.0.0.1:${port}/game/`;
if (served !== null && opt.after !== undefined) throw new Error("--after needs both builds as folders: the site holds one build at a time");
if (opt["go-on"] && opt.after === undefined) throw new Error("--go-on goes on with the run that the visit to --after's build left");
const had = opt.after === undefined ? null : await visited(address, resolve(opt.after));
if (opt.shots !== undefined) mkdirSync(opt.shots, { recursive: true });
console.log(`${root} on a line of ${opt.mbit} Mbit/s, ${opt.ms} ms${opt.phone ? ", a phone" : ""}${had === null ? "" : `, for a browser that had ${resolve(opt.after!)}`}`);
for (const w of opt.wait.split(",").map(Number))
  for (let i = 0; i < Number(opt.runs) * (opt["go-on"] ? 2 : 1); i++) {
    const goOn = opt["go-on"] && i % 2 === 1;
    const r = await reading(address, w, opt.shots ?? null, had, goOn);
    const kinds = Object.entries(r.by).sort((a, b) => b[1][1] - a[1][1]).map(([k, [n, b]]) => `${k} ${(b / 1e6).toFixed(2)} MB in ${n}`).join(", ");
    console.log(`title looked at ${r.wait} s: title up after ${r.title.toFixed(1)} s (${r.titleKB.toFixed(0)} KB); after ${goOn ? "CONTINUE" : "NEW RUN"} the place in ${r.place.toFixed(2)} s, everybody in ${r.people.toFixed(2)} s, the scene whole in ${r.whole.toFixed(2)} s (${(r.wholeKB / 1000).toFixed(2)} MB so far)${r.fight === null ? "" : `; the first fight ${r.fight.ended ? "over" : "NOT over"} ${r.fight.s.toFixed(0)} s later, ${(r.fight.bytes / 1e6).toFixed(2)} MB fetched`}`);
    console.log(`  ${kinds}${r.errors.length > 0 ? `\n  errors: ${r.errors.join(" | ")}` : ""}`);
    if (r.again !== null) console.log(`  a second visit: title up after ${r.again.title.toFixed(1)} s; ${r.again.kept} files from the browser's own copies, ${r.again.asked.length} asked for: ${r.again.asked.join(", ")}`);
  }
if (had !== null) rmSync(had, { recursive: true, force: true });
server?.close();
process.exit(0);
