// A finger down and up beside whatever lies open over a page, on a phone held sideways, in the built page: what is open
// goes, and nothing on the page under it has changed, whatever lay under the finger.
//
// Regression (played on a phone, 2026-12-24): the map went as the finger came down, and its click fell on the page. It played
// the card he had raised, opened a ware of the shop and lifted a card in Study. A press never spends a card.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Observation } from "@yard/core";
import { hooks, watchErrors } from "../../e2e/helpers.ts";
import { AGAIN_MS } from "../../../shell/src/ui/again.ts";
import type { Finger, Point } from "./finger.ts";
import { centre, finger, hold, tap } from "./finger.ts";
import { frameObs, loadFrame } from "./frames.ts";

type Y = { load(x: unknown): Promise<void>; observation(): Observation };

async function open(page: Page): Promise<string[]> {
  const errors = watchErrors(page);
  // YARD_FLAT=1: without the drawn stage, for a machine with no graphics card.
  await page.goto(`index.html?hooks=1${process.env["YARD_FLAT"] === "1" ? "&nowebgl=1" : ""}`);
  await hooks(page, (h) => h.ready());
  await hooks(page, (h) => h.setSpeed("instant"));
  return errors;
}

/** Nothing moves, and whatever stands on the page takes a press. */
const rests = async (page: Page): Promise<void> => {
  await hooks(page, (h) => h.settle());
  await expect.poll(() => hooks(page, (h) => h.idle())).toBe(true);
};

/** What lies open over the page, or none. */
const lies = (page: Page): Promise<string | null> => page.evaluate(() => document.querySelector("[data-beside]")?.parentElement?.querySelector("[data-drawer=open], [data-region=picked-up], [role=dialog]")?.getAttribute("aria-label") ?? null);

/** The page under it, as the rules and as the eye have it: what he may do, and every part of it that says what it is, with its place. */
const asItIs = (page: Page): Promise<string> =>
  page.evaluate(() => {
    const y = (window as unknown as { __yard: Y }).__yard;
    const parts = [...document.querySelectorAll("[data-raised], [data-hand-uid], [data-action-key], [data-pick], [data-region]")]
      .filter((e) => e.closest("[data-drawer], [data-region=corner], [data-region=wiki], [data-region=picked-up], .margin-note, [role=tooltip]") === null)
      .map((e) => {
        const r = e.getBoundingClientRect();
        return `${["data-raised", "data-hand-uid", "data-action-key", "data-region", "data-up", "data-selected"].map((a) => e.getAttribute(a) ?? "").join(" ")} ${Math.round(r.x)},${Math.round(r.y)}`;
      });
    // What his deck would show with a card he looks at counts it no longer (the symbols at the foot of the cards' page).
    const counted = [...document.querySelectorAll("[data-count]")].map((e) => `${e.className} ${e.getAttribute("aria-label")}`);
    return JSON.stringify([y.observation(), parts, counted], null, 1);
  });

/**
 * Where a finger beside it would press something of the page: the middle of each control under it, whatever would spend
 * something first; then what he is choosing from, which stands beside the open map itself and leads back to the choice
 * (client/src/run/hub/OnOffer.tsx): on a phone the shop's wares leave nothing of the page to press.
 */
const under = (page: Page): Promise<readonly (Point & { readonly on: string })[]> =>
  page.evaluate(() => {
    const beside = document.querySelector<HTMLElement>("[data-beside]")!;
    const all = [...document.querySelectorAll<HTMLElement>("#root button:not([disabled]), #root [data-hand-uid]")].filter((e) => e.closest("[data-drawer], [data-region=corner], [data-region=wiki], [data-region=picked-up]") === null);
    const at = all.flatMap((e) => {
      const r = e.getBoundingClientRect();
      const p = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      if (r.width < 4 || document.elementFromPoint(p.x, p.y) !== beside) return [];
      beside.style.pointerEvents = "none";
      const hit = document.elementFromPoint(p.x, p.y);
      beside.style.pointerEvents = "";
      return e.contains(hit) ? [{ ...p, on: e.dataset["actionKey"] ?? e.getAttribute("aria-label") ?? e.textContent ?? "", spends: e.dataset["actionKey"] !== undefined }] : [];
    });
    const offered = [...document.querySelectorAll<HTMLElement>("[data-offered]")].flatMap((e) => {
      const r = e.getBoundingClientRect();
      const p = { x: r.x + r.width / 2, y: r.y + r.height / 2 };
      return e.contains(document.elementFromPoint(p.x, p.y)) ? [{ ...p, on: `${e.getAttribute("aria-label")}, on offer` }] : [];
    });
    return [...at.sort((a, b) => Number(b.spends) - Number(a.spends)), ...offered].map(({ x, y, on }) => ({ x, y, on: on.slice(0, 40) }));
  });

/** Opens it, presses beside it over up to `most` things of the page, once and twice quickly, and says what came of it. */
async function pressesBeside(page: Page, f: Finger, name: string, opens: () => Promise<void>, most = 3): Promise<{ readonly over: readonly string[]; readonly wrong: readonly string[] }> {
  const was = await asItIs(page);
  const over: string[] = [];
  const wrong: string[] = [];
  for (let n = 0; n < most; n++) {
    for (const taps of [1, 2]) {
      // Not the second of two quick taps, where the last one was made.
      await page.waitForTimeout(AGAIN_MS + 100);
      await opens();
      await expect.poll(() => lies(page), name).not.toBeNull();
      await rests(page);
      const at = (await under(page))[n];
      if (at === undefined) {
        await page.keyboard.press("Escape");
        // The page under it takes a press again a moment later (shared/ui/aim.ts).
        await rests(page);
        return { over, wrong };
      }
      if (taps === 1) over.push(at.on);
      for (let k = 0; k < taps; k++) await tap(f, at);
      await page.waitForTimeout(150);
      await rests(page);
      const still = await lies(page);
      if (still !== null) wrong.push(`${name}: ${still} still lies there after a press over "${at.on}"`);
      if ((await asItIs(page)) !== was) return { over, wrong: [...wrong, `${name}: ${taps === 1 ? "a press" : "two quick presses"} over "${at.on}" changed the page`] };
    }
  }
  return { over, wrong };
}

test("in a fight with a card raised, a press beside anything open plays nothing", async ({ page, browserName }) => {
  test.setTimeout(240_000);
  const errors = await open(page);
  const f = await finger(page, browserName);
  await page.evaluate(() => (window as unknown as { __yard: Y }).__yard.load({ firstTurn: "somebodys_been_in_her_room", hard: true, seed: 1 }));
  await rests(page);
  const duck = await page.evaluate(() => {
    const s = (window as unknown as { __yard: Y }).__yard.observation();
    return s.screen.view === "encounter" ? s.screen.hand.find((c) => s.legal.some((l) => l.action.t === "play" && l.action.card === c.uid && l.action.target === null))?.uid : undefined;
  });
  expect(duck, "a card in the hand that is played on nobody").toBeDefined();
  await tap(f, await centre(page, `[data-hand-uid="${duck}"]`));
  await expect(page.locator(`[data-raised="${duck}"]`)).toBeVisible();
  await rests(page);
  const key = (k: string) => () => page.keyboard.press(k);
  const wrong: string[] = [];
  const over: Record<string, readonly string[]> = {};
  const signs = { map: "m", deck: "k", draw: "d", discard: "x", casebook: "c", log: "l" };
  for (const [name, opens] of [
    ...Object.entries(signs).map(([name, k]) => [name, key(k)] as const),
    ...["settings", "rules"].map((sign) => [sign, async () => tap(f, await centre(page, `[data-region=corner] [data-control=${sign}]`))] as const),
  ]) {
    const r = await pressesBeside(page, f, name, opens);
    over[name] = r.over;
    wrong.push(...r.wrong);
    if (r.wrong.length > 0) break;
  }
  expect(wrong).toEqual([]);
  // Beside the map lies END TURN, and beside others the raised card's own PLAY.
  expect(over["map"]?.[0], JSON.stringify(over)).toMatch(/^endTurn/);
  expect(Object.values(over).flat().some((on) => on.startsWith("play:")), JSON.stringify(over)).toBe(true);
  // Words held open are no other: the tap that shuts them presses nothing.
  const was = await asItIs(page);
  await hold(page, f, await centre(page, "[data-region=player-plate] [data-tip], [data-region=player-plate]"));
  await rests(page);
  await tap(f, await centre(page, `[data-region=raised-card] ~ * [data-action-key], [data-action-key^="play"]`));
  await rests(page);
  expect(await asItIs(page)).toBe(was);
  expect(errors).toEqual([]);
});

test("in the shop and in Study, a press beside the map or a ware picked up picks nothing up", async ({ page, browserName }) => {
  test.setTimeout(240_000);
  const errors = await open(page);
  const f = await finger(page, browserName);
  const map = () => page.keyboard.press("m");
  for (const [name, want] of [
    ["shop", (o: Observation) => o.screen.view === "fence" && o.legal.length > 3],
    ["study", (o: Observation) => o.screen.view === "study"],
    ["card", (o: Observation) => o.screen.view === "reward" && o.screen.choice.choice === "card"],
  ] as const) {
    await loadFrame(page, [frameObs([], want).id]);
    await rests(page);
    const r = await pressesBeside(page, f, `${name}, the map`, map);
    expect(r.wrong).toEqual([]);
    expect(r.over.length, `${name}: something of the page lies beside the map`).toBeGreaterThan(0);
    if (name === "card") continue;
    const ware = await centre(page, "[data-pick-up]");
    const up = await pressesBeside(page, f, `${name}, picked up`, () => tap(f, ware));
    expect(up.wrong).toEqual([]);
  }
  expect(errors).toEqual([]);
});

// Regression (the same day, on the same phone): the deck's paper, the casebook's and the menu's covered the corner's
// signs, so the place that opened them did not shut them, and the map could not be reached from the deck.
test("the corner's signs lie over whatever is open: each shuts what it opened, and the map comes over the deck", async ({ page, browserName }) => {
  test.setTimeout(240_000);
  const errors = await open(page);
  const f = await finger(page, browserName);
  /** The signs a finger cannot reach, and what of the drawer's own head lies under one. */
  const covered = () =>
    page.evaluate(() => {
      const signs = [...document.querySelectorAll<HTMLElement>("[data-region=corner] [data-control]")];
      const at = (e: Element) => e.getBoundingClientRect();
      const heads = [...document.querySelectorAll("[data-drawer=open] h2, [data-drawer=open] button")];
      return [
        ...signs.filter((s) => !s.contains(document.elementFromPoint(at(s).x + at(s).width / 2, at(s).y + at(s).height / 2))).map((s) => `${s.dataset["control"]} is covered`),
        ...signs.flatMap((s) => heads.filter((h) => at(h).width > 0 && at(h).left < at(s).right - 1 && at(h).right > at(s).left + 1 && at(h).top < at(s).bottom - 1 && at(h).bottom > at(s).top + 1).map((h) => `${s.dataset["control"]} lies on ${h.textContent}`)),
      ];
    });
  const sign = async (name: string) => tap(f, await centre(page, `[data-region=corner] [data-control=${name}]`));
  for (const [name, want] of [
    ["case", (o: Observation) => o.screen.view === "encounter" && o.screen.pending === null],
    ["card", (o: Observation) => o.screen.view === "reward" && o.screen.choice.choice === "card"],
    ["shop", (o: Observation) => o.screen.view === "fence" && o.legal.length > 3],
  ] as const) {
    await loadFrame(page, [frameObs([], want).id]);
    await rests(page);
    const wrong: string[] = [];
    for (const kind of await page.locator("[data-region=corner] [data-control]").evaluateAll((all) => all.map((e) => (e as HTMLElement).dataset["control"]!).filter((c) => c !== "rules"))) {
      await sign(kind);
      await expect(page.locator("[data-drawer=open]"), `${name}: ${kind}`).toHaveCount(1);
      await rests(page);
      wrong.push(...(await covered()).map((w) => `${name}, ${kind}: ${w}`));
      await sign(kind);
      await rests(page);
      if ((await page.locator("[data-drawer=open]").count()) > 0) wrong.push(`${name}: ${kind} does not go by its own sign`), await page.keyboard.press("Escape");
    }
    await sign("deck");
    await rests(page);
    await sign("map");
    await rests(page);
    await expect(page.locator("[data-region=drawer-map]"), `${name}: the map over the deck`).toHaveCount(1);
    await sign("map");
    await rests(page);
    expect(wrong).toEqual([]);
  }
  expect(errors).toEqual([]);
});
