// The facts walker (gfx/facts.ts) on a page drawn on the page contract (src/page.ts): the contract page
// (gfx/test/page), served apart from the game the suite draws, each of its frames loaded through the hooks and walked.
// What the walker reads must be what the page draws, by the contract's names alone: the page's kind and its pending
// choice, the cards and their zones, each intent's glyph, number and times, each status under its owner's plate, and
// every marked number beside the engine's value; and the walker's verdicts find nothing wrong with a page drawn right.

import { expect, test } from "@playwright/test";
import { FROZEN_PAGE } from "../browser.ts";
import type { PageRead } from "../facts.ts";
import { collectFacts, pageProblems, reachCards } from "../facts.ts";
import { pageFrames } from "../frames.ts";
import { CONTRACT } from "../run.ts";
import { serve } from "../serve.ts";

// A free port of the machine's own choosing (port 0): a server another program left on a fixed port never fails the spec
// (ask T7-input-port).
let server: Awaited<ReturnType<typeof serve>> | undefined;
test.beforeAll(async () => void (server = await serve(0, CONTRACT)));
test.afterAll(() => server?.close());

type Hooks = { __yard: { ready(): Promise<void>; loadSave(s: unknown): Promise<void>; settled(): Promise<void> } };

test("the walker reads every frame of the contract page by the contract's names", async ({ page }) => {
  await page.goto(`${server!.url}${FROZEN_PAGE}`);
  await page.evaluate(() => (window as unknown as Hooks).__yard.ready());
  const frames = await pageFrames(page);
  expect(frames.map((f) => f.id)).toEqual(["contract/title", "contract/fight", "contract/choice", "contract/between", "contract/map"]);
  const read: Record<string, PageRead> = {};
  for (const f of frames) {
    await page.evaluate((save) => (window as unknown as Hooks).__yard.loadSave(save), f.save);
    await page.evaluate(() => (window as unknown as Hooks).__yard.settled());
    read[f.id] = await page.evaluate(collectFacts, { png: null });
    expect(pageProblems(read[f.id]!, 30), f.id).toEqual([]);
  }
  expect(read["contract/title"]!.page.kind).toBe("title");
  const fight = read["contract/fight"]!;
  expect([fight.page.kind, fight.page.pending, fight.page.over]).toEqual(["fight", null, null]);
  expect(fight.intents.map((i) => [i.of, i.chips.map((c) => [c.glyph, c.n, c.times, c.text])])).toEqual([["e1", [["attack", 6, 2, "2×6"]]]]);
  for (const s of fight.statuses) {
    const plate = fight.plates.find((p) => p.of === s.owner)!;
    expect(s.box.x + s.box.w / 2, s.owner).toBeGreaterThan(plate.box.x);
    expect(s.box.x + s.box.w / 2, s.owner).toBeLessThan(plate.box.x + plate.box.w);
  }
  expect(fight.statuses.map((s) => [s.owner, s.status, s.shown])).toEqual([["e1", "weak", 2], ["hero", "guard", 5]]);
  expect(fight.numbers.filter((n) => n.field !== null).map((n) => [n.field, n.shown, n.engine])).toEqual([["e1.hp", 12, 12], ["hero.hp", 40, 40]]);
  expect(fight.cards.map((c) => [c.uid, c.zone, c.name])).toEqual([[1, "hand", "Strike"], [2, "hand", "Guard"], [3, "hand", "Lunge"]]);
  expect(fight.controls.find((c) => c.moveOn === "end")?.disabled).toBe(false);
  const choice = read["contract/choice"]!;
  expect([choice.page.kind, choice.page.pending]).toEqual(["fight", "discard"]);
  expect(reachCards(choice).map((c) => c.uid)).toEqual([1, 2, 3]);
  expect(choice.controls.find((c) => c.moveOn === "end")?.why).toContain("prompt: Discard a card");
  const between = read["contract/between"]!;
  expect([between.page.kind, between.game?.budget, between.cards.map((c) => c.zone)]).toEqual(["reward", 20, ["reward", "reward", "reward"]]);
  // The run page of a run on a map: every stop and every path the page declares, drawn and read.
  const map = read["contract/map"]!;
  expect(map.page.kind).toBe("run");
  expect(map.map?.stops.map((s) => s.id).sort()).toEqual(map.game?.map?.stops.map((s) => s.id).sort());
  expect(map.map?.paths.map((p) => p.id).sort()).toEqual(map.game?.map?.paths.map(([a, b]) => `${a}>${b}`).sort());
});

// A status chip says how its count is drawn (page.ts ATTR.statusCount), and the walker records it: a state on or off
// drawn by its glyph alone reads as none with no count, a bonus as adds, and a chip that says nothing as a count (asks
// beast T7-onoff-starstruck, only-skating T7-onoff-count: the walker had no word for a chip whose count is none).
test("the walker reads how a status chip's count is drawn", async ({ page }) => {
  await page.goto(`${server!.url}${FROZEN_PAGE}`);
  await page.evaluate(() => (window as unknown as Hooks).__yard.ready());
  const fight = (await pageFrames(page)).find((f) => f.id === "contract/fight")!;
  await page.evaluate((save) => (window as unknown as Hooks).__yard.loadSave(save), fight.save);
  await page.evaluate(() => (window as unknown as Hooks).__yard.settled());
  await page.evaluate(() => {
    const plate = document.querySelector("[data-plate-of=hero]")!;
    plate.insertAdjacentHTML("beforeend", '<span class="chip" data-status-of="hero" data-status="dazed" data-status-count="none">*</span><span class="chip" data-status-of="hero" data-status="riled" data-status-count="adds">+4</span>');
  });
  const read = await page.evaluate(collectFacts, { png: null });
  expect(read.statuses.map((s) => [s.status, s.shown, s.count ?? null])).toEqual([["weak", 2, null], ["guard", 5, null], ["dazed", null, "none"], ["riled", 4, "adds"]]);
});
