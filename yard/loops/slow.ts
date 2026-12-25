// A first visit on a slow line, from the address to the first map or the second fight: when the title can be pressed, when
// the first hand can be played, what stood on the page without its picture meanwhile, when nothing was heard, how long a
// press went without an answer, and every file that was asked for by then.
//
//   node loops/slow.ts <build folder, or the page's address> [--to title|fight|card|reward|map|second] [--runs 1] [--ms 350] [--kb 130]
//                      [--way regular] [--reads 4] [--phone] [--drawn] [--keys <plan>] [--film <folder>] [--list] [--mark <name>]
//
// The browser brakes the line itself and has nothing kept. A folder is served as the site serves it: HTTP/2, brotli, a
// file under assets/ kept for ever. `--reads`: how long somebody looks at the title and at each picture of the story, in
// seconds. The 3D is asked for and not drawn (no-3d.ts), or on a machine with no graphics card its seconds are the
// machine's and not the line's; `--drawn` draws it. Past the first fight the page plays by its test hooks: a game the
// shell draws by the keys of a run that wins (`--keys`: what loops/play-plan.ts prints), the other by its own simple player.
// `--to card` drags the first card of the first hand onto the stage, as a player does. `--film` writes a sheet of pictures,
// one wherever the page changed.

import { execFileSync } from "node:child_process";
import { createHash, X509Certificate } from "node:crypto";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { createSecureServer } from "node:http2";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";
import { parseArgs } from "node:util";
import { brotliCompressSync, constants, gzipSync } from "node:zlib";

import { ears } from "../harness/run/listen.ts";
import { no3d } from "./no-3d.ts";

const { chromium } = createRequire(new URL("../packages/shell/package.json", import.meta.url))("@playwright/test") as typeof import("../packages/shell/node_modules/@playwright/test/index.js");

const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    to: { type: "string", default: "fight" }, runs: { type: "string", default: "1" }, ms: { type: "string", default: "350" }, kb: { type: "string", default: "130" }, way: { type: "string", default: "regular" },
    reads: { type: "string", default: "4" }, phone: { type: "boolean", default: false }, drawn: { type: "boolean", default: false }, keys: { type: "string" }, film: { type: "string" }, list: { type: "boolean", default: false }, mark: { type: "string", default: "slow" },
  },
});
const TYPES: Readonly<Record<string, string>> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".webm": "audio/webm", ".m4a": "audio/mp4", ".glb": "model/gltf-binary" };
const PRESSED = new Set([".html", ".js", ".css", ".json", ".svg", ".webmanifest"]);

/** Serves a build as the site does; `sum` names its certificate's key to the browser, which keeps no file of a site it doubts. */
async function site(dir: string): Promise<{ readonly url: string; readonly sum: string }> {
  const tmp = mkdtempSync(join(tmpdir(), "slow-key-"));
  execFileSync("openssl", ["req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:prime256v1", "-nodes", "-days", "2", "-subj", "/CN=127.0.0.1", "-addext", "subjectAltName=IP:127.0.0.1", "-keyout", `${tmp}/key`, "-out", `${tmp}/cert`], { stdio: "ignore" });
  const [key, cert] = [readFileSync(`${tmp}/key`, "utf8"), readFileSync(`${tmp}/cert`, "utf8")];
  rmSync(tmp, { recursive: true });
  const packed = new Map<string, Buffer>();
  const server = createSecureServer({ key, cert, allowHTTP1: true }, (q, r) => {
    const rel = decodeURIComponent(new URL(q.url ?? "/", "http://x").pathname).replace(/^\/game\//, "") || "index.html", file = join(dir, rel), ext = extname(file);
    if (q.method === "POST") return void q.resume().on("end", () => r.writeHead(204).end());
    if (!resolve(file).startsWith(dir) || !existsSync(file) || !statSync(file).isFile()) return void r.writeHead(404).end();
    let body = packed.get(file) ?? readFileSync(file);
    if (PRESSED.has(ext) && !packed.has(file)) packed.set(file, (body = ext === ".html" ? gzipSync(body) : brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: 9 } })));
    const range = /^bytes=(\d+)-(\d*)$/.exec(q.headers.range ?? "");
    const head = { "content-type": TYPES[ext] ?? "application/octet-stream", "cache-control": rel.startsWith("assets/") ? "public, max-age=31536000, immutable" : "no-cache", "accept-ranges": "bytes", ...(PRESSED.has(ext) ? { "content-encoding": ext === ".html" ? "gzip" : "br" } : {}) };
    if (range === null) return void r.writeHead(200, { ...head, "content-length": body.length }).end(body);
    const from = Number(range[1]), to = range[2] === "" ? body.length - 1 : Number(range[2]);
    r.writeHead(206, { ...head, "content-range": `bytes ${from}-${to}/${body.length}`, "content-length": to - from + 1 }).end(body.subarray(from, to + 1));
  });
  await new Promise<void>((up) => server.listen(0, "127.0.0.1", up));
  const at = server.address() as { readonly port: number };
  return { url: `https://127.0.0.1:${at.port}/game/`, sum: createHash("sha256").update(new X509Certificate(cert).publicKey.export({ type: "spki", format: "der" })).digest("base64") };
}

type Seen = { readonly at: number; readonly what: string };
type Watch = { said: Seen[]; loud: number[][]; now: { kind: string; hand: boolean; early: boolean; sounds: boolean } };

/** Put into the page before its own code: says when something in sight begins to wait for its picture and when it has it, when letters change their face, and when what stands on the page moves by itself. */
function watch(): void {
  const w: Watch = { said: [], loud: [], now: { kind: "", hand: false, early: true, sounds: false } };
  (window as unknown as { __slow: Watch }).__slow = w;
  const say = (what: string) => void w.said.push({ at: Math.round(performance.now()), what });
  const waits = new Map<string, number>();
  const look = (): void => {
    // The page before the script is a body of its own over the script's.
    const b = [...document.querySelectorAll<HTMLElement>("html > body")].findLast((e) => e.checkVisibility({ visibilityProperty: true }));
    if (b !== undefined) {
      const d = b.dataset, root = document.documentElement;
      const kind = `${d["pageKind"] ?? d["screen"] ?? ""}${document.querySelector('[data-region="intro"]') ? " story" : ""}${document.querySelector('[data-region="prologue"]') ? ` prologue ${document.querySelector<HTMLElement>('[data-region="prologue"]')!.dataset["phase"]}` : ""}`;
      const held = root.hasAttribute("data-waits") || document.querySelector('[data-loading-page], [data-region="prologue"]:is([data-coming], [data-phase="coming"])') !== null;
      const early = document.querySelector("[data-early-title]") !== null;
      if (kind !== w.now.kind) say(`PAGE ${kind}`);
      if (early !== w.now.early) say(early ? "the page before the script" : "the script has the page");
      const hand = document.querySelector('[data-card-zone="hand"], [data-region="hand"] ~ * [data-card-uid], [data-card-uid]') !== null && d["busy"] === "false" && !held && !/story|prologue/.test(kind);
      if (hand && !w.now.hand) say("a hand to play");
      const heard = (window as unknown as { __ear?(): { db: number; past: readonly string[] } }).__ear?.(), sounds = heard !== undefined && (heard.db > -65 || heard.past.length > 0);
      if (heard !== undefined && sounds !== w.now.sounds) say(sounds ? `SOUND (${Math.round(heard.db)} dB${heard.past.length > 0 ? `, ${heard.past.join(", ")}` : ""})` : "SILENCE");
      if (heard !== undefined) (w.loud[Math.floor(performance.now() / 1000)] ??= []).push(heard.db);
      w.now = { kind, hand, early, sounds };
      const now = new Map<string, string>();
      if (held) now.set("the page WAITS", "");
      for (const i of document.images) {
        const r = i.getBoundingClientRect();
        if (r.width * r.height < 300 || r.right < 0 || r.bottom < 0 || r.left > innerWidth || r.top > innerHeight || !i.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
        const from = i.currentSrc || i.src;
        if ((i.complete && i.naturalWidth > 1 && i.dataset["artComing"] === undefined) || from.startsWith("blob:")) continue;
        now.set(`${i.dataset["art"] ?? from.split("/").at(-1)!.slice(0, 40)}`, getComputedStyle(i).backgroundImage === "none" && i.dataset["artComing"] === undefined ? "a HOLE" : /url\("?data:image\/(?!svg)/.test(getComputedStyle(i).backgroundImage) ? "its small copy" : "its stand-in");
      }
      // Harrow's stage counts every texture when it is asked, and here it is asked twelve times a second.
      const probe = d["pageKind"] === undefined ? undefined : (globalThis as { __yardStage?: { probe(): { figures: { id?: string; coming?: boolean }[] } } }).__yardStage?.probe();
      for (const [n, f] of (probe?.figures ?? []).entries()) if (f.coming === true) now.set(`figure ${f.id ?? n}`, "its outline");
      for (const [k, how] of now) if (!waits.has(k)) (waits.set(k, performance.now()), say(`${k}: ${how || "begins"}`));
      for (const [k, from] of waits) if (!now.has(k)) (waits.delete(k), say(`${k}: over after ${((performance.now() - from) / 1000).toFixed(1)} s`));
    }
    setTimeout(look, 80);
  };
  look();
  // A press, and the first thing on the page that changed after it.
  let press: { at: number; on: string } | null = null;
  addEventListener("pointerdown", (e) => {
    const on = (e.target as Element | null)?.closest?.("[data-control], [data-card-uid], [data-region]");
    press = { at: performance.now(), on: on === null || on === undefined ? "nothing" : (on.getAttribute("data-control") ?? on.getAttribute("data-card-uid") ?? on.getAttribute("data-region"))! };
    say(`PRESS on ${press.on}`);
  }, { capture: true });
  new MutationObserver((all) => {
    if (press === null) return;
    const m = all.find((x) => x.type === "childList" || x.attributeName !== "data-early-fill");
    if (m === undefined) return;
    const e = m.target as Element;
    say(`  answered after ${Math.round(performance.now() - press.at)} ms (${m.type === "childList" ? "other things" : m.attributeName} on ${e.getAttribute?.("data-control") ?? e.getAttribute?.("data-region") ?? e.nodeName.toLowerCase()})`);
    press = null;
  }).observe(document, { subtree: true, childList: true, attributes: true });
  document.fonts.addEventListener("loadingdone", (e) => say(`LETTERS now in ${[...new Set((e as FontFaceSetLoadEvent).fontfaces.map((f) => `${f.family} ${f.weight}`))].join(", ")}`));
  new PerformanceObserver((l) => {
    for (const s of l.getEntries() as unknown as { value: number; sources?: { node?: Element | null }[] }[]) if (s.value > 0.002) say(`MOVED ${s.value.toFixed(3)} ${(s.sources ?? []).slice(0, 3).map((x) => { const n = x.node instanceof Element ? x.node : x.node === undefined || x.node === null ? null : (x.node as Node).parentElement; return n === null ? "?" : `${n.tagName.toLowerCase()}${n.getAttribute("data-region") ?? n.getAttribute("data-control") ?? n.className ? `[${String(n.getAttribute("data-region") ?? n.getAttribute("data-control") ?? n.className).slice(0, 30)}]` : ""}`; }).join(" ")}`);
  }).observe({ type: "layout-shift", buffered: true });
  // While its thread works a page answers nobody and moves nothing.
  new PerformanceObserver((l) => {
    for (const t of l.getEntries()) if (t.duration >= 300) say(`the thread STOOD for ${(t.duration / 1000).toFixed(1)} s from ${(t.startTime / 1000).toFixed(2)}`);
  }).observe({ type: "longtask", buffered: true });
}

/** What of a page's test hooks is used here. */
type Hooked = { readonly __yard: { act(key: string): Promise<{ readonly ok: true } | { readonly ok: false; readonly reason: string }>; driveTo(view: string, steps: number): Promise<boolean> } };
const plan = opt.keys === undefined ? null : (JSON.parse(readFileSync(opt.keys, "utf8")) as { readonly runs: readonly { readonly seed: number; readonly keys: readonly string[] }[] }).runs[0]!;

type Got = { readonly url: string; readonly at: number; done: number | null; bytes: number; ended?: string };

async function visit(url: string, sum: string, film: string | null) {
  const kept = mkdtempSync(join(tmpdir(), "slow-"));
  const ctx = await chromium.launchPersistentContext(kept, { channel: existsSync(chromium.executablePath()) ? "chromium" : "chrome", args: ["--autoplay-policy=document-user-activation-required", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--mute-audio", "--disable-gpu-compositing", ...(sum === "" ? [] : [`--ignore-certificate-errors-spki-list=${sum}`])], ...(opt.phone ? { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } }) });
  try {
    const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page), got = new Map<string, Got>(), errors: string[] = [], shots: { at: number; data: string }[] = [];
    await page.addInitScript(watch);
    await page.addInitScript(ears, 8192);
    if (!opt.drawn) await page.addInitScript(no3d);
    // Nobody's run: a page of the site itself sends its record nowhere. (Never by `page.route`: with it the browser keeps no file at all, and asks for each again.)
    await page.addInitScript(() => {
      const send = window.fetch.bind(window), runs = (to: unknown): boolean => /\/runlog|^runlog/.test(to instanceof Request ? to.url : String(to));
      window.fetch = (to, how) => (runs(to) ? Promise.resolve(new Response(null, { status: 204 })) : send(to, how));
      const beacon = navigator.sendBeacon.bind(navigator);
      navigator.sendBeacon = (to, data) => runs(to) || beacon(to, data);
    });
    page.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));
    let zero = 0;
    const secs = (t: number): number => +(t - zero).toFixed(2);
    cdp.on("Network.requestWillBeSent", (e) => { if (/^(data|blob):/.test(e.request.url)) return; if (zero === 0) zero = e.timestamp; got.set(e.requestId, { url: e.request.url.replace(url, "").split("?")[0]! || "the page", at: secs(e.timestamp), done: null, bytes: 0 }); });
    cdp.on("Network.dataReceived", (e) => { const g = got.get(e.requestId); if (g !== undefined) g.bytes += e.encodedDataLength; });
    cdp.on("Network.loadingFinished", (e) => { const g = got.get(e.requestId); if (g !== undefined) { g.done = secs(e.timestamp); g.bytes = Math.max(g.bytes, e.encodedDataLength); } });
    cdp.on("Network.loadingFailed", (e) => { const g = got.get(e.requestId); if (g !== undefined) { g.done = secs(e.timestamp); g.ended = e.canceled === true ? "let go" : e.errorText; } });
    // Two pictures a second, and always the last before nothing moves for a while.
    let wall = 0, last = -1, held: { at: number; data: string } | null = null;
    cdp.on("Page.screencastFrame", (e) => {
      void cdp.send("Page.screencastFrameAck", { sessionId: e.sessionId }).catch(() => {});
      const shot = { at: (e.metadata.timestamp ?? 0) - wall, data: e.data };
      if (wall === 0 || shot.at < 0) return;
      if (held !== null && shot.at - held.at >= 0.45) (shots.push(held), (last = held.at), (held = null));
      if (shot.at - last < 0.45) held = shot;
      else (shots.push(shot), (last = shot.at), (held = null));
    });
    await cdp.send("Network.enable");
    await cdp.send("Network.setBlockedURLs", { urls: ["*/runlog*"] });
    await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: Number(opt.ms), downloadThroughput: Number(opt.kb) * 1024, uploadThroughput: Number(opt.kb) * 1024 });
    if (film !== null) await cdp.send("Page.startScreencast", { format: "jpeg", quality: 55, maxWidth: opt.phone ? 844 : 864, everyNthFrame: 1 });
    wall = Date.now() / 1000;
    const at: Record<string, { s: number; kb: number; files: number; work: number }> = {};
    await cdp.send("Performance.enable");
    /** Seconds the page's own thread has worked: they tell a page that does more from a machine that is shared. */
    const work = async () => +((await cdp.send("Performance.getMetrics")).metrics.find((m) => m.name === "ThreadTime")?.value ?? 0).toFixed(1);
    // To Playwright's own `evaluate` and `waitFor…` a page answers as to a press of its player's, which would wake its sound.
    const ask = async <T, A>(what: (a: A) => T | Promise<T>, a?: A): Promise<T> => {
      const { result, exceptionDetails } = await cdp.send("Runtime.evaluate", { expression: `(${what.toString()})(${JSON.stringify(a) ?? ""})`, awaitPromise: true, returnByValue: true, userGesture: false });
      if (exceptionDetails !== undefined) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      return result.value as T;
    };
    const now = () => ask(() => performance.now() / 1000);
    const mark = async (name: string) => { const s = await now(); at[name] = { s: +s.toFixed(1), kb: Math.round([...got.values()].reduce((n, g) => n + g.bytes, 0) / 1024), files: [...got.values()].filter((g) => g.at <= s).length, work: await work() }; };
    const kind = () => ask(() => (window as unknown as { __slow: Watch }).__slow.now);
    const until = async (what: string, is: (n: Watch["now"]) => boolean, ms = 240_000) => { for (const t = Date.now(); !is(await kind()); await page.waitForTimeout(60)) if (Date.now() - t > ms) throw new Error(`no ${what} after ${ms / 1000} s: ${JSON.stringify(await kind())}`); await mark(what); };
    void page.goto(`${url}?sharp=0.25${/reward|map|second/.test(opt.to) ? `&hooks=1${plan === null ? "" : `&seed=${plan.seed}`}` : ""}`, { waitUntil: "commit" }).catch((e: Error) => errors.push(e.message.split("\n")[0]!));
    const way = `[data-control="${opt.way}"], [data-control="new-${opt.way}"], [data-control="${opt.way === "tutorial" ? "lesson" : opt.way}"]`;
    /** The middle of the first of these that is in sight. */
    const middle = (of: string) => ask((q: string) => {
      const e = [...document.querySelectorAll(q)].find((x) => x.checkVisibility({ visibilityProperty: true }) && x.getBoundingClientRect().width > 0), b = e?.getBoundingClientRect();
      return b === undefined ? null : { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    }, of).catch(() => null);
    const press = async (of: string): Promise<boolean> => {
      const at = await middle(of);
      if (at !== null) await (opt.phone ? page.touchscreen.tap(at.x, at.y) : page.mouse.click(at.x, at.y));
      return at !== null;
    };
    for (const t = Date.now(); (await middle(way)) === null; await page.waitForTimeout(30)) if (Date.now() - t > 120_000) throw new Error("no way into a run came on its title");
    await mark("title drawn");
    await page.waitForTimeout(Number(opt.reads) * 1000);
    try {
      await mark("pressed");
      await press(way);
      if (opt.to === "title") { await until("title gone", (n) => !/title/.test(n.kind)); return { at, got: [...got.values()], errors, said: await said(page), shots }; }
      // The story, read as slowly as asked; one press goes on from each picture.
      let done = false;
      const reading = (async () => { for (; !done; await page.waitForTimeout(100)) {
        const story = await ask(() => { const e = document.querySelector<HTMLElement>('[data-region="intro"], [data-region="prologue"]'); return e === null || e.matches('[data-coming], [data-phase="coming"]') ? null : `${e.dataset["introScreen"] ?? ""}${e.dataset["phase"] ?? ""}${e.dataset["panel"] ?? ""}`; }).catch(() => null);
        if (story === null || done) continue;
        await page.waitForTimeout(Number(opt.reads) * 1000);
        await press('[data-control="intro-continue"]') || (await press('[data-region="prologue"]'));
      } })();
      await until("first hand", (n) => n.hand);
      done = true;
      await reading;
      if (opt.to === "card") {
        // As a player who knows what to do: a second's look, then the first card that can be played, dragged to the middle of the stage or onto a foe.
        await page.waitForTimeout(1000);
        const n = () => ask(() => new Set([...document.querySelectorAll('[data-card-zone="hand"], [data-hand-uid]')].map((e) => e.getAttribute("data-card-uid"))).size);
        for (let tries = 0, had = await n(); tries < 6 && (await n()) >= had; tries++) {
          const card = await ask((k: number) => {
            const all = [...document.querySelectorAll<HTMLElement>('[data-card-zone="hand"], [data-hand-uid]')].filter((e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().top > innerHeight / 2), b = all[k % all.length]?.getBoundingClientRect();
            return b === undefined ? null : { x: b.x + b.width / 2, y: Math.min(b.y + b.height / 2, innerHeight - 12) };
          }, tries);
          const foe = (await middle('[data-enemy-hit], [data-enemy-uid]')) ?? (await ask(() => ({ x: innerWidth * 0.66, y: innerHeight * 0.4 })));
          if (card === null) break;
          // On a phone it is a finger that drags.
          const hold = async (what: "down" | "move" | "up", x: number, y: number) => {
            if (opt.phone) await cdp.send("Input.dispatchTouchEvent", { type: ({ down: "touchStart", move: "touchMove", up: "touchEnd" } as const)[what], touchPoints: what === "up" ? [] : [{ x, y }] });
            else await (what === "move" ? page.mouse.move(x, y) : page.mouse[what]());
          };
          if (!opt.phone) await page.mouse.move(card.x, card.y);
          await hold("down", card.x, card.y);
          for (let i = 1; i <= 8; i++) (await hold("move", card.x + ((foe.x - card.x) * i) / 8, card.y + ((foe.y - card.y) * i) / 8), await page.waitForTimeout(30));
          await hold("up", foe.x, foe.y);
          await page.waitForTimeout(700);
        }
        await mark("first card played");
        await page.waitForTimeout(4000);
      } else if (opt.to !== "fight") {
        const keys = [...(plan?.keys ?? [])];
        /** Plays on to a page of this kind: a key every two seconds and what it plays, as somebody would who knows the game; with no plan the page's own hook chooses each. */
        const playTo = async (view: string, there: RegExp) => {
          for (let left = 400; left > 0 && (plan === null || keys.length > 0) && !there.test((await kind()).kind); left--) {
            if (plan === null) await ask((v: string) => (window as unknown as Hooked).__yard.driveTo(v, 1), view);
            else {
              const took = await ask((k: string) => (window as unknown as Hooked).__yard.act(k), keys.shift()!);
              if (!took.ok) throw new Error(`the page refused a key: ${took.reason}`);
            }
            await page.waitForTimeout(2000);
          }
        };
        await playTo("reward", /^reward/);
        await until("first reward", (n) => /^reward/.test(n.kind), 5000);
        await page.waitForTimeout(4000);
        if (opt.to !== "reward") {
          await playTo("board", /^(run|board)/);
          await until("first map", (n) => /^(run|board)/.test(n.kind), 5000);
          await page.waitForTimeout(4000);
          if (opt.to === "second") {
            // By the shop, where it is open that day.
            await playTo("fence", /^(fence|fight|encounter)/);
            await playTo("encounter", /^(fight|encounter)/);
            await until("second hand", (n) => /^(fight|encounter)/.test(n.kind) && n.hand, 30_000);
            await page.waitForTimeout(3000);
          }
        }
      } else await page.waitForTimeout(3000);
    } catch (e) { errors.push(`STOPPED: ${(e as Error).message.split("\n")[0]}`); }
    return { at, got: [...got.values()], errors, said: await said(page), shots };
  } finally {
    await ctx.close();
    rmSync(kept, { recursive: true, force: true });
  }
}
const said = (page: { evaluate<T>(f: () => T): Promise<T> }): Promise<Seen[]> =>
  page.evaluate(() => {
    const { said, loud } = (window as unknown as { __slow: Watch }).__slow;
    return [...said, { at: 0, what: `LOUDEST in each second, dB: ${Array.from(loud, (all) => { const most = Math.max(-120, ...(all ?? [])); return most <= -90 ? "-" : Math.round(most); }).join(" ")}` }];
  }).catch(() => []);

/** The pictures of a visit on sheets of 24, each with its second. */
async function sheets(shots: readonly { at: number; data: string }[], to: string): Promise<void> {
  const b = await chromium.launch({ channel: existsSync(chromium.executablePath()) ? "chromium" : "chrome" });
  const page = await b.newPage({ viewport: { width: 1740, height: 900 } });
  const some = shots.filter((s, i) => i === 0 || s.data !== shots[i - 1]!.data);
  for (let n = 0; n * 24 < some.length; n++) {
    await page.setContent(`<body style="margin:0;background:#222;color:#fff;font:13px sans-serif;display:grid;grid-template-columns:repeat(4,1fr);gap:4px">${some.slice(n * 24, n * 24 + 24).map((s) => `<div>${s.at.toFixed(2)} s<img style="width:100%;display:block" src="data:image/jpeg;base64,${s.data}"></div>`).join("")}`);
    await page.screenshot({ path: `${to}-${n + 1}.jpg`, type: "jpeg", quality: 70, fullPage: true });
  }
  await b.close();
}

const from = positionals[0] ?? "", served = /^https?:/.test(from) ? { url: from.replace(/\/?$/, "/"), sum: "" } : await site(resolve(from));
for (let i = 1; i <= Number(opt.runs); i++) {
  const v = await visit(served.url, served.sum, opt.film ?? null);
  console.log(`${opt.mark} ${i}: ${Object.entries(v.at).map(([k, a]) => `${k} ${a.s} s, ${a.kb} KB in ${a.files} files, ${a.work} s of work`).join(" | ")}${v.errors.length > 0 ? ` | ERRORS ${v.errors.join(" / ")}` : ""}`);
  if (opt.list) {
    for (const g of v.got) console.log(`  ${g.at.toFixed(2).padStart(7)} ${(g.done ?? NaN).toFixed(2).padStart(7)} ${(g.bytes / 1024).toFixed(1).padStart(7)} KB ${g.ended === undefined ? "" : `[${g.ended}] `}${g.url}`);
    for (const s of v.said) console.log(`  ${(s.at / 1000).toFixed(2).padStart(7)}  ${s.what}`);
  }
  if (opt.film !== undefined) { mkdirSync(opt.film, { recursive: true }); await sheets(v.shots, join(opt.film, `${opt.mark}-${i}`)); writeFileSync(join(opt.film, `${opt.mark}-${i}.json`), JSON.stringify({ at: v.at, got: v.got, said: v.said, errors: v.errors })); }
}
process.exit(0);
