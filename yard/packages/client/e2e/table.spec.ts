// The table and access (audit 5.3 C4; ui-v2 D18, D19, section 8; screen look
// 1, defect 7 and the notes C4 owned), in the built page at the three sizes:
// - the spend slots: as many as the spend limit, the staged card's symbols in
//   its slot, what the staged spend holds for a later beat or loses as
//   symbols, nothing under END TURN; photographed staged and at rest;
// - drinking's marks: the Drunk chip with the next turn's chances, the miss
//   stamp, the struck symbols, the refused glass, as the observation says;
// - a click that selects a card never leaves a play control under the
//   pointer; keycaps only once a key has been used;
// - Tab reaches the relics before END TURN, and the spend slots and undo;
// - label mode prints every tooltip's title under its part;
// - every symbol and number at 12 pixels or more at 1024 by 768;
// - the inspect panel: count first, the pattern, clear of Augie's plate and
//   the hand, and what the plate's tooltip says the click shows.
// Shots go to shots/v2/table-*.png.

import { mkdirSync, writeFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ReferenceId } from "../src/shared/hooks/reference.ts";
import { hooks, watchErrors } from "./helpers.ts";
import type { Measure } from "./palette.ts";
import { GREY_PICTURES, measure, oneHue, skinOf } from "./palette.ts";

const OUT = new URL("../shots/v2/", import.meta.url).pathname;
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

/** The symbols drawn in the clip's held tray or lost row. */
const pool = (page: Page, which: "held" | "lost") => page.locator(`[data-${which}] [data-pool-symbol]`).evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset["poolSymbol"]));

test.describe("the spend slots", () => {
  for (const size of SIZES) {
    test(`at ${size.width} by ${size.height}: slots, the staged cards, held and lost symbols, nothing under END TURN`, async ({ page }) => {
      const errors = await open(page, "v2-first-turn", size);
      // At rest: one empty slot per spend, no words, nothing of a loss.
      await expect(page.locator("button.enc-clip-slot")).toHaveCount(2);
      await expect(page.locator("[data-lost]")).toHaveCount(0);
      await expect(page.locator("[data-end-turn-line]")).toHaveCount(0);
      await still(page, "first-turn-rest");
      // Duck alone: its key is held for the stairs (rule 28, ruling 10), drawn as the key on the held tray.
      await stage(page, ["Duck"]);
      await expect(page.locator("[data-staged=true][data-slot='0'] [data-sym='key']")).toHaveCount(1);
      expect(await pool(page, "held")).toEqual(["key"]);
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

test("a click that selects a card leaves no play control under the pointer, wherever on the card it lands", async ({ page }) => {
  const errors = await open(page, "v2-drunk", SIZES[0]);
  for (const name of ["Case File", "Jab", "Snoop"]) {
    for (const at of [0.2, 0.55, 0.93]) {
      await page.evaluate(() => (window as unknown as { __yard: Y }).__yard.select(null));
      const hand = await handOf(page);
      const uid = hand.find((h) => h.name === name)!.uid;
      const card = page.locator(`[data-hand-uid='${uid}'] .enc-lift`);
      const box = (await card.boundingBox())!;
      const p = { x: box.x + box.width * 0.4, y: box.y + box.height * at };
      // Case File's symbols are struck, so its band is no button: a press there selects it, as on any card's face.
      await page.mouse.click(p.x, p.y);
      await hooks(page, (h) => h.settle());
      const controls = page.locator(`[data-card-controls='${uid}'] button`);
      if ((await controls.count()) === 0) continue;
      for (const b of await controls.all()) {
        const r = (await b.boundingBox())!;
        const under = p.x >= r.x && p.x <= r.x + r.width && p.y >= r.y && p.y <= r.y + r.height;
        expect(under, `${name} pressed at ${at} of its height: a control under the pointer`).toBe(false);
      }
    }
  }
  expect(errors).toEqual([]);
});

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
  // The pile's own keycap, and its tooltip's (focus opens it).
  expect([...new Set((await shown()).filter((k) => /\p{L}/u.test(k)))], "the focused pile's letter").toEqual(["D"]);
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

test("every symbol and number on the combat screen is 12 pixels or more at 1024 by 768", async ({ page }) => {
  const bad: string[] = [];
  for (const id of ["v2-first-turn", "v2-elite", "v2-boss", "v2-cellar", "v2-drunk", "v2-refused"] as const) {
    const errors = await open(page, id, SIZES[2]);
    const small = await page.evaluate(() => {
      const out: string[] = [];
      const root = document.querySelector("[data-region=encounter]")!;
      const scale = root.getBoundingClientRect().width / (root as HTMLElement).offsetWidth;
      for (const el of root.querySelectorAll("svg[data-sym], svg[data-pip]")) {
        if (!(el as SVGElement).checkVisibility({ visibilityProperty: true })) continue;
        const r = el.getBoundingClientRect();
        if (r.width > 0 && Math.min(r.width, r.height) < 12 * scale - 0.01) out.push(`${el.getAttribute("data-sym") ?? `pip ${el.getAttribute("data-pip")}`} ${r.width.toFixed(1)}`);
      }
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n !== null; n = walker.nextNode()) {
        const t = (n.textContent ?? "").trim();
        const el = n.parentElement;
        if (!/\d/.test(t) || el === null || !el.checkVisibility({ visibilityProperty: true }) || el.closest("[data-words=rules], .keycap, [data-region=end-turn-forecast]") !== null) continue;
        const fs = Number.parseFloat(getComputedStyle(el).fontSize) * scale;
        if (fs < 12 * scale - 0.01) out.push(`"${t}" ${fs.toFixed(1)}px`);
      }
      return out;
    });
    bad.push(...small.map((s) => `${id}: ${s}`));
    expect(errors).toEqual([]);
  }
  expect([...new Set(bad)]).toEqual([]);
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
    await expect(page.locator("[data-tip-open]")).toContainText("what it does now, and its pattern");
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

// The table's colours (the owner, 2026-12-03: "all of your designs are primarily orange/black. Go for authentic pupl
// novel cover"): the left column and the clip with END TURN, the pictures on flat grey, by ui-v2 section 10's buckets
// (e2e/palette.ts), at rest and with a spend staged; written to shots/v2/palette-table.json.
test("the table stays in the skin's palette, not orange and black", async ({ page }) => {
  const rows: { name: string; m: Measure }[] = [];
  const states: readonly { readonly id: ReferenceId; readonly stage: readonly string[] }[] = [
    { id: "v2-first-turn", stage: [] },
    { id: "v2-first-turn", stage: ["Duck"] },
    { id: "v2-tell", stage: ["Case File"] },
    { id: "v2-elite", stage: [] },
    { id: "v2-boss", stage: [] },
    { id: "v2-drunk", stage: [] },
    { id: "v2-refused", stage: [] },
  ];
  for (const st of states) {
    const errors = await open(page, st.id, SIZES[0]);
    if (st.stage.length > 0) await stage(page, st.stage);
    await page.addStyleTag({ content: GREY_PICTURES });
    await page.waitForTimeout(150);
    for (const region of ["left-column", "clip"]) {
      const b = (await page.locator(`[data-region=${region}]`).boundingBox())!;
      const m = await measure(page, { x: b.x - 6, y: b.y - 6, width: b.width + 12, height: b.height + 12 });
      rows.push({ name: `${st.id}${st.stage.length > 0 ? ` +${st.stage.join("+")}` : ""} ${region}`, m });
      if ((await skinOf(page)) === "A") expect(oneHue(m), `${st.id} ${region}: skin A's ink, paper and spot colour, ${JSON.stringify(m.byHue)}`).toBe(true);
      else {
        expect(m.byHue["orange"]!, `${st.id} ${region}: orange among the saturated`).toBeLessThan(3);
        expect(m.nearBlack, `${st.id} ${region}: near-black`).toBeLessThan(12);
      }
    }
    expect(errors).toEqual([]);
  }
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}palette-table.json`, `${JSON.stringify(rows, null, 1)}\n`);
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
test("what a spend holds or loses stands on chips at 16 px or more at 1024", async ({ page }) => {
  const LOOK_SAL = ["play:1:e1", "play:10:e1", "play:9", "endTurn:7,8", "play:2:e1", "play:4", "play:12:e2", "endTurn:6", "play:8", "play:5:e2", "play:12:e4", "endTurn:9,13"];
  const LOOK_BOSS = ["play:1", "play:2:e2", "play:3:e2", "endTurn:4,5", "play:3:e3", "play:2:e2", "play:4", "endTurn:5", "play:3:e2", "play:2:e2", "play:4", "endTurn:5", "play:2:e2", "play:3:e2", "play:4", "endTurn:5"];
  for (const [id, keys, stage, what] of [["v2-sal", LOOK_SAL, [2, 3], "data-lost"], ["v2-boss", LOOK_BOSS, [], "data-held"]] as const) {
    const errors = await open(page, id, { width: 1024, height: 768 });
    for (const k of keys) {
      const r = await page.evaluate((key) => (window as unknown as { __yard: { act(k: string): Promise<{ ok: boolean }> } }).__yard.act(key), k);
      expect(r.ok, `${id} ${k}`).toBe(true);
      await hooks(page, (y) => y.settle());
    }
    await page.evaluate((u) => (window as unknown as { __yard: { stage(u: readonly number[]): void } }).__yard.stage(u), [...stage]);
    await page.waitForTimeout(100);
    const parts = await page.evaluate((attr) => [...document.querySelectorAll(`[${attr}]`)].map((p) => ({ fill: getComputedStyle(p).backgroundColor, symbols: [...p.querySelectorAll("[data-pool-symbol]")].map((s) => ({ size: s.getBoundingClientRect().height, opacity: getComputedStyle(s).opacity })) })), what);
    expect(parts.length, `${id}: a ${what} part`).toBeGreaterThan(0);
    for (const p of parts) {
      expect(p.fill, `${id}: the ${what} part's fill`).not.toBe("rgba(0, 0, 0, 0)");
      for (const s of p.symbols) {
        expect(s.size, `${id}: a ${what} symbol's size`).toBeGreaterThanOrEqual(16);
        expect(s.opacity, `${id}: a ${what} symbol faded`).toBe("1");
      }
    }
    await page.screenshot({ path: `${OUT}table-trays-${id}-1024x768.png` });
    expect(errors).toEqual([]);
  }
});
