// A hand far larger than a row of whole cards holds (ask T3-hand-fan, the third game: a hand of half its deck, fifteen
// cards at thirty), on the fight's screen at 1024 by 768 and 1440 by 900: the game's scripted frame of fifteen in hand
// (the client template's `fight-hand-15`). Every card is in sight by its spine, its cost and its glyph, with no word of a
// card cut; its whole face, name and text, is shown when it is pointed at, focused by the keys or touched; and each is
// playable by Enter once focused but never by repeated touches. The words at rest and the covered controls
// are read off the same page. A game that scripts no such frame skips it, and so does one whose rules deal no hand so large
// and which draws its cards otherwise than by their spines (a classic's hand of ten lines of words, 2026-12-23).

import { mkdirSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { covered, fightBudget, fightWords } from "../page-reads.ts";
import type { FrameFacts } from "../facts.ts";
import { collectFacts } from "../facts.ts";
import { pageFrames } from "../frames.ts";
import { fullestFight, withHand } from "../card-manners.ts";
import { seenPoint } from "../drive.ts";
import type { ShellHooks } from "../../src/page.ts";

type Win = { __yard: ShellHooks };

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no hand");
test.use({ hasTouch: true });

const SIZES = [
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
] as const;

const OUT = new URL("../out/hand/", import.meta.url);

/** The game's frame of a large hand, loaded and settled, at motion off if nothing else is said; false when the game scripts none. */
async function bigHand(page: Page, how = "frozen=1&motion=off"): Promise<boolean> {
  await page.goto(`index.html?hooks=1&${how}`);
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  const f = (await pageFrames(page)).find((x) => x.id === "fight-hand-15");
  if (f === undefined) return false;
  await page.evaluate((save) => (window as unknown as Win).__yard.loadSave(save), f.save);
  await page.evaluate(() => (window as unknown as Win).__yard.settled());
  return true;
}

/** The hand's cards, left to right: each card's uid and the name its control says. */
const handCards = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('[data-zone="hand"] [data-card-uid][data-card-zone="hand"]')]
      .sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left)
      .map((el) => ({ uid: Number(el.getAttribute("data-card-uid")), name: el.getAttribute("data-card") ?? "", spine: el.matches("[data-card-spine]") || el.querySelector("[data-card-spine]") !== null })),
  );

/**
 * Whether the fan of spines is none of this game's: its rules let a hand hold fewer cards than these fifteen, as the
 * observation states it (core observe.ts `handCap`, wherever in the game's own observation the fight stands), and no card
 * of theirs is drawn by its spine. A game that does draw spines is read here whatever its rules allow.
 */
async function drawsNoFan(page: Page, cards: Awaited<ReturnType<typeof handCards>>): Promise<boolean> {
  if (cards.some((c) => c.spine)) return false;
  const most = await page.evaluate(() => {
    const at = (v: unknown): number | null => {
      if (typeof v !== "object" || v === null) return null;
      const cap = (v as { readonly handCap?: unknown }).handCap;
      return typeof cap === "number" ? cap : Object.values(v).reduce<number | null>((found, x) => found ?? at(x), null);
    };
    return at((window as unknown as Win).__yard.observation());
  });
  return most !== null && most < cards.length;
}

/** The card shown whole over the row now, by its name, or null. */
const peekName = (page: Page) => page.evaluate(() => document.querySelector('[data-peek] [data-card]')?.getAttribute("data-card") ?? null);

const revision = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.revision());

for (const size of SIZES) {
  test(`at ${size.width} by ${size.height}, a hand of fifteen is every card in sight, none cut, within the words at rest`, async ({ page }) => {
    await page.setViewportSize(size);
    test.skip(!(await bigHand(page)), "the game scripts no hand of fifteen");
    const cards = await handCards(page);
    expect(cards).toHaveLength(15);
    test.skip(await drawsNoFan(page, cards), "the game's hand holds fewer than fifteen, and is no fan of spines");
    // Every card but the last is drawn by its spine; each has a point in sight a pointer presses.
    expect(cards.slice(0, -1).every((c) => c.spine)).toBe(true);
    for (const c of cards) expect(await seenPoint(page, `[data-zone="hand"] [data-card-uid="${c.uid}"]`), `card ${c.uid}`).not.toBeNull();
    const read = await page.evaluate(collectFacts, { png: null });
    const f = { ...read, version: 2, frame: { id: "fight-hand-15", tags: [], hash: "" }, size: { w: size.width, h: size.height }, build: "" } as FrameFacts;
    // No word of a card is cut or covered at rest, and the fight's words stay within the owner's budget. The cards' own names
    // are beside it: he asked for each in sight where cards cover each other ("cost, name, picture", 2026-12-23).
    expect(f.text.filter((t) => t.kind === "cards" && (t.clip !== "none" || t.inkCut === true || t.over !== null)).map((t) => t.text)).toEqual([]);
    const names = new Set(cards.map((c) => c.name));
    expect(fightWords({ ...f, text: f.text.filter((t) => t.kind !== "cards" || !names.has(t.text)) }).length).toBeLessThanOrEqual(fightBudget());
    // Every card's edge is its own: in reach, nothing but its row over it.
    for (const c of f.cards.filter((x) => x.zone === "hand")) expect(c.edge.own, `card ${c.uid}`).toBe(true);
    expect(covered(f)).toEqual([]);
    mkdirSync(OUT, { recursive: true });
    await page.screenshot({ path: new URL(`rest@${size.width}x${size.height}.png`, OUT).pathname });
  });

  test(`at ${size.width} by ${size.height}, each card of the fan is read and played by pointer, keys and touch`, async ({ page }) => {
    await page.setViewportSize(size);
    test.skip(!(await bigHand(page)), "the game scripts no hand of fifteen");
    const cards = await handCards(page);
    test.skip(await drawsNoFan(page, cards), "the game's hand holds fewer than fifteen, and is no fan of spines");
    const sel = (uid: number) => `[data-zone="hand"] [data-card-uid="${uid}"]`;
    // Pointed at: its whole face over the row, by its name.
    for (const c of cards.slice(0, -1)) {
      const p = (await seenPoint(page, sel(c.uid)))!;
      await page.mouse.move(p.x, p.y);
      await expect.poll(() => peekName(page), `pointing at card ${c.uid}`).toBe(c.name);
    }
    await page.mouse.move(2, 2);
    await expect.poll(() => peekName(page)).toBeNull();
    mkdirSync(OUT, { recursive: true });
    // A hand played by dragging alone (the bench's: cards laid on slots) has no control a key or a touch presses.
    const pressed = await page.evaluate(() => document.querySelector('[data-zone="hand"] button [data-card-uid]') !== null);
    test.skip(!pressed, "the game's hand is played by dragging its cards, not by pressing them");
    // Focused by the keys: Tab reaches each card in turn, and its face is shown.
    await page.locator(`${sel(cards[0]!.uid)}`).locator("xpath=ancestor::button[1]").focus();
    for (const c of cards.slice(0, 4)) {
      await expect.poll(() => peekName(page), `focus on card ${c.uid}`).toBe(c.name);
      await page.keyboard.press("Tab");
    }
    // Touched: the first touch shows the card; neither touch plays it.
    const target = cards[6]!;
    const before = await revision(page);
    const t = (await seenPoint(page, sel(target.uid)))!;
    await page.touchscreen.tap(t.x, t.y);
    await expect.poll(() => peekName(page)).toBe(target.name);
    expect(await revision(page)).toBe(before);
    await page.screenshot({ path: new URL(`touched@${size.width}x${size.height}.png`, OUT).pathname });
    await page.touchscreen.tap(t.x, t.y);
    expect(await revision(page)).toBe(before);
  });

  test(`at ${size.width} by ${size.height}, Enter plays the focused card of the fan`, async ({ page }) => {
    await page.setViewportSize(size);
    test.skip(!(await bigHand(page)), "the game scripts no hand of fifteen");
    const cards = await handCards(page);
    const before = await revision(page);
    // The first card whose control takes it at a press (one play), focused and pressed by Enter.
    const one = await page.evaluate(() => {
      const b = [...document.querySelectorAll<HTMLButtonElement>('[data-zone="hand"] button[data-action-key]')].find((x) => !x.disabled);
      return b?.querySelector("[data-card-uid]")?.getAttribute("data-card-uid") ?? null;
    });
    test.skip(one === null, "no card of the hand is played at a press");
    await page.locator(`[data-zone="hand"] button:has([data-card-uid="${one}"])`).focus();
    await page.keyboard.press("Enter");
    await expect.poll(() => revision(page)).toBeGreaterThan(before);
    expect(cards.length).toBe(15);
  });
}

// Regression (2026-12-23): the last of three quick moves was heard by the face of the card read before, on its
// way back to its place, and that card stayed up over a pointer at rest on its neighbour's place.
test("a quick pointer reads the card it comes to rest on", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  test.skip(!(await bigHand(page, "motion=full")), "the game scripts no hand of fifteen");
  const places = await page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>("[data-goes-aside] > [data-hand-card]")].map((el) => {
      const r = el.querySelector("button")!.getBoundingClientRect();
      return { uid: el.dataset["handCard"]!, x: r.left, w: r.width, y: r.top + r.height * 0.55 };
    }),
  );
  test.skip(places.length < 8, "the game's hand is not the shared one");
  const up = () => page.evaluate(() => document.querySelector<HTMLElement>("[data-raised]")?.dataset["raised"] ?? null);
  for (const [from, to] of [[4, 0], [6, 2], [8, 3], [3, 7]] as const)
    for (const into of [0.3, 0.5, 0.7]) {
      const [a, z] = [places[from]!, places[to]!];
      await page.mouse.move(a.x + a.w / 2, a.y);
      await expect.poll(up).toBe(a.uid);
      await page.mouse.move(z.x + z.w * into, z.y, { steps: 3 });
      await expect.poll(up, `from card ${from + 1} to ${into} of card ${to + 1}`).toBe(z.uid);
    }
});

// Regression (2026-12-23): as a card was drawn, the places of the hand were on their way for a moment, the browser said that
// the mouse at rest had left them, and the card it read went down; and in a hand that is laid anew the pointer was at the very
// end of its card's place, so that a px more gave it to the next one.
test("cards drawn under a mouse at rest leave the card up that it reads, as it rests and as it stirs", async ({ page }) => {
  test.setTimeout(150_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html?hooks=1&motion=full");
  await page.evaluate(() => (window as unknown as Win).__yard.ready());
  const fight = fullestFight(await pageFrames(page));
  test.skip(fight === null, "the game scripts no fight");
  const lay = (n: number) => page.evaluate((save) => (window as unknown as Win).__yard.loadSave(save), withHand(fight!.save, n));
  const places = () =>
    page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("[data-goes-aside] > [data-hand-card]")].map((el) => {
        const r = el.querySelector("button")!.getBoundingClientRect();
        return { uid: el.dataset["handCard"]!, x: r.left, w: r.width, y: r.top + r.height * 0.55 };
      }),
    );
  /** Every card that is up from here on, and null where none is, as each picture shows it. */
  const watch = () =>
    page.evaluate(() => {
      const w = window as unknown as { __up: (string | null)[]; __upNow?: number };
      cancelAnimationFrame(w.__upNow ?? 0);
      w.__up = [];
      const look = (): void => {
        const up = document.querySelector<HTMLElement>("[data-raised]")?.dataset["raised"] ?? null;
        if (w.__up.at(-1) !== up) w.__up.push(up);
        w.__upNow = requestAnimationFrame(look);
      };
      look();
    });
  for (const n of [5, 8])
    for (const into of [0.2, 0.5, 0.8]) {
      // The row that was kept for the pointer is laid anew once that has been gone for a while.
      await page.mouse.move(720, 4);
      await page.waitForTimeout(700);
      await lay(n);
      await page.waitForTimeout(400);
      const hand = await places();
      test.skip(hand.length < n, "the game's hand is not the shared one");
      const on = hand[Math.floor(n / 2)]!, x = on.x + on.w * into;
      await page.mouse.move(x - 2, on.y);
      await page.mouse.move(x, on.y);
      await expect.poll(() => page.evaluate(() => document.querySelector<HTMLElement>("[data-raised]")?.dataset["raised"] ?? null)).toBe(on.uid);
      await watch();
      for (const more of [1, 2, 3]) {
        await lay(n + more);
        await page.waitForTimeout(350);
        await page.mouse.move(x + 2 * (more % 2), on.y);
        await page.waitForTimeout(150);
      }
      expect(await page.evaluate(() => (window as unknown as { __up: (string | null)[] }).__up), `three to ${n}, the mouse at ${into} of card ${Math.floor(n / 2) + 1}`).toEqual([on.uid]);
    }
});
