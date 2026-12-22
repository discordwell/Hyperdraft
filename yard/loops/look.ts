// `pnpm yard look`: a browser that stays open between commands, on a game's page, and takes a player's orders one line at
// a time: what to press, what to drag where. After each it says what it did and gives a picture of the page.
//
//   pnpm yard look --game ID [--at URL] [--tree DIR] [ORDER]...    opens it (or goes on with the one open), then the orders
//   pnpm yard look ORDER                                           one more, on the browser that is open
//   pnpm yard look -                                               orders from the input, a line each
//   pnpm yard look --game ID --once ORDER...                       opens one of its own, takes the orders, and closes it
//
//   state <card>[+] [on <fight>]    that card in the hand of a fight, with energy to pay; `+` the upgraded one
//   state <file.json> | <frame id> | start    a saved state, one of the page's own frames, or the title
//   run [<words> | <number> | next | seed <n>]    a moment of a run played there by the rules (moments.ts): `act 3`,
//                                   `act 2 shop`, `boss turn 2`, `last fight`; alone, or with a seed, that run's moments;
//                                   or a file that moments.ts wrote one to
//   press <words or card>           also `press 640,400`; `hover` alike, for what a tooltip says
//   drag <card> to <place>          `table` (open ground), `hand`, a foe or a place by its words, or `640,400`
//   key <key>                       e, Escape, 1, Enter ...
//   picture [file.png]              where the picture is; each order takes one of its own
//   said                            what is on the page in words: only what is drawn, never what the rules allow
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
import { launch } from "../packages/client/gfx/browser.ts";
import { readManifest } from "../packages/core/node/manifest.ts";
import { serve } from "../packages/shell/gfx/serve.ts";
import type { Point, TouchPage } from "../packages/shell/gfx/touch-page.ts";
import { graphicsOf } from "./client.ts";
import { type Moment, Runs, type Walked, readFound, runsOf } from "./moments.ts";
import { PageDied } from "./page-up.ts";
import { needClient } from "./steps.ts";
import { CACHE, type Frame, baseTier, cardNamed, drawsSlowly, fightsOf, framesOf, hasEnergy, landed, loadSave, openPage, plainFight, poolOf, withCards } from "./touch-state.ts";
import { type Page, type Win, kindOf } from "./whole.ts";

const IDLE_MS = 30 * 60_000;
const VERBS = ["run", "state", "press", "hover", "drag", "key", "picture", "said", "logged", "close"];
/** What is said of drawing on a machine without a graphics card, by the browser and to a WebGL that draws nothing (no-3d.ts). */
const NO_CARD = /GPU stall|GL Driver|software WebGL|WebGLRenderer: \S+ extension not supported/i;

type Open = { readonly game: string; readonly port: number; readonly pid: number; readonly at: string | null };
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
  return /\s/.test(first) || ["picture", "said", "logged", "close"].includes(first) ? words : [words.join(" ")];
}

const TABLE = /^(?:the )?(?:open )?(?:table|ground)$/i;
const POINT = /^(\d+)\s*,\s*(\d+)$/;

/** Splits `drag <card> to <place>`: at the last ` to `, for a card may have one in its name. */
export function dragOf(rest: string): { readonly card: string; readonly place: string } | null {
  const i = rest.lastIndexOf(" to ");
  return i <= 0 ? null : { card: rest.slice(0, i).trim(), place: rest.slice(i + 4).trim() };
}

type Setup = { readonly game: string; readonly at: string | null; readonly tree: string | null };

/** The browser held open, and how it takes an order. */
async function open(o: Setup): Promise<{ order(line: string): Promise<string>; close(): Promise<void> }> {
  const m = readManifest(o.game);
  const client = needClient(m, "look");
  const dist = graphicsOf(m, client).dist;
  if (o.at === null && !existsSync(join(dist, "index.html"))) throw new Error(`no build of ${m.id} at ${dist}: pnpm client:build --game ${m.id} first`);
  const server = o.at === null ? await serve(0, dist) : null;
  const url = o.at ?? server!.url;
  // Not in the machine's browser slot: it stands open for long, mostly still, and every loop would wait on it.
  const browser = await launch();
  const slow = await drawsSlowly(browser);
  // Drawn on the processor, a page that is one 3D scene takes seconds a frame and no press lands.
  let flat = slow && m.rules === "own";
  const logged = new Set<string>();
  const made = (p: Page): void => {
    p.on("pageerror", (e) => logged.add(`page error: ${e.message.split("\n")[0]}`));
    p.on("console", (m) => ["warning", "error"].includes(m.type()) && !m.text().startsWith("Failed to load resource") && !(slow && NO_CARD.test(m.text())) && logged.add(`${m.type()}: ${m.text().split("\n")[0]!.slice(0, 300)}`));
    p.on("response", (r) => r.status() >= 400 && logged.add(`missing file: ${decodeURIComponent(new URL(r.url()).pathname)} (${r.status()})`));
  };
  const close = async (): Promise<void> => (server?.close(), await browser.close());
  let page = await openPage(browser, url, { held: false, flat, made }).catch(async (x: unknown) => (await close(), Promise.reject(x)));
  const shots = join(CACHE, m.id, "look");
  rmSync(shots, { recursive: true, force: true });
  mkdirSync(shots, { recursive: true });
  let n = 0;
  let frames: readonly Frame[] | null = null;

  const T = <R, A>(f: (t: TouchPage, a: A) => R, a: A): Promise<R> => page.evaluate(`(${f.toString()})(window.__touch, ${JSON.stringify(a ?? null)})`) as Promise<R>;
  const rest = async (): Promise<void> => {
    await page.waitForTimeout(150);
    await page.waitForFunction(() => (window as unknown as Win).__yard.idle(), null, { timeout: 15_000 }).catch(() => undefined);
    await landed(page);
    await page.waitForTimeout(150);
  };
  const picture = async (file?: string): Promise<string> => {
    const at = file === undefined ? join(shots, `${String(++n).padStart(3, "0")}.png`) : resolve(file);
    await page.screenshot({ path: at });
    return `picture: ${at}`;
  };
  /** Five frames in a second and a half is the least a drag needs; under that the page is opened again without its 3D. */
  const TOO_SLOW_MS = 1500;
  /** Opens a save, and once it is open the page as this machine can draw it. */
  const show = async (save: unknown, tags?: readonly string[]): Promise<void> => {
    await loadSave(page, save, tags);
    if (flat || !slow) return;
    const five = await page.evaluate(async () => {
      const t = performance.now();
      for (let i = 0; i < 5; i++) await new Promise((r) => requestAnimationFrame(r));
      return performance.now() - t;
    });
    if (five < TOO_SLOW_MS) return;
    flat = true;
    await page.context().close();
    page = await openPage(browser, url, { held: false, flat, made });
    await loadSave(page, save, tags);
  };
  const unlit = (): string => (flat ? ". Its 3D is not drawn: this machine has no graphics card, and drew it too slowly to use" : "");
  const where = async (words: string, among: "card" | "any" = "any"): Promise<Point> => {
    const xy = POINT.exec(words);
    if (xy !== null) return { x: Number(xy[1]), y: Number(xy[2]) };
    const p = await T((t, [w, a]: readonly [string, "card" | "any"]) => t.find(w, a), [words, among] as const);
    if (p === null) throw new Error(`nothing drawn says "${words}". \`said\` lists what is`);
    return p;
  };
  const spot = (p: Point): string => `${Math.round(p.x)},${Math.round(p.y)}`;

  const state = async (what: string): Promise<string> => {
    if (what === "start") return await show( null), "the title";
    if (existsSync(what)) {
      const got = JSON.parse(readFileSync(what, "utf8")) as { readonly save?: unknown };
      return await show( got.save ?? got), what;
    }
    frames ??= await framesOf(m.id, url, page);
    const frame = frames.find((f) => f.id === what);
    if (frame !== undefined) return await show( frame.save, frame.tags), `the frame ${what}`;
    const [, name = "", up, on] = /^(.*?)(\+?)(?: on (\S+))?$/.exec(what)!;
    const card = cardNamed(await poolOf(m, frames, o.tree), name);
    if ("length" in card) throw new Error(card.length === 0 ? `no card, frame or file is called ${what}` : `"${name}" could be ${card.map((c) => c.name).join(", ")}`);
    const fights = fightsOf(frames);
    const fight = on !== undefined ? fights.find((f) => f.id === on) : await plainFight(page, fights);
    if (fight === undefined || fight === null) throw new Error(on === undefined ? "the page has no fight a card can be put in" : `no fight is called ${on}`);
    await show( withCards(fight, [card.id], { tier: baseTier(fights) + (up === "+" ? 1 : 0), pays: hasEnergy(fights) }).save);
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

  const order = async (line: string): Promise<string> => {
    const [, verb = "", tail = ""] = /^\s*(\S+)\s*(.*?)\s*$/.exec(line) ?? [];
    const words = tail.replace(/^(["'])(.*)\1$/, "$2");
    if (verb === "said") return (await T((t) => t.said(), null)).map((s) => `${spot(s.at).padEnd(9)} ${s.what === "words" ? "" : `[${s.what}${s.grey ? ", grey" : ""}] `}${s.text}`).join("\n");
    if (verb === "logged") return logged.size === 0 ? "the page logged nothing" : [...logged].join("\n");
    if (verb === "picture") return picture(words === "" ? undefined : words);
    let did: string;
    if (verb === "run") {
      const r = await run(words);
      if ("list" in r) return r.list;
      did = `${r.opened}${unlit()}`;
    } else if (verb === "state") did = `opened ${await state(words)}${unlit()}`;
    else if (verb === "press") {
      const p = await where(words);
      await page.mouse.move(p.x, p.y);
      await page.waitForTimeout(80);
      await page.mouse.down();
      await page.mouse.up();
      did = `pressed ${POINT.test(words) ? "" : `"${words}" at `}${spot(p)}`;
    } else if (verb === "hover") {
      const p = await where(words);
      await page.mouse.move(p.x, p.y);
      await page.waitForTimeout(600);
      did = `the pointer rests on ${spot(p)}`;
    } else if (verb === "drag") {
      const d = dragOf(words);
      if (d === null) throw new Error("drag <card> to <place>");
      const from = await where(d.card, "card");
      const to = d.place === "hand" ? from : TABLE.test(d.place) ? await T((t) => t.ground(), null) : await where(d.place);
      if (to === null) throw new Error("the page has no open table");
      await page.mouse.move(from.x, from.y);
      await page.mouse.down();
      await page.mouse.move(from.x, from.y * 0.7, { steps: 6 });
      await page.mouse.move(to.x, to.y, { steps: 10 });
      await page.waitForTimeout(120);
      await page.mouse.up();
      did = `dragged "${d.card}" from ${spot(from)} and let it go at ${spot(to)}`;
    } else if (verb === "key") {
      await page.keyboard.press(words);
      did = `pressed the key ${words}`;
    } else throw new Error(`no order is called "${verb}": ${VERBS.join(", ")}`);
    await rest();
    return `${did}\n${await picture()}`;
  };
  return { order, close };
}

/** The process that holds the browser, one order at a time. */
async function hold(o: Setup): Promise<void> {
  const door = doorOf(o.game);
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
          await held.order(body).then(
            (said) => res.end(said),
            (e: unknown) => res.writeHead(400).end(e instanceof Error ? e.message.split("\n")[0] : String(e)),
          );
      });
    });
  });
  http.listen(0, "127.0.0.1", () => {
    mkdirSync(dirname(door), { recursive: true });
    writeFileSync(door, JSON.stringify({ game: o.game, port: (http.address() as { port: number }).port, pid: process.pid, at: o.at } satisfies Open));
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
  const child = spawn(process.execPath, [fileURLToPath(import.meta.url), "--hold", "--game", o.game, ...(o.at === null ? [] : ["--at", o.at]), ...(o.tree === null ? [] : ["--tree", resolve(o.tree)])], { detached: true, stdio: ["ignore", out, out] });
  let ended = false;
  child.on("exit", () => (ended = true));
  child.unref();
  for (let i = 0; i < 600 && !ended; i++) {
    const got = readDoor(door);
    if (got !== null) return got;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`the browser did not open: ${readFileSync(log, "utf8").trim().split("\n").slice(-3).join(" / ")}`);
}

const send = async (o: Open, line: string): Promise<{ readonly ok: boolean; readonly said: string }> => {
  const r = await fetch(`http://127.0.0.1:${o.port}/`, { method: "POST", headers: { "x-look": "1" }, body: line });
  return { ok: r.ok, said: await r.text() };
};

export async function main(argv: readonly string[]): Promise<number> {
  const { values: v, positionals } = parseArgs({ args: [...argv], allowPositionals: true, options: { game: { type: "string" }, at: { type: "string" }, tree: { type: "string" }, hold: { type: "boolean", default: false }, once: { type: "boolean", default: false } } });
  if (v.hold) return await hold({ game: v.game!, at: v.at ?? null, tree: v.tree ?? null }), await new Promise<number>(() => undefined);
  const orders = positionals[0] === "-" ? readFileSync(0, "utf8").split("\n").filter((l) => l.trim() !== "") : ordersIn(positionals);
  if (v.once && v.game !== undefined) {
    const held = await open({ game: v.game, at: v.at ?? null, tree: v.tree ?? null }).catch((x: unknown) => {
      if (!(x instanceof PageDied)) throw x;
      console.log(`not done: the page throws as it loads and never comes up\npage error: ${x.message}`);
      return null;
    });
    if (held === null) return 1;
    try {
      for (const line of orders) console.log(await held.order(line));
      return 0;
    } catch (e) {
      console.log(`not done: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`);
      console.log(await held.order("logged"));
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
  // The same game served elsewhere is another page.
  if (to !== null && v.at !== undefined && to.at !== v.at) {
    await send(to, "close");
    while (alive(to)) await new Promise((r) => setTimeout(r, 100));
    to = null;
  }
  if (to === null && orders[0] === "close") return 0;
  if (to === null) {
    to = await start({ game: v.game!, at: v.at ?? null, tree: v.tree ?? null });
    if (orders.length === 0) console.log(`${to.game} is open, and stays so. \`pnpm yard look <order>\`: ${VERBS.join(", ")}`);
  }
  for (const line of orders.length === 0 ? ["picture"] : orders) {
    const r = await send(to, line);
    console.log(r.ok ? r.said : `not done: ${r.said}`);
    if (!r.ok) return 1;
  }
  return 0;
}

if (import.meta.main) process.exitCode = await main(process.argv.slice(2));
