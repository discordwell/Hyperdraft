// A trophy offered and left comes again only when the others are too few (core `Economy.leftLast`), and every choice and
// every shop still fills, however many a run has left (2026-12-22).

import { describe, expect, it } from "vitest";
import type { GameState, RelicId, RewardRoll } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, newRun, relicId, relicPool, rngKeys, rollFenceStock, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { ONE_HAND } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { trophyId } from "../content/keys.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import { WAITS_FOR, makersFor } from "../mechanics/cage/offers.ts";
import type { CageState, TrophyKey } from "../mechanics/types.ts";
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

  it("comes again once every other has been left, so a choice is never short", () => {
    const { offers, state } = leavesAll(1, 40);
    expect(offers.slice(0, 40).every((o) => o.length === 2)).toBe(true);
    expect(new Set(offers.slice(0, 40).flat())).toEqual(new Set(relicPool(game, state.run, ["common", "uncommon", "rare"])));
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

  it("leaves Nan's shop full: three trophies, whatever was left", () => {
    for (const n of SEEDS) expect(rollFenceStock(game, leavesAll(n, 40).state.run).relics, `seed ${n}`).toHaveLength(3);
  });
});

// 2026-12-22: Velvet Rope, Collector's Shelf and The Seeker's Lamp came to runs that held nothing they act on, and most
// never would. 2026-12-23: so did Night-Vision Camera, Gaffer Tape and Foam Finger, "both dead when offered".
describe("a trophy that acts on one thing the starting deck has none of", () => {
  const RARITIES = ["common", "uncommon", "rare", "boss"] as const;
  const offered = (deck: readonly string[], relics: readonly string[] = []): ReadonlySet<string> => {
    const { run } = cloneState(newRun(game, { seed: seed(1), difficulty: "hard" }));
    run.relics.push(...relics.map((r) => relicId(r)));
    const like = Object.values(run.deck)[0]!;
    deck.forEach((card, i) => Object.assign(run.deck, { [`own-${i}`]: { ...like, uid: `own-${i}`, card } }));
    return new Set(RARITIES.flatMap((r) => relicPool(game, run, [r])));
  };

  it("comes only to a run that holds a card or a trophy that makes it, and every other trophy to any run", () => {
    const waiting = Object.keys(WAITS_FOR).map((k) => trophyId(k as TrophyKey));
    const bare = offered([]);
    expect(Object.keys(game.content.relics).filter((r) => !bare.has(r)).sort()).toEqual([...waiting].sort());
    for (const relic of waiting) {
      const { cards, relics } = makersFor(game, relic)!;
      expect(cards.length, relic).toBeGreaterThan(1);
      for (const c of cards) expect(offered([c]).has(relic), `${relic} with ${c}`).toBe(true);
      for (const r of relics) expect(offered([], [r]).has(relic), `${relic} with ${r}`).toBe(true);
    }
    // What brings one brings no trophy that waits for another; and what only doubles the thing does not bring it.
    expect(offered([kindId("peekaboo")]).has(trophyId("velvet_rope"))).toBe(false);
    expect(offered([kindId("go_viral")]).has(trophyId("foam_finger"))).toBe(false);
  });
});
