// Her deck changed on the way down, all of it by a real mouse at 1728 by 934: from the first reward a card taken, the one
// it sent home put back, cards tapped and dragged between home and the deck, a tap refused, the arrows and Enter, a pass,
// and practice at the cleaners; the fights between played by the sim's player with the mouse. The page's observation is
// held to a headless copy's after every step. On a page served by `pnpm yard play --game pelagic --live --port 5323`,
// from yard/:
//   node games/pelagic/client/test/deck.browser.ts [--url http://127.0.0.1:5323/] [--shots DIR] [--stops 4] [--seed 7]

import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";
import { readManifest } from "../../../../packages/core/node/manifest.ts";
import { launch } from "../../../../packages/shell/gfx/browser.ts";
import { perform, still } from "../../../../packages/shell/gfx/drive.ts";
import { loadShellClient } from "../../../../packages/shell/node/load.ts";
import type { ActionKey, GameClient } from "../../../../packages/shell/src/game.ts";
import type { ShellHooks } from "../../../../packages/shell/src/page.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { gameRefOf, loadGame, makeBot } from "../../../../packages/sim/src/index.ts";
import type { PgObs, PgState, Shape } from "../shape.tsx";

const { values: o } = parseArgs({ options: { url: { type: "string", default: "http://127.0.0.1:5323/" }, shots: { type: "string" }, stops: { type: "string", default: "4" }, seed: { type: "string", default: "7" } } });
const manifest = readManifest("pelagic");
const { engine } = (await loadShellClient(manifest)) as unknown as GameClient<Shape>;
const pack = await loadGame(gameRefOf(manifest));
type Win = { __yard: ShellHooks };

let faults = 0;
const fault = (...a: unknown[]): void => void (faults++, console.log("FAULT", ...a));

// The first fight on the engine alone, to its reward.
let s: PgState = engine.newRun({ seed: Number(o.seed), difficulty: "regular", variant: null }, engine.profiles.fresh);
const bot = makeBot(pack, { bot: "greedy" });
const first = enginePlayer(engine, pack, bot);
const obs = (): PgObs => engine.observe(s);
for (let n = 0; n < 2000 && obs().screen.view !== "reward"; n++)
  for (const key of first.next(s)) {
    const r = engine.step(s, key);
    if (!r.ok) throw new Error(`${key}: ${r.reason}`);
    s = r.state;
  }

const browser = await launch();
const page = await (await browser.newContext({ viewport: { width: 1728, height: 934 } })).newPage();
page.on("pageerror", (e) => fault("page error", e.message));
page.on("console", (m) => m.type() === "error" && fault("console", m.text().slice(0, 300)));
let shot = 0;
const see = async (name: string): Promise<void> => {
  if (o.shots === undefined) return;
  mkdirSync(o.shots, { recursive: true });
  await page.waitForTimeout(700);
  await page.screenshot({ path: join(o.shots, `${String(shot++).padStart(2, "0")}-${name}.jpg`), type: "jpeg", quality: 88 });
};
const mine = async (): Promise<string> => JSON.stringify(await page.evaluate(() => (window as unknown as Win).__yard.observation()));

/** The copy takes the step the page has just been made to take; the two must say the same. */
async function took(key: string, what: string): Promise<void> {
  const r = engine.step(s, key as ActionKey);
  if (!r.ok) return fault(what, key, "the copy refused", r.reason);
  s = r.state;
  await still(page);
  if ((await mine()) !== JSON.stringify(obs())) fault(what, key, "the page and the copy differ");
}
/** Where a hand goes for it: as soon as it stands in the page and nothing moves it any more (the sand of the note comes up from under the page, those beside one that swims over close up), and no later: what it leaves behind may not lie over it. */
const middle = async (sel: string): Promise<{ x: number; y: number }> => {
  for (let i = 0; i < 300; i++) {
    // Null on a page that is just being turned: a press in the instant its picture is taken goes nowhere (packages/shell/src/app/turn.ts).
    const at = await page.evaluate((q) => {
      const el = document.querySelector(q);
      const moves = (a: Animation): boolean => a.playState === "running" && a.effect?.getComputedTiming().iterations !== Infinity && (a.effect as KeyframeEffect).target?.contains(el) === true;
      const { goesFrom, turnFrom } = document.documentElement.dataset;
      if (el === null || goesFrom !== undefined || turnFrom !== undefined || document.getAnimations().some(moves)) return null;
      const { x, y, width, height } = el.getBoundingClientRect();
      return { x: x + width / 2, y: y + height / 2 };
    }, sel);
    if (at !== null && at.y < 934) return at;
    await page.waitForTimeout(16);
  }
  throw new Error(`${sel} never comes to rest in the page`);
};
const press = async (sel: string): Promise<void> => {
  const at = await middle(sel);
  await page.mouse.click(at.x, at.y);
};
const card = (uid: number): string => `[data-deck-card="${uid}"]`;
const setting = (to: "home" | "down", uid: number): string => `setting:fall:${to}:${uid}`;
const home = (): number[] => obs().deck!.cards.filter((c) => c.home).map((c) => c.uid);
const down = (): number[] => obs().deck!.cards.filter((c) => !c.home && c.stands === "counts").map((c) => c.uid);
const nameOf = (uid: number): string => obs().run.deck.find((c) => c.uid === uid)!.name;
const drag = async (uid: number, row: "home" | "down"): Promise<void> => {
  const [a, b] = [await middle(card(uid)), await middle(`[data-row="${row}"]`)];
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move((a.x + b.x) / 2, (a.y + b.y) / 2, { steps: 6 });
  await see(`drag-${row}`);
  await page.mouse.move(b.x, b.y, { steps: 6 });
  await page.mouse.up();
};

/** The deck's page: a card down and another home by taps, both again by drags, a tap refused, and by the keys alone. */
async function changeDeck(): Promise<void> {
  await press('[data-control="gang"]');
  await see("deck");
  const [back] = home();
  if (back === undefined) return fault("nobody is home to take down");
  const t = Date.now();
  await press(card(back));
  await took(setting("down", back), "tap down");
  const out = down().find((uid) => uid !== back)!;
  await press(card(out));
  await took(setting("home", out), "tap home");
  console.log(`two taps, ${nameOf(back)} down and ${nameOf(out)} home: ${Date.now() - t} ms`);
  await see("deck-tapped");
  await drag(out, "down");
  await took(setting("down", out), "drag down");
  await drag(back, "home");
  await took(setting("home", back), "drag home");
  await see("deck-dragged");
  const was = await mine();
  await press(card(out));
  if (!(await page.locator(card(out)).innerText()).includes("cannot stay")) fault("a card that cannot stay does not say so");
  await see("deck-refused");
  await drag(out, "home");
  if ((await mine()) !== was) fault("a refused card moved");
  const atHome = (): Promise<boolean> => page.evaluate(() => document.activeElement?.closest('[data-row="home"]') != null);
  for (let i = 0; i < 9 && !(await atHome()); i++) await page.keyboard.press("ArrowLeft");
  await see("deck-arrows");
  await page.keyboard.press("Enter");
  await took(setting("down", back), "keys down");
  await page.keyboard.press("Enter");
  await took(setting("home", back), "keys home");
  await see("deck-keys");
  await press('[data-control="drawer-close"]');
}

/** One step of the run by its key: with the mouse where the page has its gesture, else by the page's hook. */
const made: Record<string, number> = {};
async function make(key: string): Promise<void> {
  const what = key.startsWith("mech") ? key.split(":").slice(0, 3).join(":") : key.split(":")[0]!;
  let how = "mouse";
  const before = await page.evaluate(() => (window as unknown as Win).__yard.revision());
  try {
    await perform(page, key);
    await still(page);
  } catch {
    how = "none";
  }
  if ((await page.evaluate(() => (window as unknown as Win).__yard.revision())) === before) {
    how = "hook";
    await page.evaluate((k) => (window as unknown as Win).__yard.act(k), key);
  }
  made[`${what} by ${how}`] = (made[`${what} by ${how}`] ?? 0) + 1;
  await took(key, what);
}

await page.goto(`${o.url}index.html?hooks=1`);
await page.waitForFunction(() => "__yard" in window, null, { timeout: 120_000 });
await page.evaluate(() => (window as unknown as Win).__yard.ready());
await page.evaluate((x: unknown) => (window as unknown as Win).__yard.loadSave(x), s as unknown);
await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("fast"));
await still(page);

const player = enginePlayer(engine, pack, bot);
let stops = 1;
let rewards = 0;
for (let n = 0; n < 3000 && faults < 5; n++) {
  const at = obs();
  const v = at.screen;
  if (v.view === "over") {
    fault("the run ended", v.result);
    break;
  }
  if (v.view === "reward" && v.choice.choice === "card") {
    rewards++;
    await see(`reward-${rewards}`);
    if (rewards === 2) {
      const [hp, gold] = [at.run.hp, at.run.gold];
      console.log("the button says", JSON.stringify(await page.locator('[data-action-key="skipCard"]').innerText()), "at health", hp, "of", at.run.maxHp);
      await press('[data-action-key="skipCard"]');
      await took("skipCard", "pass");
      console.log("one press: health", obs().run.hp - hp, "catch", obs().run.gold - gold);
      await see("passed");
      continue;
    }
    const key = `takeCard:${v.choice.options[0]!.card}`;
    await press(`[data-action-key="${key}"]`);
    if (rewards === 3) {
      // The next stop is one press away at once, the taken card still swimming.
      await page.locator("[data-stop][data-action-key]").first().waitFor();
      const next = (await page.locator("[data-stop][data-action-key]").first().getAttribute("data-action-key"))!;
      const r = engine.step(s, key as ActionKey);
      if (r.ok) s = r.state;
      await press("[data-stop][data-action-key]");
      await took(next, "the next stop at once");
      stops++;
      continue;
    }
    // Regression (2026-12-23): those who may stay home come out of her cards, and a quick press on her cards sent one home.
    if (rewards === 1) {
      const cards = await middle('[data-control="gang"]');
      for (let i = 0; i < 12 && (await page.locator('[data-control="drawer-close"]').count()) === 0; i++) await page.mouse.click(cards.x, cards.y);
      await press('[data-control="drawer-close"]');
    }
    await took(key, "take a card");
    await see(`taken-${rewards}`);
    const [asked] = obs().deck!.asks;
    if (asked !== undefined) {
      // It takes a press once it is there to be seen (stays.tsx `stays-ready`).
      await page.waitForFunction(() => getComputedStyle(document.querySelector("[data-one] button")!).pointerEvents !== "none");
      await press("[data-one] button");
      await page.waitForFunction(() => document.querySelector('[data-control="put-back"]') !== null);
      const sent = Number((await page.locator('[data-control="put-back"]').first().getAttribute("data-action-key"))!.split(":").at(-1));
      await took(setting("home", sent), "stays home");
    }
    const [out] = home();
    console.log("took", v.choice.options[0]!.name, "and home went", home().map(nameOf));
    if (rewards === 1 && out !== undefined) {
      await press('[data-control="put-back"]');
      await took(setting("down", out), "put back");
      await see("put-back");
      const other = down()[0]!;
      await press('[data-control="gang"]');
      await press(card(other));
      await took(setting("home", other), "tap home");
      await press('[data-control="drawer-close"]');
    }
    await changeDeck();
    continue;
  }
  if (v.view === "fence") {
    await see("cleaners");
    const key = at.legal.map((l) => l.key as string).find((k) => k.startsWith("mech:fall:practice:"));
    if (key !== undefined) {
      await press('[data-control="removal"]');
      await see("practise");
      await press(`[data-action-key="${key}"]`);
      await took(key, "practise");
      await see("practised");
      console.log("practised", nameOf(Number(key.split(":").at(-1))), "catch", at.run.gold, "to", obs().run.gold);
    }
    if (obs().screen.view === "fence") await make("leaveFence");
    continue;
  }
  const keys = player.next(s) as readonly string[];
  if (keys.some((k) => k.startsWith("travel:"))) {
    if (stops >= Number(o.stops)) break;
    stops++;
    console.log(`stop ${stops}: health ${at.run.hp}, catch ${at.run.gold}, down ${down().length}, home ${home().length}, ${at.deck!.sources}`);
  }
  for (const key of keys) await make(key);
}
await press('[data-control="gang"]');
await see("the-end");
console.log("stops", stops, "health", obs().run.hp, "cards down", down().length, "home", home().map(nameOf), "made", made, "said by the page", await page.evaluate(() => (window as unknown as Win).__yard.errors()));
await browser.close();
console.log("faults", faults);
process.exit(faults === 0 ? 0 : 1);
