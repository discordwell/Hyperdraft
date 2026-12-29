// Turns an action into presses on the real controls (SPEC §6.14): drag a
// card to the stage or its enemy; stage each card of a
// spend by its symbols and the slot that lights, then END TURN; open the removal dialog and pick
// the card; every other action is one button. Before each final press it
// checks that exactly one enabled element carries the action's key (§14.1).

import type { Locator, Page } from "@playwright/test";
import { expect } from "@playwright/test";
import type { Action } from "@yard/core";
import { parseSpendPayload } from "@yard/core";
import { firstIn } from "../src/shared/session/first.ts";
import { hooks } from "./helpers.ts";
import type { Finger, Point } from "../gfx/input/finger.ts";
import { finger } from "../gfx/input/finger.ts";
import { dragPlay, openGround } from "./drag-play.ts";

/** The pages worked by a finger (`byFinger`): no key and no pointer there, so whatever Esc or a letter does is a press on the page. */
const fingers = new WeakMap<Page, Finger>();

/** From here on this page, on a phone's screen, is worked by a finger. */
export async function byFinger(page: Page): Promise<void> {
  fingers.set(page, await finger(page, "chromium"));
}

/** The finger that works this page, or undefined where a mouse does. */
export const fingerOf = (page: Page): Finger | undefined => fingers.get(page);

/** The pages whose next action is pressed twice, one press right after the other (fidget.ts): its control's own press, and none before it. */
const twices = new WeakSet<Page>();
export const twice = (page: Page, on: boolean): void => void (on ? twices.add(page) : twices.delete(page));

const once = (page: Page, what: Locator, position?: Point): Promise<void> => (fingers.has(page) ? what.tap(position === undefined ? {} : { position }) : what.click(position === undefined ? {} : { position }));

/**
 * Presses a control, and again if the page did not let the press through. What has just come up takes none until it stands
 * (client shared/ui/aim.ts), and on a slow page it slides on after it was waited for, a frame later than the wait could
 * see: BUY at the office door (2026-12-24). A person presses again.
 */
export async function press(page: Page, what: Locator): Promise<void> {
  for (let i = 0; i < 4; i++) {
    const heard = await what.evaluateHandle((el) => {
      const h = { click: false };
      el.addEventListener("click", () => (h.click = true), { once: true });
      return h;
    });
    await once(page, what);
    // The page may have gone on to another address with the press.
    if (await heard.evaluate((h) => new Promise<boolean>((done) => (h.click ? done(true) : setTimeout(() => done(h.click), 300)))).catch(() => true)) return;
    await waitIdle(page);
    // A slow page hears it later than that: another press now would be on what this one has opened.
    if (await heard.evaluate((h) => h.click).catch(() => true)) return;
  }
  throw new Error(`the page let none of four presses through to ${String(what)}`);
}

/** What takes a finger back a place, the uppermost first: where the keyboard has Esc. */
const BACK = ["[data-region=cutscene]", "[data-region=heal]", "[data-region=act-beat]", "[data-region=prologue]", "[data-control=look-back]", "[data-control=close-door]", "[data-control=hang-up]", "[data-control=close-lead]", "[data-control=close-file]", "[data-control=back-map]", "[data-control=back-office]", "[data-region=close]", "[data-region=walk]"];

/** A place back: Esc, or a tap on what the page has for it. */
export async function goBack(page: Page): Promise<void> {
  if (!fingers.has(page)) return page.keyboard.press("Escape");
  for (const css of BACK) {
    const at = page.locator(css).first();
    // A walk home goes on under the finger, and it is taken wherever it is touched.
    if (await at.isVisible()) return at.tap({ force: true, timeout: 2000 }).catch(() => undefined);
  }
}

/** Goes back place by place until he is `there`. The pages between keep their own time, so a count of presses ran out on a quick machine. */
export async function goBackTo(page: Page, there: () => Promise<boolean>): Promise<void> {
  for (const end = Date.now() + 30_000; Date.now() < end && !(await there()); ) {
    await goBack(page);
    await waitIdle(page);
  }
}

/** The case file, from the office. */
export async function openFile(page: Page): Promise<void> {
  // A day off taken back asks again whether he takes it, over the desk the file lies on.
  const back = page.locator("[data-control=look-back]");
  if (await back.isVisible()) await press(page, back);
  await (fingers.has(page) ? page.locator("[data-thing=case_file]").first().tap() : page.keyboard.press("f"));
}

const sel = (key: string): string => `[data-action-key="${key.replace(/["\\]/g, "\\$&")}"]`;

export async function waitIdle(page: Page, timeout = 20_000): Promise<void> {
  await page.waitForFunction(() => (window as unknown as { __yard: { idle(): boolean } }).__yard.idle(), undefined, { timeout, polling: 20 });
}

async function pressKey(page: Page, key: string): Promise<void> {
  // A raised card's answer lies in two places, on its STOP and on the man: either is a finger's, and it takes the first.
  const every = page.locator(`${sel(key)}:not([disabled])`);
  const enabled = key.startsWith("answer:") ? every.first() : every;
  await expect(enabled, `exactly one enabled control carries ${key}`).toHaveCount(1);
  // What has just come up takes no press yet (client shared/ui/aim.ts).
  await waitIdle(page);
  if (!twices.delete(page)) return press(page, enabled);
  const box = await enabled.boundingBox();
  await press(page, enabled);
  if (box === null) return;
  const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await (fingers.has(page) ? page.touchscreen.tap(at.x, at.y) : page.mouse.click(at.x, at.y));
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
  await goBackTo(page, async () => !(await visible(page, "body[data-seam]")));
  await expect(page.locator("body[data-seam]")).toHaveCount(0);
}

/** A day with a case of its own (the boss's, an act's late case) has its morning first: home to the office, and out of its door to the case. */
export async function followMorning(page: Page): Promise<void> {
  const door = "[data-region=office]:not(:has([data-region=case-file])) [data-control=day-case]";
  await goBackTo(page, () => visible(page, door));
  await press(page, page.locator(door));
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
  // Who owes him one, and any card under a finger: a press raises it, and SPEND stands with it.
  const raises = page.locator(fingers.has(page) ? `[data-select="${uid}"]` : `[data-favor][data-select="${uid}"]`).first();
  if ((await raises.count()) > 0) {
    if ((await page.locator(`[data-spend-selected="${uid}"]`).count()) === 0) await press(page, raises);
    await press(page, page.locator(`[data-spend-selected="${uid}"]`));
    return;
  }
  // A person points at the left of its symbols, clear of the chain that lies over the edge of two paired cards (Hand.tsx `TIE`).
  const band = page.locator(`[data-select="${uid}"] .enc-band, [data-spend="${uid}"]`).first();
  const box = await band.boundingBox();
  await once(page, band, box === null ? undefined : { x: Math.min(24, box.width / 2), y: box.height / 2 });
  await once(page, page.locator('.enc-clip-slot[data-lit="true"]'));
}

/** Where a card is taken up to be played: a card of the hand, by its tab under a finger, or the calling card of somebody who owes him one. */
export const takenAt = (page: Page, uid: number): string => (fingers.has(page) ? `[data-hand-uid="${uid}"], [data-favor][data-select="${uid}"]` : `[data-select="${uid}"]`);

/** A finger's drag of a card's tab onto its enemy, or onto the open stage. */
async function dragByFinger(page: Page, f: Finger, card: number, target: number | null): Promise<void> {
  const middle = async (css: string): Promise<Point> => {
    const b = await page.locator(css).first().boundingBox();
    if (b === null) throw new Error(`nothing on the page is ${css}`);
    return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
  };
  const from = await middle(takenAt(page, card));
  const to = target === null ? await openGround(page) : await middle(`[data-enemy-uid="${target}"]`);
  await f.down(from);
  for (let i = 1; i <= 12; i++) await f.move({ x: from.x + ((to.x - from.x) * i) / 12, y: from.y + ((to.y - from.y) * i) / 12 });
  await f.up();
}

/** A scry answered by taps: each card it lets go on the tray, and each kept one, where it stands wrong, before the card it goes in front of. */
async function scryByFinger(page: Page, shown: readonly number[], want: readonly number[]): Promise<void> {
  const card = (uid: number): Locator => page.locator(`[data-scry-card="${uid}"]`);
  const kept = shown.filter((u) => want.includes(u));
  for (const uid of shown.filter((u) => !want.includes(u))) {
    await card(uid).tap();
    await page.locator("[data-scry-tray]").tap();
  }
  for (let i = 0; i < want.length; i++) {
    const j = kept.indexOf(want[i]!);
    if (j === i) continue;
    await card(want[i]!).tap();
    // The row still slides from the last one moved: he taps where the card comes to stand.
    const { width, height } = (await card(kept[i]!).boundingBox())!;
    await card(kept[i]!).tap({ position: { x: width * 0.2, y: height / 2 } });
    kept.splice(j, 1);
    kept.splice(i, 0, want[i]!);
  }
}

export async function perform(page: Page, key: string, action: Action): Promise<void> {
  await waitIdle(page);
  if (await visible(page, "body[data-seam]")) await followSeam(page);
  if (await visible(page, "body[data-morning]")) await followMorning(page);
  switch (action.t) {
    case "play": {
      const f = fingers.get(page);
      if (f === undefined) await dragPlay(page, action.card, action.target);
      else await dragByFinger(page, f, action.card, action.target);
      return;
    }
    case "answer": {
      // What stops his move: the card is raised by a press, then his slot is pressed; a price is the slot's press alone.
      if (action.card !== null && (await page.locator(sel(key)).count()) === 0) await press(page, page.locator(`[data-select="${action.card}"]`).first());
      await pressKey(page, key);
      return;
    }
    case "endTurn": {
      const sp = parseSpendPayload(action.payload)!;
      for (const uid of sp.spend) {
        if ((await page.locator(`[data-staged="true"][data-card-uid="${uid}"]`).count()) > 0) continue;
        await spendCard(page, uid);
      }
      // A guarded END TURN (SPEC §6.8) carries the key on its arm button: the first press arms, the second sends.
      if (await visible(page, `${sel(key)}[data-arms]`)) {
        await pressKey(page, key);
        // Pressed twice at once it has gone already.
        if (!(await visible(page, sel(key)))) return;
      }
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
      // Taken back, it stands as he had laid it.
      const reset = page.locator('[data-control="scry-reset"]:not([disabled])');
      if ((await reset.count()) > 0) await press(page, reset);
      if (fingers.has(page)) {
        await scryByFinger(page, shown, want);
        await pressKey(page, key);
        return;
      }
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
        await press(page, page.locator("[data-open=remove]"));
        if (!(await visible(page, tile))) return actItself(page, key);
        await press(page, page.locator(tile));
      }
      await pressKey(page, key);
      return;
    }
    case "follow":
    case "offDuty":
    case "walkBeat": {
      // A day with one way on (client/src/run/hub/way-on.ts): walking the beat, or one lead's one route (a forced day's,
      // or the board's only lead with no day off open; Her Mark 4c, item 4), whose case file and map carry no FOLLOW. The office's door takes it: home to the office, the case file shut,
      // and the door.
      if (await oneWayOn(page)) {
        const office = "[data-region=office]:not(:has([data-region=case-file]))";
        for (let i = 0; i < 3 && !(await visible(page, office)); i++) await goBack(page);
        // One lead's card comes up at the door first, and its FOLLOW takes the day (WayPress.tsx `onCard`); a walk goes by the door itself.
        const card = page.locator("[data-control=way-card].hot-lit");
        await expect(card.or(page.locator(`${sel(key)}.hot-lit`)), `the office's door is lit for ${key}`).toHaveCount(1);
        if ((await card.count()) > 0) await press(page, card);
        await expect(page.locator(sel(key)).first(), `${key} at the office's door`).toBeVisible();
        await pressKey(page, key);
        return;
      }
      // Between cases (office-and-city.md §1.1): from wherever the player stands, home to the office (the close scene's
      // Esc), then a lead from the case file, a day off at its place (the office in Act 1, else the map).
      // A day off's place (Act 1's cot and lamp in the office, else its building's sign on the map) asks before the key shows.
      const at = action.t === "offDuty" ? `[data-ask-off="${action.what}"]` : null;
      for (let i = 0; i < 3 && !(await visible(page, `${sel(key)}:not([disabled])`)) && !(at !== null && (await visible(page, `[data-region=office]:not(:has([data-region=case-file])) ${at}, [data-region=map] ${at}`))); i++) {
        if (await visible(page, "[data-region=office]:not(:has([data-region=case-file]))")) {
          if (action.t === "follow") await openFile(page);
          else if (action.t === "offDuty") await press(page, page.locator("[data-thing=wall_map]"));
          else await goBack(page);
        } else await goBack(page);
      }
      // A day off's place asks first (hub look, defect 2): its sign or the office's cot or lamp opens the question.
      if (at !== null && !(await visible(page, `${sel(key)}:not([disabled])`))) {
        await waitIdle(page);
        await press(page, page.locator(at).first());
      }
      await pressKey(page, key);
      return;
    }
    case "chooseStep":
      // A symbol comes off its step by a press on the step.
      return press(page, page.locator(stepSel(action.step)));
    case "chooseCard": {
      // A card asked onto the case is raised, and goes there by its SPEND, or by a press on the step it is for.
      if (await visible(page, `[data-hand-uid="${action.card}"][data-asked="now"]`)) {
        const at = key.split(">")[1];
        if (!(await visible(page, `[data-hand-uid="${action.card}"][data-selected="true"]`))) await press(page, page.locator(fingers.has(page) ? `[data-hand-uid="${action.card}"]` : `[data-select="${action.card}"]`));
        await waitIdle(page);
        return at === undefined ? pressKey(page, key) : press(page, page.locator(stepSel(at)));
      }
      // On a phone a card of the hand is chosen by its tab, which is no button of its own.
      const tab = page.locator(`[data-hand-uid="${action.card}"]`);
      if (fingers.has(page) && !(await visible(page, sel(key))) && (await tab.count()) > 0) await press(page, tab);
      else await pressKey(page, key);
      return;
    }
    default:
      // A step that a case sells for money, health or a card: its coin.
      if (key.startsWith("mech:case:buy:")) return press(page, page.locator(`[data-coin-of="${key.slice("mech:case:buy:".length)}"]`));
      const first = firstIn(key);
      if (first !== null) return putFirst(page, first === "" ? null : first);
      // What somebody at the office door has: he is seen once the case file is shut, his tag opens it, and the press that
      // buys it is on it.
      if (key.startsWith("mech:case:door:") && !(await visible(page, pickSel(key)))) await goBack(page);
      // The telephone on his desk: lifted in the office, the word's jack is on its page.
      if (key.startsWith("mech:case:ask:") && !(await visible(page, pickSel(key)))) {
        const tag = "[data-control=call-tag]";
        await goBackTo(page, () => visible(page, tag));
        await press(page, page.locator(tag));
        await waitIdle(page);
      }
      if (await visible(page, pickSel(key))) await press(page, page.locator(pickSel(key)));
      await pressKey(page, key);
  }
}

/** The step marked to go first is this one, or none: a press on a step marks it, and one on the marked step takes the mark off. */
export async function putFirst(page: Page, step: string | null): Promise<void> {
  const { screen } = await hooks(page, (y) => y.observation());
  const now = screen.view === "encounter" ? (screen.first ?? null) : null;
  if (screen.view !== "encounter" || now === step) return;
  const at = step ?? now!;
  await waitIdle(page);
  await press(page, page.locator(at === screen.optional?.key ? "[data-control=optional-first]" : stepSel(at)));
}

/** A step of the case. */
const stepSel = (key: string): string => `[data-step-key="${key}"]`;

/** A card of the deck to pick up; the press that works on it is on the card picked up. */
const pickSel = (key: string): string => `[data-pick-up="${key.replace(/["\\]/g, "\\$&")}"]`;

/** Picks up the card of the list that `key` works on and presses what works on it. */
async function pickAndDo(page: Page, key: string): Promise<void> {
  if (!(await visible(page, pickSel(key)))) return actItself(page, key);
  await press(page, page.locator(pickSel(key)));
  await pressKey(page, key);
}

/** Equal cards stand in a list once, for one of them: what a run does with another of them goes to the page by its key. */
async function actItself(page: Page, key: string): Promise<void> {
  const done = await page.evaluate((k) => (window as unknown as { __yard: { act(key: string): Promise<{ readonly ok: boolean }> } }).__yard.act(k), key);
  expect(done.ok, `the page takes ${key}`).toBe(true);
}

/** A page of a witness's draft: each pick lifted where it lies, by its place on the page, then the one button that takes them. */
export async function performDraft(page: Page, picks: readonly number[]): Promise<void> {
  await waitIdle(page);
  for (const at of picks) await press(page, page.locator("[data-region=draft] [data-drafts]").nth(at));
  await press(page, page.locator("[data-control=draft-take]:not([disabled])"));
}

const lookSel = (key: string): string => `[data-look-key="${key.replace(/["\\]/g, "\\$&")}"]`;

/** Goes to a day off's place (Act 1's cot and lamp in the office, else its building's sign on the map) and opens its look. */
export async function openDayOff(page: Page, what: "rest" | "study" | "fence"): Promise<void> {
  const at = `[data-ask-off="${what}"]`;
  for (let i = 0; i < 3 && !(await visible(page, `[data-region=office]:not(:has([data-region=case-file])) ${at}, [data-region=map] ${at}`)); i++) {
    if (await visible(page, "[data-region=office]:not(:has([data-region=case-file]))")) await press(page, page.locator("[data-thing=wall_map]"));
    else await goBack(page);
  }
  await press(page, page.locator(at).first());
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
  if (action.t === "removeCard") await press(page, page.locator("[data-region=dayoff-look] [data-open=remove]"));
  // A card its list shows by another, equal one.
  const stacked = action.t === "removeCard" ? `[data-region=remove-dialog] [data-card-uid="${action.card}"]` : action.t === "upgrade" ? `[data-region=dayoff-look] ${pickSel(then)}` : null;
  if (stacked !== null && !(await visible(page, stacked))) {
    await actItself(page, `offDuty:${what}`);
    return actItself(page, then);
  }
  if (action.t === "removeCard") await press(page, page.locator(stacked!));
  if (action.t === "upgrade" || action.t === "buyCard" || action.t === "buyRelic") await press(page, page.locator(`[data-region=dayoff-look] ${pickSel(then)}`));
  const enabled = page.locator(`[data-region=dayoff-look] ${lookSel(then)}:not([disabled])`);
  await expect(enabled, `exactly one enabled control in the look carries ${then}`).toHaveCount(1);
  await waitIdle(page);
  await press(page, enabled);
}
