// The probe pack's own test (T4 unit pack; it replaces the scaffold's): what the pack holds, and whole runs played in
// the text game through its own path: the screen as text, the actions as a person types them (a listed number, or a
// row typed as its key), and what happened, until the run is over: one run on each difficulty. The soak
// (game.soak.test.ts) plays whole runs by the sim's players.

import { describe, expect, it } from "vitest";
import type { Difficulty, Game, RngKey } from "../../../packages/core/src/index.ts";
import { cloneState, foundTier, legalAction, newRun, rollCardOffer, seed, step } from "../../../packages/core/src/index.ts";
import { PREFIX, game } from "../content/index.ts";
import { OPENING, OPENING_DRAW, PARTNERS } from "../content/seeds.ts";
import { forgeMenu } from "../mechanics/course/forge.ts";
import { kindId } from "../mechanics/course/kinds.ts";

// Regression (2026-12-23): a card and a foe were both called Standing Stone, side by side on three pages of the wiki.
it("no foe is called what a card or a keepsake is", () => {
  const held = new Set([...Object.values(game.content.cards), ...Object.values(game.content.relics)].map((d) => d.name));
  expect(Object.values(game.content.enemies).map((e) => e.name).filter((n) => held.has(n))).toEqual([]);
});

describe("the probe pack", () => {

  // Regression (T4 r2 verifier, break H6): the forge raises only a card the course lays, never the Hard deck's Rubble.
  it("promise 23: the forge never offers to raise Rubble, the junk a Hard run carries", () => {
    const r = newRun(game, { seed: seed(2), difficulty: "hard" }).run;
    const rubble = Object.values(r.deck).filter((c) => c.card === `${PREFIX}rubble`).map((c) => `raise:${c.uid}`);
    expect(rubble.length).toBeGreaterThan(0);
    const offered = forgeMenu(game, r, { ore: { 4: 99 } }).map((o) => o.payload);
    expect(offered.length).toBeGreaterThan(0);
    expect(offered.filter((p) => rubble.includes(p))).toEqual([]);
  });
});

// T4 round 4 (T3 rounds 5 and 6 with LN92; synthesis 16.0 items 9 and 14, 16.2 promises 31, 33 and 34): the first
// morning's seeds as data, the two growing spikes offered again, and the whole-run reading that waits on T5.

/**
 * The rolls promise 33 reads on each difficulty: over a thousand, the count 16.0 item 14 names (LN92 (1) turned its
 * reading: both are offered).
 */
const OFFER_ROLLS = 1200;
const OFFER_TIERS = ["normal", "elite", "boss"] as const;

/**
 * Promise 33's offer, as a function of the game: how often each card is offered over `OFFER_ROLLS` reward rolls on a
 * difficulty, a third each at a fight's, an elite's and a boss's tier, on one run's state, as a fight's close rolls them.
 */
function offered(g: Game, difficulty: Difficulty): ReadonlyMap<string, number> {
  const run = cloneState(newRun(g, { seed: seed(33), difficulty })).run;
  const seen = new Map<string, number>();
  for (let i = 0; i < OFFER_ROLLS; i++)
    for (const o of rollCardOffer(g, run, `offer/promise33-${difficulty}-${i}` as RngKey, OFFER_TIERS[i % OFFER_TIERS.length]!)) seen.set(o.card, (seen.get(o.card) ?? 0) + 1);
  return seen;
}

describe("the roads' seeds and the growing spikes' offer (T4 round 4; T3 rounds 5 and 6, LN92)", () => {

  // LN122 (2026-12-12, the maintainer): "The run opens on the first morning as the chassis's own first choice". A3 r2
  // (LN334, LN362): Keld lays out three of the six roads' scalers, drawn by the run's key.
  it("promise 31: the run opens on the first morning: Keld offers three of the six roads' scalers, drawn by the run, each with a card that feeds it, Wren takes one, and both its cards are in the deck at the first fight", () => {
    const shown = new Map<string, number>(OPENING.map((k) => [kindId(k), 0]));
    const pairs = new Set<string>();
    const RUNS = 60;
    for (let n = 0; n < RUNS; n++)
      for (const difficulty of ["regular", "hard"] as const) {
        const s = newRun(game, { seed: seed(31 + n), difficulty });
        if (s.screen.screen !== "reward" || s.screen.opening !== true) throw new Error("the run did not open on the first morning");
        const head = s.screen.queue[0]!;
        const options = head.choice === "card" ? head.options : [];
        const offered = options.map((o) => o.card);
        for (const o of options) pairs.add(`${o.card} ${o.partner!.card}`);
        // Three different cards of the list, in the list's order.
        expect(offered).toHaveLength(OPENING_DRAW);
        expect(new Set(offered).size).toBe(OPENING_DRAW);
        expect(offered).toEqual(OPENING.map(kindId).filter((c) => offered.includes(c)));
        if (difficulty === "hard") for (const c of offered) shown.set(c, (shown.get(c) ?? 0) + 1);
        if (n >= 3) continue;
        const card = offered[n % OPENING_DRAW]!;
        const l = legalAction(game, s, `takeCard:${card}`);
        if (l === null) throw new Error(`${card} cannot be taken`);
        const r = step(game, s, l.action);
        if (!r.ok) throw new Error(`${card} was not taken`);
        if (r.state.screen.screen !== "encounter") throw new Error(`the run did not go on to its first fight (${r.state.screen.screen})`);
        const enc = r.state.screen.enc;
        const pile = [...enc.piles.hand.map((h) => h.uid), ...enc.piles.window, ...enc.piles.unseen, ...enc.piles.discard];
        for (const got of [card, options[n % OPENING_DRAW]!.partner!.card]) {
          const held = pile.filter((uid) => r.state.run.deck[uid]!.card === got).map((uid) => r.state.run.deck[uid]!.tier);
          expect([got, difficulty, held]).toEqual([got, difficulty, [foundTier(game)]]);
        }
      }
    // Every scaler opens with each of its three partners in some run: eighteen mornings (2026-12-22).
    expect([...pairs].sort()).toEqual(OPENING.flatMap((k) => PARTNERS[k]!.map((p) => `${kindId(k)} ${kindId(p.card)}`)).sort());
    // Every scaler opens some runs, and none opens every run (LN334: no card a player counts on).
    for (const [c, k] of shown) expect([c, k > 0, k < RUNS]).toEqual([c, true, true]);
  });

  it.todo("promise 34: a road is built during the run: for each road, a deck that takes rewards other than copies of its own kind wins more Hard runs than its first-morning card with no reward taken (LN84), and no test fails a road because more copies of its own kind do not lift it (LN75). A whole-run reading and no unit test. T5 r8 read it on LN109's starter (the run's results/T5/r8/p1/fixer.md): it holds for the cairn road (0% alone, 81.5% with two Cairns) and the mason (0%, 80.0% with two walls), and not for the smith, which wins 97.5% with the forge alone and less with any card taken");
});
