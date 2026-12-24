// Every way to play a card by a real mouse at 1728 by 934, or with --phone by a finger at 844 by 390: each card of the pack
// that names something, or that may come young, and one of each kind that does neither, is put in the hand of a turn with
// fish, kin, sources and a spent pile, and played by a drag onto what it is for and by a press on it and then on that
// (client/play.ts `placesTo`). Then what a turn does with a card besides: it is played with things marked, taken back and
// played again; it is given to Maren as ink; it is given up at END TURN. After each the page's observation is held to the
// engine's own step. On a page served by `pnpm yard play --game pelagic --live --port 5301`, from yard/:
//   node games/pelagic/client/test/cards.browser.ts [--url http://127.0.0.1:5301/] [--phone] [--card nip | --card none] [--shots DIR]

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { still } from "../../../../packages/shell/gfx/drive.ts";
import type { Point } from "../../../../packages/shell/gfx/input/finger.ts";
import { finger, tap } from "../../../../packages/shell/gfx/input/finger.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import type { PgState, Shape } from "../shape.tsx";
import { ASKING, PLAIN, afterInks, busyTurn, fallView, holding, overLimit, playsToTry } from "./held.ts";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, phone: { type: "boolean", default: false }, card: { type: "string", multiple: true }, shots: { type: "string" } } });
const manifest = readManifest("pelagic");
const loaded = await loadClientWith<typeof import("../play.ts")>(manifest, join(import.meta.dirname, "../play.ts"));
const { engine } = loaded.client as unknown as GameClient<Shape>;
const { placesTo, namesOf, inkKey } = loaded.other;
type Win = { __yard: ShellHooks };
const cards = [...ASKING, ...PLAIN].filter((id) => o.card === undefined || o.card.includes(id));

const browser = await launch();
const page = await (await browser.newContext(o.phone ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } })).newPage();
const touch = o.phone ? await finger(page, "chromium") : null;
let faults = 0;
let made = 0;
const fault = (...a: unknown[]): void => void (faults++, console.log("FAULT", ...a));
page.on("pageerror", (e) => fault("page error", (e.stack ?? e.message).split("\n").slice(0, 7).join(" | ")));
page.on("console", (m) => m.type() === "error" && fault("console", m.text().slice(0, 300)));
let shot = 0;
const see = async (name: string): Promise<void> => {
  if (o.shots === undefined) return;
  mkdirSync(o.shots, { recursive: true });
  await page.screenshot({ path: join(o.shots, `${String(shot++).padStart(3, "0")}-${name.replace(/[^a-z0-9-]+/gi, "_")}.jpg`), type: "jpeg", quality: 86 });
};
const yard = <T>(fn: string, arg?: unknown): Promise<T> => page.evaluate(([f, a]) => ((window as unknown as Win).__yard as unknown as Record<string, (x: unknown) => unknown>)[f as string]!(a), [fn, arg] as const) as Promise<T>;

/** The fish on her side in an observation, by id: what a play that went wrong did. */
const idsOf = (obs: unknown): readonly number[] => (obs as { screen: { mech: { fall: { followers: { id: number }[] } } } }).screen.mech.fall.followers.map((f) => f.id);
/** Open water, with nothing on it that a card could be for; and where a card is carried over on its way. */
const [WATER, WAY]: readonly [Point, Point] = o.phone ? [{ x: 480, y: 90 }, { x: 420, y: 230 }] : [{ x: 860, y: 150 }, { x: 700, y: 500 }];
/** The middle of the last thing `sel` finds once it has stopped swimming, or null where there is none. */
async function middle(sel: string, down = 0.5): Promise<Point | null> {
  const el = page.locator(sel).last();
  await el.waitFor({ state: "attached", timeout: 6000 }).catch(() => undefined);
  let b = await el.boundingBox({ timeout: 6000 }).catch(() => null);
  for (let was = null as typeof b, i = 0; b !== null && i < 20 && (was === null || Math.hypot(b.x - was.x, b.y - was.y) > 1); i++) {
    was = b;
    await page.waitForTimeout(120);
    b = await el.boundingBox({ timeout: 6000 }).catch(() => null);
  }
  return b === null ? null : { x: b.x + b.width / 2, y: b.y + b.height * down };
}
const placeOf = async (drop: string): Promise<Point | null> => (drop === "stage" ? WATER : middle(`:is([data-drop="${drop}"], [data-spot="${drop}"], [data-play-ring="${drop}"])`));

async function press(p: Point): Promise<void> {
  if (touch !== null) await tap(touch, p);
  else {
    await page.mouse.move(p.x, p.y, { steps: 5 });
    await page.waitForTimeout(60);
    await page.mouse.down();
    await page.mouse.up();
  }
  await page.waitForTimeout(30);
}
/** Lifts what is at `a` and carries it over the water; `to` then takes it on, and `letGo` lets it go. */
async function lift(a: Point): Promise<{ readonly to: (p: Point) => Promise<void>; readonly letGo: () => Promise<void> }> {
  let at = a;
  const to = async (p: Point): Promise<void> => {
    if (touch === null) await page.mouse.move(p.x, p.y, { steps: 5 });
    else for (let i = 1; i <= 6; i++) await touch.move({ x: at.x + ((p.x - at.x) * i) / 6, y: at.y + ((p.y - at.y) * i) / 6 });
    at = p;
    await page.waitForTimeout(60);
  };
  if (touch === null) {
    await page.mouse.move(a.x, a.y);
    await page.mouse.down();
  } else await touch.down(a);
  await to({ x: a.x + 4, y: a.y - 60 });
  await to(WAY);
  return { to, letGo: () => (touch === null ? page.mouse.up() : touch.up()) };
}

/** Plays a card at `drops` in turn, the first by a drag or, once it is pressed, by a press like the rest. */
async function play(what: string, uid: number, drops: readonly string[], how: "drag" | "press"): Promise<boolean> {
  const a = await middle(`[data-hand-card="${uid}"]`, 0.4);
  if (a === null) return fault(what, "no card in the hand"), false;
  const held = how === "drag" ? await lift(a) : (await press(a), null);
  for (const [i, drop] of drops.entries()) {
    const p = await placeOf(drop);
    if (p === null) {
      fault(what, "no place for", drop);
      await see(`${what}-no-place`);
      await held?.letGo();
      return false;
    }
    if (i === 0) await held?.to(p);
    if (i === drops.length - 1) await see(what);
    if (i === 0 && held !== null) await held.letGo();
    else await press(p);
    await page.waitForTimeout(30);
  }
  return true;
}
/** Holds the page to the engine after `keys` from `from`, and gives the state they lead to. */
async function same(what: string, from: PgState, ...keys: readonly string[]): Promise<PgState> {
  await still(page);
  let s = from;
  for (const key of keys) {
    const r = engine.step(s, key as never);
    if (!r.ok) return fault(what, "the engine refuses", key), s;
    s = r.state;
  }
  made++;
  const mine = await yard<unknown>("observation");
  if (JSON.stringify(mine) !== JSON.stringify(engine.observe(s))) {
    fault(what, JSON.stringify(mine) === JSON.stringify(engine.observe(from)) ? "nothing was played" : "another play was made", "followers", JSON.stringify(idsOf(mine)), "for", JSON.stringify(idsOf(engine.observe(s))));
    await see(`${what}-fault`);
  }
  return s;
}
const load = async (s: PgState): Promise<void> => {
  await yard("loadSave", s);
  await still(page);
};
const button = async (name: string): Promise<void> => press((await middle(`[data-control="${name}"]`))!);

// Its animals drawn flat: with no graphics card the 3D ones take seconds a frame.
await page.goto(`${o.url}index.html?hooks=1&nowebgl`);
await page.waitForFunction(() => "__yard" in window, null, { timeout: 120_000 });
await page.evaluate(() => (window as unknown as Win).__yard.ready());
console.log("the page is up");
const start = busyTurn(engine);
const f0 = fallView(engine, start);
console.log(`the turn: ${f0.followers.length} followers, ${f0.kin.length} kin, ${f0.sources.length} sources; ${cards.length} cards`);

for (const id of cards)
  for (const tier of [0, 1]) {
    const { s, uid } = holding(start, id, tier);
    const h = fallView(engine, s).hand.find((x) => x.card === uid)!;
    for (const key of playsToTry(engine, s, h, loaded.other))
      for (const how of ["drag", "press"] as const) {
        const what = `${id}${tier > 0 ? "+" : ""} ${key} by ${how}`;
        await load(s);
        const places = placesTo(h, (k) => engine.step(s, k).ok, key);
        // Its first drop on open water leaves a card that may name something up, to say what.
        const drops = how === "drag" && places[0] === "stage" && namesOf(h).length > 0 ? ["stage", ...places] : places;
        if (await play(what, uid, drops, how)) await same(`${what} at ${drops.join(" then ")}`, s, key);
      }
  }

if (o.card === undefined || o.card.includes("none")) {
  {
    // Regression (2026-12-22): a card played kept its marks, so taken back and let go once on the water it was played with them.
    const { s, uid } = holding(start, "quake");
    const [a, b] = fallView(engine, s).sources.map((x) => x.card);
    await load(s);
    await play("quake with one marked", uid, [`s${a}`, "stage"], "press");
    await same("quake with one marked", s, `play:${uid}>s${a}`);
    await button("undo");
    await same("quake taken back", s);
    await play("quake let go once", uid, ["stage"], "drag");
    await same("quake let go once on the water", s);
    if ((await page.locator('[data-spot][data-marked="true"]').count()) > 0) fault("quake taken back and picked up again has a mark from before");
    for (const drop of [`s${b}`, "stage"]) await press((await placeOf(drop))!);
    await same("quake played again, with the other marked", s, `play:${uid}>s${b}`);
  }
  for (const colour of [undefined, "drift"] as const)
    for (const how of ["drag", "press"] as const) {
      const { s, uid } = [...ASKING, ...PLAIN].map((id) => holding(afterInks(start, 0), id)).find((x) => fallView(engine, x.s).hand.find((h) => h.card === x.uid)!.clouds.length === (colour === undefined ? 1 : 0))!;
      const what = `a card of ${colour === undefined ? "a" : "no"} colour as ink by ${how}`;
      await load(s);
      if (await play(what, uid, [colour === undefined ? "maren" : `pearl:${colour}`], how)) await same(what, s, inkKey([{ card: uid, ...(colour === undefined ? {} : { colour }) }]));
    }
  for (const how of ["drag", "press"] as const) {
    // Two over the limit: END TURN asks for them, two are raised one by one, and DONE ends the turn.
    const s = overLimit(engine, start);
    await load(s);
    await button("end-turn");
    let q = await same("END TURN over the limit", s, "spend:open");
    await see(`spend-asked-${how}`);
    for (const { card: uid } of fallView(engine, s).hand.slice(1, 1 + engine.observe(q).turn!.spend!.extra)) {
      if (how === "press") await press((await middle(`[data-hand-card="${uid}"]`, 0.4))!);
      else await play("a card given up by a drag", uid, ["stage"], "drag");
      q = await same(`a card given up by ${how}`, q, `spend:${uid}`);
    }
    await see(`spend-given-${how}`);
    await button("end-turn");
    await same(`the turn ended, by ${how}`, q, engine.observe(q).turn!.end.key!);
  }
}
await browser.close();
console.log("plays made", made, "faults", faults);
process.exit(faults === 0 ? 0 : 1);
