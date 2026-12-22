// The end of a run (end.tsx): what is counted as it is played, and what the last page says of it. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/end.test.tsx

import { describe, expect, it } from "vitest";
import type { Best, WonRun } from "../end.tsx";
import { DARES, bestOf, bestRead, dareAfter, heldWords, leftOf, leftRead, leftWords } from "../end.tsx";

type Step = Parameters<typeof bestOf>[0];
const foe = (uid: number, name: string, hp: number, maxHp: number) => ({ uid, name, hp, maxHp, enemy: name, intent: null });
const lands = [{ foe: 1, landing: { deals: 420, fells: [] } }, { foe: 2, landing: { deals: 90, fells: [2] } }];
/** A step out of the last fight, as the slice is given one: Velvet's holder at 700 of 1,300 with a Bailiff by it. */
const step = (key: string, after: unknown, shown: readonly unknown[] = []): Step =>
  ({ key, shown, before: { screen: { view: "encounter", case: { id: "a4_park" }, enemies: [foe(1, "The Receiver", 700, 1300), foe(2, "Bailiff 1", 20, 20)], mech: { line: { lands }, debt: {} } } }, after: { screen: after } }) as unknown as Step;
const lost = { view: "over", result: "lost" };

describe("the run's biggest landing", () => {
  it("is the line landed at a turn's end, and stays through a smaller one", () => {
    const one = bestOf(step("endTurn:land:1", { view: "encounter" }), null);
    expect(one).toEqual({ deals: 420, on: "The Receiver" });
    expect(bestOf(step("endTurn:land:2", { view: "encounter" }), one)).toEqual(one);
    expect(bestOf(step("endTurn:ride", { view: "encounter" }), one)).toEqual(one);
  });
  it("is told by the biggest foe it felled, not the first it touched", () => {
    const s = step("endTurn:land:2", { view: "encounter" });
    (s.before.screen as unknown as { mech: unknown }).mech = { line: { lands: [{ foe: 2, landing: { deals: 1_023_000, fells: [2, 1] } }] }, debt: {} };
    expect(bestOf(s, null)).toEqual({ deals: 1_023_000, on: "The Receiver" });
  });
  it("comes back out of the save, and a save from before it reads as none", () => {
    const b: Best = { deals: 5, on: "x" };
    expect(bestRead({ best: b })).toEqual(b);
    expect(bestRead({})).toBeNull();
    expect(leftRead({ left: { name: "x", hp: "7", of: 9 } })).toBeNull();
  });
});

describe("how close a lost run was", () => {
  it("is the boss's health and the line she still held", () => {
    const l = leftOf(step("endTurn:ride", lost))!;
    expect(l).toEqual({ name: "The Receiver", hp: 700, of: 1300, held: false, line: 420 });
    expect(leftWords(l)).toBe("The Receiver had 700 of 1,300 left.");
    expect(heldWords(l)).toBe("You were holding 420.");
    expect(heldWords({ ...l, hp: 420 })).toBe("You were holding 420. That wins it.");
    expect(heldWords({ ...l, line: 10 })).toBeNull();
  });
  it("counts what her last landing did, and holds nothing over for it", () => {
    const l = leftOf(step("endTurn:land:1", lost, [{ e: "hp", unit: { unit: "enemy", uid: 1 }, before: 700, after: 280 }]))!;
    expect([l.hp, l.line]).toEqual([280, 0]);
  });
  it("is nothing on a won run", () => {
    expect(leftOf(step("endTurn:land:1", { view: "over", result: "won" }))).toBeNull();
  });
});

describe("a won run's one thing not done yet", () => {
  const run: WonRun = { ending: "a4-down", hard: false, blessings: 6, cards: 26, best: 640 };
  it("is the first neither this run nor one before it did, and none once all are done", () => {
    expect(dareAfter(run, [])?.id).toBe("free");
    expect(dareAfter({ ...run, ending: "a4-free" }, [])?.id).toBe("hard");
    expect(dareAfter(run, ["free", "hard"])?.id).toBe("clean");
    expect(dareAfter(run, DARES.map((d) => d.id))).toBeNull();
  });
});
