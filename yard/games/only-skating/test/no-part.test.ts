// Who is no part of the place: a debt's Bailiff stands in it, and much of what a place does it does only to its own
// (mechanics/line/spot-verbs.ts `theirs`, a row's `passes`). Regression (2026-12-24, somebody new in the asks' rooms): one
// stood in Next in Line as if he were in the line and hit all the same, and another stayed in the flooded Ditch, and nothing on
// either had said so.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { FIGHTS } from "../content/keys.ts";
import { NO_PART } from "../mechanics/line/spot-verbs.ts";
import { rowOf } from "../mechanics/line/spots.ts";
import type { DebtRun } from "../mechanics/types.ts";
import { debtIn, edit, endTurn, lineIn, play, read } from "./helpers/fight.ts";
import { lineFor, spotFight, standing, tricksFor, unhurt } from "./helpers/spots.ts";

/** She owes for one blessing, so its Bailiff is there from her first turn. */
const owes = (r: DebtRun): DebtRun => ({ ...r, blessings: [{ id: "regrowth", god: "grind", act: 1, debt: 1 }], owed: [{ id: 1, god: "grind", blessing: "regrowth", act: 1, from: "stash" }], nextId: 2 });
/** The fight with him in it, past the turn in which he only comes in. */
const withHim = (key: string): GameState => edit(game, unhurt(spotFight(key, { debt: owes })), (es) => {
  for (const e of es.enc.enemies) e.justIn = false;
  es.enc.player.block = 0;
});
const him = (s: GameState): number => debtIn(game, s).standing[0]!.uid;
const others = (s: GameState): number[] => standing(s).map((e) => e.uid).filter((uid) => uid !== him(s));
const traitsOf = (s: GameState, uid: number): readonly { readonly id: string; readonly says: string }[] => {
  const page = observe(game, s).screen;
  return page.view === "encounter" ? (page.enemies.find((e) => (e.uid as number) === uid)?.traits ?? []) : [];
};
const hpOf = (s: GameState, uid: number): number | undefined => standing(s).find((e) => e.uid === uid)?.hp;
/** The health this end of the turn costs her, with nobody closing in. */
const costs = (s: GameState, end: string): number => s.run.hp - endTurn(game, s, end).state.run.hp;
/** The same with his own move taken from him: what is over is his. */
const without = (s: GameState): GameState => edit(game, s, (es) => void (es.enc.enemies.find((e) => (e.uid as number) === him(s))!.justIn = true));

const ROOMS = Object.keys(FIGHTS).flatMap((key) => {
  const passes = rowOf(key)?.passes;
  return passes === undefined ? [] : [[key, passes] as const];
});

describe("a debt's Bailiff where the place's rule passes him over", () => {
  it.each(ROOMS)("%s: his sign says so in one short sentence, and nobody else's does", (key, passes) => {
    const s = withHim(key);
    expect(traitsOf(s, him(s)).filter((t) => t.id === NO_PART).map((t) => t.says)).toEqual([passes]);
    expect(others(s).flatMap((uid) => traitsOf(s, uid)).filter((t) => t.id === NO_PART)).toEqual([]);
    expect(passes.length).toBeLessThanOrEqual(75);
    expect(passes).toMatch(/^[^.]+\.$/);
  });

  // What each sentence says is what is so.
  it("hits her in Next in Line, on the Stair, in the dark, at More Attendants and in a Bailiffs' own room, where the others don't", () => {
    for (const key of ["a3-next", "a1-first-boots", "a1-curfew", "a3-seen", "a3-early"]) {
      const s = lineFor(withHim(key), 10);
      expect(costs(s, "ride") - costs(without(s), "ride"), key).toBeGreaterThan(0);
    }
  });
  it("is still there after the flood, dry", () => {
    const s = lineFor(withHim("a3-ditch"), 900), [first] = others(s), after = endTurn(game, s, `land:${first}`).state;
    expect(hpOf(after, him(s))).toBe(hpOf(s, him(s)));
    expect(others(after).filter((uid) => others(s).includes(uid))).toEqual([]);
  });
  it("is missed by the tram and by the pot", () => {
    const missed = (s: GameState, after: GameState): void => {
      expect(hpOf(after, him(s))).toBe(hpOf(s, him(s)));
      for (const uid of others(s)) expect(hpOf(after, uid) ?? 0).toBeLessThan(hpOf(s, uid)!);
    };
    const tram = edit(game, withHim("a1-again"), (es) => void (es.enc.turn = 2));
    missed(tram, endTurn(game, tram, "ride").state);
    const pot = edit(game, withHim("a2-gravy"), (es) => void (lineIn(game, es.state).spot.trick!.n = 7));
    missed(pot, play(game, pot, read(game, pot).enc.piles.hand[0]!.uid as number).state);
  });
  it("is no part of the Play and pays nothing at the sale, and is not the one left in A Long Way for a Bag", () => {
    const acts = tricksFor(withHim("a3-first-play"), [[1, "spin"], [1, "grind"], [1, "flip"]]), over = endTurn(game, acts, `land:${others(acts)[0]}`).state;
    expect([hpOf(over, him(acts)) !== undefined, hpOf(over, others(acts)[1]!)]).toEqual([true, undefined]);
    const sale = lineFor(withHim("a3-bids"), 1), sold = endTurn(game, sale, `land:${him(sale)}`).state;
    expect([others(sold).length, sold.run.gold, lineIn(game, sold).spot.trick?.state]).toEqual([2, sale.run.gold, "gone"]);
    const lost = withHim("a3-lost"), one = edit(game, lost, (es) => void es.enc.enemies.splice(0, es.enc.enemies.length, ...es.enc.enemies.filter((e) => [others(lost)[0], him(lost)].includes(e.uid as number))));
    expect(read(game, one).enc.enemies).toHaveLength(2);
    expect(endTurn(game, one, "ride").state.screen.screen).not.toBe("encounter");
  });
});
