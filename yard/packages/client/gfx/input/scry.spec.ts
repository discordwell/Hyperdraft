// The scry panel and staged spends through a choice (2026-12-06, BRIEF 5.12). The owner: "When I scry it should pop
// out and then I see all the cards at once. I don't have to click through them one by one. And remember that it's
// stacking. ... if I, say, scry 3, take 2 of them, rearrange them, and put 1 into the discard, and then I scry 3 again,
// then I should actually see 5 cards (with the default positioning of the 2 that I've already placed). Then I see the
// next 3 and I can move them in between the first few." and "When I do card scry it shouldn't move cards that I've
// placed in the (I guess) symbol box back into the main deck." The old tray showed one revealed card at a time, so
// each test here fails on it: no panel held every card, and staging emptied when a card opened a choice.

import type { Locator, Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { spendCard, waitIdle } from "../../e2e/drive.ts";
import { dragPlay } from "../../e2e/drag-play.ts";
import { hooks, watchErrors } from "../../e2e/helpers.ts";

type Card = { uid: number; name: string; card: string };
type Pending = { choice: string; window?: Card[]; revealed?: Card[]; shuffledAt?: number | null } | null;
type Obs = { screen: { view: string; pending: Pending; window: Card[]; discard: Card[]; hand: Card[] } };

const SHOTS = new URL("../../shots/scry/", import.meta.url).pathname;
const observation = (page: Page): Promise<Obs> => hooks(page, (y) => y.observation() as unknown as Obs);
const names = (cs: readonly Card[]) => cs.map((c) => c.name);

async function open(page: Page, spec: unknown): Promise<string[]> {
  const errors = watchErrors(page);
  await page.goto(`index.html?hooks=1${process.env["YARD_FLAT"] === "1" ? "&nowebgl=1" : ""}`);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.evaluate((s) => (window as unknown as { __yard: { load(s: unknown): Promise<void> } }).__yard.load(s), spec);
  await waitIdle(page);
  return errors;
}

/** The kept row's names, front first, as the panel draws them (by its numbers). */
async function row(page: Page): Promise<string[]> {
  const obs = await observation(page);
  const p = obs.screen.pending!;
  const byUid = new Map([...(p.window ?? []), ...(p.revealed ?? [])].map((c) => [c.uid, c.name]));
  const cards = await page.locator("[data-scry-card][data-scry-pos]").evaluateAll((els) => els.map((e) => ({ uid: Number((e as HTMLElement).dataset["scryCard"]), pos: Number((e as HTMLElement).dataset["scryPos"]) })));
  return cards.sort((a, b) => a.pos - b.pos).map((c) => byUid.get(c.uid)!);
}

const card = (page: Page, name: string): Locator => page.locator("[data-scry-card]", { has: page.locator(`[data-card]`, { hasText: name }) }).locator("[data-card]").first();
const centre = async (el: Locator): Promise<{ x: number; y: number }> => {
  const b = (await el.boundingBox())!;
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
};

async function dragTo(page: Page, from: Locator, to: { x: number; y: number }): Promise<void> {
  const a = await centre(from);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(a.x + 15, a.y, { steps: 3 });
  await expect(page.locator("[data-scry-held]")).toHaveCount(1);
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.mouse.up();
}

/** A point just left of a card's middle: dropped there, a card goes before it. */
async function before(el: Locator): Promise<{ x: number; y: number }> {
  const b = (await el.boundingBox())!;
  return { x: b.x + b.width * 0.2, y: b.y + b.height / 2 };
}

test("a second scry shows the cards the first placed and its new ones at once; any can move or be discarded, and DONE answers once", async ({ page }) => {
  // Two Peepholes (scry 2): the first kept Sweet Talk then Snoop; the second shows those two and Case File, Gumshoe.
  const errors = await open(page, { example: "scry-stacks", at: 3 });
  const p = (await observation(page)).screen.pending!;
  expect(names(p.window!)).toEqual(["Sweet Talk", "Snoop"]);
  expect(names(p.revealed!)).toEqual(["Case File", "Gumshoe"]);
  // All four at once, in draw order, the two placed before marked apart from the two new.
  await expect(page.locator("[data-region=scry-panel]")).toBeVisible();
  expect(await row(page)).toEqual(["Sweet Talk", "Snoop", "Case File", "Gumshoe"]);
  await expect(page.locator("[data-scry-card][data-new=true]")).toHaveCount(2);
  await expect(page.locator("[data-scry-badge]")).toHaveText([/^1/, /^2/, /^3/, /^4/]);
  await expect(page.locator("[data-scry-count=placed]")).toHaveText("2");
  await expect(page.locator("[data-scry-count=new]")).toHaveText("+2");
  await page.screenshot({ path: `${SHOTS}second-scry-1440x900.png` });

  // Gumshoe dragged in front of everything; Sweet Talk, placed by the first scry, dragged into the discard tray.
  await dragTo(page, card(page, "Gumshoe"), await before(card(page, "Sweet Talk")));
  expect(await row(page)).toEqual(["Gumshoe", "Sweet Talk", "Snoop", "Case File"]);
  await dragTo(page, card(page, "Sweet Talk"), await centre(page.locator("[data-scry-tray]")));
  expect(await row(page)).toEqual(["Gumshoe", "Snoop", "Case File"]);
  await expect(page.locator("[data-scry-tray]")).toHaveAttribute("data-scry-tray", "1");
  // Nothing moved in the game yet.
  expect((await observation(page)).screen.pending?.choice).toBe("scryPlace");
  await page.locator("[data-region=scry-panel] button", { hasText: "DONE" }).click();
  await waitIdle(page);
  const o = await observation(page);
  expect(o.screen.pending).toBeNull();
  expect(names(o.screen.window)).toEqual(["Gumshoe", "Snoop", "Case File"]);
  expect(names(o.screen.discard)).toContain("Sweet Talk");
  expect(errors).toEqual([]);
});

// The owner, 2026-12-24, of every game where something is carried: "we should show highlights of the acceptable
// positions". Regression (2026-12-24): the pointer decided the place, not the card, and let go off the row it went to its end.
test("a card taken at any corner marks where it can go, lies where its middle is before it is let go, and goes home from anywhere else", async ({ page }) => {
  const errors = await open(page, { example: "scry-stacks", at: 3 });
  const shown = ["Sweet Talk", "Snoop", "Case File", "Gumshoe"];
  const [gaps, tray, held] = [page.locator("[data-scry-gap]"), page.locator("[data-scry-tray]"), page.locator("[data-scry-held]")];
  const slot = async (i: number) => centre(page.locator(`[data-scry-pos="${i + 1}"] [data-card]`));
  const [first, last, bin] = [await slot(0), await slot(3), await centre(tray)];
  const foot = page.viewportSize()!;
  for (const [fx, fy] of [[0.06, 0.05], [0.94, 0.05], [0.06, 0.95], [0.94, 0.95]] as const) {
    const b = (await card(page, "Gumshoe").boundingBox())!;
    await page.mouse.move(b.x + b.width * fx, b.y + b.height * fy);
    await page.mouse.down();
    await page.mouse.move(b.x + b.width * fx - 5, b.y + b.height * fy - 5, { steps: 2 });
    // Every place but its own, and the tray.
    await expect(gaps).toHaveCount(3);
    await expect(tray).toHaveAttribute("data-lit", "true");
    await page.mouse.move(first.x, first.y, { steps: 4 });
    await expect(held).toHaveAttribute("data-lies", "0");
    expect(await row(page)).toEqual(["Gumshoe", "Sweet Talk", "Snoop", "Case File"]);
    await page.mouse.move(bin.x, bin.y, { steps: 4 });
    await expect(held).toHaveAttribute("data-lies", "tray");
    await expect(tray).toHaveAttribute("data-scry-tray", "1");
    expect(await row(page)).toEqual(["Sweet Talk", "Snoop", "Case File"]);
    await page.mouse.move(foot.width / 2, foot.height - 20, { steps: 4 });
    await expect(held).not.toHaveAttribute("data-lies", /./);
    await page.mouse.up();
    await expect(held).toHaveCount(0);
    await expect(gaps).toHaveCount(0);
    expect(await row(page)).toEqual(shown);
    await expect(tray).toHaveAttribute("data-scry-tray", "0");
  }
  // Lifted by a click it goes with the mouse, and the next click puts it down where it lies.
  await card(page, "Sweet Talk").click();
  await expect(gaps).toHaveCount(3);
  await page.mouse.move(last.x, last.y, { steps: 4 });
  await expect(held).toHaveAttribute("data-lies", "3");
  await page.mouse.click(last.x, last.y);
  await expect(held).toHaveCount(0);
  expect(await row(page)).toEqual(["Snoop", "Case File", "Gumshoe", "Sweet Talk"]);
  expect(errors).toEqual([]);
});

test("by keys: a number picks a card, Left and Right move it, Backspace discards it and brings it back, Enter is DONE", async ({ page }) => {
  const errors = await open(page, { example: "scry-stacks", at: 3 });
  await page.keyboard.press("4");
  await expect(page.locator("[data-scry-card][data-picked=true]")).toHaveCount(1);
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  expect(await row(page)).toEqual(["Sweet Talk", "Gumshoe", "Snoop", "Case File"]);
  await page.keyboard.press("1");
  await page.keyboard.press("Backspace");
  expect(await row(page)).toEqual(["Gumshoe", "Snoop", "Case File"]);
  // A number names only a numbered card: 4 picks nothing, the tray's cards carry no number (scry look, defect 4).
  await page.keyboard.press("4");
  await expect(page.locator("[data-scry-out][data-picked=true], [data-scry-card][data-picked=true]")).toHaveCount(0);
  // Back from the tray: Backspace with nothing picked brings back the card put there last; out again by Down and
  // Backspace (Down from the last kept card reaches the tray's).
  await page.keyboard.press("Backspace");
  expect(await row(page)).toEqual(["Sweet Talk", "Gumshoe", "Snoop", "Case File"]);
  await page.keyboard.press("1");
  await page.keyboard.press("Backspace");
  expect(await row(page)).toEqual(["Gumshoe", "Snoop", "Case File"]);
  await page.keyboard.press("3");
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("[data-scry-out][data-picked=true]")).toHaveCount(1);
  await page.keyboard.press("Backspace");
  expect(await row(page)).toEqual(["Sweet Talk", "Gumshoe", "Snoop", "Case File"]);
  // Back, it is still picked: Backspace sends it out once more.
  await page.keyboard.press("Backspace");
  expect(await row(page)).toEqual(["Gumshoe", "Snoop", "Case File"]);
  await page.keyboard.press("Enter");
  await waitIdle(page);
  expect(names((await observation(page)).screen.window)).toEqual(["Gumshoe", "Snoop", "Case File"]);
  expect(errors).toEqual([]);
});

test("by touch: tap a card then where it goes, tap the tray to discard; a long-press reads the card and picks nothing", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true });
  const page = await ctx.newPage();
  const errors = await open(page, { example: "scry-stacks", at: 3 });
  const tap = async (p: { x: number; y: number }) => page.touchscreen.tap(p.x, p.y);
  await tap(await centre(card(page, "Case File")));
  await expect(page.locator("[data-scry-card][data-picked=true]")).toHaveCount(1);
  await tap(await before(card(page, "Sweet Talk")));
  expect(await row(page)).toEqual(["Case File", "Sweet Talk", "Snoop", "Gumshoe"]);
  await tap(await centre(card(page, "Snoop")));
  await tap(await centre(page.locator("[data-scry-tray]")));
  expect(await row(page)).toEqual(["Case File", "Sweet Talk", "Gumshoe"]);
  // A long-press on a card holds its words and its upgrade, and picks nothing.
  const el = card(page, "Gumshoe");
  const c = await centre(el);
  const ev = { pointerType: "touch", isPrimary: true, clientX: c.x, clientY: c.y, button: 0 };
  await el.dispatchEvent("pointerdown", ev);
  await page.waitForTimeout(600);
  await el.dispatchEvent("pointerup", ev);
  await el.dispatchEvent("click", { clientX: c.x, clientY: c.y });
  await expect(page.locator('[data-explain="1"][data-pinned] [data-explain-card="gumshoe"]')).toBeVisible();
  await expect(page.locator("[data-scry-card][data-picked=true]")).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page.locator("[data-region=scry-panel] button", { hasText: "DONE" }).tap();
  await waitIdle(page);
  expect(names((await observation(page)).screen.window)).toEqual(["Case File", "Sweet Talk", "Gumshoe"]);
  expect(errors).toEqual([]);
  await ctx.close();
});

test("a tap right after a drag picks its card, by mouse and by touch, and so does the next scry's first tap", async ({ page, browser }) => {
  // Regression (scry look, defect 1, 2026-12-06): a drag's release set a flag only a card's tap cleared; a mouse drag's
  // click lands on the panel, not a card, and a touch drag makes none, so the next tap did nothing, into the next scry.
  const errors = await open(page, { example: "client-scry-owner", at: 1 });
  const picked = page.locator("[data-scry-card][data-picked=true]");
  expect(await row(page)).toEqual(["Snoop", "Sweet Talk", "Case File"]);
  await dragTo(page, card(page, "Sweet Talk"), await centre(page.locator("[data-scry-tray]")));
  await card(page, "Case File").click();
  await expect(picked).toHaveCount(1);
  await page.keyboard.press("Escape");
  await dragTo(page, card(page, "Case File"), await before(card(page, "Snoop")));
  expect(await row(page)).toEqual(["Case File", "Snoop"]);
  await card(page, "Snoop").click();
  await expect(picked).toHaveCount(1);
  await page.keyboard.press("Escape");
  // The last thing before DONE is a drag; the next scry's first tap picks.
  await dragTo(page, card(page, "Snoop"), await before(card(page, "Case File")));
  await page.locator("[data-region=scry-panel] button", { hasText: "DONE" }).click();
  await waitIdle(page);
  const eyes = (await observation(page)).screen.hand.find((h) => h.name === "Eyes Open")!.uid;
  await dragPlay(page, eyes, null);
  await waitIdle(page);
  expect(await row(page)).toEqual(["Snoop", "Case File", "Rough Up", "Shot of Rye", "Jab"]);
  await card(page, "Rough Up").click();
  await expect(picked).toHaveCount(1);
  expect(errors).toEqual([]);

  // By touch: a touch drag makes no click, and the tap after it picks.
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true });
  const tp = await ctx.newPage();
  const touchErrors = await open(tp, { example: "client-scry-owner", at: 1 });
  const cdp = await ctx.newCDPSession(tp);
  const touch = (type: string, at: readonly { x: number; y: number }[]) => cdp.send("Input.dispatchTouchEvent", { type: type as "touchStart", touchPoints: at.map((q) => ({ x: q.x, y: q.y })) });
  const from = await centre(card(tp, "Sweet Talk"));
  const to = await centre(tp.locator("[data-scry-tray]"));
  await touch("touchStart", [from]);
  for (let i = 1; i <= 10; i++) await touch("touchMove", [{ x: from.x + ((to.x - from.x) * i) / 10, y: from.y + ((to.y - from.y) * i) / 10 }]);
  await touch("touchEnd", []);
  expect(await row(tp)).toEqual(["Snoop", "Case File"]);
  const c = await centre(card(tp, "Case File"));
  await tp.touchscreen.tap(c.x, c.y);
  await expect(tp.locator("[data-scry-card][data-picked=true]")).toHaveCount(1);
  expect(touchErrors).toEqual([]);
  await ctx.close();
});

test("a card just turned up takes a press while it is still face down", async ({ page }) => {
  // Regression (2026-12-25, an act played by a finger): what took the press had no width until the face was up, so the
  // first tap on a card still turning was lost, and the next one did something else than he meant.
  const errors = await open(page, { example: "client-scry-owner", at: 1 });
  await page.locator("[data-region=scry-panel] button", { hasText: "DONE" }).click();
  await waitIdle(page);
  await hooks(page, (y) => y.setSpeed("normal"));
  const held = page.waitForFunction(() => {
    const turning = document.getAnimations().filter((a) => (a as CSSAnimation).animationName?.startsWith("enc-scry"));
    for (const a of turning) [a.currentTime, a.playbackRate] = [0, 0];
    return turning.length > 0;
  });
  await dragPlay(page, (await observation(page)).screen.hand.find((h) => h.name === "Eyes Open")!.uid, null);
  await held;
  const last = page.locator("[data-scry-card]").last();
  const at = await centre(last);
  await page.mouse.click(at.x, at.y);
  await expect(last).toHaveAttribute("data-picked", "true");
  expect(errors).toEqual([]);
});

/** Problems with the open tooltip: none open, or something drawn over it at its middle or near its corners. */
async function tipCovered(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const tip = document.querySelector<HTMLElement>("[role=tooltip][data-tip-open]");
    if (tip === null) return ["no tooltip open"];
    const was = tip.style.pointerEvents;
    tip.style.pointerEvents = "auto";
    const b = tip.getBoundingClientRect();
    const bad: string[] = [];
    for (const [fx, fy] of [[0.5, 0.5], [0.08, 0.15], [0.92, 0.15], [0.08, 0.85], [0.92, 0.85]] as const) {
      const el = document.elementFromPoint(b.left + b.width * fx, b.top + b.height * fy);
      if (el === null || !tip.contains(el)) bad.push(`"${tip.dataset["tipOpen"]}" at ${fx},${fy} under ${el === null ? "nothing (outside the window)" : el.outerHTML.slice(0, 90)}`);
    }
    tip.style.pointerEvents = was;
    return bad;
  });
}

test("the panel's own tooltips draw over the panel: its counts, a card's number, reset and the tray", async ({ page }) => {
  // Regression (scry look, defect 2, 2026-12-06): every tooltip drew at the inspect layer, under the panel's dialog.
  const errors = await open(page, { example: "client-scry-owner", at: "end" });
  // A change first, so reset is live.
  await page.keyboard.press("3");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("Escape");
  const anchors: readonly [string, string][] = [
    ["[data-scry-count=placed]", "2 already on top"],
    ["[data-scry-count=new]", "3 new"],
    ["[data-scry-badge='1']", "Drawn 1st, already on top"],
    ["[data-scry-badge='4']", "Drawn 4th, new"],
    ["[data-control=scry-reset]", "As shown"],
    ["[data-scry-tray] [data-tip]", "Discard"],
  ];
  for (const [sel, title] of anchors) {
    await page.mouse.move(2, 2);
    await page.locator(sel).first().hover();
    await expect(page.locator(`[role=tooltip][data-tip-open="${title}"]`)).toBeVisible();
    expect(await tipCovered(page)).toEqual([]);
  }
  await page.screenshot({ path: `${SHOTS}tooltip-over-panel-1440x900.png` });
  expect(errors).toEqual([]);
});

test("twelve cards: a number past the 10th takes two digits, and a number never picks a card in the tray", async ({ page }) => {
  // Regression (scry look, defect 4, 2026-12-06): 0 picked the 10th and an 11th card had no key.
  const errors = await open(page, { example: "client-scry-twelve", at: "end" });
  const p = (await observation(page)).screen.pending!;
  expect([p.window!.length, p.revealed!.length]).toEqual([10, 2]);
  const pickedPos = async () => page.locator("[data-scry-card][data-picked=true]").evaluateAll((els) => els.map((e) => Number((e as HTMLElement).dataset["scryPos"])));
  await page.keyboard.press("1");
  await page.keyboard.press("2");
  expect(await pickedPos()).toEqual([12]);
  await page.keyboard.press("Escape");
  await page.keyboard.press("1");
  await page.keyboard.press("1");
  expect(await pickedPos()).toEqual([11]);
  await page.keyboard.press("Escape");
  await page.keyboard.press("0");
  expect(await pickedPos()).toEqual([10]);
  // A second digit well after the first is a number of its own.
  await page.keyboard.press("Escape");
  await page.keyboard.press("1");
  await page.waitForTimeout(1000);
  await page.keyboard.press("2");
  expect(await pickedPos()).toEqual([2]);
  // Two in the tray: 11 and 12 now name nothing, and a number never reaches the tray.
  await page.keyboard.press("Escape");
  await page.keyboard.press("1");
  await page.keyboard.press("2");
  await page.keyboard.press("Backspace");
  await page.keyboard.press("1");
  await page.keyboard.press("1");
  await page.keyboard.press("Backspace");
  await expect(page.locator("[data-scry-out]")).toHaveCount(2);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(1000);
  await page.keyboard.press("1");
  await page.keyboard.press("1");
  await expect(page.locator("[data-scry-out][data-picked=true]")).toHaveCount(0);
  await page.screenshot({ path: `${SHOTS}twelve-1440x900.png` });
  expect(errors).toEqual([]);
});

test("the card that scries stands in the panel, apart and unnumbered, its words read while the cards are arranged", async ({ page }) => {
  // Regression (scry look, defect 3, 2026-12-06): Eyes Open's "if your window holds 4 or more" had to be remembered.
  for (const size of [{ width: 1440, height: 900 }, { width: 1024, height: 768 }]) {
    await page.setViewportSize(size);
    const errors = await open(page, { example: "client-scry-owner", at: "end" });
    const by = page.locator("[data-region=scry-panel] [data-scry-by] [data-card]");
    await expect(by).toHaveCount(1);
    await expect(by).toContainText("Eyes Open");
    // Tune-cards (2026-12-06): Eyes Open asks a window of 3 (it asked 4); 2 on extra loose, the one tuning since 2026-12-08.
    await expect(by).toContainText(/window holds 2/);
    const panel = (await page.locator("[data-region=scry-panel]").boundingBox())!;
    const b = (await by.boundingBox())!;
    expect(b.x >= panel.x && b.x + b.width <= panel.x + panel.width && b.y + b.height <= panel.y + panel.height).toBe(true);
    const first = (await page.locator("[data-scry-card]").first().boundingBox())!;
    expect(b.x + b.width).toBeLessThan(first.x);
    // Not one of the cards arranged: five numbers, and DONE answers with the five alone.
    await expect(page.locator("[data-scry-badge]")).toHaveCount(5);
    const report = await page.evaluate(() => (window as unknown as { __yard: { check(): Promise<{ results: { check: string; problems: string[] }[] }> } }).__yard.check());
    expect(report.results.filter((r) => r.check === "choice")).toEqual([]);
    await page.mouse.move(2, 2);
    await page.locator("[data-scry-by-mark]").hover();
    await expect(page.locator("[role=tooltip][data-tip-open='Scrying']")).toBeVisible();
    expect(await tipCovered(page)).toEqual([]);
    await page.screenshot({ path: `${SHOTS}scrying-card-${size.width}x${size.height}.png` });
    expect(errors).toEqual([]);
  }
});

test("a scry with nothing left to turn up shows the window alone, to order or discard (rule 86)", async ({ page }) => {
  // Regression (scry look, defect 5, 2026-12-06): with a window and no card anywhere else, the scry did nothing.
  const errors = await open(page, { example: "client-scry-window-only", at: "end" });
  // Crime Scene's choice: the hand, first card each time, onto the empty draw pile.
  expect((await observation(page)).screen.pending?.choice).toBe("topdeck");
  for (let i = 0; i < 4 && (await observation(page)).screen.pending?.choice === "topdeck"; i++) {
    await page.keyboard.press("1");
    await waitIdle(page);
  }
  if ((await observation(page)).screen.pending?.choice === "topdeck") await page.keyboard.press("Enter");
  await waitIdle(page);
  const o0 = await observation(page);
  expect([o0.screen.hand.length, o0.screen.discard.length, o0.screen.pending?.choice]).toEqual([0, 0, "scryPlace"]);
  await expect(page.locator("[data-region=scry-panel]")).toBeVisible();
  expect(await row(page)).toEqual(["Snoop", "Gumshoe", "Duck", "Jab"]);
  await expect(page.locator("[data-scry-card][data-new=true]")).toHaveCount(0);
  await expect(page.locator("[data-scry-count=new]")).toHaveCount(0);
  await expect(page.locator("[data-scry-by] [data-card]")).toContainText("Crime Scene");
  await page.screenshot({ path: `${SHOTS}window-only-1440x900.png` });
  // Duck to the front, Snoop to the tray; Crime Scene then draws the three kept first, Duck first (and, its draw pile
  // empty, the discarded Snoop shuffled back in after them).
  await dragTo(page, card(page, "Duck"), await before(card(page, "Snoop")));
  await dragTo(page, card(page, "Snoop"), await centre(page.locator("[data-scry-tray]")));
  await page.locator("[data-region=scry-panel] button", { hasText: "DONE" }).click();
  await waitIdle(page);
  const o = await observation(page);
  expect(o.screen.pending).toBeNull();
  expect(names(o.screen.hand).slice(0, 3)).toEqual(["Duck", "Gumshoe", "Jab"]);
  expect(names(o.screen.window)).toEqual([]);
  expect(errors).toEqual([]);
});

test("eight cards at 1024 by 768: every one whole, readable and in the window, numbered 1 to 8, and DONE inside it", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  const errors = await open(page, { example: "client-scry-eight", at: "end" });
  const p = (await observation(page)).screen.pending!;
  expect(p.window!.length + p.revealed!.length).toBe(8);
  const report = await page.evaluate(() => (window as unknown as { __yard: { check(): Promise<{ results: { check: string; problems: string[] }[] }> } }).__yard.check());
  expect(report.results.filter((r) => r.check === "choice")).toEqual([]);
  await expect(page.locator("[data-scry-badge]")).toHaveText(["1", "2", "3", "4", "5", "6", "7", "8"].map((n) => new RegExp(`^${n}`)));
  for (const el of await page.locator("[data-scry-card] [data-card]").all()) expect((await el.boundingBox())!.width).toBeGreaterThanOrEqual(80);
  await page.screenshot({ path: `${SHOTS}eight-1024x768.png` });
  expect(errors).toEqual([]);
});

test("a scry that runs out of draw pile shuffles, and marks no card for it: the four new read alike", async ({ page }) => {
  // The owner, 2026-12-06 (BRIEF 5.14): "Cards that came in after the shuffle don't need to be specifically marked.
  // You can just shuffle." Regression: the header carried a shuffle mark and the two cards after it a discard glyph.
  const errors = await open(page, { example: "client-scry-shuffle", at: "end" });
  const p = (await observation(page)).screen.pending!;
  expect(p.shuffledAt, "the scry did shuffle").toBe(2);
  await expect(page.locator("[data-scry-shuffled]"), "the header's shuffle mark").toHaveCount(0);
  await expect(page.locator("[data-scry-badge] [data-sym]"), "a glyph on a new card's number").toHaveCount(0);
  const badges = await page.locator("[data-scry-badge]").evaluateAll((els) => els.map((e) => e.innerHTML.replace(/^\d+/, "")));
  expect(badges, "every new card's number drawn alike").toHaveLength(4);
  expect(new Set(badges).size).toBe(1);
  for (let i = 0; i < 4; i++) {
    await page.mouse.move(2, 2);
    await page.locator(`[data-scry-badge='${i + 1}']`).hover();
    const tip = page.locator(`[role=tooltip][data-tip-open^='Drawn ']`);
    await expect(tip).toContainText("This scry turned it up.");
    await expect(tip).not.toContainText("shuffled");
  }
  expect(errors).toEqual([]);
});

test("staged spends stay where they were through a scry and after it, and through a hand choice", async ({ page }) => {
  const errors = await open(page, { example: "scry-stacks", at: 0 });
  let o = await observation(page);
  const uid = (n: string) => o.screen.hand.find((h) => h.name === n)!.uid;
  const jab = uid("Jab");
  const duck = uid("Duck");
  // Staged by their symbols, then the slot.
  for (const u of [jab, duck]) await spendCard(page, u);
  const staged = async () => (await hooks(page, (y) => (y as unknown as { staged(): { spend: number[] } }).staged())).spend;
  const slots = page.locator("[data-region=end-turn-clip] [data-staged=true], [data-staged=true][data-slot]");
  expect(await staged()).toEqual([jab, duck]);
  await expect(slots).toHaveCount(2);
  // Peephole (scry 2) by its PLAY: the panel opens, and the two stay staged in their slots.
  const peep = uid("Peephole");
  await dragPlay(page, peep, null);
  await waitIdle(page);
  await expect(page.locator("[data-region=scry-panel]")).toBeVisible();
  expect(await staged()).toEqual([jab, duck]);
  await expect(slots).toHaveCount(2);
  await page.locator("[data-region=scry-panel] button", { hasText: "DONE" }).click();
  await waitIdle(page);
  expect(await staged()).toEqual([jab, duck]);
  await expect(slots).toHaveCount(2);
  // Stack the Deck: a scry, then a card from the hand on top; through both the staging holds.
  o = await observation(page);
  const stack = uid("Stack the Deck");
  await dragPlay(page, stack, null);
  await waitIdle(page);
  await page.locator("[data-region=scry-panel] button", { hasText: "DONE" }).click();
  await waitIdle(page);
  expect((await observation(page)).screen.pending?.choice).toBe("topdeck");
  expect(await staged()).toEqual([jab, duck]);
  await expect(slots).toHaveCount(2);
  await page.screenshot({ path: `${SHOTS}staged-through-topdeck-1440x900.png` });
  expect(errors).toEqual([]);
});

test("photographs: the owner's first scry 3 and the second that stacks to five, at 1440 by 900 and 1024 by 768", async ({ page }) => {
  for (const size of [{ width: 1440, height: 900 }, { width: 1024, height: 768 }]) {
    await page.setViewportSize(size);
    const errors = await open(page, { example: "client-scry-owner", at: 1 });
    expect(await row(page)).toEqual(["Snoop", "Sweet Talk", "Case File"]);
    await page.screenshot({ path: `${SHOTS}first-scry-${size.width}x${size.height}.png` });
    await page.evaluate((s) => (window as unknown as { __yard: { load(s: unknown): Promise<void> } }).__yard.load(s), { example: "client-scry-owner", at: "end" });
    await waitIdle(page);
    // Five at once: the two kept before, in the order chosen, then the three new.
    expect(await row(page)).toEqual(["Case File", "Snoop", "Rough Up", "Shot of Rye", "Jab"]);
    await expect(page.locator("[data-scry-card][data-new=true]")).toHaveCount(3);
    await page.screenshot({ path: `${SHOTS}second-scry-stacks-${size.width}x${size.height}.png` });
    // Moved between the first few, one placed before sent to the tray, and a card picked up.
    await dragTo(page, card(page, "Rough Up"), await before(card(page, "Snoop")));
    await dragTo(page, card(page, "Case File"), await centre(page.locator("[data-scry-tray]")));
    await page.keyboard.press("3");
    expect(await row(page)).toEqual(["Rough Up", "Snoop", "Shot of Rye", "Jab"]);
    await page.screenshot({ path: `${SHOTS}second-scry-arranged-${size.width}x${size.height}.png` });
    expect(errors).toEqual([]);
  }
});
