// The owner, 2026-12-06 (BRIEF 5.9): "when I right-click on a card, I should be able to see the upgraded version or
// what it would look like upgraded. I should be able to back out if I want to check the study to see what I can upgrade
// before forcing a spend. Now if I see the shop once I've seen the inventory, you can't really back out, and same for
// healing." Held here in a browser: the peek on a card in the hand, the deck, a reward, the Fence and Study (right-click,
// held right press, long-press, U, Esc, and the browser's menu kept shut); and Study, the Fence and Rest looked at with
// BACK and Esc leaving the day unspent, then the first thing done there spending it. Each fails on any console error.
// Photographs land in shots/peek/.

import { mkdirSync } from "node:fs";
import type { Locator, Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { CardFaceView, Observation } from "@yard/core";
import { lookOffDuty } from "@yard/core";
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

/** The peek shows `card` upgraded, what changes marked on its face. */
async function seesUpgrade(page: Page, card: string): Promise<void> {
  const peek = page.locator("[data-region=peek]");
  await expect(peek).toBeVisible();
  await expect(peek).toHaveAttribute("data-peek-card", card);
  await expect(peek).toHaveAttribute("data-peek-state", "upgrade");
  await expect(peek.locator("[data-up=new], [data-cost-changed=true]").first()).toBeVisible();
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
    await expect(page.locator("[data-region=peek]")).toHaveCount(0);
    expect(await hooks(page, (y) => y.observation())).toEqual(obs);

    // A card reward: looking takes nothing.
    await loadFrame(page, [frameObs(["screen:reward"], rewardWithUpgrade).id]);
    await waitIdle(page);
    obs = await hooks(page, (y) => y.observation());
    if (obs.screen.view !== "reward" || obs.screen.choice.choice !== "card") throw new Error("no card reward");
    const offer = obs.screen.choice.options.find(changes)!;
    const offered = page.locator(`[data-offer="${offer.card}"] [data-peek]`).first();
    expect(await menuKept(offered)).toBe(true);
    await page.keyboard.press("Escape");
    await offered.click({ button: "right" });
    await seesUpgrade(page, offer.card);
    await shot(page, "reward");
    // A click off it closes it and does nothing else.
    await page.mouse.click(5, size.height - 5);
    await expect(page.locator("[data-region=peek]")).toHaveCount(0);
    expect(await hooks(page, (y) => y.observation())).toEqual(obs);

    // The deck drawer, from the office.
    await loadFrame(page, [frameObs(["screen:office"], (o) => o.run.deck.some(changes)).id]);
    await waitIdle(page);
    obs = await hooks(page, (y) => y.observation());
    await page.keyboard.press("Escape");
    await page.keyboard.press("d");
    const inDeck = obs.run.deck.find(changes)!;
    const deckFace = page.locator(`[data-region=drawer-deck] [data-card-uid="${inDeck.uid}"] [data-peek]`);
    await deckFace.click({ button: "right" });
    await seesUpgrade(page, inDeck.card);
    // Esc closes the peek and leaves the drawer open.
    await page.keyboard.press("Escape");
    await expect(page.locator("[data-region=peek]")).toHaveCount(0);
    await expect(page.locator("[data-region=drawer-deck]")).toBeVisible();

    // The Fence's wares and its removal picker.
    await loadFrame(page, [frameObs(["screen:shop"], (o) => o.screen.view === "fence" && o.screen.cards.some((c) => !c.sold && changes(c.card))).id]);
    await waitIdle(page);
    obs = await hooks(page, (y) => y.observation());
    if (obs.screen.view !== "fence") throw new Error("not at the Fence");
    const ware = obs.screen.cards.find((c) => !c.sold && changes(c.card))!.card;
    await page.locator(`[data-region=fence-cards] [data-offer="${ware.card}"] [data-peek]`).first().click({ button: "right" });
    await seesUpgrade(page, ware.card);
    await page.keyboard.press("Escape");
    expect(await hooks(page, (y) => y.observation())).toEqual(obs);

    // Study: the card as it is now, upgraded.
    await loadFrame(page, [frameObs(["screen:study"], (o) => o.screen.view === "study" && o.screen.upgrades.length > 0).id]);
    await waitIdle(page);
    obs = await hooks(page, (y) => y.observation());
    if (obs.screen.view !== "study") throw new Error("not in Study");
    const up = obs.screen.upgrades[0]!;
    await page.locator(`.study-slot[data-card-uid="${up.uid}"] [data-peek]`).click({ button: "right" });
    await expect(page.locator("[data-region=peek]")).toHaveAttribute("data-peek-state", "upgrade");
    await expect(page.locator("[data-region=peek]")).toHaveAttribute("data-peek-card", up.card);
    await shot(page, "study");
    await page.keyboard.press("Escape");
    expect(await hooks(page, (y) => y.observation())).toEqual(obs);
    expect(errors).toEqual([]);
  });
}

test("a held right press closes the peek on release; U held peeks the card under the pointer; an upgraded card says so", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await loadFrame(page, [frameObs(["screen:reward"], rewardWithUpgrade).id]);
  await waitIdle(page);
  const obs = await hooks(page, (y) => y.observation());
  if (obs.screen.view !== "reward" || obs.screen.choice.choice !== "card") throw new Error("no card reward");
  const offer = obs.screen.choice.options.find(changes)!;
  const face = page.locator(`[data-offer="${offer.card}"] [data-peek]`).first();
  const box = (await face.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down({ button: "right" });
  await seesUpgrade(page, offer.card);
  await page.waitForTimeout(450);
  await page.mouse.up({ button: "right" });
  await expect(page.locator("[data-region=peek]")).toHaveCount(0);
  // U held over the card shows it; its release closes it.
  await page.keyboard.down("u");
  await seesUpgrade(page, offer.card);
  await page.keyboard.up("u");
  await expect(page.locator("[data-region=peek]")).toHaveCount(0);
  expect(await hooks(page, (y) => y.observation())).toEqual(obs);
  // A card upgraded already says it is.
  const deckUp = obs.run.deck.find((c) => c.upgraded);
  if (deckUp !== undefined) {
    await page.keyboard.press("k");
    await page.locator(`[data-region=drawer-deck] [data-card-uid="${deckUp.uid}"] [data-peek]`).click({ button: "right" });
    await expect(page.locator("[data-region=peek]")).toHaveAttribute("data-peek-state", "upgraded");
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
  const face = page.locator(`[data-offer="${offer.card}"] [data-peek]`).first();
  const box = (await face.boundingBox())!;
  const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  // A finger held 600 ms: pointerdown, no move, pointerup, and the click its release makes.
  await face.dispatchEvent("pointerdown", { pointerType: "touch", isPrimary: true, clientX: at.x, clientY: at.y, button: 0 });
  await page.waitForTimeout(600);
  await seesUpgrade(page, offer.card);
  await face.dispatchEvent("pointerup", { pointerType: "touch", isPrimary: true, clientX: at.x, clientY: at.y, button: 0 });
  await face.dispatchEvent("click", { clientX: at.x, clientY: at.y });
  await expect(page.locator("[data-region=peek]")).toBeVisible();
  expect(await hooks(page, (y) => y.observation())).toEqual(obs);
  // The next tap anywhere closes it, and takes nothing either.
  await page.touchscreen.tap(at.x, at.y);
  await expect(page.locator("[data-region=peek]")).toHaveCount(0);
  expect(await hooks(page, (y) => y.observation())).toEqual(obs);
  expect(errors).toEqual([]);
  await ctx.close();
});

/** The day strip and the days off left, as the run bar and the map show them; it ends in the office. */
async function dayState(page: Page): Promise<{ readonly today: string | null; readonly offLeft: string | null }> {
  await expect(page.locator("[data-region=office], [data-region=map]").first()).toBeVisible();
  const today = await page.locator("[data-region=run-bar] [data-today]").evaluate((el) => String([...el.parentElement!.children].indexOf(el) + 1));
  if ((await page.locator("[data-region=map]").count()) === 0) await page.locator("[data-thing=wall_map]").click();
  const offLeft = await page.locator("[data-region=map] [data-off-duty-left]").first().getAttribute("data-off-duty-left");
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
    // Every card Study can upgrade, upgraded, and the day not yet taken.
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
    await expect(fence.locator("[data-day-mark=look]")).toBeVisible();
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
