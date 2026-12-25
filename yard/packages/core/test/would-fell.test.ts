// Whether a hit of yours would fell an enemy (engine/damage.ts `wouldFell`), asked before it is dealt, for a module that has
// one answer the hit that ends it. On the contract's fixture: it says what the same hit then does, and changes nothing.

import { describe, expect, it } from "vitest";
import type { CardUid, EffectSource, EnemyUid, GameState } from "../src/index.ts";
import { caseId, cloneState, createLog, dealHit, encSim, newRun, seed, startEncounter, wouldFell } from "../src/index.ts";
import { fixture } from "../../sim/test/contract/fixture.ts";

type Enc = Extract<GameState["screen"], { screen: "encounter" }>["enc"];
const YOURS: EffectSource = { src: "card", card: 1 as CardUid, attack: true };

/** A fight on the fixture with its first enemy and you as `change` leaves them. */
function opened(change: (enc: Enc, foe: Enc["enemies"][number]) => void): { readonly sim: () => ReturnType<typeof encSim>; readonly foe: EnemyUid; readonly most: number } {
  const s: GameState = { ...cloneState(newRun(fixture, { seed: seed(3), difficulty: "regular" })), screen: { screen: "board" } };
  startEncounter({ game: fixture, state: s, log: createLog(false) }, { caseId: caseId("scaffold_flags"), soured: false, street: null });
  if (s.screen.screen !== "encounter") throw new Error("no fight");
  const foe = s.screen.enc.enemies[0]!;
  change(s.screen.enc, foe);
  return { sim: () => encSim({ game: fixture, state: cloneState(s), log: createLog(false) }), foe: foe.uid, most: foe.hp + foe.block + 3 };
}

describe("whether a hit would fell an enemy", () => {
  it("is what the hit then does, past its Block, with the statuses of both, and for no more than it may land for", () => {
    const met = new Set<string>();
    const cases: Readonly<Record<string, Parameters<typeof opened>[0]>> = {
      plain: () => {},
      "behind Block": (_, foe) => void (foe.block = 4),
      Exposed: (_, foe) => void (foe.statuses.exposed = 2),
      "Shaken, with Grit": (enc) => void Object.assign(enc.player.statuses, { shaken: 1, grit: 3 }),
    };
    for (const [name, change] of Object.entries(cases)) {
      const { sim, foe, most } = opened(change);
      for (const attack of [true, false])
        for (const limit of [Infinity, 5])
          for (let base = 0; base <= most; base++) {
            const es = sim();
            const before = JSON.stringify(es.state);
            const said = wouldFell(es, YOURS, foe, base, attack, limit);
            expect(JSON.stringify(es.state)).toBe(before);
            dealHit(es, YOURS, { unit: "player" }, { unit: "enemy", uid: foe }, base, attack, [], limit);
            const fell = !es.enc.enemies.some((e) => e.uid === foe && e.hp > 0);
            expect(`${name}, ${base} ${attack ? "an attack" : "no attack"}, at most ${limit}: ${said}`).toBe(`${name}, ${base} ${attack ? "an attack" : "no attack"}, at most ${limit}: ${fell}`);
            met.add(`${limit} ${fell}`);
          }
    }
    expect([...met].sort()).toEqual(["5 false", "Infinity false", "Infinity true"]);
  });

  it("is no for one that has fallen", () => {
    const { sim } = opened(() => {});
    expect(wouldFell(sim(), YOURS, 999 as EnemyUid, 1000, true)).toBe(false);
  });
});
