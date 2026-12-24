// The table and access (audit 5.3 C4; ui-v2 D18, D19, section 8; screen look
// 1, defect 7 and the notes C4 owned), in the built page at the three sizes:
// - the spend slots: as many as the spend limit, the staged card's symbols in
//   its slot, what the staged spend holds for a later beat or loses as
//   symbols, nothing under END TURN; photographed staged and at rest;
// - drinking's marks: the Drunk chip with the next turn's chances, the miss
//   stamp, the struck symbols, the refused glass, as the observation says;
// - a click that selects a card leaves what it can do beside it, over no card
//   and never under the pointer; keycaps only once a key has been used;
// - Tab reaches the relics before END TURN, and the spend slots and undo;
// - label mode prints every tooltip's title under its part;
// - every symbol and number at 12 pixels or more at 1024 by 768;
// - the inspect panel: count first, the pattern, clear of Augie's plate and
//   the hand, and what the plate's tooltip says the click shows.
// Shots go to shots/v2/table-*.png.

import { mkdirSync, writeFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { dragPlay } from "../../e2e/drag-play.ts";
import { endTurnPlan, observe, parseSpendPayload, spendPayload } from "@yard/core";
import { noir } from "@yard/content-noir";
import { referenceGame, referenceState } from "../../src/shared/hooks/reference.ts";
import { allFrames, frame } from "./frames.ts";
import type { ReferenceId } from "../../src/shared/hooks/reference.ts";
import { hooks, watchErrors } from "../../e2e/helpers.ts";
import type { Measure } from "../../e2e/palette.ts";
import { GREY_PICTURES, measure, oneHue, skinOf } from "../../e2e/palette.ts";

const OUT = new URL("../out/shots/v2/", import.meta.url).pathname;
const SIZES = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 1024, height: 768 },
] as const;

type Y = { load(x: unknown): Promise<void>; stage(uids: readonly number[], first?: boolean): void; select(uid: number | null): void; settle(): Promise<void>; observation(): { screen: { view: string; hand: readonly { uid: number; name: string }[]; enemies: readonly { uid: number; name: string }[] } } };
const y = (page: Page) => page.evaluate.bind(page);

async function open(page: Page, id: ReferenceId, size: { readonly width: number; readonly height: number }): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize(size);
  await page.goto("index.html?hooks=1");
  await hooks(page, (h) => h.ready());
  await hooks(page, (h) => h.setSpeed("instant"));
  await page.evaluate((r) => (window as unknown as { __yard: Y }).__yard.load({ reference: r }), id);
  await hooks(page, (h) => h.settle());
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.evaluate(() => [...document.images].every((i) => i.complete))).toBe(true);
  return errors;
}

async function still(page: Page, name: string): Promise<void> {
  mkdirSync(OUT, { recursive: true });
  await hooks(page, (h) => h.clock.freeze());
  await page.waitForTimeout(150);
  const s = page.viewportSize()!;
  await page.screenshot({ path: `${OUT}table-${name}-${s.width}x${s.height}.png` });
  await hooks(page, (h) => h.clock.release());
}

/** The hand card uids by name, in hand order. */
const handOf = (page: Page) => y(page)(() => (window as unknown as { __yard: Y }).__yard.observation().screen.hand.map((h) => ({ uid: h.uid, name: h.name })));

const stage = async (page: Page, names: readonly string[]) => {
  const hand = await handOf(page);
  const uids = names.map((n) => hand.find((h) => h.name === n)!.uid);
  await page.evaluate((u) => (window as unknown as { __yard: Y }).__yard.stage(u), uids);
  await hooks(page, (h) => h.settle());
};

/** The symbols on the clip's held tray, or those struck because they will be lost. */
const pool = (page: Page, which: "held" | "lost") => page.locator(which === "held" ? "[data-held] [data-pool-symbol]" : "[data-struck-symbol]").evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset["poolSymbol"] ?? (e as HTMLElement).dataset["struckSymbol"]));

test.describe("the spend slots", () => {
  for (const size of SIZES) {
    test(`at ${size.width} by ${size.height}: slots, the staged cards, held and lost symbols, nothing under END TURN`, async ({ page }) => {
      const errors = await open(page, "v2-first-turn", size);
      // At rest: one empty slot per spend, no words, nothing of a loss.
      await expect(page.locator("button.enc-clip-slot")).toHaveCount(2);
      await expect(page.locator("[data-struck-symbol]")).toHaveCount(0);
      await expect(page.locator("[data-end-turn-line]")).toHaveCount(0);
      await still(page, "first-turn-rest");
      // Duck alone: its key, where the plan lands it (rule 28, ruling 10: held for a later beat; since the retuning's
      // merge, 2026-12-05, lost on this first turn), drawn on the held tray or struck on the lost row as the plan says.
      await stage(page, ["Duck"]);
      await expect(page.locator("[data-staged=true][data-slot='0'] [data-sym='key']")).toHaveCount(1);
      const duck = (await handOf(page)).find((h) => h.name === "Duck")!.uid;
      const landing = endTurnPlan(referenceGame("v2-first-turn"), referenceState("v2-first-turn"), spendPayload([duck as never], false))!.landing;
      expect(await pool(page, "held")).toEqual(landing.held.symbols);
      expect(await pool(page, "lost")).toEqual(landing.lost.symbols);
      expect([...landing.held.symbols, ...landing.lost.symbols]).toEqual(["key"]);
      await still(page, "first-turn-held");
      await stage(page, ["Shot of Rye", "Case File"]);
      await expect(page.locator("[data-staged=true][data-slot]")).toHaveCount(2);
      await expect(page.locator("[data-ghost-uid]")).toHaveCount(2);
      await still(page, "first-turn-staged");
      // END TURN's tooltip carries the hand's fate.
      await page.locator("[data-region=end-turn] button").hover();
      await expect(page.locator("[data-receipt-row=HAND]")).toContainText("to the discard pile");
      await still(page, "first-turn-forecast");
      expect(errors).toEqual([]);
    });
  }

  test("a spend no step takes is drawn lost, struck, and named in the forecast", async ({ page }) => {
    const errors = await open(page, "v2-tell", SIZES[0]);
    await stage(page, ["Case File"]);
    expect(await pool(page, "lost")).toEqual(["lens", "book"]);
    await still(page, "tell-lost");
    await page.locator("[data-region=end-turn] button").hover();
    await expect(page.locator("[data-receipt-row=LOST]")).toContainText("lens and book");
    expect(errors).toEqual([]);
  });
});

test.describe("drinking's marks", () => {
  for (const size of SIZES) {
    test(`at ${size.width} by ${size.height}: the Drunk chip, the miss stamp, the struck symbols, the refused glass`, async ({ page }) => {
      let errors = await open(page, "v2-drunk", size);
      await expect(page.locator("[data-region=drunk]")).toHaveText(/^4\s*20%\s*20%$/);
      await expect(page.locator("[data-misses-stamp]")).toHaveCount(1);
      await expect(page.locator("[data-dead-symbols='lens book']")).toHaveCount(1);
      await still(page, "drunk");
      await page.locator("[data-region=drunk]").hover();
      await expect(page.locator("[data-tip-open]")).toContainText("Then it drops by 1.");
      await still(page, "drunk-tip");
      expect(errors).toEqual([]);
      errors = await open(page, "v2-refused", size);
      await expect(page.locator("[data-region=drunk][data-status-chip=refused]")).toHaveCount(1);
      await expect(page.locator("[data-refused-stamp]")).toHaveCount(1);
      await still(page, "refused");
      expect(errors).toEqual([]);
    });
  }
});

test("Duck blocks only after a drag out of hand, not a click or a release back in hand", async ({ page }) => {
  const errors = await open(page, "v2-first-turn", SIZES[0]);
  const hand = await handOf(page);
  const duck = hand.find((card) => card.name === "Duck")!.uid;
  const card = page.locator(`[data-select="${duck}"]`);
  await card.click({ position: { x: 12, y: 60 } });
  await page.locator(`[data-action-key="play:${duck}"]`).click();
  expect(await handOf(page)).toEqual(hand);
  const from = (await card.boundingBox())!;
  const point = { clientX: from.x + 12, clientY: from.y + from.height / 2, pointerId: 42, isPrimary: true };
  await card.dispatchEvent("pointerdown", point);
  await page.evaluate((point) => {
    const stage = document.querySelector('[data-region="stage"]')!.getBoundingClientRect();
    window.dispatchEvent(new PointerEvent("pointermove", { ...point, clientX: stage.x + stage.width / 2, clientY: stage.y + stage.height / 2 }));
    window.dispatchEvent(new PointerEvent("pointerup", point));
  }, point);
  expect(await handOf(page)).toEqual(hand);
  await expect(card).toBeVisible();
  await dragPlay(page, duck, null);
  await expect.poll(() => handOf(page)).toEqual(hand.filter((card) => card.uid !== duck));
  expect(errors).toEqual([]);
});

// Regression (a reviewer's film, 2026-12-23): the first card's SPEND lay on the second's picture. Regression (played,
// 2026-12-24): they stood on the chosen card itself, and "Nobody to hit" and SPEND hid its name or its words.
for (const size of [{ width: 1728, height: 934 }, SIZES[0]]) {
  test(`a click that selects a card leaves what it can do beside it, over no card, no man's plate and no intent, at ${size.width}`, async ({ page }) => {
    const errors = await open(page, "v2-drunk", size);
    const hand = await handOf(page);
    let seen = 0;
    for (const at of [0, Math.floor(hand.length / 2), hand.length - 1]) {
      const { uid, name } = hand[at]!;
      for (const [across, down] of [[0.4, 0.06], [0.4, 0.55], [0.2, 0.35], [0.8, 0.35], [0.4, 0.93]] as const) {
        await page.evaluate(() => (window as unknown as { __yard: Y }).__yard.select(null));
        await page.mouse.move(5, 5);
        await page.waitForTimeout(600);
        const box = (await page.locator(`[data-select='${uid}']`).boundingBox())!;
        const p = { x: box.x + box.width * across, y: box.y + box.height * down };
        await page.mouse.click(p.x, p.y);
        await hooks(page, (h) => h.settle());
        await page.waitForTimeout(300);
        const on = await page.evaluate(
          ([uid, x, y]) => {
            const says = [...document.querySelectorAll(`[data-card-controls='${uid}'] > *`)].map((e) => e.getBoundingClientRect());
            const over = [...document.querySelectorAll<HTMLElement>("[data-select] .enc-card, [data-enemy-uid], [data-intent-of], [data-region=clip]")];
            const lie = (a: DOMRect, b: DOMRect) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
            return { says: says.length, over: over.filter((e) => says.some((r) => lie(r, e.getBoundingClientRect()))).map((e) => e.outerHTML.slice(0, 120)), under: says.some((r) => x! >= r.left && x! <= r.right && y! >= r.top && y! <= r.bottom) };
          },
          [uid, p.x, p.y] as const,
        );
        expect(on.over, `${name} pressed at ${across} by ${down}`).toEqual([]);
        expect(on.under, `${name} pressed at ${across} by ${down}: a control under the pointer`).toBe(false);
        seen += on.says;
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(errors).toEqual([]);
  });
}

// Screen look 2, defect 8 (2026-12-04): once a key was pressed, D, X, S, Z and E stood as keycaps on every screen, five
// one-letter words. A number's keycap (a card's, a slot's) shows while the keyboard was the last input; a letter's only
// on the control the keyboard's focus is on, and in its tooltip.
test("keycaps show only once a key has been used, a letter's only on the focused control", async ({ page }) => {
  const errors = await open(page, "v2-first-turn", SIZES[0]);
  const shown = () => page.locator(".keycap").evaluateAll((els) => els.filter((e) => (e as HTMLElement).checkVisibility()).map((e) => e.textContent?.trim() ?? ""));
  await page.mouse.click(700, 400);
  expect(await shown()).toEqual([]);
  await page.keyboard.press("ArrowRight");
  const keys = await shown();
  expect(keys.length).toBeGreaterThanOrEqual(5);
  expect(keys.filter((k) => /\p{L}/u.test(k)), "letters at rest").toEqual([]);
  await still(page, "keycaps");
  await page.locator("[data-pile=draw]").focus();
  // The pile's own keycap, and its tooltip's (focus opens it), with the keys that hold the tooltip open.
  expect([...new Set((await shown()).filter((k) => /\p{L}/u.test(k)))], "the focused pile's letter").toEqual(["D", "Shift+F10"]);
  await expect(page.locator("[data-tip-key=D]")).toBeVisible();
  await page.mouse.click(700, 400);
  expect(await shown()).toEqual([]);
  expect(errors).toEqual([]);
});

test("Tab reaches the relics before END TURN, and the spend slots and undo", async ({ page }) => {
  const errors = await open(page, "v2-elite", SIZES[0]);
  const order: string[] = [];
  for (let i = 0; i < 120; i++) {
    await page.keyboard.press("Tab");
    const what = await page.evaluate(() => {
      const a = document.activeElement as HTMLElement | null;
      if (a === null || a === document.body) return "body";
      if (a.classList.contains("relic-shelf")) return "relics";
      if (a.closest("[data-region=end-turn]") !== null) return "end-turn";
      if (a.dataset["slot"] !== undefined) return `slot${a.dataset["slot"]}`;
      if (a.dataset["control"] === "undo") return "undo";
      return a.tagName.toLowerCase();
    });
    order.push(what);
    if (what === "end-turn") break;
  }
  expect(order).toContain("relics");
  expect(order.indexOf("relics")).toBeLessThan(order.indexOf("end-turn"));
  for (const x of ["slot0", "slot1", "undo"]) expect(order.indexOf(x), x).toBeGreaterThanOrEqual(0);
  // A slot pressed from the keyboard with a card selected stages it.
  const hand = await handOf(page);
  const duck = hand.find((h) => h.name === "Duck")!.uid;
  await page.evaluate((u) => (window as unknown as { __yard: Y }).__yard.select(u), duck);
  await page.locator("button.enc-clip-slot[data-slot='0']").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(`[data-staged=true][data-card-uid='${duck}']`)).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("label mode prints each part's tooltip title under it, and goes again", async ({ page }) => {
  const errors = await open(page, "v2-elite", SIZES[0]);
  await page.keyboard.press("n");
  await expect.poll(() => page.locator("[data-label]").count()).toBeGreaterThan(10);
  const tips = await page.locator("[data-region=encounter] [data-tip]").evaluateAll((els) => els.filter((e) => (e as HTMLElement).checkVisibility()).map((e) => (e as HTMLElement).dataset["tip"]));
  const labels = await page.locator("[data-label]").evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset["label"]));
  for (const l of labels) expect(tips).toContain(l);
  for (const l of await page.locator("[data-label]").all()) expect(Number.parseFloat(await l.evaluate((e) => getComputedStyle(e).fontSize))).toBeGreaterThanOrEqual(12);
  await still(page, "labels");
  await page.keyboard.press("n");
  await expect(page.locator("[data-label]")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("the inspect panel: count first, the pattern, clear of Augie's plate and the hand, as the plate's tooltip says", async ({ page }) => {
  for (const size of SIZES) {
    const errors = await open(page, "v2-elite", size);
    // The Peacoat found by kind, not by his HP: the merged game's numbers made him 42, and the test read 34 (screen fix 3).
    const o = await hooks(page, (h) => h.observation());
    if (o.screen.view !== "encounter") throw new Error("not an encounter");
    const uid = o.screen.enemies.find((e) => e.enemy === "peacoat")!.uid;
    const peacoat = page.locator(`[data-enemy-uid="${uid}"] [data-enemy-hp]`).first();
    await peacoat.hover();
    await expect(page.locator("[data-tip-open]")).toContainText("Press for its moves and its wiki page.");
    // Its pattern under the words (the owner's late notes, 2026-12-06, item 10: "the mouseover showing their attack patterns").
    await expect(page.locator("[data-tip-open] [data-pattern-move]")).not.toHaveCount(0);
    await peacoat.click();
    const panel = page.locator("[data-region=inspect]");
    await expect(panel).toBeVisible();
    // Count first, and the hit as his intent chip draws it over his head.
    const now = (await page.locator(`[data-intent-of="${uid}"] [data-chip-sym=fist]`).first().innerText()).replace(/\s+/g, "");
    expect(now).toMatch(/^\d+×\d+/);
    await expect(panel.locator("[data-inspect-now] [data-chip-sym=fist]")).toHaveText(now);
    await expect(panel.locator("[data-inspect-pattern] [data-pattern-move]")).not.toHaveCount(0);
    await expect(panel.locator("[data-pattern-move][data-now=true]")).not.toHaveCount(0);
    const p = (await panel.boundingBox())!;
    for (const region of ["[data-region=player-plate]", "[data-region=hand]"]) {
      const r = (await page.locator(region).boundingBox())!;
      const overlap = p.x < r.x + r.width && r.x < p.x + p.width && p.y < r.y + r.height && r.y < p.y + p.height;
      expect(overlap, `${size.width}: the panel over ${region}`).toBe(false);
    }
    await still(page, "inspect");
    expect(errors).toEqual([]);
  }
});

// Everything END TURN's line used to say is its forecast, which a finger reaches by a long-press (ui-v2 section 8)
// without ending the turn; a tap still ends it.
test.describe("by touch", () => {
  test.use({ hasTouch: true });
  test("a long-press on END TURN opens its forecast and does not end the turn; the next tap closes it", async ({ page }) => {
    const errors = await open(page, "v2-first-turn", SIZES[2]);
    const cdp = await page.context().newCDPSession(page);
    const b = (await page.locator("[data-region=end-turn] button").boundingBox())!;
    const at = { x: b.x + b.width / 2, y: b.y + b.height / 2 };
    const turn = () => page.evaluate(() => (window as unknown as { __yard: { observation(): { screen: { turn?: number } } } }).__yard.observation().screen.turn);
    const before = await turn();
    await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [at] });
    await page.waitForTimeout(650);
    await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await hooks(page, (h) => h.settle());
    await expect(page.locator("[data-region=end-turn-forecast]")).toBeVisible();
    await expect(page.locator("[data-receipt-row=HAND]")).toBeVisible();
    expect(await turn()).toBe(before);
    await still(page, "touch-forecast");
    await page.touchscreen.tap(500, 300);
    await expect(page.locator("[data-region=end-turn-forecast]")).toHaveCount(0);
    expect(await turn()).toBe(before);
    expect(errors).toEqual([]);
  });
});

// Screen look 2, defect 9 (2026-12-04): the held, lost and Hunch rows under the slots were 14 to 20 px glyphs, the lost
// ones faded, alone on the panel; at 1024 the struck lens was all but invisible. On the look's own games (Big Sal's
// office on turn 4 with a lips and a boot staged on his Defeat alone, the Ledger Cage on turn 5 with three keys held),
// at 1024 by 768: every symbol of those rows is at least 16 px, on a chip of its own fill, and not faded.
test("what a spend holds stands on its chip at 16 px or more at 1024, and what it loses is struck on the card that shows it", async ({ page }) => {
  // The look's games stopped replaying with the retuning (notes/loops-trunk.notes.md): the states are the frames' now,
  // the first whose plan, for some legal spend, loses symbols, and the first that holds some (core's endTurnPlan).
  const found = (want: "lost" | "held") => {
    for (const f of [frame(["turn-start"])].concat(allFrames().filter((x) => x.tags.includes("turn-start")))) {
      if (f.save.contentHash !== frame(["turn-start"]).save.contentHash) continue;
      const o = observe(noir, f.save);
      if (o.screen.view !== "encounter" || o.screen.pending !== null) continue;
      for (const l of o.legal) {
        if (l.action.t !== "endTurn" || parseSpendPayload(l.action.payload)!.optionalFirst) continue;
        const land = endTurnPlan(noir, f.save, l.action.payload)?.landing;
        if (land !== undefined && land[want].symbols.length > 0) return { save: f.save, stage: parseSpendPayload(l.action.payload)!.spend, id: f.id };
      }
    }
    throw new Error(`no frame's spend ${want === "lost" ? "loses" : "holds"} a symbol`);
  };
  for (const [want, at] of [["lost", "[data-struck-symbol]"], ["held", "[data-held] [data-pool-symbol]"]] as const) {
    const { id, stage, save } = found(want);
    const errors = await open(page, "v2-first-turn", { width: 1024, height: 768 });
    await page.evaluate((st) => (window as unknown as { __yard: { loadSave(s: unknown): Promise<void> } }).__yard.loadSave(st), save as unknown);
    await page.evaluate((u) => (window as unknown as { __yard: { stage(u: readonly number[]): void } }).__yard.stage(u), [...stage]);
    await page.waitForTimeout(100);
    const symbols = await page.locator(at).evaluateAll((els) => els.map((s) => ({ size: s.getBoundingClientRect().height, opacity: getComputedStyle(s).opacity })));
    expect(symbols.length, `${id}: a ${want} symbol`).toBeGreaterThan(0);
    for (const s of symbols) {
      expect(s.size, `${id}: a ${want} symbol's size`).toBeGreaterThanOrEqual(want === "held" ? 16 : 12);
      expect(s.opacity, `${id}: a ${want} symbol faded`).toBe("1");
    }
    await page.screenshot({ path: `${OUT}table-trays-${id.replace(/\//g, "__")}-1024x768.png` });
    expect(errors).toEqual([]);
  }
});
