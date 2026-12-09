// Turns an action into presses on the real controls (SPEC §6.14): select a
// card and press PLAY, PLAY ON or AIM then an enemy; stage each card of a
// spend with its SPEND band, then END TURN; open the removal dialog and pick
// the card; every other action is one button. Before each final press it
// checks that exactly one enabled element carries the action's key (§14.1).

import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";
import type { Action } from "@yard/core";
import { parseSpendPayload } from "@yard/core";

const sel = (key: string): string => `[data-action-key="${key.replace(/["\\]/g, "\\$&")}"]`;

export async function waitIdle(page: Page, timeout = 20_000): Promise<void> {
  await page.waitForFunction(() => (window as unknown as { __yard: { idle(): boolean } }).__yard.idle(), undefined, { timeout, polling: 20 });
}

async function pressKey(page: Page, key: string): Promise<void> {
  const enabled = page.locator(`${sel(key)}:not([disabled])`);
  await expect(enabled, `exactly one enabled control carries ${key}`).toHaveCount(1);
  await enabled.click();
}

async function visible(page: Page, css: string): Promise<boolean> {
  return (await page.locator(css).count()) > 0;
}

/**
 * Rule 186: between two acts the client plays the seam and holds the next act's cold open behind its office. A player
 * goes on through it (Esc on the close and each cutscene, a key on the heal and the act card), reads the office's call,
 * opens the case file and follows its one card, the cold open, whose case card then plays.
 */
export async function followSeam(page: Page): Promise<void> {
  for (let i = 0; i < 40 && (await visible(page, "body[data-seam]")); i++) {
    if (await visible(page, "[data-control=follow-cold-open]")) await page.locator("[data-control=follow-cold-open]").click();
    else if (await visible(page, "body[data-seam=office]")) {
      if (await visible(page, "[data-region=passage]")) await page.keyboard.press("Escape");
      else await page.keyboard.press("f");
    } else await page.keyboard.press("Escape");
    await waitIdle(page);
  }
  await expect(page.locator("body[data-seam]")).toHaveCount(0);
}

export async function perform(page: Page, key: string, action: Action): Promise<void> {
  await waitIdle(page);
  if (await visible(page, "body[data-seam]")) await followSeam(page);
  switch (action.t) {
    case "play": {
      if (!(await visible(page, sel(key)))) {
        const selected = await page.locator(`[data-card-uid="${action.card}"][data-selected="true"]`).count();
        // In an overlapping hand only a card's left strip shows; a person points there, not at its covered middle.
        // A selected card's PLAY sits on its own foot since the whole-picture stage (2026-12-03), so after a play the
        // pointer rests over the hand and the card under it stands raised over its neighbour's strip; a person moves
        // off the hand and comes back to the card they want, and so does the driver.
        if (selected === 0) {
          await page.mouse.move(0, 0);
          await page.locator(`[data-select="${action.card}"]`).click({ position: { x: 12, y: 60 } });
        }
      }
      if (!(await visible(page, sel(key)))) await page.locator(`[data-aim="${action.card}"]`).click();
      await pressKey(page, key);
      return;
    }
    case "endTurn": {
      const sp = parseSpendPayload(action.payload)!;
      for (const uid of sp.spend) {
        if ((await page.locator(`[data-staged="true"][data-card-uid="${uid}"]`).count()) > 0) continue;
        await page.locator(`[data-spend="${uid}"]`).first().click();
      }
      if (sp.optionalFirst) await page.locator("[data-control=optional-first]").click();
      // A guarded END TURN (SPEC §6.8) carries the key on its arm button: the first press arms, the second sends.
      if (await visible(page, `${sel(key)}[data-arms]`)) await pressKey(page, key);
      await pressKey(page, key);
      return;
    }
    case "removeCard": {
      await page.locator("[data-open=remove]").click();
      await page.locator(`[data-region=remove-dialog] [data-card-uid="${action.card}"]`).click();
      await pressKey(page, key);
      return;
    }
    case "follow":
    case "offDuty":
    case "walkBeat": {
      // Between cases (office-and-city.md §1.1): from wherever the player stands, home to the office (the close scene's
      // Esc, a passage's), then a lead from the case file, a day off at its place (the office in Act 1, else the map).
      // A day off's place (Act 1's cot and lamp in the office, else its building's sign on the map) asks before the key shows.
      const at = action.t === "offDuty" ? `[data-ask-off="${action.what}"]` : null;
      for (let i = 0; i < 3 && !(await visible(page, `${sel(key)}:not([disabled])`)) && !(at !== null && (await visible(page, `[data-region=office]:not(:has([data-region=case-file])) ${at}, [data-region=map] ${at}`))); i++) {
        if (await visible(page, "[data-region=office]:not(:has([data-region=case-file]))")) {
          await page.keyboard.press(action.t === "follow" ? "f" : action.t === "offDuty" ? "m" : "Escape");
        } else await page.keyboard.press("Escape");
      }
      // A day off's place asks first (hub look, defect 2): its sign or the office's cot or lamp opens the question.
      if (at !== null && !(await visible(page, `${sel(key)}:not([disabled])`))) {
        if (await visible(page, "[data-region=passage]")) await page.keyboard.press("Escape");
        await page.locator(at).first().click();
      }
      await pressKey(page, key);
      return;
    }
    default:
      await pressKey(page, key);
  }
}

const lookSel = (key: string): string => `[data-look-key="${key.replace(/["\\]/g, "\\$&")}"]`;

/** Goes to a day off's place (Act 1's cot and lamp in the office, else its building's sign on the map) and opens its look. */
export async function openDayOff(page: Page, what: "rest" | "study" | "fence"): Promise<void> {
  const at = `[data-ask-off="${what}"]`;
  for (let i = 0; i < 3 && !(await visible(page, `[data-region=office]:not(:has([data-region=case-file])) ${at}, [data-region=map] ${at}`)); i++) {
    if (await visible(page, "[data-region=passage]")) await page.keyboard.press("Escape");
    if (await visible(page, "[data-region=office]:not(:has([data-region=case-file]))")) await page.locator("[data-thing=wall_map]").click();
    else await page.keyboard.press("Escape");
  }
  if (await visible(page, "[data-region=passage]")) await page.keyboard.press("Escape");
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
  if (action.t === "removeCard") {
    await page.locator("[data-region=dayoff-look] [data-open=remove]").click();
    await page.locator(`[data-region=remove-dialog] [data-card-uid="${action.card}"]`).click();
  }
  const enabled = page.locator(`[data-region=dayoff-look] ${lookSel(then)}:not([disabled])`);
  await expect(enabled, `exactly one enabled control in the look carries ${then}`).toHaveCount(1);
  await enabled.click();
}
