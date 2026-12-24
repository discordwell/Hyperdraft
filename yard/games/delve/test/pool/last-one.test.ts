// The last of several hits harder the longer it is left (rule noise.last-one; 2026-12-24, as asked). With one foe left of a
// fight a turn more for the ore cost next to nothing; now each such turn but the first adds 1
// to every hit of that foe, in its Rise.

import { describe, expect, it } from "vitest";
import type { EnemyState, GameState } from "../../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, caseId, changeStacks, createLog, encSim, enemyId, legalActions, observe, step } from "../../../../packages/core/src/index.ts";
import { renderObservation } from "../../../../packages/protocol/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { game } from "../../content/index.ts";
import { STARTER, kindId } from "../../mechanics/course/kinds.ts";
import type { NoiseFight, NoiseView } from "../../mechanics/noise/index.ts";
import { NOISE } from "../../mechanics/types.ts";

const encOf = (s: GameState) => {
  if (s.screen.screen !== "encounter") throw new Error("the fight is over");
  return s.screen.enc;
};
const noise = (s: GameState): NoiseFight => encOf(s).mech![NOISE] as unknown as NoiseFight;
/** The fight of a case with a Wren nothing fells. */
const fight = (id: string, difficulty: "regular" | "hard" = "regular"): GameState =>
  encounterState(game, { caseId: caseId(`delve_${id}`), difficulty, soured: false, deck: STARTER.map((k) => ({ card: kindId(k), upgraded: false, tier: 1 })), relics: [], flags: [], hp: 9000, act: game.content.cases[caseId(`delve_${id}`)]!.act }, 1);
/** A turn with nothing laid. */
function pass(s: GameState): GameState {
  const r = step(game, s, legalActions(game, s)[0]!.action, { events: false });
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
}
/** All but the last of the foes are gone, as if this turn's Work had felled them. */
function oneLeft(s: GameState): GameState {
  const out = structuredClone(s);
  encOf(out).enemies.splice(0, encOf(out).enemies.length - 1);
  return out;
}
const rise = (e: EnemyState | undefined): number => (e?.statuses as Readonly<Record<string, number>>)["rise"] ?? 0;
/** The Rise the front foe has as each of the next `n` turns starts. */
function rises(s: GameState, n: number): number[] {
  const out: number[] = [];
  for (let at = s; out.length < n; ) out.push(rise(encOf((at = pass(at))).enemies[0]));
  return out;
}
const viewOf = (s: GameState): NoiseView => (observe(game, s).screen as unknown as { readonly mech: { readonly noise: NoiseView } }).mech.noise;

describe("noise.last-one: of several foes the last one left hits 1 harder each turn", () => {
  it("nothing in its first whole turn alone, then 1, then 2; none while two stand", () => {
    for (const on of ["regular", "hard"] as const) {
      const two = pass(fight("fight_3", on));
      expect(rises(two, 3), on).toEqual([0, 0, 0]);
      expect(rises(oneLeft(two), 4), on).toEqual([0, 1, 2, 3]);
    }
  });

  it("says who and why while it does, and says nothing with two up", () => {
    const two = pass(fight("fight_3")), one = oneLeft(two);
    expect([viewOf(two).last, viewOf(one).last]).toEqual([undefined, encOf(one).enemies[0]!.uid]);
    const says = "The last one left hits 1 harder each turn.";
    expect([two, one].map((x) => renderObservation(observe(game, x)).includes(says))).toEqual([false, true]);
  });

  it("a room with one foe from the start, one after the other too, and a boss: never", () => {
    expect(rises(fight("a1_orchard"), 5)).toEqual([0, 0, 0, 0, 0]);
    // The Watch, then one more Watch once the first has fallen.
    const next = structuredClone(fight("fight_11"));
    encOf(next).enemies[0]!.hp = 1;
    changeStacks(encSim({ game, state: next, log: createLog(false) }), { unit: "enemy", uid: encOf(next).enemies[0]!.uid }, "cracks", 5);
    const second = pass(next);
    expect(encOf(second).enemies.map((e) => e.uid)).not.toEqual(encOf(next).enemies.map((e) => e.uid));
    expect(noise(pass(second)).several).toBeUndefined();
    const boss = pass(fight("fight_20"));
    expect(encOf(boss).enemies.length).toBeGreaterThan(1);
    expect(viewOf(oneLeft(boss)).last).toBeUndefined();
  });

  it("one who sits a turn out has made its first move before it grows", () => {
    // The Bear sits out turn 1.
    const bear = oneLeft(fight("a1_mid_bear"));
    expect(encOf(bear).enemies[0]!.justIn).toBe(true);
    expect(rises(bear, 3)).toEqual([0, 1, 2]);
  });

  it("one the noise woke has its own Rise, 1, then 2 more, then 3 more, and not this beside it; nor does the dark's", () => {
    const woken = oneLeft(pass(fight("fight_3")));
    const es = encSim({ game, state: woken, log: createLog(false) }), wolf = enemyId("delve_wolf");
    const uid = addEnemy(es, wolf, { origin: arrivalOrigin(es, wolf), cast: null, ownStep: null, from: null });
    noise(woken).came = [{ uid, level: 1 }];
    encOf(woken).enemies.splice(0, 1);
    expect(rises(woken, 3)).toEqual([1, 3, 6]);
    const dark = oneLeft(pass(fight("fight_3")));
    Object.assign(noise(dark), { still: 5, least: { [encOf(dark).enemies[0]!.uid]: encOf(dark).enemies[0]!.hp } });
    expect(rises(dark, 3)).toEqual([1, 3, 7]);
  });
});
