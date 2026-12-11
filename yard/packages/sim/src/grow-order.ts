// Growth in every order (docs/yard/harness/X4-contract.md "Growth in every order"; yard/notes/delve-why/WHY.md ask 1;
// ledger LN90). The turn search grows the defining module's payloads under a beam (turn-search.ts growUnderBeam): each
// round it keeps the best few and grows only those. A module whose `grow` adds a card in one place only (after the
// cards laid, or before them) reaches a payload only through the prefixes of that order, so when a pair of cards is
// worth something only together, the beam prunes the half that is worth nothing alone and the pair is never laid. The
// second game's course grew its row rightward: the Cairn, which lifts the cards laid after it, was worth nothing alone
// and stayed in hand (WHY.md: the strong player won 61.0% of Hard runs so, 88.5% growing by insertion).
//
// The check plants the two ways a pair's worth is joint, on a real fight state, and runs the search's own beam on a
// planted leaf. For each ordered pair the module can lay (A before B):
//
// - set-up first: A alone is worth nothing, B alone pays, A before B pays more. The beam keeps only B's payloads, so
//   the pair is found only if growth adds A before B.
// - pay-off second: B alone is worth nothing, A alone pays, A before B pays more. The beam keeps only A's payloads, so
//   the pair is found only if growth adds B after A.
//
// A module that grows by insertion (a card added in every place: before, between and after the cards in the payload)
// passes both; one that grows in one order fails one of them.

import type { CardUid, Difficulty, Game, GameState, MechFault } from "@yard/core";
import { defOf, payloadsOf } from "@yard/core";
import { encounterState } from "./bot.ts";
import { simIn } from "./model.ts";
import { growUnderBeam } from "./turn-search.ts";

/** Which half of the pair the plant leaves worth nothing alone. */
export type PlantedHalf = "set-up first" | "pay-off second";

/** A planted pair the search did not lay: A before B, with the half that was worth nothing alone. */
export type SetupMiss = {
  readonly half: PlantedHalf;
  readonly first: CardUid;
  readonly second: CardUid;
  /** A payload the module can lay that holds the pair, first before second: the pair is legal. */
  readonly payload: string;
};

/**
 * The planted pairs the module's search misses on one fight state, with the player to act and nothing pending. Empty
 * for a module with no `grow` (every payload is a seed, and every seed is scored), and on a state whose hand lays no
 * two cards together.
 */
export function setupMisses(game: Game, state: GameState): SetupMiss[] {
  const es = simIn(game, state);
  const payloads = payloadsOf(game);
  const { search, cards } = payloads;
  if (search.grow === undefined) return [];
  const seeds = search.seeds(es, false);
  const singles = new Map<CardUid, number>();
  for (const s of seeds) {
    const cs = cards(s);
    if (cs.length === 1) singles.set(cs[0]!, (singles.get(cs[0]!) ?? 0) + 1);
  }
  // Every ordered pair the module can lay, by any order of growth: a two-card payload grown from a seed, or a seed.
  const pairs = new Map<string, SetupMiss>();
  const note = (p: string) => {
    const cs = cards(p);
    if (cs.length !== 2 || cs[0] === cs[1]) return;
    const key = `${cs[0]}>${cs[1]}`;
    if (!pairs.has(key)) pairs.set(key, { half: "set-up first", first: cs[0]!, second: cs[1]!, payload: p });
  };
  for (const s of seeds) {
    note(s);
    if (cards(s).length === 1) for (const g of search.grow(es, s)) note(g);
  }
  const misses: SetupMiss[] = [];
  for (const pair of pairs.values()) {
    for (const half of ["set-up first", "pay-off second"] as const) {
      // The card that pays alone, whose payloads the beam keeps, and the one worth nothing alone.
      const pays = half === "set-up first" ? pair.second : pair.first;
      const beam = singles.get(pays) ?? 0;
      if (beam === 0) continue;
      const leaf = (p: string): number => {
        const cs = cards(p);
        const a = cs.indexOf(pair.first);
        const b = cs.indexOf(pair.second);
        if (a >= 0 && b >= 0 && a < b) return 2;
        return cs.includes(pays) ? 1 : 0;
      };
      const best = growUnderBeam(es, search, false, beam, leaf, (s) => s.value >= 2);
      if (best === null || best.value < 2) misses.push({ ...pair, half });
    }
  }
  return misses;
}

/**
 * Fight states to read the growth on: each case's first turn, on `shuffles` shuffles, with the starter, and again with
 * one of every card a reward can offer (so cards the starter does not hold meet in a hand).
 */
export function growthProbeStates(game: Game, shuffles = 3, difficulty: Difficulty = "regular"): GameState[] {
  const { content } = game;
  const tier = content.tuning.starterTier ?? 0;
  const starter = content.starterDeck.map((card) => ({ card, upgraded: false, tier }));
  const pool = Object.values(content.cards)
    .filter((c) => c.type !== "junk")
    .map((c) => ({ card: c.id, upgraded: false, tier }));
  const out: GameState[] = [];
  for (const deck of [starter, pool])
    for (const caseId of Object.keys(content.cases))
      for (let k = 0; k < shuffles; k++) {
        const s = encounterState(game, { caseId: caseId as never, difficulty, soured: false, deck, relics: [], flags: [], hp: content.economy.maxHp }, 9_100_000 + 1000 * k + out.length);
        if (s.screen.screen === "encounter" && s.screen.enc.outcome === null && s.screen.enc.pending === null) out.push(s);
      }
  return out;
}

/**
 * The growth contract's faults on the given fight states (`growthProbeStates` when none are given): at most one for
 * each planted half, with how many pairs of cards missed it and the first few by name, worded for the module's author.
 */
export function growthOrderFaults(game: Game, states: readonly GameState[] = growthProbeStates(game)): MechFault[] {
  const m = game.rules.mechanics.defining;
  if (m.endTurn?.search.grow === undefined) return [];
  const pairs = new Map<PlantedHalf, string[]>();
  for (const state of states) {
    for (const miss of setupMisses(game, state)) {
      const name = (uid: CardUid) => defOf(game, state.run, uid).name;
      const pair = `${name(miss.first)} before ${name(miss.second)}`;
      const seen = pairs.get(miss.half) ?? [];
      if (!seen.includes(pair)) seen.push(pair);
      pairs.set(miss.half, seen);
    }
  }
  const out: MechFault[] = [];
  for (const [half, seen] of pairs) {
    const shown = seen.slice(0, 3).join("; ");
    const more = seen.length > 3 ? ` and ${seen.length - 3} more` : "";
    const what =
      half === "set-up first"
        ? "`grow` adds no card before the cards a payload holds, so a card worth nothing until a card is laid after it (a set-up) is never laid before that card once the beam has dropped it"
        : "`grow` adds no card after the cards a payload holds, so a card worth nothing until it is laid after another (a pay-off) is never laid after that card once the beam has dropped it";
    out.push({
      code: "search.one-order",
      path: "rules.mechanics.defining.endTurn.search.grow",
      message: `${m.id}'s search grows a payload in one order: ${what}. Planted on the game's own fights, ${seen.length} pairs were missed (${shown}${more}). Grow a payload by adding each card in every place it can go, before, between and after the cards in it (X4-contract.md, "Growth in every order").`,
    });
  }
  return out;
}
