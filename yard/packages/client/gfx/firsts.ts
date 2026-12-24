// What a thing costs the page the first time it is done, beside the second time, on a page opened anew for each. The browser's
// own trace says it in the processor's time, which holds on a full machine and without a graphics card: the longest single
// task (a frame that stands), scripts, styles, layout, paint, what is compiled, decoded and collected, and which of the
// game's functions it went into. Beside it what is made: files fetched, faces, sounds drawn, the programs, pictures and
// buffers handed to the graphics card, and how many numbers one curve of a sound was given in.
//
//   node packages/client/gfx/firsts.ts [names …] [--dist <folder>] [--out <folder>] [--sharp 0.1] [--port 9947] [--top 8]
//                                      [--rest 5000] [--pressed] [--all] [--keep]
//
// A name is one of ACTS below (`--list` prints them); none: all of them. `--rest`: how long the page lies still before each
// (ms). `--pressed`: something was pressed long before, so the first press is not the one read. `--all`: every part of it, not only
// what is slower the first time. `--keep`: the traces stay in the out folder.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { SourceMap } from "node:module";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import type { Browser, Page } from "@playwright/test";
import { chromium } from "@playwright/test";
import { dragPlay } from "../e2e/drag-play.ts";
import { serve } from "./serve.ts";

const { values: opt, positionals } = parseArgs({
  allowPositionals: true,
  options: { dist: { type: "string" }, out: { type: "string", default: "/tmp/firsts" }, sharp: { type: "string", default: "0.1" }, port: { type: "string", default: "9947" }, top: { type: "string", default: "8" }, rest: { type: "string", default: "5000" }, pressed: { type: "boolean", default: false }, all: { type: "boolean", default: false }, keep: { type: "boolean", default: false }, list: { type: "boolean", default: false } },
});
mkdirSync(opt.out, { recursive: true });

type Spec = Readonly<Record<string, unknown>>;
type Part = (name: string, go: () => Promise<unknown>, after?: number) => Promise<void>;
/** `go`: done once on the page `spec` opens, and once more on the same opened again; `part` is a stretch of it, read by itself until `after` ms past its end. */
type Act = { readonly spec: Spec; readonly go: (p: Page, part: Part, time: number) => Promise<void> };

const VAULT: Spec = { firstTurn: "sorkins_vault", day: 12, seed: 1, hard: true };
/** A hand of nothing but these. */
const dealt = (...cards: readonly string[]): Spec => ({ firstTurn: "the_undertaker", day: 8, seed: 1, cards: Array.from({ length: 60 }, (_, i) => cards[i % cards.length]) });

type Seen = { readonly hand: readonly { readonly uid: number; readonly card: string }[]; readonly legal: readonly string[] };
const seen = (p: Page): Promise<Seen> => p.evaluate(() => { const o = (window as any).__yard.observation(); return { hand: o.screen.hand.map((h: any) => ({ uid: h.uid, card: h.card })), legal: o.legal.map((l: any) => l.key) }; });
const middle = async (p: Page, of: string): Promise<{ readonly x: number; readonly y: number }> => {
  const b = await p.locator(of).first().boundingBox();
  if (b === null) throw new Error(`${of} is not on the page`);
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};

/** One card taken up, carried round for a while and let go where it lay. */
const lift = (nth: (time: number) => number): Act["go"] => async (p, part, time) => {
  const { hand } = await seen(p), of = `[data-select="${hand[nth(time)]!.uid}"]`, at = await middle(p, of);
  await part("point", () => p.mouse.move(at.x, at.y, { steps: 3 }), 300);
  await part("press", () => p.mouse.down());
  await part("lift", () => p.mouse.move(at.x + 14, at.y - 14, { steps: 2 }));
  await part("carry", async () => {
    for (let i = 0; i < 24; i++) await p.mouse.move(at.x + 14 + 260 * Math.sin(i / 4), at.y - 14 - 26 * i);
    for (let i = 0; i < 12; i++) await p.mouse.move(at.x + 260 * Math.sin((24 - 2 * i) / 4), at.y - 26 * (24 - 2 * i));
    await p.mouse.move(at.x, at.y, { steps: 2 });
  });
  await part("let go", () => p.mouse.up(), 400);
};

/** A card of the hand played by a drag: on the first man where it is aimed, else in the room. */
const play = (card: string): Act => ({
  spec: dealt(card),
  go: async (p, part) => {
    const { hand, legal } = await seen(p), uid = hand.find((h) => h.card === card)?.uid;
    if (uid === undefined) throw new Error(`no ${card} in ${hand.map((h) => h.card).join()}`);
    const key = legal.find((k) => new RegExp(`^play:${uid}\\b`).test(k)) ?? "", at = />(\d+)/.exec(key)?.[1];
    await part("played", () => dragPlay(p, uid, at === undefined ? null : Number(at)), 2600);
  },
});
const press = (of: string, after = 1200): Act["go"] => async (p, part) => {
  const at = await middle(p, of);
  await part("point", () => p.mouse.move(at.x, at.y, { steps: 2 }), 500);
  await part("press", () => p.mouse.click(at.x, at.y), after);
  await part("shut", () => p.keyboard.press("Escape"), 600);
};
const point = (of: string): Act["go"] => async (p, part) => {
  const at = await middle(p, of);
  await part("point", () => p.mouse.move(at.x, at.y, { steps: 3 }), 900);
};
const endTurn = (p: Page) => p.locator("[data-region=end-turn] [data-move-on=end-turn]").first().click();

const ACTS: Readonly<Record<string, Act>> = {
  lift: { spec: VAULT, go: lift(() => 1) },
  "lift another": { spec: VAULT, go: lift((time) => 1 + time) },
  ...Object.fromEntries(["jab", "haymaker", "low_blow", "duck", "snoop", "sweet_talk", "shot_of_rye"].map((c) => [`play ${c}`, play(c)])),
  aim: {
    spec: dealt("jab"),
    go: async (p, part) => {
      const { hand } = await seen(p), at = await middle(p, `[data-select="${hand[1]!.uid}"]`), man = await middle(p, "[data-enemy-hit]");
      await part("raise", () => p.mouse.click(at.x, at.y), 500);
      await part("aim", () => p.mouse.move(man.x, man.y, { steps: 10 }), 400);
    },
  },
  spend: {
    spec: dealt("snoop"),
    go: async (p, part) => {
      const { hand } = await seen(p), at = await middle(p, `[data-select="${hand[0]!.uid}"]`), slot = await middle(p, "[data-region=clip]");
      await part("spend", async () => { await p.mouse.move(at.x, at.y); await p.mouse.down(); await p.mouse.move(slot.x, slot.y, { steps: 8 }); await p.mouse.up(); }, 700);
      await p.evaluate((uid) => (window as any).__yard.stage([uid]), hand[1]!.uid);
      await part("step filled, their swing", () => endTurn(p), 5000);
    },
  },
  swing: { spec: VAULT, go: async (p, part) => part("their swing", () => endTurn(p), 5000) },
  "words of a card": { spec: VAULT, go: point("[data-select] [data-term]") },
  "words of a man's move": { spec: VAULT, go: point("[data-intent-of]") },
  "words of a step": { spec: VAULT, go: point("[data-step-key]") },
  "the draw pile": { spec: VAULT, go: press("[data-pile=draw]") },
  deck: { spec: VAULT, go: press("[data-control=deck]") },
  map: { spec: VAULT, go: press("[data-control=map]") },
  wiki: { spec: VAULT, go: press("[data-control=rules]") },
  casebook: { spec: VAULT, go: press("[data-control=casebook]") },
  settings: { spec: VAULT, go: press("[data-control=settings]") },
  "the page after a case": {
    spec: { ...dealt("jab"), oneBlow: true },
    go: async (p, part) => {
      const { hand } = await seen(p), man = Number(await p.locator("[data-enemy-uid]").first().getAttribute("data-enemy-uid"));
      await part("won", () => dragPlay(p, hand[0]!.uid, man), 6500);
    },
  },
  // The act's boss is beaten: what he leaves is left lying, and the pictures between two acts begin.
  film: {
    spec: { seam: { act: 2 } },
    go: async (p, part) => {
      // The relics first, then the card if one is offered behind them.
      for (const what of ["left", "left, the second"]) {
        if ((await p.locator("[data-move-on=skip]").count()) === 0) break;
        const at = await middle(p, "[data-move-on=skip]");
        await part(what, () => p.mouse.click(at.x, at.y), 3500);
      }
      // His close stands until it is pressed; the pictures come after it.
      await part("his close", () => p.waitForSelector("[data-region=close][data-typed=done]", { timeout: 20_000 }), 300);
      await part("film", async () => { await p.click("[data-region=close]"); await p.waitForSelector("[data-region=cutscene]", { timeout: 20_000 }); }, 3000);
    },
  },
};

type Ev = { readonly name: string; readonly cat: string; readonly ph: string; readonly pid: number; readonly tid: number; readonly ts: number; readonly dur?: number; readonly tdur?: number; readonly id?: string; readonly args: Record<string, any> };

const KINDS: readonly (readonly [string, RegExp])[] = [
  ["script compiled", /^v8\.(compile|parse)|^V8\.Compile|^v8\.produce/],
  ["module evaluated", /^(EvaluateScript|v8\.evaluateModule|v8\.run)$/],
  ["script", /^(EventDispatch|FunctionCall|FireAnimationFrame|TimerFire|RunMicrotasks|FireIdleCallback|EventTiming)$/],
  ["garbage", /GC/],
  ["style", /^(UpdateLayoutTree|RecalculateStyles|ParseAuthorStyleSheet|ScheduleStyleRecalculation)$/],
  ["layout", /^(Layout|HitTest|IntersectionObserverController::computeIntersections)$/],
  ["paint", /^(PrePaint|Paint|Layerize|Commit|UpdateLayer|UpdateLayerTree|CompositeLayers)$/],
  ["decode", /Decode/],
];
const kindOf = (name: string): string | null => KINDS.find(([, re]) => re.test(name))?.[0] ?? null;

type Read = { readonly kinds: Record<string, number>; readonly total: number; readonly longest: number; readonly tasks: readonly number[]; readonly fns: readonly (readonly [string, number])[]; readonly beside: Record<string, number> };

/** The page's own thread between two moments, in ms of the processor's time, each thing without what was done inside it. */
function read(all: readonly Ev[], from: number, to: number): Read {
  const page = all.find((e) => e.name.startsWith("w:"))!.pid;
  const main = all.find((e) => e.name === "thread_name" && e.pid === page && e.args["name"] === "CrRendererMain")!;
  const mine = all.filter((e) => e.ph === "X" && e.pid === main.pid && e.tid === main.tid && e.ts >= from && e.ts < to).sort((a, b) => a.ts - b.ts || (b.dur ?? 0) - (a.dur ?? 0));
  const kinds: Record<string, number> = {};
  const stack: { readonly end: number; readonly kind: string | null }[] = [];
  const tasks: number[] = [];
  let total = 0;
  for (const e of mine) {
    while (stack.length > 0 && stack.at(-1)!.end <= e.ts) stack.pop();
    const cost = (e.tdur ?? e.dur ?? 0) / 1000;
    if (e.name === "RunTask" || e.name === "ThreadControllerImpl::RunTask") {
      if (stack.length === 0) { tasks.push(cost); total += cost; }
    }
    const kind = kindOf(e.name);
    if (kind !== null) {
      kinds[kind] = (kinds[kind] ?? 0) + cost;
      const over = stack.findLast((s) => s.kind !== null);
      if (over !== undefined) kinds[over.kind!]! -= cost;
    }
    stack.push({ end: e.ts + (e.dur ?? 0), kind });
  }
  // The other threads of the page and of the graphics process, by name.
  const names = new Map(all.filter((e) => e.name === "thread_name").map((e) => [`${e.pid}.${e.tid}`, String(e.args["name"])]));
  const beside: Record<string, number> = {};
  for (const e of all) {
    if (e.ph !== "X" || e.ts < from || e.ts >= to || (e.pid === main.pid && e.tid === main.tid)) continue;
    const what = /Decode/.test(e.name) ? "decode" : e.name === "RasterTask" ? "raster" : null;
    if (what !== null) beside[what] = (beside[what] ?? 0) + (e.tdur ?? e.dur ?? 0) / 1000;
    if ((e.name === "RunTask" || e.name === "ThreadControllerImpl::RunTask") && /GpuMain|Audio|OfflineAudio/.test(names.get(`${e.pid}.${e.tid}`) ?? "")) { const n = names.get(`${e.pid}.${e.tid}`)!; beside[n] = (beside[n] ?? 0) + (e.tdur ?? e.dur ?? 0) / 1000; }
  }
  return { kinds, total, longest: Math.max(0, ...tasks), tasks: tasks.filter((t) => t > 8).sort((a, b) => b - a).slice(0, 5), fns: functions(all, main.pid, from, to), beside };
}

const dist = opt.dist ?? fileURLToPath(new URL("../dist", import.meta.url));
const maps = new Map<string, SourceMap | null>();
/** Where a function of a built script stands in the source: its file and line. */
function source(url: string, line: number, column: number): string {
  const file = url.split("/").pop()!.split("?")[0]!;
  let map = maps.get(file);
  if (map === undefined) {
    const at = `${dist}/assets/${file}.map`;
    maps.set(file, (map = existsSync(at) ? new SourceMap(JSON.parse(readFileSync(at, "utf8"))) : null));
  }
  // A place that no source has (what the bundler wrote itself) is an entry without one.
  const e = map?.findEntry(line, column) as { readonly originalSource?: string; readonly originalLine?: number } | undefined;
  return e?.originalSource === undefined ? `${file}:${line + 1}:${column + 1}` : `${e.originalSource.replace(/^(\.\.\/)+/, "").replace(/^.*node_modules\//, "~")}:${(e.originalLine ?? 0) + 1}`;
}

/** The functions the profile found the page in, each with all it called, ms. */
function functions(all: readonly Ev[], pid: number, from: number, to: number): readonly (readonly [string, number])[] {
  const chunks = all.filter((e) => e.pid === pid && (e.name === "Profile" || e.name === "ProfileChunk")).sort((a, b) => a.ts - b.ts);
  const nodes = new Map<string, { readonly fn: string; readonly up: string | null }>();
  const inside = new Map<string, number>();
  const clock = new Map<string, number>();
  for (const c of chunks) {
    const id = c.id ?? "", d = c.args["data"] ?? {};
    if (c.name === "Profile") { clock.set(id, d.startTime ?? c.ts); continue; }
    for (const n of d.cpuProfile?.nodes ?? []) nodes.set(`${id}.${n.id}`, { fn: n.callFrame.url ? source(n.callFrame.url, n.callFrame.lineNumber, n.callFrame.columnNumber) : `(${n.callFrame.functionName})`, up: n.parent === undefined ? null : `${id}.${n.parent}` });
    const samples: number[] = d.cpuProfile?.samples ?? [], deltas: number[] = d.timeDeltas ?? [];
    let t = clock.get(id) ?? 0;
    samples.forEach((s, i) => {
      t += deltas[i] ?? 0;
      if (t < from || t >= to) return;
      const spent = (deltas[i + 1] ?? deltas[i] ?? 0) / 1000;
      const seen = new Set<string>();
      for (let at: string | null = `${id}.${s}`; at !== null; at = nodes.get(at)?.up ?? null) {
        const fn = nodes.get(at)?.fn;
        if (fn === undefined || seen.has(fn)) continue;
        seen.add(fn);
        inside.set(fn, (inside.get(fn) ?? 0) + spent);
      }
    });
    clock.set(id, t);
  }
  return [...inside].filter(([fn]) => !/^\(+(root|program|idle)\)+|^~/.test(fn)).sort((a, b) => b[1] - a[1]);
}

/** Counted in the page: what is made or asked for, by name. */
const COUNTS = (): void => {
  const made: Record<string, number> = {};
  const w = window as unknown as { __made: typeof made };
  w.__made = made;
  const add = (what: string) => void (made[what] = (made[what] ?? 0) + 1);
  const spy = (of: any, name: string, what: string) => {
    const was = of?.prototype?.[name];
    if (typeof was === "function") of.prototype[name] = function (this: unknown, ...a: unknown[]) { add(what); return was.apply(this, a); };
  };
  for (const gl of [(window as any).WebGL2RenderingContext, (window as any).WebGLRenderingContext]) { spy(gl, "linkProgram", "programs"); spy(gl, "texImage2D", "pictures to the card"); spy(gl, "texStorage2D", "pictures to the card"); spy(gl, "bufferData", "buffers to the card"); }
  const Offline = (window as any).OfflineAudioContext;
  spy(Offline, "startRendering", "sounds drawn");
  const Audio_ = (window as any).AudioContext;
  if (Audio_) (window as any).AudioContext = class extends Audio_ { constructor(...a: unknown[]) { super(...a); add("audio contexts"); } };
  spy((window as any).BaseAudioContext, "decodeAudioData", "sounds decoded");
  const Param = (window as any).AudioParam?.prototype, curve = Param?.setValueCurveAtTime;
  if (curve) Param.setValueCurveAtTime = function (this: unknown, c: Float32Array, ...a: unknown[]) { made["longest curve"] = Math.max(made["longest curve"] ?? 0, c.length); return curve.call(this, c, ...a); };
  new PerformanceObserver((l) => { for (const e of l.getEntries()) add(`fetched ${e.name.split("/").pop()!.split("?")[0]!.replace(/-[\w-]{8}\./, ".")}`); }).observe({ type: "resource", buffered: false });
  document.fonts?.addEventListener("loadingdone", (e) => { for (const f of (e as any).fontfaces) add(`face ${f.family} ${f.weight} ${f.style}`); });
};

const NOTED = ["-*", "toplevel", "devtools.timeline", "disabled-by-default-devtools.timeline", "blink.user_timing", "v8", "v8.execute", "disabled-by-default-v8.cpu_profiler", "disabled-by-default-v8.compile"];
const n = (x: number) => x.toFixed(1).padStart(7);

async function one(b: Browser, base: string, name: string, act: Act): Promise<void> {
  const ctx = await b.newContext({ viewport: { width: 1728, height: 934 } });
  const began = performance.now(), p = await ctx.newPage(), errs: string[] = [], file = `${opt.out}/${name.replace(/\W+/g, "-")}`;
  p.on("pageerror", (e) => errs.push(e.message.slice(0, 200)));
  await p.addInitScript(COUNTS);
  await p.goto(`${base}index.html?hooks=1&sharp=${opt.sharp}`);
  await p.waitForFunction(() => (window as any).__yard?.load, null, { timeout: 80_000 });
  await p.evaluate(() => (window as any).__yard.ready());
  if (opt.pressed) {
    await p.mouse.click(4, 4);
    await p.waitForFunction(() => { const s = (window as any).__yardAudio.state(); return s.loaded > 150; }, null, { timeout: 60_000 }).catch(() => console.log("the sounds were not all drawn within a minute"));
  }
  const times: { readonly parts: string[]; readonly read: Map<string, Read>; readonly made: Map<string, Record<string, number>> }[] = [];
  for (const time of [0, 1]) {
    await p.mouse.move(4, 4);
    await p.evaluate((s) => (window as any).__yard.load(s), act.spec);
    await p.evaluate(() => Promise.race([(window as any).__yard.settled(), new Promise((r) => setTimeout(r, 20_000))]));
    await p.waitForTimeout(Number(opt.rest));
    const parts: string[] = [], made = new Map<string, Record<string, number>>();
    await b.startTracing(p, { categories: NOTED });
    const part: Part = async (what, go, after = 0) => {
      parts.push(what);
      const count = (end: string): Promise<Record<string, number>> => p.evaluate((k) => (performance.mark(k), { ...(window as any).__made }), `w:${what}:${end}`);
      const before = await count("from");
      await go();
      if (after > 0) await p.waitForTimeout(after);
      // What it began is done when two frames have come after it.
      await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0)))));
      const now = await count("to");
      made.set(what, Object.fromEntries(Object.entries(now).map(([k, x]) => [k, k === "longest curve" ? x : x - (before[k] ?? 0)] as const).filter(([, x]) => x > 0)));
    };
    try {
      await act.go(p, part, time);
    } catch (e) {
      errs.push(String(e).slice(0, 300));
    }
    const raw = await b.stopTracing();
    await p.screenshot({ path: `${file}-${time + 1}.png` });
    if (opt.keep) writeFileSync(`${file}-${time + 1}.trace.json`, raw);
    const all = (JSON.parse(raw.toString()) as { traceEvents: Ev[] }).traceEvents;
    const mark = (what: string, end: string) => all.find((e) => e.name === `w:${what}:${end}`)?.ts;
    times.push({ parts, made, read: new Map(parts.flatMap((what) => { const [from, to] = [mark(what, "from"), mark(what, "to")]; return from === undefined || to === undefined ? [] : [[what, read(all, from, to)] as const]; })) });
  }
  console.log(`\n== ${name} (${Math.round((performance.now() - began) / 1000)} s)${errs.length > 0 ? `  ERRORS ${errs.join(" | ")}` : ""}`);
  const [one, two] = times as [(typeof times)[0], (typeof times)[0]];
  for (const what of one.parts) {
    const first = one.read.get(what), second = two.read.get(what);
    if (first === undefined || second === undefined) continue;
    console.log(`${what.padEnd(12)} longest task ${n(first.longest)} /${n(second.longest)}   all of it ${n(first.total)} /${n(second.total)} ms   tasks over 8: ${first.tasks.map((x) => x.toFixed(0)).join(" ")} / ${second.tasks.map((x) => x.toFixed(0)).join(" ")}`);
    if (!opt.all && first.longest - second.longest < 12 && first.total - second.total < 60) continue;
    const both = (a: Record<string, number>, c: Record<string, number>, least: number) => [...new Set([...Object.keys(a), ...Object.keys(c)])].filter((k) => Math.abs((a[k] ?? 0) - (c[k] ?? 0)) > least).map((k) => `${k} ${(a[k] ?? 0).toFixed(0)}/${(c[k] ?? 0).toFixed(0)}`).join(", ");
    console.log(`             ${both(first.kinds, second.kinds, 3)}   beside: ${both(first.beside, second.beside, 5)}`);
    const made = both(one.made.get(what) ?? {}, two.made.get(what) ?? {}, 0);
    if (made !== "") console.log(`             made: ${made.slice(0, 700)}`);
    const later = new Map(second.fns);
    for (const [fn, ms] of first.fns.map(([f, x]) => [f, x, x - (later.get(f) ?? 0)] as const).filter(([, , more]) => more > 5).sort((a, c) => c[2] - a[2]).slice(0, Number(opt.top))) console.log(`             ${n(ms)} /${n(later.get(fn) ?? 0)}  ${fn}`);
  }
  await ctx.close();
}

if (opt.list) {
  console.log(Object.keys(ACTS).join("\n"));
  process.exit(0);
}
const s = await serve(Number(opt.port), opt.dist);
const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--mute-audio"] });
for (const name of positionals.length > 0 ? positionals : Object.keys(ACTS)) await one(b, s.url, name, ACTS[name]!).catch((e: unknown) => console.log(`\n== ${name} FAILED ${String(e).slice(0, 400)}`));
await b.close();
s.close();
