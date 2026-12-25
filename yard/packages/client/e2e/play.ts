// A run played on the page in step with a copy of it in Node: the page opened, each action pressed by its own gesture, and
// after each the page's observation, its drawing, what it shows and what it says against the copy's. act1.spec.ts plays
// whole runs and examples with it, acts.spec.ts one act of a run.

import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";
import type { Action, Observation } from "@yard/core";
import type { SoundLog } from "../src/audio/engine.ts";
import type { AudioHooks } from "../src/audio/install.ts";
import { expected, shown } from "./displayed.ts";
import { followMorning, followSeam, goBack, openFile, perform, performDraft, performLook, waitIdle } from "./drive.ts";
import { hooks, screenKind, watchErrors } from "./helpers.ts";

/** The run in Node that the page is played beside (copy.ts, legs.ts). */
export type Copy = {
  obs(): Observation;
  /** No action is left. */
  done(): boolean;
  next(): { readonly key: string; readonly action: Action };
  apply(action: Action): unknown;
};

/** How long what differs between the page and the copy may take to come right: the drawn stage, made without a graphics card, holds the page for seconds. */
const SHOWS_MS = process.env["YARD_FLAT"] === "1" ? 2000 : 15_000;

/** Every sound that played, every cue that was drawn, and each sound that was missing or came with no sound allowed. */
export const sounds = new Map<string, number>();
export const rows = new Map<string, number>();
export const soundProblems: SoundLog[] = [];

const audio = <T>(page: Page, fn: (a: AudioHooks) => T): Promise<T> => page.evaluate(`(${fn.toString()})(window.__yardAudio)`) as Promise<T>;

async function drainSounds(page: Page): Promise<void> {
  for (const e of await audio(page, (a) => a.drain())) {
    if (e.outcome === "played") sounds.set(e.sound, (sounds.get(e.sound) ?? 0) + 1);
    if (e.outcome === "missing" || e.outcome === "locked") soundProblems.push(e);
  }
}

export async function collectRows(page: Page): Promise<void> {
  const seen = await hooks(page, (y) => (y as unknown as { cues(): Record<string, number> }).cues());
  for (const [k, n] of Object.entries(seen)) rows.set(k, Math.max(rows.get(k) ?? 0, 0) + n);
}

/** A fresh page on the title with an empty profile and sound started by a first press. */
export async function freshPage(page: Page): Promise<string[]> {
  const errors = watchErrors(page);
  // YARD_FLAT=1 plays without the drawn stage, for a machine with no graphics card, where drawing it takes most of the
  // time: every control and every number is played, the picture is not.
  await page.goto(`index.html?hooks=1${process.env["YARD_FLAT"] === "1" ? "&nowebgl=1" : ""}`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await soundOn(page);
  return errors;
}

/** Sound begins with the first press on a page: one beside everything, so that no press of the play goes unheard. */
export async function soundOn(page: Page): Promise<void> {
  await page.mouse.click(5, 5);
  await page.waitForFunction(() => (window as unknown as { __yardAudio: AudioHooks }).__yardAudio.state().context === "running");
}

/**
 * What can be pressed and lies under UNDO, by its name: UNDO has a place of its own on every page. Not what scrolls out from
 * under it, nor a whole room that takes a press.
 */
const underUndo = (page: Page): Promise<readonly string[]> =>
  page.evaluate(() => {
    const undo = document.querySelector("[data-control=undo]");
    if (undo === null) return [];
    const u = undo.getBoundingClientRect();
    const scrolls = (e: Element): boolean => {
      for (let p = e.parentElement; p !== null; p = p.parentElement) if ((p.scrollHeight > p.clientHeight + 1 || p.scrollWidth > p.clientWidth + 1) && /auto|scroll/.test(getComputedStyle(p).overflow)) return true;
      return false;
    };
    return [...document.querySelectorAll("button, a[href], [role=button], [data-action-key]")].flatMap((e) => {
      const b = e.getBoundingClientRect();
      const [left, right, top, bottom] = [Math.max(b.left, u.left), Math.min(b.right, u.right), Math.max(b.top, u.top), Math.min(b.bottom, u.bottom)];
      if (undo.contains(e) || right - left <= 10 || bottom - top <= 10 || b.width * b.height > (innerWidth * innerHeight) / 4 || e.closest("[inert]") !== null || !e.checkVisibility() || scrolls(e)) return [];
      return undo.contains(document.elementFromPoint((left + right) / 2, (top + bottom) / 2)) ? [`${e.getAttribute("aria-label") ?? e.textContent?.trim().slice(0, 40) ?? e.tagName}, ${Math.round(right - left)} by ${Math.round(bottom - top)}`] : [];
    });
  });

/** Every check of one settled moment. `told`: how many of the page's own errors were read before and are not asked about again. */
export async function check(page: Page, copy: Copy, errors: string[], at: string, room9: boolean, told = 0): Promise<void> {
  const obs = copy.obs();
  expect(await hooks(page, (y) => y.observation()), `observation ${at}`).toEqual(obs);
  // What the page had counted up by the end of the replay, against what the rules came to; where they part it says at which number (folds.ts asks it of whole runs in Node).
  expect(await hooks(page, (y) => (y.foldOk() ? null : (y.errors().findLast((e) => e.startsWith("fold mismatch")) ?? "the fold is not what the rules came to"))), `fold ${at}`).toBeNull();
  // A page that is just leaving still stands beside the one that comes, so what differs is read again for a moment.
  await expect(async () => expect(await shown(page, obs), `what the page shows ${at}`).toEqual(expected(obs, room9))).toPass({ timeout: SHOWS_MS, intervals: [100] });
  expect(await underUndo(page), `under UNDO ${at}`).toEqual([]);
  expect(errors, `console ${at}`).toEqual([]);
  expect((await hooks(page, (y) => y.errors())).slice(told), `hook errors ${at}`).toEqual([]);
  await drainSounds(page);
  expect(soundProblems, `sounds ${at}`).toEqual([]);
}

/** Presses the copy's next action on the page, steps the copy by it, and goes through whatever the page plays after it; returns its key. */
export async function playOne(page: Page, copy: Copy, capture: (kind: string) => Promise<void>): Promise<string> {
  const before = copy.obs().screen;
  if (before.view === "reward" && before.choice.choice !== "thing" && before.choice.draft !== undefined) {
    // A page of a witness's draft goes in one press: what is picked on it, then TAKE THESE.
    const { choice } = before;
    const ids: readonly string[] = choice.choice === "card" ? choice.options.map((c) => c.card) : choice.options.map((r) => r.relic);
    const picks: number[] = [];
    const keys: string[] = [];
    for (let n = choice.picks ?? 1; n > 0 && !copy.done(); n--) {
      const { key, action } = copy.next();
      copy.apply(action);
      keys.push(key);
      if (action.t !== "takeCard" && action.t !== "takeRelic") break;
      picks.push(ids.indexOf(action.t === "takeCard" ? action.card : action.relic));
    }
    await performDraft(page, picks);
    await waitIdle(page);
    return keys.join(" ");
  }
  const { key, action } = copy.next();
  let pressed = key;
  if (action.t === "offDuty" && action.what !== "rest") {
    // Study and the Fence are looked at first, and the first thing done there takes the day off (the owner, 2026-12-06).
    copy.apply(action);
    const then = copy.next();
    await performLook(page, action.what, then.key, then.action);
    copy.apply(then.action);
    pressed = `${key} ${then.key}`;
  } else {
    await perform(page, key, action);
    copy.apply(action);
  }
  await waitIdle(page);
  await followOn(page, copy, capture);
  return pressed;
}

/** Goes on through what the page plays between two actions, to where the next one is pressed. */
export async function followOn(page: Page, copy: Copy, capture: (kind: string) => Promise<void>): Promise<void> {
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
  const { screen } = copy.obs();
  if (screen.view === "board") await toCaseFile(page, screen.caller !== undefined);
}

/** Plays the copy's actions through the real controls until the run or the script ends. */
export async function playThrough(page: Page, copy: Copy, errors: string[], label: string, capture: (kind: string) => Promise<void>, most = 3000): Promise<number> {
  let steps = 0;
  for (; steps < most; steps++) {
    await capture(await screenKind(page));
    if (copy.obs().screen.view === "over" || copy.done()) break;
    const key = await playOne(page, copy, capture);
    await check(page, copy, errors, `${label} after ${key} (step ${steps})`, true);
  }
  return steps;
}

/**
 * From the close or the walk home to the office, then its case file open (the board's leads, each with FOLLOW); or to
 * whoever calls at the office that morning, who is answered first.
 */
async function toCaseFile(page: Page, calls: boolean): Promise<void> {
  const caller = page.locator("[data-region=caller]");
  // Somebody who has his answer goes out of the door for a moment yet.
  if (!calls) await expect(caller).toHaveCount(0);
  // The walk home ends by itself, and a touch meant to end it may land in the office a moment late and open the map there:
  // then it is one place more to go back from.
  for (let i = 0; i < 8 && (await page.locator("[data-region=office]").count()) === 0 && (await caller.count()) === 0; i++) {
    await goBack(page);
    await waitIdle(page);
  }
  if (calls) return;
  // Asked again if it did not open: a key pressed while the calendar still turns is taken as "go on".
  const file = page.locator("[data-region=case-file]");
  for (let i = 0; i < 3 && (await file.count()) === 0; i++) {
    await openFile(page);
    await waitIdle(page);
    await file.waitFor({ timeout: 1000 }).catch(() => undefined);
  }
}
