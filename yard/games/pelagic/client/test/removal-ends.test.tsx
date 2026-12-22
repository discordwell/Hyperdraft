// Ask beast T5-shop-remove-ends: taking a card out at the shop ended the visit with no word, where it left nothing to
// do (core run/fence.ts `leaveIfOneWay`). The cleaners' clean-out says "Ends your visit" exactly where the engine's
// step ends it.

import { describe, expect, it } from "vitest";
import type { FenceView, GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, legalActions, newRun, observe, seed, step } from "../../../../packages/core/src/index.ts";
import { renderState } from "../../../../harness/checks/page/sweep.tsx";
import { game } from "../../content/index.ts";
import { STOP } from "../../content/keys.ts";
import client from "../index.tsx";
import type { PgState } from "../shape.tsx";
import { removalEnds } from "../shop.tsx";


/** The client's state holding a pack's state (the engine's `pack.enter`: the draft proposed). */
function enter(s: GameState): PgState {
  const e = client.engine.pack?.enter;
  if (e === undefined) throw new Error("the engine enters no pack state");
  return e(s) as PgState;
}

/** A run of the first seed from `first` come to its map's first shop with catch to buy anything. */
function atShop(first: number): GameState {
  for (let n = first; n < first + 40; n++) {
    const s = cloneState(newRun(game, { seed: seed(n), difficulty: "regular" }));
    const map = s.run.map!;
    const to = map.stops.filter((x) => x.kind === STOP.shop).sort((a, b) => a.row - b.row)[0];
    const from = to === undefined ? undefined : map.stops.find((x) => x.to.includes(to.id));
    if (to === undefined || from === undefined) continue;
    Object.assign(map, { at: from.id, taken: [from.id] });
    Object.assign(s, { screen: { screen: "board" } });
    Object.assign(s.run, { day: from.row + 2, gold: 1000 });
    const go = legalActions(game, s).find((l) => l.action.t === "travel" && l.action.stop === to.id);
    const r = go === undefined ? null : step(game, s, go.action);
    if (r !== null && r.ok) return r.state;
  }
  throw new Error("no seed comes to a shop");
}

const withGold = (s: GameState, gold: number): GameState => ({ ...s, run: { ...s.run, gold } });
const fenceOf = (s: GameState): FenceView => {
  const o = observe(game, s);
  if (o.screen.view !== "fence") throw new Error("not at the cleaners");
  return o.screen;
};
const page = (s: GameState): string => renderState(client, enter(s), [1440, 900]);

/** Whether the engine's step taking card `uid` out leaves the cleaners. */
function leaves(s: GameState, uid: number): boolean {
  const l = legalActions(game, s).find((x) => x.action.t === "removeCard" && x.action.card === uid);
  if (l === undefined) throw new Error(`no removal of ${uid}`);
  const r = step(game, s, l.action);
  if (!r.ok) throw new Error("the removal was refused");
  return r.state.screen.screen !== "fence";
}

describe("a removal that ends the cleaners' visit", () => {
  it("is said exactly where the engine's step ends the visit", () => {
    const met = new Set<boolean>();
    for (const n of [1, 4, 7]) {
      const base = atShop(n);
      const f = fenceOf(base);
      const cheapest = Math.min(...f.cards.map((c) => c.price), ...f.relics.map((r) => r.price));
      for (const gold of [f.removalPrice, f.removalPrice + cheapest]) {
        const s = withGold(base, gold);
        const uids = legalActions(game, s).flatMap((l) => (l.action.t === "removeCard" ? [l.action.card as number] : []));
        expect(uids.length).toBeGreaterThan(0);
        const said = removalEnds(f, gold);
        for (const uid of uids) expect(said, `card ${uid} at ${gold} catch`).toBe(leaves(s, uid));
        expect(page(s).includes('data-removal-ends="true"'), `at ${gold} catch`).toBe(said);
        met.add(said);
      }
      expect(removalEnds({ ...f, removalUsed: true }, f.removalPrice)).toBe(false);
    }
    expect(met.size).toBe(2);
  });
});
