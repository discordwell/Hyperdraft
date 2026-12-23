// Every guest of the pack put on one of hers and let go on the open water, by a real mouse, at both tiers, by a drag and
// by a press: while it is held over the place the page's numbers (each of hers, her life, the food, who would sink, who
// would ride) are held to the engine's own step, and once let go its observation to that step and the guest to the back it
// was put on. Then one that carries all it can: it says it is full, and a guest let go on it goes back to the hand.
// At 1728 by 934, at 1024 by 768 with --small, by a finger on a phone held on its side with --phone. On a page served by `pnpm yard play --game pelagic --live --port 5301`, from yard/:
//   node games/pelagic/client/test/guests.browser.ts [--url http://127.0.0.1:5301/] [--card remora] [--small | --phone] [--shots DIR]

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { still } from "../../../../packages/shell/gfx/drive.ts";
import type { Finger } from "../../../../packages/shell/gfx/input/finger.ts";
import { finger, tap } from "../../../../packages/shell/gfx/input/finger.ts";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { loadClientWith } from "../../../../packages/shell/node/load.ts";
import type { GameClient } from "../../../../packages/shell/src/game.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import type { PgState, Shape } from "../shape.tsx";
import { GUESTS, busyTurn, fallView, holding } from "./held.ts";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5301/" }, card: { type: "string", multiple: true }, small: { type: "boolean", default: false }, phone: { type: "boolean", default: false }, shots: { type: "string" } } });
const { engine } = (await loadClientWith<typeof import("../play.ts")>(readManifest("pelagic"), join(import.meta.dirname, "../play.ts"))).client as unknown as GameClient<Shape>;
type Win = { __yard: ShellHooks };
type At = { readonly x: number; readonly y: number };

const browser = await launch();
const page = await (await browser.newContext(o.phone ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: o.small ? { width: 1024, height: 768 } : { width: 1728, height: 934 } })).newPage();
const touch: Finger | null = o.phone ? await finger(page, "chromium") : null;
let faults = 0;
let made = 0;
const fault = (...a: unknown[]): void => void (faults++, console.log("FAULT", ...a));
page.on("pageerror", (e) => fault("page error", e.message));
page.on("console", (m) => m.type() === "error" && fault("console", m.text().slice(0, 300)));
let shot = 0;
const see = async (name: string): Promise<void> => {
  if (o.shots === undefined) return;
  mkdirSync(o.shots, { recursive: true });
  await page.screenshot({ path: join(o.shots, `${String(shot++).padStart(3, "0")}-${name.replace(/[^a-z0-9+-]+/gi, "_")}.jpg`), type: "jpeg", quality: 86 });
};
const open = async (s: PgState): Promise<void> => {
  if (touch === null) await page.mouse.move(860, 8);
  await page.evaluate((x) => (window as unknown as Win).__yard.loadSave(x as never), s as unknown);
  await still(page);
};
const seen = (): Promise<string> => page.evaluate(() => JSON.stringify((window as unknown as Win).__yard.observation()));

/** The middle of a thing of the page once it has stopped swimming. */
async function middle(sel: string): Promise<At> {
  const el = page.locator(sel).last();
  let was: At = { x: -99, y: -99 };
  for (let i = 0; i < 40; i++) {
    const b = await el.boundingBox({ timeout: 6000 });
    if (b === null) throw new Error(`${sel} is not drawn`);
    const at = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    if (Math.hypot(at.x - was.x, at.y - was.y) < 1) return at;
    was = at;
    await page.waitForTimeout(120);
  }
  return was;
}
/** Open water: nothing lies there that a card could be for. */
const WATER: At = o.phone ? { x: 480, y: 90 } : o.small ? { x: 560, y: 130 } : { x: 860, y: 150 };

/** What the page says of the turn as it stands, in the engine's words. */
const says = (ids: readonly number[]) =>
  page.evaluate((fish) => {
    const v = (f: string): string | null => document.querySelector(`[data-value-of="${f}"]`)?.textContent?.trim() ?? null;
    return {
      hp: v("hp:after") ?? v("hp"),
      dies: [...document.querySelectorAll('[data-plate-of^=f][data-dies], [data-plate-of^=f]:has([data-goes="in"])')].map((e) => e.getAttribute("data-plate-of")).sort(),
      // What a held card makes of one stands after its numbers now ("0/3 → 1/4").
      fish: fish.map((id) => `${id}: ${document.querySelector(`[data-plate-of="f${id}"] [data-then]`)?.getAttribute("data-then") ?? `${v(`f${id}:power`)}/${v(`f${id}:toughness`)}`}`),
      rides: [...document.querySelectorAll("[data-rider]")].map((e) => `${e.getAttribute("data-tip")} on ${e.getAttribute("data-on")}`).sort(),
    };
  }, ids);
/** The same of the engine's turn `s`, for the fish `ids`. */
function truth(s: PgState, ids: readonly number[]): Awaited<ReturnType<typeof says>> {
  const f = fallView(engine, s);
  const { after } = engine.observe(s).turn!.outcome!;
  return {
    hp: String(after.hp),
    dies: Object.entries(after.followers).flatMap(([id, x]) => (x.dies === null || !ids.includes(Number(id)) ? [] : [`f${id}`])).sort(),
    fish: ids.map((id) => { const { plate } = f.followers.find((x) => x.id === id)!; return `${id}: ${plate.power}/${plate.toughness}`; }),
    rides: f.followers.flatMap((h) => h.guests.map((g) => `${g.name} on ${h.id}`)).sort(),
  };
}

/** Takes the card up from the hand and holds it over `to`: by a drag the button (or the finger) stays down, by a press it is up again; a finger that has pressed is over nothing. */
async function hold(uid: number, how: "drag" | "press", to: At): Promise<void> {
  const box = (await page.locator(`[data-hand-card="${uid}"]`).boundingBox())!;
  const from = { x: box.x + box.width / 2, y: box.y + box.height * 0.4 };
  if (touch !== null) {
    if (how === "press") return tap(touch, from);
    await touch.down(from);
    for (let i = 1; i <= 12; i++) await touch.move({ x: from.x + ((to.x - from.x) * i) / 12, y: from.y + ((to.y - from.y) * i) / 12 });
    return;
  }
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  if (how === "press") await page.mouse.up();
  else await page.mouse.move(from.x + 6, box.y - 40, { steps: 4 });
  await page.mouse.move(to.x, to.y, { steps: 9 });
}
async function letGo(how: "drag" | "press", at: At): Promise<void> {
  if (touch !== null) return how === "press" ? tap(touch, at) : touch.up();
  if (how === "press") await page.mouse.down();
  await page.mouse.up();
}

// Its animals drawn flat: with no graphics card the 3D ones take seconds a frame.
await page.goto(`${o.url}index.html?hooks=1&nowebgl`);
await page.waitForFunction(() => "__yard" in window, null, { timeout: 120_000 });
await page.evaluate(() => (window as unknown as Win).__yard.ready());
const start = busyTurn(engine);
const ids = fallView(engine, start).followers.map((f) => f.id);
const guests = GUESTS.filter((id) => o.card === undefined || o.card.includes(id));
console.log(`${guests.length} guests, ${ids.length} of hers to ride on`);

const played = (s: PgState, key: string): PgState => {
  const r = engine.step(s, key as never);
  if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
  return r.state;
};
for (const [i, id] of guests.entries())
  for (const tier of [0, 1])
    for (const how of ["drag", "press"] as const)
      for (const host of [ids[(i + tier) % ids.length]!, null]) {
        const { s, uid } = holding(start, id, tier);
        const what = `${id}${tier > 0 ? "+" : ""} by ${how} ${host === null ? "on the open water" : `on ${host}`}`;
        const want = played(s, host === null ? `play:${uid}` : `play:${uid}>on=f${host}`);
        await open(s);
        const to = host === null ? WATER : await middle(`[data-control="follower:${host}"]`);
        await hold(uid, how, to);
        await page.waitForTimeout(500);
        const [before, is] = [await says(ids), truth(want, ids)];
        if (touch === null || how === "drag") for (const k of ["hp", "dies", "fish", "rides"] as const)
          if (JSON.stringify(before[k]) !== JSON.stringify(is[k])) fault(what, `held, ${k}: the page says`, JSON.stringify(before[k]), "and the engine does", JSON.stringify(is[k]));
        await see(`${what}-held`);
        await letGo(how, to);
        await still(page);
        made++;
        if ((await seen()) !== JSON.stringify(engine.observe(want))) fault(what, "another play was made, or none");
        const after = await says(ids);
        if (JSON.stringify(after) !== JSON.stringify(is)) fault(what, "let go: the page says", JSON.stringify(after), "and the engine", JSON.stringify(is));
        await see(what);
      }

// One that carries two.
let full = start;
const host = ids[0]!;
for (const id of ["remora", "pilotfish"]) {
  const h = holding(full, id);
  full = played(h.s, `play:${h.uid}>on=f${host}`);
}
for (const how of ["drag", "press"] as const) {
  const { s, uid } = holding(full, "tongue_louse");
  await open(s);
  const at = await middle(`[data-control="follower:${host}"]`);
  await hold(uid, how, at);
  await page.waitForTimeout(300);
  if (how === "drag" && (await page.locator(`[data-shut="f${host}"]`).textContent({ timeout: 2000 }).catch(() => null)) !== "Full") fault(how, "one that carries two does not say it is full");
  if ((await page.locator(`[data-play-ring="f${host}"]`).count()) > 0) fault(how, "one that carries two is lit");
  await see(`full-${how}`);
  await letGo(how, at);
  const why = await page.locator('[data-region="refused"]').textContent({ timeout: 3000 }).catch(() => null);
  if (how === "press" && (why === null || why.trim() === "")) fault(how, "pressed on one that is full, and no word of why");
  await see(`full-${how}-let-go`);
  await still(page);
  if ((await seen()) !== JSON.stringify(engine.observe(s))) fault(how, "a guest let go on one that is full was played");
  if (touch === null) await page.keyboard.press("Escape");
}
await browser.close();
console.log("guests played", made, "faults", faults);
process.exit(faults === 0 ? 0 : 1);
