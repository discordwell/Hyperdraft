// Plays Last Train's first fight in Chrome as a hand would, a picture at each step: the opening's pages, Buck's first
// card taken, a card dragged to a foe and one to a carriage each turn, a Highball once a carriage is coupled, the reward,
// and the map as far as the next stop. A mouse in a window of 1728 by 934, or (--phone) a finger on a phone held sideways,
// 844 by 390. From yard/:
//
//   pnpm yard play --game last-train --port 4931                      build and serve; it stays up
//   node games/last-train/tools/first-fight.ts --url http://127.0.0.1:4931/ --out /tmp/first-fight
//   node games/last-train/tools/first-fight.ts --url http://127.0.0.1:4931/ --out /tmp/first-fight-phone --phone
//
// --sounds: what the page's sound log says of each step, by the test hooks' `__yard.audio`: every sound asked for, and what
// became of any that did not play.
//
// It draws with the machine's own Chrome (Playwright's "chrome" channel); on a machine with no graphics card add
// --software. It exits 1 when the page raised an error, when a health the page promised as a turn was ended is not the
// health that came, or when the fight came to no end.

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { launch } from "../../../packages/shell/gfx/browser.ts";
import type { AudioProbe } from "../../../packages/shell/src/page.ts";

type Browser = Awaited<ReturnType<typeof launch>>;
type Page = Awaited<ReturnType<Browser["newPage"]>>;
type CDPSession = Awaited<ReturnType<ReturnType<Page["context"]>["newCDPSession"]>>;
type Point = { readonly x: number; readonly y: number };
/** A hand: a mouse, or a finger. */
type Hand = { press(at: Point): Promise<void>; drag(from: Point, to: Point, held?: () => Promise<void>): Promise<void> };

const { values: o } = parseArgs({
  options: { url: { type: "string", default: "http://127.0.0.1:4840/" }, out: { type: "string", default: "/tmp/first-fight" }, phone: { type: "boolean", default: false }, software: { type: "boolean", default: false }, sounds: { type: "boolean", default: false } },
});
const STEPS = 14;
const MOST_TURNS = 14;

const mouse = (page: Page): Hand => ({
  async press(at) {
    await page.mouse.move(at.x, at.y, { steps: 5 });
    await page.mouse.down();
    await page.mouse.up();
  },
  async drag(from, to, held) {
    await page.mouse.move(from.x, from.y, { steps: 5 });
    await page.mouse.down();
    await page.mouse.move(to.x, to.y, { steps: STEPS });
    await held?.();
    await page.mouse.up();
  },
});

const finger = (page: Page, cdp: CDPSession): Hand => ({
  press: (at) => page.touchscreen.tap(at.x, at.y),
  async drag(from, to, held) {
    const touch = (type: "touchStart" | "touchMove" | "touchEnd", at?: Point) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: at === undefined ? [] : [{ x: at.x, y: at.y }] });
    await touch("touchStart", from);
    for (let i = 1; i <= STEPS; i++) {
      await touch("touchMove", { x: from.x + ((to.x - from.x) * i) / STEPS, y: from.y + ((to.y - from.y) * i) / STEPS });
      await page.waitForTimeout(16);
    }
    await held?.();
    await touch("touchEnd");
  },
});

mkdirSync(o.out, { recursive: true });
const browser = await launch(o.software ? ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [], { channel: "chrome" });
const context = await browser.newContext(o.phone ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { viewport: { width: 1728, height: 934 } });
const page = await context.newPage();
const errors: string[] = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => (m.type() === "error" || m.type() === "warning") && errors.push(`${m.type()}: ${m.text()}`));
const hand = o.phone ? finger(page, await context.newCDPSession(page)) : mouse(page);

let shots = 0;
const shot = async (name: string): Promise<void> => {
  await page.screenshot({ path: join(o.out, `${String(++shots).padStart(2, "0")}-${name}.png`) });
};
const say = (line: string): void => console.log(line);
/** What was heard since the last look, a run of one sound told once. */
async function heard(): Promise<void> {
  if (!o.sounds) return;
  const { context: stands, bed, log, errors: faults } = await page.evaluate(() => (window as unknown as { __yard: { audio(): AudioProbe } }).__yard.audio());
  const told: { what: string; n: number }[] = [];
  for (const { sound, outcome } of log) {
    const what = outcome === "played" ? sound : `${sound} (${outcome})`;
    if (told.at(-1)?.what === what) told.at(-1)!.n++;
    else told.push({ what, n: 1 });
  }
  say(`  heard, ${stands}, ${bed?.id ?? "no music"}${bed?.playing === true ? "" : " not playing"}: ${told.map((t) => (t.n > 1 ? `${t.what} x${t.n}` : t.what)).join(", ") || "nothing"}`);
  for (const f of faults) if (!errors.includes(f)) errors.push(f);
}
const rest = (ms: number): Promise<void> => page.waitForTimeout(ms);
/** The middle of the first element drawn for a selector, or null. */
const at = (selector: string): Promise<Point | null> =>
  page.evaluate((s) => {
    for (const e of document.querySelectorAll(s)) {
      const r = e.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && r.right > 0 && r.left < innerWidth) return { x: Math.min(innerWidth - 4, r.x + r.width / 2), y: r.y + r.height / 2 };
    }
    return null;
  }, selector);
const press = async (selector: string): Promise<boolean> => {
  const p = await at(selector);
  if (p !== null) await hand.press(p);
  return p !== null;
};
const names = (selector: string, attribute: string): Promise<readonly string[]> => page.evaluate(([s, a]) => [...document.querySelectorAll(s!)].map((e) => e.getAttribute(a!) ?? ""), [selector, attribute]);

const HELD = '[data-control="aim"]';
const END = '[data-control="end-turn"]:not([disabled]):not([aria-disabled="true"])';
const health = (): Promise<string> => page.evaluate(() => [...document.querySelectorAll("[data-plate], [data-region='plate'], [data-figure]")].map((e) => (e.textContent ?? "").replace(/\s+/g, " ").trim()).filter((x) => /\d+ ?\/ ?\d+/.test(x)).join(" | "));

/** Each plate's health now, and the health the page says it will have after the turn (`data-after`, "?" where it cannot say). */
const plates = (): Promise<{ readonly now: Readonly<Record<string, number>>; readonly after: Readonly<Record<string, string>> }> =>
  page.evaluate(() => {
    const now: Record<string, number> = {};
    const after: Record<string, string> = {};
    for (const e of document.querySelectorAll<HTMLElement>('[data-value-of$=".hp"]')) now[e.dataset["valueOf"]!.slice(0, -3)] = Number(/\d+/.exec(e.textContent ?? "")?.[0]);
    for (const e of document.querySelectorAll<HTMLElement>("[data-after-of]")) if (e.dataset["afterOf"]! in now) after[e.dataset["afterOf"]!] = e.dataset["after"]!;
    return { now, after };
  });
const GRIP = "[data-lever-grip]";
/**
 * The first turn is ended by the lever's own handle: taken and let go, it must pull nothing; pulled to the words END TURN,
 * the turn ends. Regression (2026-12-22): Chrome gave a finger's press on the handle to END TURN, the nearest thing that
 * hears a click, so taking hold of it ended the turn and pulling it did nothing. Only a real browser does that.
 */
async function pullEnd(): Promise<boolean> {
  const box = await page.evaluate((s) => document.querySelector(s)?.getBoundingClientRect().toJSON() as { x: number; y: number; width: number; height: number } | undefined, GRIP);
  const end = await at(END);
  if (box === undefined || end === null) return false;
  const grip = { x: box.x + box.width * 0.2, y: box.y + box.height / 2 };
  const turning = async (): Promise<boolean> => (await at(END)) === null;
  await hand.press(grip);
  await rest(600);
  if (await turning()) broken.push("a press on the lever's handle ended the turn");
  else {
    await hand.drag(grip, end, async () => (await rest(200), shot("lever-in-hand")));
    await rest(300);
    if (!(await turning())) broken.push("the lever's handle, pulled to END TURN, did not end the turn");
  }
  say("  the lever pulled by its handle");
  return turning();
}
/** What the page promised as the last turn was ended, and every promise that did not come true. */
let promised: Readonly<Record<string, string>> | null = null;
const broken: string[] = [];
async function kept(turn: number): Promise<void> {
  if (promised === null) return;
  const { now } = await plates();
  const came = Object.entries(promised).filter(([, n]) => n !== "?").map(([who, n]) => ({ who, n: Number(n), now: now[who] ?? 0 }));
  say(`  turn ${turn} promised and came: ${came.map((x) => `${x.who} ${x.n} ${x.now}`).join(", ")}`);
  for (const x of came) if (x.n !== x.now) broken.push(`turn ${turn}: ${x.who} was to have ${x.n} and has ${x.now}`);
  promised = null;
}

/** Drags the first card of a name to a place; whether it left the hand. */
async function play(card: string, drop: string, picture?: string): Promise<boolean> {
  const before = (await names(HELD, "aria-label")).length;
  const from = await at(`${HELD}[aria-label^="${card}"]`);
  const to = await at(`[data-drop="${drop}"]`);
  if (from === null || to === null) return false;
  await hand.drag(from, to, picture === undefined ? undefined : async () => (await rest(250), shot(picture)));
  await rest(900);
  const after = (await names(HELD, "aria-label")).length;
  say(`  ${card} to ${drop}: ${after < before ? "played" : "still in the hand"}`);
  return after < before;
}

await page.goto(o.url);
if (o.sounds) {
  // The server's root sends the page on to its file, and drops what was asked for with it.
  const there = new URL(page.url());
  there.searchParams.set("hooks", "1");
  await page.goto(there.href);
}
await page.waitForSelector('[data-control="new-run"]');
await rest(2500);
await shot("title");
await press('[data-control="new-run"]');
await rest(500);
await shot("new-run");
await press('[data-control="start"]');
await page.waitForSelector('[data-control="intro-continue"]');
for (let n = 1; (await at('[data-control="intro-continue"]')) !== null && n < 9; n++) {
  await rest(700);
  await shot(`opening-${n}`);
  await press('[data-control="intro-continue"]');
  await rest(300);
}
// Buck's scene comes first, and the three cards he holds out: the first is taken, and the run goes on to the fight.
for (let n = 1; (await at('[data-control="scene-continue"]')) !== null && n < 9; n++) {
  await shot(`buck-${n}`);
  await press('[data-control="scene-continue"]');
  await rest(700);
}
await shot("bucks-cards");
await press('[data-action-key^="mech:train:buck:"]');
await rest(1200);
await shot("fight-opens");
await heard();

let over = false;
for (let turn = 1; turn <= MOST_TURNS && !over; turn++) {
  await page.waitForSelector(END, { timeout: 30_000 }).catch(() => null);
  await rest(600);
  await kept(turn - 1);
  await shot(`turn-${turn}`);
  say(`turn ${turn}: hand ${(await names(HELD, "aria-label")).join(", ")}; ${await health()}`);
  const first = turn === 1;
  const free = async (): Promise<string | undefined> => {
    const drops = (await names('[data-drop^="flatcar:"]', "data-drop")).filter((x) => /^flatcar:\d+$/.test(x));
    return drops.at(-(1 + ((turn - 1) % Math.max(1, drops.length))));
  };
  const foe = async (): Promise<string | undefined> => (await names("[data-drop]", "data-drop")).find((x) => /^e\d+$/.test(x));
  // A Highball once a carriage is coupled: pointed at first, for what it says it will do.
  const highball = '[data-control="highball"]:not([disabled]), [data-action-name="Highball"]:not([disabled])';
  if (turn === 2 && (await at(highball)) !== null) {
    if (!o.phone) {
      const p = (await at(highball))!;
      await page.mouse.move(p.x, p.y, { steps: 5 });
      await rest(500);
      await shot("highball-pointed-at");
    }
    promised = (await plates()).after;
    await press(highball);
    say("  Highball");
    await rest(700);
    await shot("highball-1");
    await rest(900);
    await shot("highball-2");
  } else {
    const target = await foe();
    const place = await free();
    if (target !== undefined) await play("Headbutt", target, first ? "held-over-a-foe" : undefined);
    if (first) await shot("after-a-blow");
    if (place !== undefined) (await play("Brace", place, first ? "held-over-a-carriage" : undefined)) || (await play("Headbutt", place));
    if (first) await shot("after-a-card-is-laid");
    const next = await foe();
    if (next !== undefined) await play("Headbutt", next);
    await shot(`turn-${turn}-played`);
    promised = (await plates()).after;
    if ((first && (await pullEnd())) || (await press(END))) {
      await rest(900);
      await shot(`turn-${turn}-ends`);
    }
  }
  for (let i = 0; i < 40; i++) {
    await rest(300);
    over = await page.evaluate(() => document.querySelector('[data-region="reward"], [data-region="ending"]') !== null);
    if (over || (await at(END)) !== null) break;
  }
  await heard();
}
await rest(1500);
await shot("reward");
say(`the fight ${over ? "ended" : "came to no end"}`);
if (over) {
  await press('[data-zone="reward"] button, [data-card-zone="reward"], [data-region="reward"] [data-action-key^="take"]');
  await rest(1200);
  await shot("after-the-reward");
  for (let n = 1; n <= 12; n++) {
    if ((await at('[data-region="map"] [data-stop-been="next"]')) !== null && (await at('[data-control="scene-continue"]')) === null) break;
    if (!(await press('[data-control="scene-continue"], [data-control="move-on"], [data-move-on]:not([data-control="end-turn"])'))) break;
    await rest(1300);
    await shot(`on-${n}`);
  }
  await rest(900);
  await shot("map");
  if (await press('[data-stop-been="next"]')) {
    await rest(3500);
    await shot("next-stop");
  }
}
for (const e of errors) say(`the page said: ${e}`);
for (const b of broken) say(`a number was wrong: ${b}`);
await browser.close();
process.exitCode = over && errors.length === 0 && broken.length === 0 ? 0 : 1;
