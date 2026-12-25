// The owner, 2026-12-06 (BRIEF 5.9): "when I right-click on a card, I should be able to see the upgraded version or
// what it would look like upgraded. I should be able to back out if I want to check the study to see what I can upgrade
// before forcing a spend. Now if I see the shop once I've seen the inventory, you can't really back out, and same for
// healing." Held here in a browser: a card's held explanation with its upgrade, in the hand, the deck, a reward, the
// Fence and Study (right-click, long-press, U, Esc, and the browser's menu kept shut); and Study, the Fence and Rest looked at with
// BACK and Esc leaving the day unspent, then the first thing done there spending it. Each fails on any console error.
// Photographs land in shots/peek/.

import { mkdirSync } from "node:fs";
import type { Locator, Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { CardFaceView, Observation } from "@yard/core";
import { lookOffDuty, observe } from "@yard/core";
import { noir } from "@yard/content-noir";
import { allFrames, frameObs, loadFrame } from "./frames.ts";
import { openDayOff, waitIdle } from "../../e2e/drive.ts";
import { hooks, watchErrors } from "../../e2e/helpers.ts";

const SHOTS = new URL("../../shots/peek/", import.meta.url).pathname;

async function shot(page: Page, name: string): Promise<void> {
  mkdirSync(SHOTS, { recursive: true });
  const size = page.viewportSize();
  await page.screenshot({ path: `${SHOTS}${name}-${size?.width}x${size?.height}.png` });
}

/** A face whose upgrade changes its words or its cost. */
const changes = (f: CardFaceView): boolean => f.upgrade !== null && (f.upgrade.from.text !== f.upgrade.to.text || f.upgrade.from.cost !== f.upgrade.to.cost);

/** Whether the page kept the browser's own menu shut on a right-click there. */
const menuKept = (el: Locator): Promise<boolean> =>
  el.evaluate((x) => {
    const e = new MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2 });
    x.dispatchEvent(e);
    return e.defaultPrevented;
  });

/** A card's held explanation (shared/ui/TipLayer.tsx). */
const HELD = "[data-explain='1'][data-pinned]";
/** The held explanation of the card `id`. */
const heldCard = (page: Page, id: string): Locator => page.locator(`${HELD} [data-explain-card="${id}"]`);

/** The held explanation shows `card` upgraded, what changes marked on its face. */
async function seesUpgrade(page: Page, card: string): Promise<void> {
  await expect(heldCard(page, card)).toBeVisible();
  await expect(heldCard(page, card).locator("[data-upgrade]").locator("[data-up=new], [data-cost-changed=true]").first()).toBeVisible();
}

const hasHandUpgrade = (o: Observation): boolean => o.screen.view === "encounter" && o.screen.pending === null && o.screen.hand.some(changes);
const rewardWithUpgrade = (o: Observation): boolean => o.screen.view === "reward" && o.screen.choice.choice === "card" && o.screen.choice.options.some(changes);

for (const size of [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
]) {
  test(`right-click shows the upgraded face in the hand, the deck, a reward, the Fence and Study, at ${size.width}`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await hooks(page, (y) => y.setSpeed("instant"));

    // The hand.
    await loadFrame(page, [frameObs(["turn-start"], hasHandUpgrade).id]);
    await waitIdle(page);
    let obs = await hooks(page, (y) => y.observation());
    if (obs.screen.view !== "encounter") throw new Error("not in a fight");
    const card = obs.screen.hand.find(changes)!;
    const inHand = page.locator(`[data-hand-uid="${card.uid}"] [data-select]`);
    expect(await menuKept(inHand)).toBe(true);
    await page.keyboard.press("Escape");
    await inHand.click({ button: "right", position: { x: 12, y: 60 } });
    await seesUpgrade(page, card.card);
    await shot(page, "hand");
    await page.keyboard.press("Escape");
    await expect(page.locator(HELD)).toHaveCount(0);
    expect(await hooks(page, (y) => y.observation())).toEqual(obs);

    // A card reward: looking takes nothing.
    await loadFrame(page, [frameObs(["screen:reward"], rewardWithUpgrade).id]);
    await waitIdle(page);
    obs = await hooks(page, (y) => y.observation());
    if (obs.screen.view !== "reward" || obs.screen.choice.choice !== "card") throw new Error("no card reward");
    const offer = obs.screen.choice.options.find(changes)!;
    const offered = page.locator(`[data-offer="${offer.card}"] [data-pick]`).first();
    expect(await menuKept(offered)).toBe(true);
    await page.keyboard.press("Escape");
    await offered.click({ button: "right" });
    await seesUpgrade(page, offer.card);
    await shot(page, "reward");
    // A click off it closes it and does nothing else.
    await page.mouse.click(5, size.height - 5);
    await expect(page.locator(HELD)).toHaveCount(0);
    expect(await hooks(page, (y) => y.observation())).toEqual(obs);

    // The deck drawer, from the office.
    await loadFrame(page, [frameObs(["screen:office"], (o) => o.run.deck.some(changes)).id]);
    await waitIdle(page);
    obs = await hooks(page, (y) => y.observation());
    await page.keyboard.press("Escape");
    await page.keyboard.press("d");
    const inDeck = obs.run.deck.find(changes)!;
    const deckFace = page.locator(`[data-region=drawer-deck] [data-card-uid="${inDeck.uid}"] [data-thing^="c:"]`);
    await deckFace.click({ button: "right" });
    await seesUpgrade(page, inDeck.card);
    // Esc closes the peek and leaves the drawer open.
    await page.keyboard.press("Escape");
    await expect(page.locator(HELD)).toHaveCount(0);
    await expect(page.locator("[data-region=drawer-deck]")).toBeVisible();

    // The Fence's wares and its removal picker.
    await loadFrame(page, [frameObs(["screen:shop"], (o) => o.screen.view === "fence" && o.screen.cards.some((c) => !c.sold && changes(c.card))).id]);
    await waitIdle(page);
    obs = await hooks(page, (y) => y.observation());
    if (obs.screen.view !== "fence") throw new Error("not at the Fence");
    const ware = obs.screen.cards.find((c) => !c.sold && changes(c.card))!.card;
    await page.locator(`[data-region=fence-cards] [data-offer="${ware.card}"] [data-pick]`).first().click({ button: "right" });
    await seesUpgrade(page, ware.card);
    await page.keyboard.press("Escape");
    expect(await hooks(page, (y) => y.observation())).toEqual(obs);

    // Study: what the card becomes.
    await loadFrame(page, [frameObs(["screen:study"], (o) => o.screen.view === "study" && o.screen.upgrades.length > 0).id]);
    await waitIdle(page);
    obs = await hooks(page, (y) => y.observation());
    if (obs.screen.view !== "study") throw new Error("not in Study");
    const up = obs.screen.upgrades[0]!;
    await page.locator(`.study-slot[data-card-uid="${up.uid}"] [data-pick]`).click({ button: "right" });
    // The slot's face is the card as it is, so its explanation holds only the upgraded one.
    await expect(heldCard(page, up.card).locator("[data-upgrade]")).toBeVisible();
    await expect(heldCard(page, up.card).locator("[data-upgrade-faces] .enc-card")).toHaveCount(1);
    await shot(page, "study");
    await page.keyboard.press("Escape");
    expect(await hooks(page, (y) => y.observation())).toEqual(obs);
    expect(errors).toEqual([]);
  });
}

test("the wiki that a card's words led to, shut by Esc, leaves no words standing over the hand", async ({ page }) => {
  const errors = watchErrors(page);
  // The drawn stage has no part in it.
  await page.goto("index.html?hooks=1&nowebgl=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.evaluate(() => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load({ reference: "v2-first-turn" }));
  await waitIdle(page);
  await page.locator("[data-hand-uid] [data-select]").first().click({ button: "right", position: { x: 12, y: 60 } });
  await page.locator(`${HELD} [data-tip-wiki]`).click();
  await expect(page.locator("[data-region=wiki]")).toBeVisible();
  await page.mouse.move(2, 2);
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-region=wiki]")).toHaveCount(0);
  await page.waitForTimeout(500);
  await expect(page.locator("[data-tip-open]")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("a right press holds, and stays as it is let go; U holds the card under the pointer until Escape; an upgraded card says so", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await loadFrame(page, [frameObs(["screen:reward"], rewardWithUpgrade).id]);
  await waitIdle(page);
  const obs = await hooks(page, (y) => y.observation());
  if (obs.screen.view !== "reward" || obs.screen.choice.choice !== "card") throw new Error("no card reward");
  const offer = obs.screen.choice.options.find(changes)!;
  const face = page.locator(`[data-offer="${offer.card}"] [data-pick]`).first();
  const box = (await face.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down({ button: "right" });
  await seesUpgrade(page, offer.card);
  await page.waitForTimeout(450);
  await page.mouse.up({ button: "right" });
  // The owner, 2026-12-19: "hold that description static (until you click somewhere outside of it)".
  await seesUpgrade(page, offer.card);
  await page.keyboard.press("Escape");
  await expect(page.locator(HELD)).toHaveCount(0);
  // U over the card holds it too.
  await page.keyboard.press("u");
  await seesUpgrade(page, offer.card);
  await page.keyboard.press("Escape");
  await expect(page.locator(HELD)).toHaveCount(0);
  expect(await hooks(page, (y) => y.observation())).toEqual(obs);
  // A card upgraded already says it is.
  const deckUp = obs.run.deck.find((c) => c.upgraded);
  if (deckUp !== undefined) {
    await page.keyboard.press("k");
    await page.locator(`[data-region=drawer-deck] [data-card-uid="${deckUp.uid}"] [data-thing^="c:"]`).click({ button: "right" });
    await expect(heldCard(page, deckUp.card).locator("[data-upgrades-none]")).toHaveText("Already upgraded.");
    await page.keyboard.press("Escape");
  }
  expect(errors).toEqual([]);
});

test("a long-press with a finger peeks, and its release takes nothing", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await loadFrame(page, [frameObs(["screen:reward"], rewardWithUpgrade).id]);
  await waitIdle(page);
  const obs = await hooks(page, (y) => y.observation());
  if (obs.screen.view !== "reward" || obs.screen.choice.choice !== "card") throw new Error("no card reward");
  const offer = obs.screen.choice.options.find(changes)!;
  const face = page.locator(`[data-offer="${offer.card}"] [data-pick]`).first();
  const box = (await face.boundingBox())!;
  const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  // A finger held 600 ms: pointerdown, no move, pointerup, and the click its release makes.
  await face.dispatchEvent("pointerdown", { pointerType: "touch", isPrimary: true, clientX: at.x, clientY: at.y, button: 0 });
  await page.waitForTimeout(600);
  await seesUpgrade(page, offer.card);
  await face.dispatchEvent("pointerup", { pointerType: "touch", isPrimary: true, clientX: at.x, clientY: at.y, button: 0 });
  await face.dispatchEvent("click", { clientX: at.x, clientY: at.y });
  await expect(page.locator(HELD)).toBeVisible();
  expect(await hooks(page, (y) => y.observation())).toEqual(obs);
  // The next tap anywhere off it closes it, and takes nothing either.
  await page.touchscreen.tap(4, 384);
  await expect(page.locator(HELD)).toHaveCount(0);
  expect(await hooks(page, (y) => y.observation())).toEqual(obs);
  expect(errors).toEqual([]);
  await ctx.close();
});

/** The day strip and the days off left, as the run bar and the map show them; it ends in the office. */
async function dayState(page: Page): Promise<{ readonly today: string | null; readonly offLeft: string | null }> {
  await expect(page.locator("[data-region=office], [data-region=map]").first()).toBeVisible();
  const today = await page.locator("[data-region=run-bar] [data-today]").evaluate((el) => String([...el.parentElement!.children].indexOf(el) + 1));
  if ((await page.locator("[data-region=map]").count()) === 0) await page.locator("[data-thing=wall_map]").click();
  const offLeft = await page.locator("[data-region=map] [data-days-off]").getAttribute("data-days-off");
  await page.locator("[data-control=back-office]").click();
  await expect(page.locator("[data-region=office]")).toBeVisible();
  return { today, offLeft };
}

for (const size of [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
]) {
  test(`Study and the Fence are looked at first: BACK and Esc leave the day unspent, the first thing done spends it, at ${size.width}`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await hooks(page, (y) => y.setSpeed("instant"));

    // Study.
    const studyFrame = frameObs(["screen:office"], (o) => o.legal.some((l) => l.action.t === "offDuty" && l.action.what === "study"));
    await loadFrame(page, [studyFrame.id]);
    await waitIdle(page);
    const board = await hooks(page, (y) => y.observation());
    const look = lookOffDuty(noir, studyFrame.save, "study")!;
    if (look.screen.view !== "study") throw new Error("no Study look");
    await page.keyboard.press("Escape");
    const days = await dayState(page);
    await openDayOff(page, "study");
    const study = page.locator("[data-region=dayoff-look][data-look=study]");
    // Every card Study can upgrade, and the day not yet taken.
    await expect(study.locator(".study-slot")).toHaveCount(look.screen.upgrades.length);
    await expect(study.locator("[data-day-mark=look]")).toBeVisible();
    await shot(page, "study-look");
    await study.locator("[data-control=look-back]").click();
    await expect(study).toHaveCount(0);
    expect(await hooks(page, (y) => y.observation())).toEqual(board);
    expect(await dayState(page)).toEqual(days);
    await openDayOff(page, "study");
    await page.keyboard.press("Escape");
    await expect(study).toHaveCount(0);
    expect(await hooks(page, (y) => y.observation())).toEqual(board);
    // The first card pressed takes the day off and upgrades it.
    await openDayOff(page, "study");
    const first = look.screen.upgrades[0]!;
    await study.locator(`.study-slot[data-card-uid="${first.uid}"] button[data-look-key]`).click();
    await waitIdle(page);
    const after = await hooks(page, (y) => y.observation());
    expect(after.run.deck.find((c) => c.uid === first.uid)?.upgraded).toBe(true);
    if (after.screen.view === "study") {
      await expect(page.locator("[data-region=study] [data-day-mark=taken]")).toBeVisible();
      await expect(page.locator(`[data-region=study] .study-slot[data-done=true][data-card-uid="${first.uid}"]`)).toBeVisible();
    } else expect(after.run.day).toBe(board.run.day + 1);
    await page.mouse.move(size.width - 2, size.height - 2);
    await shot(page, "study-taken");

    // The Fence: the same wares on every look, a purchase takes the day off.
    const canBuy = (o: Observation | null) => o !== null && o.legal.some((l) => l.action.t === "buyCard" || l.action.t === "buyRelic");
    const fenceFrame = allFrames().find((f) => f.tags.includes("screen:office") && canBuy(lookOffDuty(noir, f.save, "fence")));
    if (fenceFrame === undefined) throw new Error("no office frame whose Fence sells something it can pay for");
    await loadFrame(page, [fenceFrame.id]);
    await waitIdle(page);
    const atBoard = await hooks(page, (y) => y.observation());
    const fenceLook = lookOffDuty(noir, fenceFrame.save, "fence")!;
    if (fenceLook.screen.view !== "fence") throw new Error("no Fence look");
    await page.keyboard.press("Escape");
    const fenceDays = await dayState(page);
    await openDayOff(page, "fence");
    const fence = page.locator("[data-region=dayoff-look][data-look=fence]");
    const wares = () => fence.locator("[data-region=fence-cards] [data-offer]").evaluateAll((xs) => xs.map((x) => `${x.getAttribute("data-offer")}:${x.querySelector("[data-price]")?.getAttribute("data-price") ?? ""}`));
    const seen = await wares();
    expect(seen).toEqual(fenceLook.screen.cards.map((c) => `${c.card.card}:${c.price}`));
    await expect(fence.locator("[data-region=fence-relics] [data-relic-id]")).toHaveCount(fenceLook.screen.relics.length);
    await expect(fence.locator(".ware-remove")).toBeVisible();
    await expect(fence.locator("[data-day-mark]")).toHaveCount(0);
    await shot(page, "fence-look");
    await fence.locator("[data-control=look-back]").click();
    await expect(fence).toHaveCount(0);
    expect(await hooks(page, (y) => y.observation())).toEqual(atBoard);
    expect(await dayState(page)).toEqual(fenceDays);
    // Back in: the same wares (the look counts no visit, rule 129).
    await openDayOff(page, "fence");
    expect(await wares()).toEqual(seen);
    await page.keyboard.press("Escape");
    await expect(fence).toHaveCount(0);
    expect(await hooks(page, (y) => y.observation())).toEqual(atBoard);
    // A purchase takes the day off.
    await openDayOff(page, "fence");
    const buy = fenceLook.legal.find((l) => l.action.t === "buyCard" || l.action.t === "buyRelic")!;
    await fence.locator(`[data-look-key="${buy.key.replace(/"/g, '\\"')}"]`).click();
    await waitIdle(page);
    const bought = await hooks(page, (y) => y.observation());
    expect(bought.screen.view).toBe("fence");
    expect(bought.run.gold).toBeLessThan(atBoard.run.gold);
    await expect(page.locator("[data-region=fence] [data-day-mark=taken]")).toBeVisible();
    await expect(page.locator("[data-region=fence] [data-sold=true]")).toHaveCount(1);
    await page.mouse.move(size.width - 2, size.height - 2);
    await shot(page, "fence-taken");
    expect(errors).toEqual([]);
  });

  test(`Rest is looked at first: BACK leaves the day unspent, REST spends it, at ${size.width}`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await hooks(page, (y) => y.setSpeed("instant"));
    const restFrame = frameObs(["screen:office"], (o) => o.run.hp < o.run.maxHp && o.legal.some((l) => l.action.t === "offDuty" && l.action.what === "rest"));
    await loadFrame(page, [restFrame.id]);
    await waitIdle(page);
    const board = await hooks(page, (y) => y.observation());
    await page.keyboard.press("Escape");
    const days = await dayState(page);
    await openDayOff(page, "rest");
    const rest = page.locator("[data-region=dayoff-look][data-look=rest]");
    const heal = Number(await rest.locator("[data-rest-heal]").getAttribute("data-rest-heal"));
    expect(heal).toBeGreaterThan(0);
    // The run's bar, LOOKING and the HP the rest leaves (peek look, defect 7: the look hid your HP).
    await expect(rest.locator("[data-region=run-bar]")).toBeVisible();
    await expect(rest.locator("[data-day-mark=look]")).toBeVisible();
    await expect(rest.locator("[data-rest-hp]")).toHaveAttribute("data-rest-after", String(Math.min(board.run.maxHp, board.run.hp + heal)));
    // The heal reads on the paper line, at 3:1 contrast or better (it was drawn in the spot colour meant for ink).
    const n = rest.locator("[data-rest-heal] .fact-n");
    await expect(n).toHaveText(`+${heal}`);
    const contrast = await n.evaluate((el) => {
      const lum = (c: string) => {
        const [r, g, b] = (c.match(/[\d.]+/g) ?? []).slice(0, 3).map((v) => {
          const x = Number(v) / 255;
          return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
      };
      const a = lum(getComputedStyle(el).color);
      const b = lum(getComputedStyle(el.closest(".line")!).backgroundColor);
      return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    });
    expect(contrast).toBeGreaterThan(3);
    await shot(page, "rest-look");
    await rest.locator("[data-control=look-back]").click();
    await expect(rest).toHaveCount(0);
    expect(await hooks(page, (y) => y.observation())).toEqual(board);
    expect(await dayState(page)).toEqual(days);
    await openDayOff(page, "rest");
    await rest.locator("button[data-action-key]").click();
    await waitIdle(page);
    const after = await hooks(page, (y) => y.observation());
    expect([after.run.day, after.run.hp]).toEqual([board.run.day + 1, board.run.hp + heal]);
    await shot(page, "rest-taken");
    expect(errors).toEqual([]);
  });
}

// ---------------------------------------------------------------------------------------------------------------------
// Regressions from the peek look (yard/notes/peek-look.md, 2026-12-06), each by the input the owner would use.

/** A finger held on `el` at its centre (or at `at`) for 600 ms, then lifted, with the click its release makes. */
async function longPress(el: Locator, at?: { x: number; y: number }): Promise<void> {
  const box = (await el.boundingBox())!;
  const p = at ?? { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  const ev = { pointerType: "touch", isPrimary: true, clientX: p.x, clientY: p.y, button: 0 };
  await el.dispatchEvent("pointerdown", ev);
  await el.page().waitForTimeout(600);
  await el.dispatchEvent("pointerup", ev);
  await el.dispatchEvent("click", { clientX: p.x, clientY: p.y });
}

const centre = async (el: Locator): Promise<{ x: number; y: number }> => {
  const b = (await el.boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};

async function open(page: Page, size?: { width: number; height: number }): Promise<string[]> {
  const errors = watchErrors(page);
  if (size !== undefined) await page.setViewportSize(size);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  return errors;
}

test("in the hand a right press holds, a held left press never does, and U holds the card under the mouse (defects 2, 6)", async ({ page }) => {
  const errors = await open(page, { width: 1440, height: 900 });
  await loadFrame(page, [frameObs(["turn-start"], (o) => hasHandUpgrade(o) && o.screen.view === "encounter" && o.screen.hand.length >= 4).id]);
  await waitIdle(page);
  const obs = await hooks(page, (y) => y.observation());
  if (obs.screen.view !== "encounter") throw new Error("not in a fight");
  const [a, , c] = obs.screen.hand;
  const cardA = page.locator(`[data-hand-uid="${a!.uid}"] [data-select]`);
  const peek = page.locator(HELD);
  // A right press, past the long-press's 400 ms: held, and still held once it is let go.
  const pa = await centre(cardA);
  await page.mouse.move(pa.x, pa.y);
  await page.mouse.down({ button: "right" });
  await expect(heldCard(page, a!.card)).toBeVisible();
  await page.waitForTimeout(600);
  await page.mouse.up({ button: "right" });
  await expect(heldCard(page, a!.card)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(peek).toHaveCount(0);
  // Held left press: no peek (it selects, as a click does).
  await page.mouse.down();
  await page.waitForTimeout(700);
  await expect(peek).toHaveCount(0);
  await page.mouse.up();
  // U with the mouse over another card peeks that one, not the card the click focused.
  const pc = await centre(page.locator(`[data-hand-uid="${c!.uid}"] [data-select]`));
  await page.mouse.move(pc.x, pc.y + 20, { steps: 4 });
  await page.keyboard.press("u");
  await expect(heldCard(page, c!.card)).toBeVisible();
  expect(errors).toEqual([]);
});

test("by touch: a long-press in the hand peeks and selects nothing; a Habit, a window chip and the hand under a scry's veil peek; a ware's long-press opens its card's words alone (defects 3, 4, 10)", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true });
  const page = await ctx.newPage();
  const errors = await open(page);
  const peek = page.locator(HELD);
  const closePeek = async () => {
    await page.keyboard.press("Escape");
    await expect(peek).toHaveCount(0);
  };

  // The hand: the peek opens, the release selects nothing.
  await loadFrame(page, [frameObs(["turn-start"], hasHandUpgrade).id]);
  await waitIdle(page);
  let obs = await hooks(page, (y) => y.observation());
  if (obs.screen.view !== "encounter") throw new Error("not in a fight");
  const h = obs.screen.hand[0]!;
  await longPress(page.locator(`[data-hand-uid="${h.uid}"] [data-select]`));
  await expect(heldCard(page, h.card)).toBeVisible();
  await closePeek();
  await expect(page.locator("[data-selected=true]")).toHaveCount(0);
  await expect(page.locator("[data-card-controls]")).toHaveCount(0);
  expect(await hooks(page, (y) => y.observation())).toEqual(obs);

  // A Habit in play and a chip in the window.
  const habitFrame = frameObs([], (o) => o.screen.view === "encounter" && o.screen.pending === null && o.screen.habits.length > 0);
  await loadFrame(page, [habitFrame.id]);
  await waitIdle(page);
  obs = await hooks(page, (y) => y.observation());
  if (obs.screen.view !== "encounter") throw new Error("not in a fight");
  await longPress(page.locator(`[data-region=in-play] [data-card-uid="${obs.screen.habits[0]!.uid}"]`));
  await expect(heldCard(page, obs.screen.habits[0]!.card)).toBeVisible();
  await expect(page.locator("[data-tip-open]")).toHaveCount(1);
  await closePeek();
  const windowFrame = frameObs([], (o) => o.screen.view === "encounter" && o.screen.pending === null && o.screen.window.length > 0);
  await loadFrame(page, [windowFrame.id]);
  await waitIdle(page);
  obs = await hooks(page, (y) => y.observation());
  if (obs.screen.view !== "encounter") throw new Error("not in a fight");
  await longPress(page.locator(`[data-region=window] [data-card-uid="${obs.screen.window[0]!.uid}"]`));
  await expect(heldCard(page, obs.screen.window[0]!.card)).toBeVisible();
  await closePeek();

  // A scry's veil over the hand: a long-press or a right-click there reads the card under it.
  await loadFrame(page, [frameObs(["choice:scryPlace"], (o) => o.screen.view === "encounter" && o.screen.hand.length > 0).id]);
  await waitIdle(page);
  obs = await hooks(page, (y) => y.observation());
  if (obs.screen.view !== "encounter") throw new Error("not in a fight");
  const top = obs.screen.hand[obs.screen.hand.length - 1]!;
  const under = await centre(page.locator(`[data-hand-uid="${top.uid}"] [data-select]`));
  const veil = page.locator("[data-hand-veil]");
  await expect(veil).toBeVisible();
  await longPress(veil, under);
  await expect(heldCard(page, top.card)).toBeVisible();
  await closePeek();
  await page.mouse.click(under.x, under.y, { button: "right" });
  await expect(heldCard(page, top.card)).toBeVisible();
  await closePeek();
  expect(await hooks(page, (y) => y.observation())).toEqual(obs);

  // A Fence ware: its card's explanation, and that alone.
  await loadFrame(page, [frameObs(["screen:shop"], (o) => o.screen.view === "fence" && o.screen.cards.some((w) => !w.sold)).id]);
  await waitIdle(page);
  obs = await hooks(page, (y) => y.observation());
  if (obs.screen.view !== "fence") throw new Error("not at the Fence");
  const ware = obs.screen.cards.find((w) => !w.sold)!.card;
  const wareFace = page.locator(`[data-region=fence-cards] [data-offer="${ware.card}"] [data-pick]`).first();
  const at = await centre(wareFace);
  await wareFace.dispatchEvent("pointerdown", { pointerType: "touch", isPrimary: true, clientX: at.x, clientY: at.y, button: 0 });
  await page.waitForTimeout(700);
  await expect(heldCard(page, ware.card)).toBeVisible();
  await expect(page.locator("[data-tip-open]")).toHaveCount(1);
  await wareFace.dispatchEvent("pointerup", { pointerType: "touch", isPrimary: true, clientX: at.x, clientY: at.y, button: 0 });
  await shot(page, "touch-ware");
  await closePeek();
  expect(await hooks(page, (y) => y.observation())).toEqual(obs);
  expect(errors).toEqual([]);
  await ctx.close();
});

for (const size of [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
]) {
  test(`the upgrade in a held explanation is no smaller than the card it explains, and a cost change plain, at ${size.width} (defects 8, 9)`, async ({ page }) => {
    const errors = await open(page, size);
    await loadFrame(page, [frameObs(["screen:reward"], rewardWithUpgrade).id]);
    await waitIdle(page);
    const obs = await hooks(page, (y) => y.observation());
    if (obs.screen.view !== "reward" || obs.screen.choice.choice !== "card") throw new Error("no card reward");
    const offer = obs.screen.choice.options.find(changes)!;
    const offered = page.locator(`[data-offer="${offer.card}"] [data-pick]`).first();
    const covered = (await offered.boundingBox())!;
    await offered.click({ button: "right" });
    const peek = page.locator(HELD);
    await seesUpgrade(page, offer.card);
    const up = (await peek.locator("[data-upgrade] .enc-card").boundingBox())!;
    const face = (await offered.locator(".enc-card").boundingBox())!;
    expect(up.height).toBeGreaterThan(face.height - 1);
    // Neither covers the other: the card as it is now is the offer itself.
    expect(up.x > covered.x + covered.width || up.x + up.width < covered.x || up.y > covered.y + covered.height || up.y + up.height < covered.y).toBe(true);
    await shot(page, "peek-pair");
    await page.keyboard.press("Escape");

    // A cost change: the old cost a disc the size of the new one's.
    const costly = allFrames().find((f) => f.tags.includes("screen:office") && observe(noir, f.save).run.deck.some((d) => d.upgrade !== null && d.upgrade.from.cost !== d.upgrade.to.cost));
    if (costly !== undefined) {
      await loadFrame(page, [costly.id]);
      await waitIdle(page);
      const o = await hooks(page, (y) => y.observation());
      const card = o.run.deck.find((d) => d.upgrade !== null && d.upgrade.from.cost !== d.upgrade.to.cost)!;
      await page.keyboard.press("Escape");
      await page.keyboard.press("d");
      await page.locator(`[data-region=drawer-deck] [data-card-uid="${card.uid}"] [data-thing^="c:"]`).click({ button: "right" });
      const old = (await peek.locator("[data-upgrade] [data-up=cost]").boundingBox())!;
      const disc = (await peek.locator("[data-upgrade] .enc-cost").boundingBox())!;
      expect(old.height).toBeGreaterThan(disc.height * 0.9);
      await shot(page, "peek-cost");
    }
    expect(errors).toEqual([]);
  });
}

test("Study keeps every card where it was and its scroll when the first upgrade takes the day (defect 5)", async ({ page }) => {
  const errors = await open(page, { width: 1440, height: 900 });
  const studyFrame = frameObs(["screen:office"], (o) => o.legal.some((l) => l.action.t === "offDuty" && l.action.what === "study"));
  await loadFrame(page, [studyFrame.id]);
  await waitIdle(page);
  const look = lookOffDuty(noir, studyFrame.save, "study")!;
  if (look.screen.view !== "study") throw new Error("no Study look");
  await page.keyboard.press("Escape");
  await openDayOff(page, "study");
  const grid = page.locator("[data-region=dayoff-look] .study-grid");
  const order = () => page.locator(".study-grid .study-slot").evaluateAll((xs) => xs.map((x) => x.getAttribute("data-card-uid")));
  const before = await order();
  const top = await grid.evaluate((g) => (g.scrollTop = g.scrollHeight));
  const scrolled = await grid.evaluate((g) => g.scrollTop);
  expect(scrolled).toBeLessThanOrEqual(top);
  // The last card, pressed from the bottom of the grid.
  const last = look.screen.upgrades[look.screen.upgrades.length - 1]!;
  await page.locator(`.study-slot[data-card-uid="${last.uid}"] button[data-look-key]`).click();
  await waitIdle(page);
  const after = await hooks(page, (y) => y.observation());
  if (after.screen.view !== "study") return;
  await expect(page.locator(`[data-region=study] .study-slot[data-done=true][data-card-uid="${last.uid}"]`)).toBeVisible();
  expect(await order()).toEqual(before);
  expect(Math.abs((await page.locator("[data-region=study] .study-grid").evaluate((g) => g.scrollTop)) - scrolled)).toBeLessThanOrEqual(2);
  await page.mouse.move(2, 890);
  await shot(page, "study-kept");
  expect(errors).toEqual([]);
});

test("a closed day's Study opens a look marked closed with nothing to press, and Esc leaves it (defect 11)", async ({ page }) => {
  const errors = await open(page, { width: 1440, height: 900 });
  const office = frameObs(["screen:office"], () => true);
  // The same office with no day off left: Study is closed.
  const save = JSON.parse(JSON.stringify(office.save)) as typeof office.save;
  save.run.offDutyLeft = 0;
  await page.evaluate((s) => (window as unknown as { __yard: { loadSave(s: unknown): Promise<void> } }).__yard.loadSave(s), save as unknown);
  await waitIdle(page);
  const board = await hooks(page, (y) => y.observation());
  await page.keyboard.press("Escape");
  const lamp = page.locator("[data-region=office] [data-dayoff=study][data-closed=true]");
  await expect(lamp).toBeVisible();
  await lamp.click();
  const study = page.locator("[data-region=dayoff-look][data-look=study]");
  await expect(study.locator("[data-day-mark=closed]")).toBeVisible();
  await expect(study.locator(".study-slot").first()).toBeVisible();
  await expect(study.locator("button[data-look-key]")).toHaveCount(0);
  await shot(page, "study-closed");
  await page.keyboard.press("Escape");
  await expect(study).toHaveCount(0);
  expect(await hooks(page, (y) => y.observation())).toEqual(board);
  expect(errors).toEqual([]);
});

// Regression (a stranger on a phone, 2026-12-24): the shop's list jumped back to its top as BUY was pressed.
test("the shop's list stays where it was when the first thing bought takes the day", async ({ page }) => {
  const errors = await open(page, { width: 1024, height: 768 });
  const morning = frameObs(["screen:office"], (o) => o.legal.some((l) => l.action.t === "offDuty" && l.action.what === "fence"));
  await page.evaluate(`window.__yard.loadSave(${JSON.stringify({ ...morning.save, run: { ...morning.save.run, gold: 500 } })})`);
  await waitIdle(page);
  await page.keyboard.press("Escape");
  await openDayOff(page, "fence");
  // The last of its goods is below the edge: the list is scrolled to reach it.
  await page.locator("[data-region=dayoff-look] .fence-list [data-pick-up]").last().click();
  // What has just come up takes no press yet (shared/ui/aim.ts).
  await waitIdle(page);
  const scrolled = await page.locator("[data-region=dayoff-look] .fence-list").evaluate((l) => l.scrollTop);
  expect(scrolled).toBeGreaterThan(40);
  await page.locator("[data-region=picked-up] .btn-big").click();
  await waitIdle(page);
  expect((await hooks(page, (y) => y.observation())).screen.view).toBe("fence");
  // Or at its end, where what was sold has left it shorter than that.
  const now = await page.locator("[data-region=fence] .fence-list").evaluate((l) => ({ top: l.scrollTop, end: l.scrollHeight - l.clientHeight }));
  expect(now.end).toBeGreaterThan(40);
  expect(now.top).toBe(Math.min(scrolled, now.end));
  expect(errors).toEqual([]);
});
