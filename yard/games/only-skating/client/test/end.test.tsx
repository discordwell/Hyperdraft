// The end of a run (end.tsx): what is counted as it is played, and what the last page says of it. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/end.test.tsx

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { fight } from "../../content/keys.ts";
import { fightOf } from "../../test/helpers/fight.ts";
import { bestOf, runSaid } from "../counted.ts";
import { engine } from "../engine.tsx";
import { markBurns } from "../over.tsx";

type Step = Parameters<typeof bestOf>[0];
const foe = (uid: number, name: string, hp: number, maxHp: number) => ({ uid, name, hp, maxHp, enemy: name, intent: null });
const lands = [{ foe: 1, landing: { deals: 420, fells: [] } }, { foe: 2, landing: { deals: 90, fells: [2] } }];
/** A step out of the last fight, as the slice is given one: Velvet's holder at 700 of 1,300 with a Bailiff by it. */
const step = (key: string, after: unknown, shown: readonly unknown[] = []): Step =>
  ({ key, shown, before: { screen: { view: "encounter", case: { id: "a4_park" }, enemies: [foe(1, "The Receiver", 700, 1300), foe(2, "Bailiff 1", 20, 20)], mech: { line: { lands }, debt: {} } } }, after: { screen: after } }) as unknown as Step;

describe("the run's biggest landing", () => {
  it("is the line landed at a turn's end, and stays through a smaller one", () => {
    const one = bestOf(step("endTurn:land:1", { view: "encounter" }), null);
    expect(one).toEqual({ deals: 420, on: "The Receiver", of: 1300 });
    expect(bestOf(step("endTurn:land:2", { view: "encounter" }), one)).toEqual(one);
    expect(bestOf(step("endTurn:ride", { view: "encounter" }), one)).toEqual(one);
  });
});

describe("what beat her", () => {
  // Regression (2026-12-23, a fresh player): "Greedygut beat you", whose 13 had gone whole into her Block, where the trooper after him felled her.
  it("is whoever's blow took her last health, however much a bigger one hit her Block for", () => {
    const s = structuredClone(fightOf(game, fight("a2-trench"), ["kickflip", "kickflip", "ollie", "ollie", "ollie"]));
    s.run.hp = 1;
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    const names = s.screen.enc.enemies.map((e) => game.content.enemies[e.enemy]!.name);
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
    expect(order[0]).toBe("The foes closing in");
    expect(order.at(-1)).toBe(names.at(-1));
    expect(order.length).toBeGreaterThan(2);
  });
});

describe("the last picture of a won run", () => {
  it("has the gods' mark burning over the plain ending until he has seen the other, whatever else this browser kept", () => {
    expect(markBurns("a4-down", ["hard", "down"])).toBe(true);
    expect(markBurns("a4-down", ["hard", "free"])).toBe(false);
    expect(markBurns("a4-free", [])).toBe(false);
  });
});
