// `pnpm yard look`: a browser that stays open between commands, on a game's page, and takes a player's orders one line at
// a time: what to press, what to drag where. After each it says what it did and which words came and went, and after the
// last of a command it gives a picture of the page.
//
//   pnpm yard look --game ID [--at URL] [--tree DIR] [ORDER]...    opens it (or goes on with the one open), then the orders;
//                                                                  the build is made first where it is older than the checkout
//   pnpm yard look ORDER                                           one more, on the browser that is open
//   pnpm yard look --game ID --drawn ...                           opens it with its 3D drawn, however slow this machine is at
//                                                                  it: for whoever judges what a person sees
//   pnpm yard look -                                               orders from the input, a line each
//   pnpm yard look --game ID --once ORDER...                       opens one of its own, takes the orders, and closes it
//
//   state <card>[+] [on <fight>]    that card in the hand of a fight, with energy to pay; `+` the upgraded one
//   state <file.json> | <frame id> | start    a saved state, one of the page's own frames, or the title
//   run [<words> | <number> | next | seed <n>]    a moment of a run played there by the rules (moments.ts): `act 3`,
//                                   `act 2 shop`, `boss turn 2`, `last fight`; alone, or with a seed, that run's moments;
//                                   or a file that moments.ts wrote one to
//   press <words or card>           also `press table`, `press foe 1`, `press 640,400`; `press DONE #2`, the second that says so
//   hover <word or card>            the same places, and one word inside a card, for what its tooltip says
//   drag <card> to <place>          `table` (open ground), `hand`, `foe 2`, a place by its words, or `640,400`
//   key <key>                       e, Escape, 1, Enter ...
//   wait                            until the page stands still, where what an order set off still plays
//   picture [file.png]              where the picture is
//   said                            what is on the page in words, and where: only what is drawn, never what the rules allow.
//                                   Foes are `foe 1`, `foe 2` from left to right, other places a card goes `place 1` ...
//   logged                          every warning, error and missing file of the page since it was opened, a line each
//   close                           closes the browser; it closes itself after half an hour without an order
//
// A player who is to judge a page by its screen can be handed this and nothing else.

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, openSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { reasonOf } from "../harness/run/reason.ts";
import { launch } from "../packages/client/gfx/browser.ts";
import { readManifest } from "../packages/core/node/manifest.ts";
import { holding } from "../packages/shell/gfx/holding.ts";
import { serve } from "../packages/shell/gfx/serve.ts";
import type { Point, Said, TouchPage } from "../packages/shell/gfx/touch-page.ts";
import { graphicsOf } from "./client.ts";
import { changedSince, changesSaid, gameFolder, nowBuilt } from "./now-built.ts";
import { type Moment, Runs, type Walked, readFound, runsOf } from "./moments.ts";
import { PageDied, hooked } from "./page-up.ts";
import { needClient } from "./steps.ts";
import { no3d } from "./no-3d.ts";
import { CACHE, type Fight, type Frame, UP_MS, baseTier, cardNamed, drawsSlowly, fightsOf, framesOf, hasEnergy, landed, loadSave, openPage, plainFight, poolOf, withCards } from "./touch-state.ts";
import { type Page, type Win, kindOf } from "./whole.ts";

const IDLE_MS = 30 * 60_000;
const VERBS = ["run", "state", "press", "hover", "drag", "key", "wait", "picture", "said", "logged", "close"];
/** What is said of drawing on a machine without a graphics card, by the browser and to a WebGL that draws nothing (no-3d.ts). */
const NO_CARD = /GPU stall|GL Driver|software WebGL|WebGLRenderer: \S+ extension not supported/i;

/** `since`: when the browser was opened, on the build as it was then. */
type Open = { readonly game: string; readonly port: number; readonly pid: number; readonly at: string | null; readonly drawn: boolean; readonly since: number };
const doorOf = (game: string): string => join(CACHE, game, "look.json");
const alive = (o: Open): boolean => {
  try {
    process.kill(o.pid, 0);
    return true;
  } catch {
    return false;
  }
};
const readDoor = (file: string): Open | null => {
  if (!existsSync(file)) return null;
  const o = JSON.parse(readFileSync(file, "utf8")) as Open;
  return alive(o) ? o : (rmSync(file), null);
};
const openNow = (): readonly Open[] => (existsSync(CACHE) ? readdirSync(CACHE).flatMap((g) => readDoor(doorOf(g)) ?? []) : []);

/** A run's moments, a line each, a fight's later turns told with its first. */
function listOf(all: readonly Moment[]): string {
  const of = (x: Moment): readonly [string, number] => ((t) => (t === null ? [x.name, 0] : [t[1]!, Number(t[2])]))(/^(.*) turn (\d+)$/.exec(x.name));
  const rows: { n: number; name: string; to: number; turns: number }[] = [];
  for (const x of all) {
    const [name, turn] = of(x);
    const last = rows.at(-1);
    if (turn > 1 && last?.name === name) Object.assign(last, { to: x.n, turns: turn });
    else rows.push({ n: x.n, name, to: x.n, turns: turn });
  }
  return rows.map((r) => `${String(r.n).padStart(4)}  ${r.name}${r.turns > 1 ? `, ${r.turns} turns (to ${r.to})` : ""}`).join("\n");
}

/** The orders in a command's words: each word an order of its own when the first is a whole order, else all of them one. */
export function ordersIn(words: readonly string[]): readonly string[] {
  if (words.length === 0) return [];
  const first = words[0]!;
  return /\s/.test(first) || ["picture", "said", "logged", "wait", "close"].includes(first) ? words : [words.join(" ")];
}

const TABLE = /^(?:the )?(?:open )?(?:table|ground)$/i;
const POINT = /^(\d+)\s*,\s*(\d+)$/;

/** Splits `drag <card> to <place>`: at the last ` to `, for a card may have one in its name. */
export function dragOf(rest: string): { readonly card: string; readonly place: string } | null {
  const i = rest.lastIndexOf(" to ");
  return i <= 0 ? null : { card: rest.slice(0, i).trim(), place: rest.slice(i + 4).trim() };
}

/** The words that came and went between two readings of a page, a few of each. */
export function wentAndCame(before: readonly string[], after: readonly string[]): string {
  const less = (all: readonly string[], those: readonly string[]): readonly string[] => {
    const left = [...those];
    return all.filter((x) => ((i) => i < 0 || (left.splice(i, 1), false))(left.indexOf(x)));
  };
  const few = (xs: readonly string[]): string => `${xs.slice(0, FEW).map((x) => (x.length > 70 ? `${x.slice(0, 67)}...` : x)).join(" | ")}${xs.length > FEW ? ` | and ${xs.length - FEW} more` : ""}`;
  const [gone, come] = [less(before, after), less(after, before)];
  return gone.length + come.length === 0 ? "no words on the page changed" : [...(come.length === 0 ? [] : [`now: ${few(come)}`]), ...(gone.length === 0 ? [] : [`gone: ${few(gone)}`])].join("\n");
}
const FEW = 8;

type Setup = { readonly game: string; readonly at: string | null; readonly tree: string | null; /** Its 3D is drawn, however slowly. */ readonly drawn: boolean };

/** The browser held open, and how it takes an order. */
async function open(o: Setup): Promise<{ order(line: string, more: boolean): Promise<string>; close(): Promise<void> }> {
  const m = readManifest(o.game);
  const client = needClient(m, "look");
  const dist = graphicsOf(m, client).dist;
  const server = o.at === null ? await serve(0, dist) : null;
  const url = o.at ?? server!.url;
  // Not in the machine's browser slot: it stands open for long, mostly still, and every loop would wait on it.
  const browser = await launch();
  const slow = await drawsSlowly(browser);
  // Drawn on the processor, a page that is one 3D scene takes seconds a frame and no press lands.
  let flat = slow && !o.drawn && m.rules === "own";
  const logged = new Set<string>();
  const made = (p: Page): void => {
    p.on("pageerror", (e) => logged.add(`page error: ${e.message.split("\n")[0]}`));
    p.on("console", (m) => ["warning", "error"].includes(m.type()) && !m.text().startsWith("Failed to load resource") && !(slow && NO_CARD.test(m.text())) && logged.add(`${m.type()}: ${m.text().split("\n")[0]!.slice(0, 300)}`));
    p.on("response", (r) => r.status() >= 400 && logged.add(`missing file: ${decodeURIComponent(new URL(r.url()).pathname)} (${r.status()})`));
  };
  const close = async (): Promise<void> => (server?.close(), await browser.close());
  /** A page that does not come up leaves no browser behind. */
  const orClose = <R>(p: Promise<R>): Promise<R> => p.catch(async (x: unknown) => (await close(), Promise.reject(x)));
  let page = await orClose(openPage(browser, url, { held: false, flat, made }));
  const shots = join(CACHE, m.id, "look");
  rmSync(shots, { recursive: true, force: true });
  mkdirSync(shots, { recursive: true });
  let n = 0;
  let scout: Promise<{ readonly frames: readonly Frame[]; readonly plain: Fight | null }> | null = null;
  /** The page's own frames and the fight a card is put in, found on a page of their own that draws no 3D where that is slow. */
  const scouted = (): NonNullable<typeof scout> =>
    (scout ??= (async () => {
      const p = await openPage(browser, url, { held: true, flat: slow });
      try {
        const frames = await framesOf(m.id, url, p);
        return { frames, plain: await plainFight(p, fightsOf(frames)) };
      } finally {
        await p.context().close();
      }
    })());

  const T = <R, A>(f: (t: TouchPage, a: A) => R, a: A): Promise<R> => page.evaluate(`(${f.toString()})(window.__touch, ${JSON.stringify(a ?? null)})`) as Promise<R>;
  const until = (f: () => boolean, ms: number): Promise<void> => page.waitForFunction(f, null, { timeout: ms }).then(() => undefined, () => undefined);
  /** Waits until what an order set off has played: the rules' own moves, then the stage's (a foe walks in, and its plate comes after it), then the words. */
  const rest = async (): Promise<void> => {
    await page.waitForTimeout(150);
    await until(() => (window as unknown as Win).__yard.idle(), 15_000);
    await until(() => (window as unknown as Win).__yard.stage()?.moving !== true && (window as unknown as Win).__yard.pressable?.() !== false, 6_000);
    await landed(page);
    const words = (): Promise<string> => T((t) => t.words(), null);
    for (let [i, was] = [0, await words()]; i < 12; i++) {
      await page.waitForTimeout(250);
      const is = await words();
      if (is === was) break;
      was = is;
    }
  };
  /** Regression (classic, 2026-12-23): said once and not with the picture, a stranger judged a fight whose beasts were not drawn as one that has none. */
  const picture = async (file?: string): Promise<string> => {
    const at = file === undefined ? join(shots, `${String(++n).padStart(3, "0")}.png`) : resolve(file);
    await page.screenshot({ path: at });
    return `picture: ${at}${flat ? "\n(not what a player sees: this machine has no graphics card and draws the page's 3D too slowly to use, so figures and places may be missing from the picture. `close`, then `--drawn` opens it with them)" : ""}`;
  };
  /** Five frames in a second and a half is the least a drag needs; under that the page is opened again without its 3D. */
  const tooSlow = (): Promise<boolean> =>
    page.evaluate(async () => {
      const t = performance.now();
      for (let i = 0; i < 5; i++) if (await new Promise<number>((r) => requestAnimationFrame(() => r(performance.now() - t))) > 1500) return true;
      return false;
    });
  /** Whether the run on the page was begun from its title: the page keeps such a run, and goes on with it when opened again. */
  let begun = true;
  /** The kinds of page whose speed was tried. */
  const tried = new Set<string>();
  /** Opens a save, and once it is open the page as this machine can draw it. */
  const show = async (save: unknown, tags?: readonly string[]): Promise<void> => {
    begun = save === null;
    await loadSave(page, save, tags);
    if (flat || !slow || o.drawn || !(await tooSlow())) return;
    flat = true;
    await page.context().close();
    page = await openPage(browser, url, { held: false, flat, made });
    await loadSave(page, save, tags);
  };
  /** The same for a page that play came to: a title may be drawn fast enough where its fights are not. */
  const lighten = async (): Promise<void> => {
    if (flat || !slow || o.drawn || !begun) return;
    const { kind, here } = await T((t) => t.now(), null);
    // Between the title and a run's first page nothing is kept to go on with.
    if ((here === null && kind !== "title") || tried.has(kind)) return;
    tried.add(kind);
    if (!(await tooSlow())) return;
    flat = true;
    await page.addInitScript(no3d);
    await page.reload();
    await hooked(page, UP_MS);
    const on = page.locator('[data-control="continue"]').first();
    if (here !== null && (await on.count()) > 0) await on.click();
    await rest();
  };
  const spot = (p: Point): string => `${Math.round(p.x)},${Math.round(p.y)}`;
  const where = async (words: string, among: "card" | "any" = "any"): Promise<Point> => {
    const xy = POINT.exec(words);
    if (xy !== null) return { x: Number(xy[1]), y: Number(xy[2]) };
    if (among === "any" && TABLE.test(words)) {
      const p = await T((t) => t.ground(), null);
      if (p === null) throw new Error("the page has no open table");
      return p;
    }
    const [, what = words, nth] = /^(.*\S)\s+#(\d+)$/.exec(words) ?? [];
    const all = await T((t, [w, a]: readonly [string, "card" | "any"]) => t.find(w, a), [what, among] as const);
    const p = all[Number(nth ?? 1) - 1];
    if (p !== undefined) return p;
    if (all.length > 0) throw new Error(`${all.length === 1 ? "one thing says" : `${all.length} things say`} "${what}"`);
    const called = among === "card" ? [] : await T((t, w: string) => t.called(w), what);
    throw new Error(`nothing in sight says "${what}"${called.length === 0 ? ". `said` lists what is" : `. The page calls something drawn without those words so, at ${called.slice(0, 3).map(spot).join(" and ")}`}`);
  };
  const state = async (what: string): Promise<string> => {
    if (what === "start") return await show(null), "the title";
    if (existsSync(what)) {
      const got = JSON.parse(readFileSync(what, "utf8")) as { readonly save?: unknown };
      return await show(got.save ?? got), what;
    }
    const { frames, plain } = await scouted();
    const frame = frames.find((f) => f.id === what);
    if (frame !== undefined) return await show(frame.save, frame.tags), `the frame ${what}`;
    const [, name = "", up, on] = /^(.*?)(\+?)(?: on (\S+))?$/.exec(what)!;
    const card = cardNamed(await poolOf(m, frames, o.tree), name);
    if ("length" in card) throw new Error(card.length === 0 ? `no card, frame or file is called ${what}` : `"${name}" could be ${card.map((c) => c.name).join(", ")}`);
    const fights = fightsOf(frames);
    const fight = on !== undefined ? fights.find((f) => f.id === on) : plain;
    if (fight === undefined || fight === null) throw new Error(on === undefined ? "the page has no fight a card can be put in" : `no fight is called ${on}`);
    await show(withCards(fight, [card.id], { tier: baseTier(fights) + (up === "+" ? 1 : 0), pays: hasEnergy(fights), well: on === undefined }).save);
    return `${card.name}${up} in the hand, in the fight ${fight.id}`;
  };

  let runs: Runs | null = null;
  let now: { readonly walked: Walked; readonly moment: Moment } | null = null;
  /** The moment of a run these words name, or the run's moments in a line each. */
  const run = async (words: string): Promise<{ readonly opened: string } | { readonly list: string }> => {
    if (words.endsWith(".json")) return { opened: await showMoment(readFound(words)) };
    runs ??= await runsOf(m);
    const seed = /^(?:seed (\d+))?$/.exec(words);
    if (seed !== null) {
      const walked = runs.run(Number(seed[1] ?? 1));
      now = { walked, moment: walked.moments[0]! };
      return { list: `seed ${walked.seed}, ${walked.end}. \`run <number>\` opens one, \`run <words>\` the first of any run that they name\n${listOf(walked.moments)}` };
    }
    const at = now;
    const near = at === null ? undefined : words === "next" ? at.walked.moments[at.moment.n] : /^\d+$/.test(words) ? at.walked.moments[Number(words) - 1] : undefined;
    if (near === undefined && (words === "next" || /^\d+$/.test(words))) throw new Error(at === null ? "no run is open: `run` lists one" : `the run of seed ${at.walked.seed} has ${at.walked.moments.length} moments`);
    const got = near !== undefined ? { walked: at!.walked, moment: near } : runs.find(words);
    if ("none" in got) throw new Error(got.none);
    return { opened: await showMoment(got) };
  };
  const showMoment = async (got: { readonly walked: Walked; readonly moment: Moment }): Promise<string> => {
    now = got;
    await show(got.moment.state);
    // A state the page cannot draw may leave it on another page, or on none, with nothing thrown.
    const kind = await kindOf(page);
    if (/^act \d+ fight (?!.* asks )/.test(got.moment.name) && kind !== "fight") throw new Error(`${got.moment.name} does not come up: the page shows its ${kind} page`);
    return `opened ${got.moment.name}: moment ${got.moment.n} of the run of seed ${got.walked.seed}, after ${got.moment.after} actions${got.walked.healed ? ". No run came here in time by itself: this hero was healed on the way" : ""}`;
  };

  /** What `said` says of one thing. */
  const told = (s: Said): string => {
    if (s.what === "words") return s.text;
    if (s.what === "place") return s.text.replace(/^(\w+ \d+) ?/, "[$1] ").trim();
    return `[${s.what}${s.on ? ", chosen" : ""}${s.grey ? ", grey" : ""}] ${s.text}`;
  };
  const said = (): Promise<readonly Said[]> => T((t) => t.said(), null);
  const order = async (line: string, more: boolean): Promise<string> => {
    const [, verb = "", tail = ""] = /^\s*(\S+)\s*(.*?)\s*$/.exec(line) ?? [];
    const words = tail.replace(/^(["'])(.*)\1$/, "$2");
    if (verb === "said") return (await said()).map((s) => `${spot(s.at).padEnd(9)} ${told(s)}`).join("\n");
    if (verb === "logged") return logged.size === 0 ? "the page logged nothing" : [...logged].join("\n");
    if (verb === "picture") return picture(words === "" ? undefined : words);
    let did: string;
    const opens = verb === "run" || verb === "state";
    const before = opens ? [] : (await said()).map(told);
    if (verb === "run") {
      const r = await run(words);
      if ("list" in r) return r.list;
      did = r.opened;
    } else if (verb === "state") did = `opened ${await state(words)}`;
    else if (verb === "press") {
      const p = await where(words);
      await page.mouse.move(p.x, p.y);
      await page.waitForTimeout(80);
      await page.mouse.down();
      await page.mouse.up();
      did = `pressed ${POINT.test(words) ? "" : `"${words}" at `}${spot(p)}`;
    } else if (verb === "hover") {
      const [word] = POINT.test(words) ? [] : await T((t, w: string) => t.word(w), words);
      const p = word ?? (await where(words));
      await page.mouse.move(p.x, p.y);
      await page.waitForTimeout(600);
      did = `the pointer rests on ${spot(p)}`;
    } else if (verb === "drag") {
      const d = dragOf(words);
      if (d === null) throw new Error("drag <card> to <place>");
      const from = await where(d.card, "card");
      const to = d.place === "hand" ? from : await where(d.place);
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      await page.mouse.move(from.x, from.y * 0.7, { steps: 6 });
      const end = d.place === "hand" ? to : await holding(page, to);
      await page.mouse.move(end.x, end.y, { steps: 10 });
      await page.waitForTimeout(120);
      await page.mouse.up();
      did = `dragged "${d.card}" from ${spot(from)} and let it go at ${spot(to)}`;
    } else if (verb === "key") {
      await page.keyboard.press(words);
      did = `pressed the key ${words}`;
    } else if (verb === "wait") did = "waited";
    else throw new Error(`no order is called "${verb}": ${VERBS.join(", ")}`);
    await rest();
    await lighten();
    return [did, ...(opens ? [] : [wentAndCame(before, (await said()).map(told))]), ...(more ? [] : [await picture()])].join("\n");
  };
  await orClose(lighten());
  return { order, close };
}

/** The process that holds the browser, one order at a time. */
async function hold(o: Setup): Promise<void> {
  const door = doorOf(o.game);
  const since = Date.now();
  const held = await open(o);
  let last = Date.now();
  let queue: Promise<unknown> = Promise.resolve();
  const leave = async (): Promise<void> => {
    rmSync(door, { force: true });
    await held.close();
    process.exit(0);
  };
  const http = createServer((req, res) => {
    // A page of some site cannot send this header here without being asked first.
    if (req.method !== "POST" || req.headers["x-look"] !== "1") return void res.writeHead(404).end();
    let body = "";
    req.on("data", (d) => (body += d));
    req.on("end", () => {
      queue = queue.then(async () => {
        last = Date.now();
        if (body.trim() === "close") res.end("closed", () => void leave());
        else
          await held.order(body, req.headers["x-more"] === "1").then(
            (said) => res.end(said),
            (e: unknown) => res.writeHead(400).end(e instanceof Error ? e.message.split("\n")[0] : String(e)),
          );
      });
    });
  });
  http.listen(0, "127.0.0.1", () => {
    mkdirSync(dirname(door), { recursive: true });
    writeFileSync(door, JSON.stringify({ game: o.game, port: (http.address() as { port: number }).port, pid: process.pid, at: o.at, drawn: o.drawn, since } satisfies Open));
  });
  setInterval(() => void (Date.now() - last > IDLE_MS && leave()), 60_000);
  process.on("SIGTERM", () => void leave());
  process.on("SIGINT", () => void leave());
}

/** Starts the process that holds the browser, and waits until it takes orders. */
async function start(o: Setup): Promise<Open> {
  const door = doorOf(o.game);
  const log = join(CACHE, o.game, "look.log");
  mkdirSync(dirname(door), { recursive: true });
  const out = openSync(log, "w");
  const child = spawn(process.execPath, [fileURLToPath(import.meta.url), "--hold", "--game", o.game, ...(o.at === null ? [] : ["--at", o.at]), ...(o.tree === null ? [] : ["--tree", resolve(o.tree)]), ...(o.drawn ? ["--drawn"] : [])], { detached: true, stdio: ["ignore", out, out] });
  let ended = false;
  child.on("exit", () => (ended = true));
  child.unref();
  for (let i = 0; i < 1500 && !ended; i++) {
    const got = readDoor(door);
    if (got !== null) return got;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`the browser did not open: ${reasonOf(readFileSync(log, "utf8"), 3)}`);
}

/** Says that `what` is still going on, every so often until the returned stop is called: a game's first opening makes its fights, which may take minutes. */
function going(what: string): () => void {
  const t0 = Date.now();
  const t = setInterval(() => console.error(`(${what}: ${Math.round((Date.now() - t0) / 1000)} s so far)`), 15_000);
  return () => clearInterval(t);
}

/** `more`: another order of the same command follows, so no picture is taken after this one. */
const send = async (o: Open, line: string, more = false): Promise<{ readonly ok: boolean; readonly said: string }> => {
  const done = going(line);
  try {
    const r = await fetch(`http://127.0.0.1:${o.port}/`, { method: "POST", headers: { "x-look": "1", ...(more ? { "x-more": "1" } : {}) }, body: line });
    return { ok: r.ok, said: await r.text() };
  } finally {
    done();
  }
};

export async function main(argv: readonly string[]): Promise<number> {
  const { values: v, positionals } = parseArgs({ args: [...argv], allowPositionals: true, options: { game: { type: "string" }, at: { type: "string" }, tree: { type: "string" }, hold: { type: "boolean", default: false }, drawn: { type: "boolean", default: false }, once: { type: "boolean", default: false } } });
  if (v.hold) return await hold({ game: v.game!, at: v.at ?? null, tree: v.tree ?? null, drawn: v.drawn }), await new Promise<number>(() => undefined);
  const orders = positionals[0] === "-" ? readFileSync(0, "utf8").split("\n").filter((l) => l.trim() !== "") : ordersIn(positionals);
  if (v.once && v.game !== undefined) {
    if (v.at === undefined) await nowBuilt(readManifest(v.game), "look");
    const held = await open({ game: v.game, at: v.at ?? null, tree: v.tree ?? null, drawn: v.drawn }).catch((x: unknown) => {
      if (!(x instanceof PageDied)) throw x;
      console.log(`not done: the page throws as it loads and never comes up\npage error: ${x.message}`);
      return null;
    });
    if (held === null) return 1;
    try {
      for (const [i, line] of orders.entries()) console.log(await held.order(line, i < orders.length - 1));
      return 0;
    } catch (e) {
      console.log(`not done: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
      console.log(await held.order("logged", false));
      return 1;
    } finally {
      await held.close();
    }
  }
  const up = openNow();
  let to = v.game === undefined ? (up.length === 1 ? up[0]! : null) : (up.find((o) => o.game === v.game) ?? null);
  if (to === null && v.game === undefined) {
    console.error(up.length === 0 ? `no browser is open: pnpm yard look --game <id> opens one` : `${up.map((o) => o.game).join(", ")} are open: say which with --game`);
    return 2;
  }
  // The same game served elsewhere is another page, and so is one with its 3D drawn.
  if (to !== null && ((v.at !== undefined && to.at !== v.at) || (v.drawn && !to.drawn))) {
    await send(to, "close");
    while (alive(to)) await new Promise((r) => setTimeout(r, 100));
    to = null;
  }
  if (to === null && orders[0] === "close") return 0;
  if (to === null) {
    if (v.at === undefined) await nowBuilt(readManifest(v.game!), "look");
    console.error(`opening a browser on ${v.game!}; the first look at a new build takes up to some minutes`);
    const done = going("opening");
    to = await start({ game: v.game!, at: v.at ?? null, tree: v.tree ?? null, drawn: v.drawn }).finally(done);
    if (orders.length === 0) console.log(`${to.game} is open, and stays so. \`pnpm yard look <order>\`: ${VERBS.join(", ")}`);
  }
  else if (to.at === null && orders[0] !== "close") {
    const m = readManifest(to.game);
    const changed = changedSince(graphicsOf(m, needClient(m, "look")).dist, gameFolder(m), to.since);
    if (changed.length > 0) console.error(`(the page that is open is old: ${changesSaid(m, changed)}. \`pnpm yard look close\`, and the next look builds it anew)`);
  }
  for (const [i, line] of (orders.length === 0 ? ["picture"] : orders).entries()) {
    const r = await send(to, line, i < orders.length - 1);
    console.log(r.ok ? r.said : `not done: ${r.said}`);
    if (!r.ok) return 1;
  }
  return 0;
}

if (import.meta.main) process.exitCode = await main(process.argv.slice(2));
