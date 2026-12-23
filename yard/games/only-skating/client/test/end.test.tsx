// The end of a run (end.tsx): what is counted as it is played, and what the last page says of it. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/end.test.tsx

import { describe, expect, it } from "vitest";
import type { Best } from "../end.tsx";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import { bestOf, bestRead, endingTitle, heldWords, leftOf, leftRead, leftWords, runSaid } from "../end.tsx";
import { engine } from "../engine.tsx";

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
    expect(one).toEqual({ deals: 420, on: "The Receiver", of: 1300 });
    expect(bestOf(step("endTurn:land:2", { view: "encounter" }), one)).toEqual(one);
    expect(bestOf(step("endTurn:ride", { view: "encounter" }), one)).toEqual(one);
  });
  it("is told by the biggest foe it felled, not the first it touched", () => {
    const s = step("endTurn:land:2", { view: "encounter" });
    (s.before.screen as unknown as { mech: unknown }).mech = { line: { lands: [{ foe: 2, landing: { deals: 1_023_000, fells: [2, 1] } }] }, debt: {} };
    expect(bestOf(s, null)).toEqual({ deals: 1_023_000, on: "The Receiver", of: 1300 });
  });
  it("comes back out of the save, and a save from before it reads as none", () => {
    const b: Best = { deals: 5, on: "x", of: 2 };
    expect(bestRead({ best: b })).toEqual(b);
    expect(bestRead({ best: { deals: 5, on: "x" } })).toEqual({ ...b, of: 0 });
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

describe("what beat her", () => {
  // Regression (2026-12-23, a fresh player): "Greedygut beat you", whose 13 had gone whole into her Block, where the trooper after him felled her.
  it("is whoever's blow took her last health, however much a bigger one hit her Block for", () => {
    const s = structuredClone(fightOf(game, fight("a2-trench"), ["kickflip", "kickflip", "ollie", "ollie", "ollie"]));
    s.run.hp = 1;
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    const names = s.screen.enc.enemies.map((e) => game.content.enemies[e.enemy as keyof typeof game.content.enemies].name);
    const beat: (string | undefined)[] = [];
    for (let block = 0; block < 90; block++) {
      const at = structuredClone(s);
      if (at.screen.screen === "encounter") at.screen.enc.player.block = block;
      const r = engine.step(at, "endTurn:ride" as Parameters<typeof engine.step>[1]);
      if (!r.ok || engine.ended(r.log) !== "lost") break;
      const end = { before: engine.observe(at), after: engine.observe(r.state), shown: engine.shown(r.log, engine.observe(at), engine.observe(r.state)) };
      beat.push(runSaid(end.after, end as unknown as Parameters<typeof runSaid>[1]).by?.name);
    }
    // Each in the order they come at her, as her Block takes the ones before.
    const order = beat.filter((x, i) => x !== beat[i - 1]);
    expect(order[0]).toBe("Closing in");
    expect(order.at(-1)).toBe(names.at(-1));
    expect(order.length).toBeGreaterThan(2);
  });
});

describe("a won ending's title", () => {
  it("says there is another ending until he has seen both, whatever else this browser kept", () => {
    expect(endingTitle("Down at Last", "a4-down", ["hard", "few"])).toBe("Down at Last, one of its two endings.");
    expect(endingTitle("Down at Last", "a4-down", ["hard", "free"])).toBe("Down at Last");
    expect(endingTitle("Free and Clear", "a4-free", ["down"])).toBe("Free and Clear");
  });
});
