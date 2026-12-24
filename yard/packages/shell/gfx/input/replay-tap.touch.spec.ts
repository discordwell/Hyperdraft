// A press during a replay the player did not start (the foe's turn after END TURN; app/App.tsx, app/store.ts). By finger:
// a tap on a control ends the replay and goes on to that control, when it is still there and live (one tap opens the
// deck during the foe's turn); a tap on END TURN during the foe's turn ends the replay and no turn that has not begun.
// By mouse the same, for a card of the hand and for a control the mouse came to since its last press (one click lifts a
// card, or opens the deck); a mouse still where it last pressed only skips, and the still moment after the replay holds
// every control that commits (store.test.ts, §6.10), so END TURN pressed again ends no new turn. On a fight of the game
// served, the clock
// held so the replay plays until the page ends it, in both browsers. During the player's own play (§6.10: its controls
// stay live), UNDO takes the play back at the first tap or click.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Point, Win } from "./finger.ts";
import { ACT_MS, cardsUp, fightWhere, finger, opened, revision, tap } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

type Spots = { readonly end: Point; readonly deck: Point | null };

const spots = (): Spots | null => {
  const centre = (el: Element | null): Point | null => {
    if (el === null) return null;
    const r = el.getBoundingClientRect();
    const p = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    return document.elementFromPoint(p.x, p.y)?.closest("button, [data-control]") === el ? p : null;
  };
  const end = centre(document.querySelector("button[data-move-on][data-action-key]:not(:disabled)"));
  if (end === null) return null;
  return { end, deck: centre(document.querySelector('[data-control="deck"]')) };
};

const busy = (page: Page) => page.evaluate(() => document.body.getAttribute("data-busy") === "true");
const deckOpen = (page: Page) => page.evaluate(() => document.querySelector("[data-region=drawer-deck]") !== null);

/** The fight at rest with its clock held, then END TURN pressed by the way given: the foe's turn plays until ended. */
async function foesTurn(page: Page, press: (p: Point) => Promise<void>): Promise<Spots & { readonly after: number }> {
  await opened(page, "hooks=1&motion=light&frozen=1");
  const s = await fightWhere(page, spots);
  await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("normal"));
  const before = await revision(page);
  await press(s.end);
  await expect.poll(() => busy(page), { message: "the foe's turn plays after END TURN", timeout: ACT_MS }).toBe(true);
  const after = await revision(page);
  expect(after).toBeGreaterThan(before);
  // A press there within half a second is END TURN's made twice, and hurries nothing (app/App.tsx `pressedTwice`).
  await page.waitForTimeout(600);
  return { ...s, after };
}

test.describe("by finger", () => {
  // Regression (a game's touch player, 2026-12-20): a tap during the foe's turn ended the NEXT turn.
  test("a tap on END TURN during the foe's turn ends the replay and no turn not yet begun", async ({ page, browserName }) => {
    const f = await finger(page, browserName);
    const tapAt = (p: Point) => tap(f, p);
    const t = await foesTurn(page, tapAt);
    await tapAt(t.end);
    await expect.poll(() => busy(page), { message: "the tap ended the foe's turn", timeout: ACT_MS }).toBe(false);
    await page.waitForTimeout(600);
    expect(await revision(page), "the new turn was not ended").toBe(t.after);
  });

  // Regression (a game's lead, 2026-12-23): a game that draws END TURN without its action's key while the foe's turn plays
  // had it known by its control's name alone, and a tap on it ended the NEXT turn.
  test("nor does one on END TURN drawn without its key while the foe's turn plays", async ({ page, browserName }) => {
    const f = await finger(page, browserName);
    const tapAt = (p: Point) => tap(f, p);
    const t = await foesTurn(page, tapAt);
    await page.evaluate(() => {
      const b = document.querySelector<HTMLElement>("button[data-move-on][data-action-key]"), key = b?.dataset["actionKey"];
      if (b === null || key === undefined) return; // the game served draws it so itself
      b.dataset["control"] ??= "end-turn";
      delete b.dataset["actionKey"];
      new MutationObserver(() => void (document.body.getAttribute("data-busy") === "false" && (b.dataset["actionKey"] = key))).observe(document.body, { attributes: true, attributeFilter: ["data-busy"] });
    });
    await tapAt(t.end);
    await expect.poll(() => busy(page), { message: "the tap ended the foe's turn", timeout: ACT_MS }).toBe(false);
    await page.waitForTimeout(600);
    expect(await revision(page), "the new turn was not ended").toBe(t.after);
  });

  // Regression (three games' touch players, 2026-12-19 and 20): the first tap after END TURN, a buy or a page's arrival
  // only skipped the replay; what it was meant for took a second tap.
  test("a tap on the deck during the foe's turn ends the replay and opens the deck, in one tap", async ({ page, browserName }) => {
    const f = await finger(page, browserName);
    const tapAt = (p: Point) => tap(f, p);
    const t = await foesTurn(page, tapAt);
    test.skip(t.deck === null, "the fight draws no deck control");
    await tapAt(t.deck!);
    await expect.poll(() => busy(page), { message: "the tap ended the foe's turn", timeout: ACT_MS }).toBe(false);
    await expect.poll(() => deckOpen(page), { message: "and opened the deck", timeout: ACT_MS }).toBe(true);
    expect(await revision(page)).toBe(t.after);
  });
});

test.describe("by mouse, as on the desk", () => {
  test.use({ hasTouch: false, isMobile: false, deviceScaleFactor: 1 });
  test("a click on END TURN during the foe's turn skips, and the turn after it is not ended", async ({ page }) => {
    const click = (p: Point) => page.mouse.click(p.x, p.y);
    const t = await foesTurn(page, click);
    await click(t.end);
    await click(t.end);
    await expect.poll(() => busy(page), { message: "two clicks end the foe's turn", timeout: ACT_MS }).toBe(false);
    await click(t.end);
    await page.waitForTimeout(600);
    expect(await revision(page), "the new turn was not ended: its controls are still a moment").toBe(t.after);
  });

  // Regression (a game's lead, 2026-12-23): in the moment after a replay a click did nothing on what it would have pressed
  // while the replay still played.
  test("a click that came from elsewhere is taken in the still moment after the foe's turn too", async ({ page }) => {
    const click = (p: Point) => page.mouse.click(p.x, p.y);
    const still = () => page.evaluate(() => document.body.getAttribute("data-inert") === "true");
    const t = await foesTurn(page, click);
    test.skip(t.deck === null, "the fight draws no deck control");
    await click(t.end);
    await click(t.end);
    await expect.poll(() => busy(page), { message: "two clicks end the foe's turn", timeout: ACT_MS }).toBe(false);
    expect(await still(), "the clock is held, and the moment with it").toBe(true);
    await click(t.deck!);
    await expect.poll(still, { message: "the click ended it", timeout: ACT_MS }).toBe(false);
  });

  test("a click on the deck during the foe's turn ends the replay and opens the deck, in one click", async ({ page }) => {
    const click = (p: Point) => page.mouse.click(p.x, p.y);
    const t = await foesTurn(page, click);
    test.skip(t.deck === null, "the fight draws no deck control");
    await click(t.deck!);
    await expect.poll(() => busy(page), { message: "the click ended the foe's turn", timeout: ACT_MS }).toBe(false);
    await expect.poll(() => deckOpen(page), { message: "and opened the deck", timeout: ACT_MS }).toBe(true);
    expect(await revision(page)).toBe(t.after);
  });

  // Regression (a game's lead, 2026-12-22): a click on a card during the foes' turn only skipped it, and so did the
  // next, so a card took three clicks to lift. The clock is moved until the turn's replay has dealt a card that stays.
  test("a click on a card dealt while the turn still plays ends the replay and lifts the card, in one click", async ({ page }) => {
    const click = (p: Point) => page.mouse.click(p.x, p.y);
    const t = await foesTurn(page, click);
    let card: (Point & { readonly uid: string }) | null = null;
    // A game may leave the hand he ended the turn with standing as its replay begins: those cards go.
    const gone = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('[data-card-zone="hand"][data-card-uid]')].map((el) => el.dataset["cardUid"]!));
    for (let i = 0; i < 600 && card === null; i++) {
      await page.evaluate(() => (window as unknown as Win).__yard.clock.advance(50));
      if (!(await busy(page))) break;
      card = await page.evaluate((gone) => {
        const live = new Set((window as unknown as Win).__yard.legal().map((l) => l.key));
        if (live.size === 0) return null;
        for (const el of document.querySelectorAll<HTMLElement>('[data-card-zone="hand"][data-card-uid]')) {
          const b = el.closest<HTMLButtonElement>("button");
          if (b === null || b.disabled || gone.includes(el.dataset["cardUid"]!)) continue;
          const r = el.getBoundingClientRect();
          const p = { x: r.left + Math.min(r.width / 2, 20), y: r.top + Math.min(r.height / 2, 40) };
          if (document.elementFromPoint(p.x, p.y)?.closest("[data-card-uid]") === el) return { ...p, uid: el.dataset["cardUid"]! };
        }
        return null;
      }, gone);
    }
    test.skip(card === null, "the turn's replay ends as its cards are dealt");
    await click(card!);
    await expect.poll(() => busy(page), { message: "the click ended the turn's replay", timeout: ACT_MS }).toBe(false);
    await expect.poll(async () => (await cardsUp(page)).includes(card!.uid), { message: "and lifted the card", timeout: ACT_MS }).toBe(true);
    expect(await revision(page), "and spent nothing").toBe(t.after);
  });
});

/**
 * A fight at rest with its clock held, and a play there UNDO can take back, made: its replay plays until the page ends
 * it. `undo` is UNDO's centre, `played` the revision the play made.
 */
async function ownPlay(page: Page): Promise<{ readonly undo: Point; readonly played: number }> {
  await opened(page, "hooks=1&motion=light&frozen=1");
  const saves = await page.evaluate(() => (window as unknown as Win).__yard.frames().filter((f) => f.save !== null && f.tags.includes("page:fight") && !f.tags.some((t) => /^(moment|drawer|intro|names|rest|scene|staging)/.test(t))).map((f) => f.save));
  for (const save of saves) {
    const load = async () => {
      await page.evaluate((s) => (window as unknown as Win).__yard.loadSave(s), save);
      await page.evaluate(() => (window as unknown as Win).__yard.settled());
      await page.evaluate(() => (window as unknown as Win).__yard.setSpeed("normal"));
    };
    await load();
    if ((await page.evaluate(() => document.body.getAttribute("data-page-over"))) !== null) continue;
    // The plays: what is legal, less what moves the turn on.
    const keys = await page.evaluate(() => {
      const on = new Set([...document.querySelectorAll("[data-move-on][data-action-key]")].map((b) => b.getAttribute("data-action-key")));
      return (window as unknown as Win).__yard.legal().map((l) => l.key).filter((k) => !on.has(k));
    });
    for (const key of keys.slice(0, 6)) {
      if (!(await page.evaluate((k) => (window as unknown as Win).__yard.press(k), key)).ok) continue;
      await page.evaluate(() => (window as unknown as Win).__yard.settle());
      const undoable = await page.evaluate(() => {
        const u = document.querySelector('[data-control="undo"]');
        return u instanceof HTMLButtonElement && !u.disabled;
      });
      await load();
      if (!undoable) continue;
      expect((await page.evaluate((k) => (window as unknown as Win).__yard.press(k), key)).ok).toBe(true);
      await expect.poll(() => busy(page), { message: "the play's replay plays", timeout: ACT_MS }).toBe(true);
      const undo = await page.evaluate(() => {
        const u = document.querySelector('[data-control="undo"]');
        if (u === null) return null;
        const r = u.getBoundingClientRect();
        const p = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        return document.elementFromPoint(p.x, p.y)?.closest("button") === u ? p : null;
      });
      if (undo === null) {
        await load();
        continue;
      }
      return { undo, played: await revision(page) };
    }
  }
  test.skip(true, "no fight's play can be taken back by UNDO");
  throw new Error("test.skip throws");
}

// Regression (shell-mend verify, round 1; three games' touch players, 2026-12-19 and 20: "UNDO straight after a play
// ... need a second tap", in WebKit a third): UNDO was disabled while the play's own replay played, so the tap found it
// disabled at its press and live at its release, and the browser gave it no click.
test.describe("UNDO during the player's own play", () => {
  test("by finger: the first tap takes the play back", async ({ page, browserName }) => {
    const f = await finger(page, browserName);
    const p = await ownPlay(page);
    await tap(f, p.undo);
    await expect.poll(() => revision(page), { message: "one tap on UNDO took the play back", timeout: ACT_MS }).toBe(p.played + 1);
    expect(await busy(page)).toBe(false);
  });

  test.describe("by mouse", () => {
    test.use({ hasTouch: false, isMobile: false, deviceScaleFactor: 1 });
    test("the first click takes the play back", async ({ page }) => {
      const p = await ownPlay(page);
      await page.mouse.click(p.undo.x, p.undo.y);
      await expect.poll(() => revision(page), { message: "one click on UNDO took the play back", timeout: ACT_MS }).toBe(p.played + 1);
      expect(await busy(page)).toBe(false);
    });
  });
});
