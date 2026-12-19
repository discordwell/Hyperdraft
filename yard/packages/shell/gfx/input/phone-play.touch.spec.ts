// A game on a phone, played from its title by a finger alone (the YARD kit, DESIGN 1.1; LN472: "I want to play them on
// my phone"). The phone run of the graphics loop (loops/client.ts `gfxPhonePlan`), for a game whose client has the
// phone form: in the touch projects (gfx/playwright.config.ts, Chromium's real touches and WebKit's touch pointer
// events, input/finger.ts), at the first size of the phone grid held on its side (harness/targets.ts PHONE_GRID) at a
// phone's pixel ratio.
//
// The same runs as the desk's play spec (the play plan, loops/play-plan.ts), each action made by the game's own gesture
// for it (gfx/drive.ts `perform` by touch): a tap for a click, a finger drawn from a card to its target for a drag, and
// no key, ever: a play whose only gesture is a key fails the run, named. NEW RUN, a difficulty, START, every panel
// pressed past, all by a tap. Every page kind every run that passes a fight and ends goes through is reached, each in
// the phone form with no ask over it and no sideways scroll; on the way it stops (a photograph and the phone read,
// attached) on the game's introduction, a step of the map, and a reward that offers a trophy, where the runs reach them.
// Through it all the page is held to have had no press but a touch's and no key (`inputs`, counted in the page).

import type { Page, TestInfo } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { PHONE_GRID } from "../../../../harness/targets.ts";
import type { ShellHooks } from "../../src/page.ts";
import { perform, still, tapOn } from "../drive.ts";
import type { PhoneRead } from "../phone.ts";
import { collectPhone } from "../phone.ts";
import type { Finger } from "./finger.ts";
import { ACT_MS, finger } from "./finger.ts";
import type { Plan } from "./plan.ts";
import { derivePlan } from "./plan.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page plays no run");

/** The first phone size held on its side, at a phone's pixel ratio. */
const [W, H] = PHONE_GRID[0];
test.use({ viewport: { width: W, height: H }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });

const LIVE_PAGE = "index.html?hooks=1&motion=off";
/** The page kinds every run that passes a fight and ends goes through (as input/play.spec.ts). */
const KINDS = ["title", "newRun", "fight", "reward", "run", "ending"] as const;

const kind = (page: Page) => page.evaluate(() => document.body.getAttribute("data-page-kind"));
const legal = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.legal().map((l) => l.key));
const errors = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.errors());

/**
 * The presses and keys the page has had, counted in the page from its first script on, across every load: a pointer
 * pressed by its type (a touch's, a mouse's, a pen's) and every key pressed. A finger alone gives touches and no key.
 */
type Inputs = { touch: number; mouse: number; pen: number; keys: number };

async function counted(page: Page): Promise<Inputs> {
  const inputs: Inputs = { touch: 0, mouse: 0, pen: 0, keys: 0 };
  await page.exposeFunction("__yardInput", (k: keyof Inputs) => void (inputs[k] += 1));
  await page.addInitScript(() => {
    const send = (window as unknown as { __yardInput(k: string): void }).__yardInput;
    addEventListener("pointerdown", (e) => send(e.pointerType === "touch" ? "touch" : e.pointerType === "pen" ? "pen" : "mouse"), true);
    addEventListener("keydown", () => send("keys"), true);
  });
  return inputs;
}

async function open(page: Page, url: string): Promise<void> {
  await page.goto(url);
  await page.waitForFunction(() => "__yard" in window);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
}

/** Where the page is: its kind, what is over it, the introduction's screen, the game's revision. */
const place = (page: Page): Promise<string> =>
  page.evaluate(() => [document.body.getAttribute("data-page-kind"), document.body.getAttribute("data-page-over"), document.querySelector("[data-region=intro]")?.getAttribute("data-intro-screen"), (window as unknown as Win).__yard.revision()].join("#"));

/**
 * A tap that moves the page on, and the wait for it: a touch's click comes when the browser has read the gesture,
 * after the finger lifts, so the page is read again only once it has moved (its kind, its panel, its screen or the
 * game's revision). Throws when it does not move.
 */
async function tapOnward(page: Page, f: Finger, sel: string, nth = 0): Promise<void> {
  const was = await place(page);
  await tapOn(page, f, sel, nth);
  await page
    .waitForFunction((was) => [document.body.getAttribute("data-page-kind"), document.body.getAttribute("data-page-over"), document.querySelector("[data-region=intro]")?.getAttribute("data-intro-screen"), (window as unknown as Win).__yard.revision()].join("#") !== was, was, { timeout: ACT_MS })
    .catch(() => {
      throw new Error(`a tap on ${sel} did not move the page on in ${ACT_MS / 1000} s`);
    });
  await still(page);
}

/** A panel drawn over the page and pressed to go on (the introduction, a card between acts): tapped past, its last control. */
async function pastPanels(page: Page, f: Finger, onIntro: () => Promise<void>): Promise<void> {
  for (let i = 0; i < 8; i++) {
    const over = await page.evaluate(() => document.body.getAttribute("data-page-over"));
    if (over === null || over.startsWith("drawer:")) return;
    if (over === "intro") await onIntro();
    if ((await page.locator("[data-move-on]:not([disabled])").count()) === 0) throw new Error(`a panel (${over}) is over the page with no control a finger presses to go on`);
    // The panel is drawn after the page it stands over: its own control is the last that moves on.
    await tapOnward(page, f, "[data-move-on]:not([disabled])", -1);
  }
}

/** The phone read of the page now: its form, its asks, its scroll. */
const phoneRead = (page: Page): Promise<PhoneRead> => page.evaluate(collectPhone);

/** A stop on the way: the page photographed and its phone read attached, by name. */
async function stop(page: Page, info: TestInfo, name: string, stops: Set<string>): Promise<void> {
  if (stops.has(name)) return;
  stops.add(name);
  const r = await phoneRead(page);
  const small = r.presses.filter((p) => p.hit === null || Math.min(p.hit.w, p.hit.h) < 43.5).map((p) => `${p.id} ${p.hit === null ? "unreached" : `${p.hit.w}x${p.hit.h}`}`);
  await info.attach(`phone-${name}.png`, { body: await page.screenshot(), contentType: "image/png" });
  await info.attach(`phone-${name}.json`, { body: JSON.stringify({ form: r.form, asks: r.asks, scroll: r.scroll, window: r.window, presses: r.presses.length, small }, null, 1), contentType: "application/json" });
  console.log(`phone: stopped on ${name} (${await kind(page)}): ${r.presses.length} things a finger presses${small.length === 0 ? "" : `, ${small.length} under the floor: ${small.slice(0, 6).join(", ")}`}`);
}

/** The page drawn for a phone: the phone form, no ask over it, nothing to scroll sideways. */
async function fitsPhone(page: Page, where: string): Promise<void> {
  const r = await phoneRead(page);
  expect({ form: r.form, asks: r.asks.filter((a) => a.shown).map((a) => a.ask), sideways: r.scroll.w > r.window.w + 1 }, `${where}: drawn for a phone held on its side`).toEqual({ form: "phone", asks: [], sideways: false });
}

/** One listed run, from the title to its ending, by a finger alone; the page kinds it reached, in order. */
async function playRun(page: Page, f: Finger, info: TestInfo, run: Plan["runs"][number], seen: Set<string>, stops: Set<string>): Promise<string[]> {
  const reached: string[] = [];
  const saw = async (): Promise<string> => {
    const k = (await kind(page)) ?? "title";
    if (!reached.includes(k)) {
      reached.push(k);
      if (!seen.has(k)) await fitsPhone(page, `seed ${run.seed}, the first ${k} page`);
    }
    seen.add(k);
    return k;
  };
  await open(page, `${LIVE_PAGE}&seed=${run.seed}`);
  expect(await saw()).toBe("title");
  await tapOnward(page, f, '[data-control="new-run"]');
  expect(await saw()).toBe("newRun");
  await tapOn(page, f, '[data-setting="difficulty-regular"]');
  await tapOnward(page, f, '[data-control="start"]');
  const intro = () => stop(page, info, "intro", stops);
  await pastPanels(page, f, intro);

  let n = 0;
  for (let step = 0; step < run.keys.length + 50; step++) {
    await still(page);
    await pastPanels(page, f, intro);
    const k = await saw();
    expect(await errors(page), `seed ${run.seed}: ${k}, action ${n}`).toEqual([]);
    if (k === "ending") return reached;
    const keys = await legal(page);
    if (keys.length === 0) {
      // A page of the game's own with nothing to decide (a rest): its control that moves on.
      await tapOnward(page, f, "[data-move-on]:not([disabled])");
      continue;
    }
    const key = run.keys[n];
    if (key === undefined) throw new Error(`seed ${run.seed}: the run's ${run.keys.length} actions are taken and the page is on a ${k} page, not an ending`);
    expect(keys, `seed ${run.seed}, action ${n + 1}: the page offers ${key}, which the engine alone took there`).toContain(key);
    if (k === "run") await stop(page, info, "map", stops);
    if (k === "reward" && keys.some((x) => x.startsWith("takeRelic"))) await stop(page, info, "trophy", stops);
    await perform(page, key, { kind: "touch", finger: f });
    n++;
  }
  throw new Error(`seed ${run.seed}: no ending within ${run.keys.length + 50} steps`);
}

test("runs played on a phone from the title by a finger alone: every page kind, no mouse, no key", async ({ page, browserName }, info) => {
  test.setTimeout(1_200_000);
  const inputs = await counted(page);
  const plan = derivePlan(process.env["YARD_GAME"]!);
  expect(plan.runs.length, `no seed of ${plan.tried.length} wins its first fight and ends: ${plan.rule}`).toBeGreaterThan(0);
  const f = await finger(page, browserName);
  const seen = new Set<string>();
  const stops = new Set<string>();
  const played: string[] = [];
  for (const [i, run] of plan.runs.entries()) {
    if (KINDS.every((k) => seen.has(k))) break;
    if (i > 0) await page.evaluate(() => localStorage.clear());
    const reached = await playRun(page, f, info, run, seen, stops);
    played.push(`seed ${run.seed}: ${reached.join(" ")}`);
    console.log(`phone: played seed ${run.seed} by touch in ${browserName}: reached ${reached.join(", ")}`);
  }
  const bound = `${played.length} of the ${plan.runs.length} listed runs (${played.join("; ")})`;
  info.annotations.push({ type: "phone", description: `${bound}; stops: ${[...stops].join(", ") || "none"}; inputs ${JSON.stringify(inputs)}` });
  console.log(`phone: ${browserName}: ${inputs.touch} touches, ${inputs.mouse} mouse presses, ${inputs.pen} pen presses, ${inputs.keys} keys; stopped on ${[...stops].join(", ") || "nothing"}; page kinds ${[...seen].join(", ")}`);
  for (const k of KINDS) expect([...seen], `no run reached a ${k} page by touch, in ${bound}`).toContain(k);
  expect(stops.has("map"), "a step of the map was taken by touch").toBe(true);
  expect({ mouse: inputs.mouse, pen: inputs.pen, keys: inputs.keys }, "a finger alone: no mouse, no pen, no key").toEqual({ mouse: 0, pen: 0, keys: 0 });
  expect(inputs.touch, "every press a touch").toBeGreaterThan(0);
});

// The run's own plant: a play whose only gesture is a key cannot be made on a phone, and the drive says so by name.
test("a play whose only gesture is a key fails the phone run, named", async ({ page, browserName }) => {
  await open(page, LIVE_PAGE);
  const f = await finger(page, browserName);
  await tapOnward(page, f, '[data-control="new-run"]');
  await tapOnward(page, f, '[data-control="start"]');
  const key = await page.evaluate(() => {
    const y = (window as unknown as Win).__yard;
    const first = y.legal()[0]?.key ?? null;
    if (first === null) return null;
    // The plant: the game's gesture table gives this action a key and nothing else.
    const own = y.gesture.bind(y);
    y.gesture = (k: string) => (k === first ? { kind: "key", key: "Enter" } : own(k));
    return first;
  });
  expect(key, "a legal action on the page after START").not.toBeNull();
  await expect(perform(page, key!, { kind: "touch", finger: f })).rejects.toThrow(/its only gesture is the key Enter, and a phone has no keys/);
});
