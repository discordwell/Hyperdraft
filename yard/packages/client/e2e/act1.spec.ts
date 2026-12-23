// Whole Act 1 runs through the built site, every action made by clicking the
// real controls (SPEC §14, §15): one run that is won and one that ends in a
// death, then every executable example's script. After every action the page's
// observation must equal a Node copy's, the drawing must end where the state is
// (foldOk), what the page shows must equal the observation (displayed.ts), no
// console error may appear, and no sound may be missing, silent or late.
//
// Across all of it, every cue of SPEC §8.5's event table and §8.7's sound table
// must play at least once, at Fast speed, where a cue moves and sounds; the
// census goes to shots/cue-census.json and the log names any that never did.

import { writeFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Difficulty } from "@yard/core";
import type { SoundLog } from "../src/audio/engine.ts";
import type { AudioHooks } from "../src/audio/install.ts";
import { CUE_ROWS } from "../src/shared/hooks/cue-rows.ts";
import { exampleIds } from "../src/shared/hooks/fixtures.ts";
import { PATCHES } from "../src/audio/patches.ts";
import { expected, shown } from "./displayed.ts";
import { followMorning, followSeam, perform, performLook, waitIdle } from "./drive.ts";
import { hooks, screenKind, shot, watchErrors } from "./helpers.ts";
import { COLD_OPEN, Mirror, findSeed } from "./mirror.ts";
import type { Plan } from "./policy.ts";

test.describe.configure({ mode: "serial" });

/** Off duty on the won run: the Fence first (a removal, a relic or a card), then Rest, then Study, then the Fence again. */
const WIN_PLAN: Plan = { offDuty: ["fence", "rest", "study", "fence"] };
const DEATH_PLAN: Plan = { offDuty: ["rest"] };

const sounds = new Map<string, number>();
const rows = new Map<string, number>();
const soundProblems: SoundLog[] = [];

const audio = <T>(page: Page, fn: (a: AudioHooks) => T): Promise<T> => page.evaluate(`(${fn.toString()})(window.__yardAudio)`) as Promise<T>;

async function drainSounds(page: Page): Promise<void> {
  for (const e of await audio(page, (a) => a.drain())) {
    if (e.outcome === "played") sounds.set(e.sound, (sounds.get(e.sound) ?? 0) + 1);
    if (e.outcome === "missing" || e.outcome === "locked") soundProblems.push(e);
  }
}

async function collectRows(page: Page): Promise<void> {
  const seen = await hooks(page, (y) => (y as unknown as { cues(): Record<string, number> }).cues());
  for (const [k, n] of Object.entries(seen)) rows.set(k, Math.max(rows.get(k) ?? 0, 0) + n);
}

/** A fresh page on the title with an empty profile and sound started by a first press. */
async function freshPage(page: Page): Promise<string[]> {
  const errors = watchErrors(page);
  // YARD_FLAT=1 plays without the drawn stage, for a machine with no graphics card, where drawing it takes most of the
  // time: every control and every number is played, the picture is not.
  await page.goto(`index.html?hooks=1${process.env["YARD_FLAT"] === "1" ? "&nowebgl=1" : ""}`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await page.mouse.click(5, 5);
  await page.waitForFunction(() => (window as unknown as { __yardAudio: AudioHooks }).__yardAudio.state().context === "running");
  return errors;
}

/** Every check of one settled moment. */
async function check(page: Page, mirror: Mirror, errors: string[], at: string, room9: boolean): Promise<void> {
  const obs = mirror.obs();
  expect(await hooks(page, (y) => y.observation()), `observation ${at}`).toEqual(obs);
  expect(await hooks(page, (y) => y.foldOk()), `fold ${at}`).toBe(true);
  expect(await shown(page), `what the page shows ${at}`).toEqual(expected(obs, room9));
  expect(errors, `console ${at}`).toEqual([]);
  expect(await hooks(page, (y) => y.errors()), `hook errors ${at}`).toEqual([]);
  await drainSounds(page);
  expect(soundProblems, `sounds ${at}`).toEqual([]);
}

/** Plays the mirror's actions through the real controls until the run or the script ends. */
async function playThrough(page: Page, mirror: Mirror, errors: string[], label: string, capture: (kind: string) => Promise<void>, most = 3000): Promise<number> {
  let steps = 0;
  for (; steps < most; steps++) {
    const kind = await screenKind(page);
    await capture(kind);
    if (mirror.obs().screen.view === "over" || mirror.done()) break;
    const { key, action } = mirror.next();
    if (action.t === "offDuty" && action.what !== "rest") {
      // Study and the Fence are looked at first, and the first thing done there takes the day off (the owner, 2026-12-06).
      mirror.apply(action);
      const then = mirror.next();
      await performLook(page, action.what, then.key, then.action);
      mirror.apply(then.action);
    } else {
      await perform(page, key, action);
      mirror.apply(action);
    }
    await waitIdle(page);
    // Rule 186: an act's end plays the seam and holds the next act's cold open behind it; the player goes through it
    // to the fight the observation already is (W3: no office on an act's day 1).
    if ((await page.locator("body[data-seam]").count()) > 0) {
      await capture("seam");
      await followSeam(page);
      await waitIdle(page);
    }
    if ((await page.locator("body[data-morning]").count()) > 0) {
      await capture("morning");
      await followMorning(page);
    }
    // Between cases the board's leads are read in the case file: home past the close and the walk to the office (Esc),
    // then the case file open (W4: the office draws its arrivals and opens no page; the leads stand in the file).
    if (mirror.obs().screen.view === "board") await toCaseFile(page);
    await check(page, mirror, errors, `${label} after ${key} (step ${steps})`, true);
  }
  return steps;
}

/**
 * From the close or the walk home to the office, then its case file open (the board's leads, each with FOLLOW); or to
 * whoever calls at the office that morning, who is answered first.
 */
async function toCaseFile(page: Page): Promise<void> {
  const caller = page.locator("[data-region=caller]");
  for (let i = 0; i < 4 && (await page.locator("[data-region=office]").count()) === 0 && (await caller.count()) === 0; i++) {
    await page.keyboard.press("Escape");
    await waitIdle(page);
  }
  if ((await caller.count()) > 0) return;
  if ((await page.locator("[data-region=case-file]").count()) === 0) {
    await page.keyboard.press("f");
    await waitIdle(page);
  }
}

async function wholeRun(page: Page, runSeed: number, difficulty: Difficulty, plan: Plan, label: string, most?: number): Promise<{ result: string; steps: number; screens: Set<string> }> {
  const errors = await freshPage(page);
  const screens = new Set<string>();
  const capture = async (kind: string) => {
    if (screens.has(kind)) return;
    screens.add(kind);
    await shot(page, `${label}-${kind}`);
  };
  // A real NEW RUN from the title, then the seeded run the mirror copies, saved like a real one.
  await capture("title");
  await page.locator("[data-control=new-run]").click();
  await page.locator(`[data-control=${difficulty}]`).click();
  // Story v3 7.1 (K9): every run opens on the cold open frozen and black; Esc takes each on to the fight, the case's
  // name over its first frame (W3: no case card).
  for (let i = 0; i < 3 && (await page.locator("[data-region=prologue]").count()) > 0; i++) await page.keyboard.press("Escape");
  await expect(page.locator("body")).toHaveAttribute("data-screen", "encounter");
  // The fight itself, its hand dealt: the case's name stands over it for a moment only, gone on a slow page before it is looked for.
  await expect(page.locator("[data-region=prologue]")).toHaveCount(0);
  await expect(page.locator("[data-select]").first()).toBeVisible();
  await hooks(page, (y) => y.setSpeed("fast"));
  await waitIdle(page);
  await page.evaluate(([s, d, c]) => (window as unknown as { __yard: { load(x: unknown, o: unknown): Promise<void> } }).__yard.load({ newRun: { seed: s, difficulty: d, coldOpen: c } }, { save: true }), [runSeed, difficulty, COLD_OPEN] as const);
  const mirror = Mirror.run(runSeed, difficulty, COLD_OPEN, plan);
  await check(page, mirror, errors, `${label} at the start`, true);
  const steps = await playThrough(page, mirror, errors, label, capture, most);
  if (steps === most) return { result: "stopped", steps, screens };
  const end = mirror.obs().screen;
  expect(end.view, `${label} reached the end of the run`).toBe("over");
  if (end.view === "over" && end.result === "lost") {
    await expect(page.locator("body")).toHaveAttribute("data-screen", "room9");
    await capture("room9");
    await page.locator("[data-control=statement]").click();
  }
  await expect(page.locator("body")).toHaveAttribute("data-screen", "over");
  await capture("over");
  await check(page, mirror, errors, `${label} on the summary`, false);
  await collectRows(page);
  return { result: end.view === "over" ? end.result : "?", steps, screens };
}

// The quick check before a landing: does the page still play. The whole acts below are for a build about to be played.
test("the first forty actions of a Hard run, clicked", async ({ page }) => {
  const run = await wholeRun(page, 3, "hard", WIN_PLAN, "first", 40);
  console.log(`first forty: ${run.result} after ${run.steps} actions, screens ${[...run.screens].join(" ")}`);
  expect([...run.screens]).toEqual(expect.arrayContaining(["title", "encounter"]));
});

test("a won Act 1 run, every action clicked", async ({ page }) => {
  test.setTimeout(20 * 60_000);
  // A won run that shows every run screen and in which a lead goes cold with its consequence, so SPEC §8.5's
  // leadGone row for it plays too.
  const s = findSeed("regular", WIN_PLAN, (r) => r.result === "won" && r.leadsGone.has("consequence") && r.views.has("fence") && r.views.has("study"));
  const run = await wholeRun(page, s, "regular", WIN_PLAN, "won");
  console.log(`won run: seed ${s}, ${run.steps} actions, screens ${[...run.screens].join(" ")}`);
  expect(run.result).toBe("won");
  for (const k of ["title", "encounter", "board", "reward", "fence", "study", "over"]) expect(run.screens, `screen ${k} was shown`).toContain(k);
  // A reload on the summary returns to the same moment.
  const before = await hooks(page, (y) => y.observation());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await page.locator("[data-control=continue]").click();
  expect(await hooks(page, (y) => y.observation())).toEqual(before);
});

test("an Act 1 run that ends in a death, every action clicked", async ({ page }) => {
  test.setTimeout(20 * 60_000);
  // A Hard run that goes down late in the act, so the death comes after a whole run's worth of screens.
  const s = findSeed("hard", DEATH_PLAN, (r) => r.result === "lost" && r.day >= 8);
  const run = await wholeRun(page, s, "hard", DEATH_PLAN, "death");
  console.log(`death run: seed ${s} Hard, ${run.steps} actions, screens ${[...run.screens].join(" ")}`);
  expect(run.result).toBe("lost");
  for (const k of ["encounter", "board", "reward", "room9", "over"]) expect(run.screens, `screen ${k} was shown`).toContain(k);
});

test("every executable example, its script clicked", async ({ page }) => {
  test.setTimeout(20 * 60_000);
  const errors = await freshPage(page);
  await hooks(page, (y) => y.setSpeed("fast"));
  let actions = 0;
  for (const id of exampleIds) {
    await page.evaluate((x) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load({ example: x, at: "start" }), id);
    const mirror = Mirror.example(id);
    await check(page, mirror, errors, `${id} at the start`, true);
    actions += await playThrough(page, mirror, errors, id, async () => {});
  }
  console.log(`examples: ${exampleIds.length}, ${actions} actions`);
  await collectRows(page);
});

/** §8.5 rows nothing in today's core can produce, each with why. A row listed here that starts playing fails the census too. */
const UNREACHABLE: Readonly<Record<string, string>> = {
  "cardMoved:gone": "the core never moves a card to `gone`: a temporary card leaves the deck with `cardRemoved` when its encounter or act ends",
  "cardMoved:other": "every move the core makes falls in a named row; this is the table's catch-all",
};

test("every cue in the spec's tables played", () => {
  const silentRows = CUE_ROWS.filter((r) => !rows.has(r) && UNREACHABLE[r] === undefined);
  const nowReached = Object.keys(UNREACHABLE).filter((r) => rows.has(r));
  const silentSounds = Object.keys(PATCHES).filter((id) => !sounds.has(id));
  const census = { rows: Object.fromEntries([...rows].sort()), sounds: Object.fromEntries([...sounds].sort()), neverRows: silentRows, unreachable: UNREACHABLE, neverSounds: silentSounds };
  writeFileSync(new URL("../shots/cue-census.json", import.meta.url), `${JSON.stringify(census, null, 1)}\n`);
  console.log(`cue census: ${rows.size} of ${CUE_ROWS.length} event rows, ${sounds.size} of ${Object.keys(PATCHES).length} sounds`);
  if (silentRows.length > 0) console.log(`event rows that never played: ${silentRows.join(", ")}`);
  for (const [r, why] of Object.entries(UNREACHABLE)) console.log(`event row ${r} cannot play: ${why}`);
  if (silentSounds.length > 0) console.log(`sounds that never played: ${silentSounds.join(", ")}`);
  expect(silentRows).toEqual([]);
  expect(nowReached, "rows listed as unreachable that played").toEqual([]);
});
