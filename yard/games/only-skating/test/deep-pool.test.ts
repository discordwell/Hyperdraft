// The Deep End, one of the ways Lord Alabaster fights (mechanics/line/deep-pool.ts): how deep she is counts her landing and
// his blow alike, and what the buttons say of either is what then happens.

import { describe, expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../packages/core/src/index.ts";
import { hesitate, observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { fight, foe } from "../content/keys.ts";
import { REGULAR } from "../content/level.ts";
import { DEEP, depthAt, downFrom } from "../mechanics/line/deep-pool.ts";
import { edit, endTurn, fightOf, read } from "./helpers/fight.ts";
import { lineFor, trickNow, viewOf } from "./helpers/spots.ts";

const start = (difficulty: Difficulty = "hard", parts: readonly string[] = []): GameState =>
  edit(game, fightOf(game, fight("a3-deep"), ["kickflip", "kickflip", ...Array.from({ length: 10 }, () => "brace")], { hp: 60, difficulty, act: 3, parts }), (es) => void (es.run.hp = es.run.maxHp = 9999));
const him = (s: GameState) => read(game, s).enc.enemies.find((e) => e.enemy === foe("lord_deep"))!;
const land = (s: GameState): GameState => endTurn(game, s, `land:${him(s).uid}`).state;
const ride = (s: GameState): GameState => endTurn(game, s, "ride").state;
/** The step she is on, from 1 at the top. */
const stepOf = (s: GameState): number => trickNow(s)!.n + 1;
/** The number over his head. */
const shown = (s: GameState): number => {
  const o = observe(game, s).screen;
  const [part] = o.view === "encounter" ? o.enemies[0]!.intent!.parts : [];
  return part!.part === "hit" ? part!.perHit : 0;
};
const BLOW: Readonly<Record<Difficulty, number>> = { hard: DEEP.blow, regular: Math.round(DEEP.blow * REGULAR.hit[3]) };
/** What runs in past her Block, for each step. */
const SAND: Readonly<Record<Difficulty, number>> = { hard: DEEP.sand, regular: Math.round(DEEP.sand / 2) };
const whole = (d: Difficulty): number => BLOW[d] + SAND[d];

describe("The Deep End", () => {
  it("stands him there alone, with all his health in one piece", () => {
    expect([read(game, start()).enc.enemies.length, him(start()).hp, him(start("regular")).hp]).toEqual([1, DEEP.hp, Math.round(DEEP.hp * 0.65)]);
  });
  it("takes her a step down with every ride, line or none, for as long as she rides: her landing and his blow count by the step she is on", () => {
    for (const difficulty of ["hard", "regular"] as const) {
      let s = start(difficulty);
      for (let step = 1; step <= 7; step++) {
        const up = lineFor(s, 100);
        expect([stepOf(up), viewOf(up).lands[0]!.landing.deals], `${difficulty}, step ${step}`).toEqual([step, 100 * step]);
        // What stands over his head is his blow if she rides on now, and the button has it with their closing in.
        expect(shown(up)).toBe(BLOW[difficulty] * (step + 1));
        const from = step % 2 === 0 ? s : up, { takes, wipeOut } = viewOf(from).ride, before = from.run.hp;
        expect(takes).toBe(whole(difficulty) * (step + 1) + viewOf(from).closing.next + (wipeOut ? 4 : 0));
        s = ride(from);
        expect(before - s.run.hp).toBe(takes);
        s = lineFor(s, 0);
      }
    }
  });
  it("brings her back up to the top as she lands, before he tips the cart", () => {
    const s = lineFor(ride(ride(ride(start()))), 100), view = viewOf(s).lands[0]!;
    expect(view.words).toContain("× 4 on step 4: 400.");
    const after = land(s);
    expect([him(s).hp - him(after).hp, s.run.hp - after.run.hp, stepOf(after)]).toEqual([400, whole("hard"), 1]);
    expect(viewOf(lineFor(after, 100)).lands[0]!.landing.deals).toBe(100);
  });
  it("lets nothing fall on her on turn 1 that she didn't ride into, and from turn 2 on he tips it whatever she does", () => {
    const first = lineFor(start(), 100), after = land(first);
    expect(first.run.hp - after.run.hp).toBe(0);
    const second = land(lineFor(after, 100));
    expect(after.run.hp - second.run.hp).toBe(whole("hard"));
  });
  it("tips the first cart after all when she lands and then rides: her second landing of a turn counts from the top", () => {
    const s = land(lineFor(start("hard", ["double_set"]), 100));
    expect([read(game, s).enc.turn, stepOf(s)]).toEqual([1, 1]);
    const { takes } = viewOf(s).ride;
    const after = ride(s);
    expect([takes, s.run.hp - after.run.hp, stepOf(after)]).toEqual([takes, takes, 2]);
    expect(takes).toBeGreaterThanOrEqual(whole("hard") * 2);
    // Deeper, a landing in the middle of a turn has her at the top for what is left of it.
    const deep = land(lineFor(ride(ride(start("hard", ["double_set"]))), 100));
    expect([read(game, deep).enc.turn, stepOf(deep), shown(deep)]).toEqual([3, 1, BLOW.hard * 2]);
  });
  it("lets the sand past her Block, on a ride and on a landing, and none of it where he has lost his turn", () => {
    const walled = (s: GameState): GameState => edit(game, s, (es) => void (es.enc.player.block = 500));
    const s = walled(ride(start())), { takes } = viewOf(s).ride;
    expect([takes, s.run.hp - ride(s).run.hp]).toEqual([SAND.hard * 3, SAND.hard * 3]);
    const up = walled(lineFor(ride(start()), 100));
    expect(up.run.hp - land(up).run.hp).toBe(SAND.hard);
    const still = edit(game, walled(ride(start())), (es) => void hesitate(es, es.enc.enemies[0]!.uid));
    expect(still.run.hp - ride(still).run.hp).toBe(0);
  });
  it("gets him back up when he falls above the third step, however big the landing, and keeps him down from there on", () => {
    for (const difficulty of ["hard", "regular"] as const) {
      let s = start(difficulty);
      const back = Math.ceil(him(s).maxHp * DEEP.again);
      for (let step = 1; step < DEEP.bottom; step++) {
        const big = lineFor(s, 20_000), after = land(big);
        expect(viewOf(big).lands[0]!.words, `step ${step}`).toContain("gets back up");
        expect([read(game, after).enc.outcome, him(after).hp, stepOf(after)]).toEqual([null, back, 1]);
        // He tips his cart all the same.
        if (step > 1) expect(big.run.hp - after.run.hp).toBe(whole(difficulty));
        s = ride(s);
      }
      const last = lineFor(s, 20_000);
      expect(viewOf(last).lands[0]!.landing.endsFight).toBe(true);
      expect(observe(game, land(last)).screen.view).not.toBe("encounter");
    }
  });
  it("tells the stage how deep she is whatever the step", () => {
    for (const down of [0, 1, 2, 3, 9, 40]) {
      expect(Math.round(downFrom(depthAt(down)))).toBe(down);
      expect(depthAt(down)).toBeLessThan(1);
    }
  });
});
