// Turns an action into presses on the real controls (SPEC §6.14): drag a
// card to the stage or its enemy; stage each card of a
// spend by its symbols and the slot that lights, then END TURN; open the removal dialog and pick
// the card; every other action is one button. Before each final press it
// checks that exactly one enabled element carries the action's key (§14.1).

import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";
import type { Action } from "@yard/core";
import { parseSpendPayload } from "@yard/core";
import { dragPlay } from "./drag-play.ts";

const sel = (key: string): string => `[data-action-key="${key.replace(/["\\]/g, "\\$&")}"]`;

export async function waitIdle(page: Page, timeout = 20_000): Promise<void> {
  await page.waitForFunction(() => (window as unknown as { __yard: { idle(): boolean } }).__yard.idle(), undefined, { timeout, polling: 20 });
}

async function pressKey(page: Page, key: string): Promise<void> {
  const enabled = page.locator(`${sel(key)}:not([disabled])`);
  await expect(enabled, `exactly one enabled control carries ${key}`).toHaveCount(1);
  // What has just come up takes no press yet (client shared/ui/aim.ts).
  await waitIdle(page);
  await enabled.click();
}

async function visible(page: Page, css: string): Promise<boolean> {
  return (await page.locator(css).count()) > 0;
}

/**
 * Rule 186: between two acts the client plays the seam and holds the next act's cold open behind it. A player goes on
 * through it (Esc on the close and each cutscene, a key on the heal and the act card), and the cold open's fight follows
 * the opening's last picture, its name over the first frame (BUILD-WORDS W3: no office on an act's day 1).
 */
export async function followSeam(page: Page): Promise<void> {
  for (let i = 0; i < 40 && (await visible(page, "body[data-seam]")); i++) {
    await page.keyboard.press("Escape");
    await waitIdle(page);
  }
  await expect(page.locator("body[data-seam]")).toHaveCount(0);
}

/** A day with a case of its own (the boss's, an act's late case) has its morning first: home to the office, and out of its door to the case. */
export async function followMorning(page: Page): Promise<void> {
  const door = "[data-region=office]:not(:has([data-region=case-file])) [data-control=day-case]";
  for (let i = 0; i < 3 && !(await visible(page, door)); i++) await page.keyboard.press("Escape");
  await page.locator(door).click();
  await expect(page.locator("body[data-morning]")).toHaveCount(0);
  await waitIdle(page);
}

/** Whether today's board has one way on, as the office reads it (hub/way-on.ts dayWayOn): the beat, or one lead's one route. */
async function oneWayOn(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    type Obs = { screen: { view: string }; legal: { action: { t: string } }[] };
    const o = (window as unknown as { __yard: { observation(): Obs } }).__yard.observation();
    if (o.screen.view !== "board") return false;
    const day = o.legal.filter((l) => l.action.t === "follow" || l.action.t === "offDuty" || l.action.t === "walkBeat");
    const only = day.length === 1 ? day[0]! : null;
    return only !== null && (only.action.t === "walkBeat" || only.action.t === "follow");
  });
}

/** A card spent by two presses: one on its symbols lifts it, and lights the slot that takes the other. */
export async function spendCard(page: Page, uid: number): Promise<void> {
  // A person points at the left of its symbols, clear of the chain that lies over the edge of two paired cards (Hand.tsx `TIE`).
  const band = page.locator(`[data-select="${uid}"] .enc-band, [data-spend="${uid}"]`).first();
  const box = await band.boundingBox();
  await band.click(box === null ? {} : { position: { x: Math.min(24, box.width / 2), y: box.height / 2 } });
  await page.locator('.enc-clip-slot[data-lit="true"]').click();
}

export async function perform(page: Page, key: string, action: Action): Promise<void> {
  await waitIdle(page);
  if (await visible(page, "body[data-seam]")) await followSeam(page);
  if (await visible(page, "body[data-morning]")) await followMorning(page);
  switch (action.t) {
    case "play": {
      await dragPlay(page, action.card, action.target);
      return;
    }
    case "endTurn": {
      const sp = parseSpendPayload(action.payload)!;
      for (const uid of sp.spend) {
        if ((await page.locator(`[data-staged="true"][data-card-uid="${uid}"]`).count()) > 0) continue;
        await spendCard(page, uid);
      }
      if (sp.optionalFirst) await page.locator("[data-control=optional-first]").click();
      // A guarded END TURN (SPEC §6.8) carries the key on its arm button: the first press arms, the second sends.
      if (await visible(page, `${sel(key)}[data-arms]`)) await pressKey(page, key);
      await pressKey(page, key);
      return;
    }
    case "scryPlace": {
      // The scry panel shows every card at once (the owner, 2026-12-06, BRIEF 5.12) and its DONE carries the arrangement
      // as the answer: a number picks a card of the kept row, Backspace sends it to the tray, Left moves it earlier.
      const shown = await page.evaluate(() => {
        const p = (window as unknown as { __yard: { observation(): { screen: { pending: { window: { uid: number }[]; revealed: { uid: number }[] } } } } }).__yard.observation().screen.pending;
        return [...p.window, ...p.revealed].map((c) => c.uid);
      });
      const want = action.window as readonly number[];
      let kept = [...shown];
      const digit = async (n: number) => {
        for (const ch of n === 10 ? "0" : String(n)) await page.keyboard.press(ch);
      };
      for (const uid of shown.filter((u) => !want.includes(u))) {
        await digit(kept.indexOf(uid) + 1);
        await page.keyboard.press("Backspace");
        kept = kept.filter((u) => u !== uid);
      }
      for (let i = 0; i < want.length; i++) {
        const j = kept.indexOf(want[i]!);
        if (j === i) continue;
        await digit(j + 1);
        for (let k = 0; k < j - i; k++) await page.keyboard.press("ArrowLeft");
        kept.splice(j, 1);
        kept.splice(i, 0, want[i]!);
      }
      await pressKey(page, key);
      return;
    }
    // At the desk, on the shop's counter, and where a case pays work on the deck, the first press picks the thing up and the second does it.
    case "buyCard":
    case "buyRelic":
    case "upgrade":
    case "copyCard":
    case "letGo":
      await pickAndDo(page, key);
      return;
    case "removeCard": {
      if (await visible(page, "[data-region=study]")) {
        await pickAndDo(page, key);
        return;
      }
      // At the Fence the deck opens in a dialog. Where a gift takes a card out, the deck is the screen and each card is
      // its own button.
      if (await visible(page, "[data-open=remove]")) {
        const tile = `[data-region=remove-dialog] [data-card-uid="${action.card}"]`;
        await page.locator("[data-open=remove]").click();
        if (!(await visible(page, tile))) return actItself(page, key);
        await page.locator(tile).click();
      }
      await pressKey(page, key);
      return;
    }
    case "follow":
    case "offDuty":
    case "walkBeat": {
      // A day with one way on (client/src/run/hub/way-on.ts): walking the beat, or one lead's one route (a forced day's,
      // or the board's only lead with no day off open; Her Mark 4c, item 4), whose case file and map carry no FOLLOW. The office's door takes it: home to the office, the case file shut,
      // and the door, the one control that carries the key.
      if (await oneWayOn(page)) {
        const office = "[data-region=office]:not(:has([data-region=case-file]))";
        for (let i = 0; i < 3 && !(await visible(page, office)); i++) await page.keyboard.press("Escape");
        await expect(page.locator(`${sel(key)}.hot-lit`), `the office's door carries ${key}`).toHaveCount(1);
        await pressKey(page, key);
        return;
      }
      // Between cases (office-and-city.md §1.1): from wherever the player stands, home to the office (the close scene's
      // Esc), then a lead from the case file, a day off at its place (the office in Act 1, else the map).
      // A day off's place (Act 1's cot and lamp in the office, else its building's sign on the map) asks before the key shows.
      const at = action.t === "offDuty" ? `[data-ask-off="${action.what}"]` : null;
      for (let i = 0; i < 3 && !(await visible(page, `${sel(key)}:not([disabled])`)) && !(at !== null && (await visible(page, `[data-region=office]:not(:has([data-region=case-file])) ${at}, [data-region=map] ${at}`))); i++) {
        if (await visible(page, "[data-region=office]:not(:has([data-region=case-file]))")) {
          await page.keyboard.press(action.t === "follow" ? "f" : action.t === "offDuty" ? "m" : "Escape");
        } else await page.keyboard.press("Escape");
      }
      // A day off's place asks first (hub look, defect 2): its sign or the office's cot or lamp opens the question.
      if (at !== null && !(await visible(page, `${sel(key)}:not([disabled])`))) {
        await waitIdle(page);
        await page.locator(at).first().click();
      }
      await pressKey(page, key);
      return;
    }
    default:
      // What somebody at the office door has: he is seen once the case file is shut, his tag opens it, and the press that
      // buys it is on it.
      if (key.startsWith("mech:case:door:") && !(await visible(page, pickSel(key)))) await page.keyboard.press("Escape");
      if (await visible(page, pickSel(key))) await page.locator(pickSel(key)).click();
      await pressKey(page, key);
  }
}

/** A card of the deck to pick up; the press that works on it is on the card picked up. */
const pickSel = (key: string): string => `[data-pick-up="${key.replace(/["\\]/g, "\\$&")}"]`;

/** Picks up the card of the list that `key` works on and presses what works on it. */
async function pickAndDo(page: Page, key: string): Promise<void> {
  if (!(await visible(page, pickSel(key)))) return actItself(page, key);
  await page.locator(pickSel(key)).click();
  await pressKey(page, key);
}

/** Equal cards stand in a list once, for one of them: what a run does with another of them goes to the page by its key. */
async function actItself(page: Page, key: string): Promise<void> {
  const done = await page.evaluate((k) => (window as unknown as { __yard: { act(key: string): Promise<{ readonly ok: boolean }> } }).__yard.act(k), key);
  expect(done.ok, `the page takes ${key}`).toBe(true);
}
const lookSel = (key: string): string => `[data-look-key="${key.replace(/["\\]/g, "\\$&")}"]`;

/** Goes to a day off's place (Act 1's cot and lamp in the office, else its building's sign on the map) and opens its look. */
export async function openDayOff(page: Page, what: "rest" | "study" | "fence"): Promise<void> {
  const at = `[data-ask-off="${what}"]`;
  for (let i = 0; i < 3 && !(await visible(page, `[data-region=office]:not(:has([data-region=case-file])) ${at}, [data-region=map] ${at}`)); i++) {
    if (await visible(page, "[data-region=office]:not(:has([data-region=case-file]))")) await page.locator("[data-thing=wall_map]").click();
    else await page.keyboard.press("Escape");
  }
  await page.locator(at).first().click();
  await expect(page.locator(`[data-region=dayoff-look][data-look=${what}]`)).toBeVisible();
}

/**
 * A day off at Study or the Fence, which its first upgrade, purchase or removal takes (the owner, 2026-12-06): its
 * place opens its look, and the control for `then` (a key legal in the look) sends the day off and `then` together.
 */
export async function performLook(page: Page, what: "study" | "fence", then: string, action: Action): Promise<void> {
  await waitIdle(page);
  if (action.t === "leaveFence" || action.t === "finishStudy") throw new Error(`the client takes no day off that does nothing there: ${what} then ${then}`);
  await openDayOff(page, what);
  if (action.t === "removeCard") await page.locator("[data-region=dayoff-look] [data-open=remove]").click();
  // A card its list shows by another, equal one.
  const stacked = action.t === "removeCard" ? `[data-region=remove-dialog] [data-card-uid="${action.card}"]` : action.t === "upgrade" ? `[data-region=dayoff-look] ${pickSel(then)}` : null;
  if (stacked !== null && !(await visible(page, stacked))) {
    await actItself(page, `offDuty:${what}`);
    return actItself(page, then);
  }
  if (action.t === "removeCard") await page.locator(stacked!).click();
  if (action.t === "upgrade" || action.t === "buyCard" || action.t === "buyRelic") await page.locator(`[data-region=dayoff-look] ${pickSel(then)}`).click();
  const enabled = page.locator(`[data-region=dayoff-look] ${lookSel(then)}:not([disabled])`);
  await expect(enabled, `exactly one enabled control in the look carries ${then}`).toHaveCount(1);
  await waitIdle(page);
  await enabled.click();
}
