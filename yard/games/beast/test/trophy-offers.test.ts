// A trophy offered and left comes again only when the others are too few (core `Economy.leftLast`), and every choice and
// every shop still fills, however many a run has left (2026-12-22).

import { describe, expect, it } from "vitest";
import type { GameState, RelicId, RewardRoll } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, newRun, relicId, relicPool, rngKeys, rollFenceStock, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { ONE_HAND } from "../content/fights.ts";
import { game } from "../content/index.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";

const SEEDS = [1, 2, 3, 4];

/** Every choice of a run that leaves them all: `hard` Hard fights' and two bosses', in order; and the run after. */
function leavesAll(n: number, hard: number): { readonly offers: readonly (readonly RelicId[])[]; readonly state: GameState } {
  const later: RewardRoll[] = [
    ...Array.from({ length: hard }, (_, i): RewardRoll => ({ choice: "eliteRelic", key: rngKeys.relic(`hard-${i}` as Parameters<typeof rngKeys.relic>[0]) })),
    { choice: "bossRelic", key: rngKeys.bossRelics(1) },
    { choice: "bossRelic", key: rngKeys.bossRelics(2) },
    { choice: "card", key: rngKeys.relic("end" as Parameters<typeof rngKeys.relic>[0]), tier: "normal" },
  ];
  const start = cloneState(newRun(game, { seed: seed(n), difficulty: "hard" }));
  let state: GameState = { ...start, screen: { screen: "reward", queue: [{ choice: "eliteRelic", options: [] }], later, followUps: [], bossClosed: false } };
  const offers: (readonly RelicId[])[] = [];
  for (;;) {
    const r = step(game, state, { t: "leaveRelic" });
    if (!r.ok || r.state.screen.screen !== "reward") throw new Error("the rewards ended early");
    state = r.state;
    const open = r.state.screen.queue[0]!;
    if (open.choice !== "eliteRelic" && open.choice !== "bossRelic") return { offers, state };
    offers.push(open.options);
  }
}

describe("a trophy offered and left", () => {
  it("is offered no more while there are others, at more Hard fights than a run has, and each choice is whole", () => {
    for (const n of SEEDS) {
      const { offers } = leavesAll(n, 12);
      expect(offers.map((o) => o.length), `seed ${n}`).toEqual([...Array<number>(12).fill(2), 3, 3]);
      expect(new Set(offers.flat()).size, `seed ${n}`).toBe(12 * 2 + 3 + 3);
    }
  });

  it("comes again once every other has been left, so a choice is never short, but for one that is an SCP (2026-12-25, once.test.ts)", () => {
    const { offers, state } = leavesAll(1, 40);
    expect(offers.slice(0, 40).every((o) => o.length === 2)).toBe(true);
    const again = offers.slice(0, 40).flat().filter((r) => game.content.relics[r]!.is === undefined);
    expect(new Set(again)).toEqual(new Set(relicPool(game, state.run, ["common", "uncommon", "rare"])));
  });

  it("is on no sign of a room one hand long either", () => {
    const shown = (id: (typeof ONE_HAND)[number][number], left: readonly RelicId[]): readonly RelicId[] => {
      const state = cloneState(newRun(game, { seed: seed(1), difficulty: "hard" }));
      const { act } = game.content.cases[id]!;
      Object.assign(state.run, { act, leftBehind: { cards: [], relics: left } });
      const sim = { game, state, log: createLog(false) };
      startEncounter(sim, { caseId: id, soured: false, street: { act, day: 1 } });
      return (encSim(sim).enc.mech![CAGE] as unknown as CageState).oneHand!.trophies.flat().map((r) => relicId(r));
    };
    for (const id of ONE_HAND.flat()) {
      const first = shown(id, []);
      const next = shown(id, first);
      expect(next, id).toHaveLength(first.length);
      expect(next.filter((r) => first.includes(r)), id).toEqual([]);
    }
  });

  it("leaves the Shop full: three trophies, whatever was left", () => {
    for (const n of SEEDS) expect(rollFenceStock(game, leavesAll(n, 40).state.run).relics, `seed ${n}`).toHaveLength(3);
  });
});
