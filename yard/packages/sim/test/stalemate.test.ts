// Fights that end: lint 1's Tier 0 check (bible part 1 section 5; encounter
// v2 3.4) and the fights that cannot end (the fire census,
// notes/integrate-4a.notes.md).
//
// Lint 1's Tier 0 bots play every Act 1 case with every Tier 0 invariant
// checked on each step: a bot that only spends closes every case or dies
// within 40 turns, and a bot that only attacks passes every ordinary case
// with enemies (rule 181). Nothing counts turns toward a penalty any more
// (the owner, 2026-12-04: "I don't want a timer."), so these are what end a
// fight: the case's symbols and the Floor, the waves running out, and the
// enemies' hits.
//
// A random deck that can neither close its case nor lose was ended by rule
// 159, late Stalling, until encounter v2 deleted it with Heat (2026-12-04).
// The model's replacements are an elite or boss that grows (its lint 17) and
// waves that run out. Each seed is written as the check it must pass, and
// those still open are marked as failing (it.fails): when a later step ends
// them, the mark comes off. Step A2's waves ended the Night Shift seed: the
// deck cannot spend, but it kills the coal cellar's rats, the cleared room
// brings the last wave, and clearing it again passes the case by fighting
// (rule 181) on turn 6. The three still open stall a step the deck cannot
// fill, at full or steady HP (A5's reading, 2026-12-04): the Sorkin's Vault
// deck has no Attack for Defeat the Ragman and blocks him through 219 Grit
// with Talk Him Down; the Cable Street deck has none for the Professor; and
// the Roofs' random deck never puts the last page together while one Debtor
// comes back each time the room is cleared (rule 182).

import { describe, expect, it } from "vitest";
import type { CardId, GameState, LegalAction } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Policy } from "../src/index.ts";
import { encounterState, greedyPolicy, playEncounter, rand, randomEncounterSetup, randomPolicy } from "../src/index.ts";

/**
 * Encounter seeds as the census numbers them (7_000_003 on, greedy) and as
 * `pnpm sim` numbers them (1_000_003 on, random), each set up and played as
 * that tool plays it. A seed is a stalemate when the fight is still going
 * after 3000 actions.
 */
const STALEMATES: readonly { readonly seed: number; readonly policy: Policy; readonly what: string; readonly open: boolean }[] = [
  { seed: 7_003_430, policy: greedyPolicy, what: "two Night Shifts leave no spends against the coal cellar's rats", open: false },
  { seed: 7_000_651, policy: greedyPolicy, what: "a deck with no Attack card against the Defeat step of Sorkin's Vault", open: true },
  { seed: 7_000_858, policy: greedyPolicy, what: "a deck with no Attack card against the Defeat step on Cable Street", open: true },
  // Ended by ruling 10's held symbols (rule 28, 2026-12-04): what the open beat cannot take waits for the last page, which is
  // cracked on turn 23.
  { seed: 1_000_775, policy: randomPolicy, what: "a random deck that cannot finish the Roofs (found by pnpm sim after Stalling went)", open: false },
  // Found by the check's fire census (core2-check.md): a case with no enemies has no room to clear, and with Night Shift
  // and Rainy Day Fund in play the spend limit is 0 or 1, never the two cards the Floor needs, so a deck that cannot fill
  // a step and whose Block covers the room's damage sits there forever.
  { seed: 7_000_974, policy: randomPolicy, what: "spend limit 0 and Block enough for the cold water: A Truck Off Pier Nine, its belt with no lens or lips in the deck", open: true },
  { seed: 7_000_974, policy: greedyPolicy, what: "the same deck under the greedy policy: A Truck Off Pier Nine untouched", open: true },
  { seed: 7_001_235, policy: greedyPolicy, what: "spend limit 1 and Block enough for the fire: Smoke Over Tar Street stops at its door", open: true },
];

function play(seed: number, policy: Policy) {
  const r = rand(seed);
  const setup = randomEncounterSetup(noir, r);
  return playEncounter(noir, encounterState(noir, setup, seed), r, { cap: 3000, deep: false, policy });
}

describe("a fight that can neither be closed nor lost still ends (open since Stalling went, 2026-12-04)", () => {
  for (const { seed, policy, what, open } of STALEMATES) {
    (open ? it.fails : it)(`seed ${seed}: ${what}`, () => {
      expect(play(seed, policy).outcome).not.toBe("capped");
    });
  }
});

// ---------------------------------------------------------------------------
// Lint 1's Tier 0 bots

/** Plays no card; ends each turn spending as many cards as it may, the leftmost first. */
const spendOnly: Policy = (_r, legal) => {
  const ends = legal.filter((l): l is LegalAction & { action: { t: "endTurn" } } => l.action.t === "endTurn" && !l.action.optionalFirst);
  const most = Math.max(...ends.map((l) => l.action.spend.length));
  const pick = ends.filter((l) => l.action.spend.length === most).sort((a, b) => a.action.spend.join().localeCompare(b.action.spend.join()))[0];
  if (pick === undefined) throw new Error("no end of turn is legal");
  return pick;
};

/** Plays every Attack it can, each at the enemy with the least HP and Block left; spends nothing. */
const attackOnly: Policy = (_r, legal, state: GameState) => {
  const enc = state.screen.screen === "encounter" ? state.screen.enc : null;
  const plays = legal.filter((l) => l.action.t === "play" && l.action.target !== null);
  const weakest = [...(enc?.enemies ?? [])].sort((a, b) => a.hp + a.block - (b.hp + b.block));
  for (const e of weakest) {
    const p = plays.find((l) => l.action.t === "play" && l.action.target === e.uid);
    if (p !== undefined) return p;
  }
  const end = legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 0 && !l.action.optionalFirst);
  if (end === undefined) throw new Error("no end of turn is legal");
  return end;
};

const SEEDS = [1, 2, 3, 4, 5];
const act1 = Object.values(noir.content.cases).filter((c) => c.act === 1);

/** Plays `policy` with `deck` until the encounter ends (or 4000 actions): its result, how it ended, and the turns ended before it did. */
function tier0(caseId: (typeof act1)[number]["id"], deck: readonly { card: CardId; upgraded: boolean }[], policy: Policy, sd: number) {
  let ended = 0;
  const counting: Policy = (r, legal, state, game) => {
    const pick = policy(r, legal, state, game);
    if (pick.action.t === "endTurn") ended++;
    return pick;
  };
  const start = encounterState(noir, { caseId, difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, sd * 7919 + 3);
  const out = playEncounter(noir, start, rand(sd), { cap: 4000, deep: false, policy: counting });
  return { outcome: out.outcome, way: out.final.run.lastEncounter?.way ?? null, ended };
}

describe("lint 1, Tier 0: a bot that only spends closes every case or dies within 40 turns", () => {
  const starter = noir.content.starterDeck.map((card) => ({ card, upgraded: false }));
  it.each(act1.map((c) => [c.name, c.id] as const))("%s", (_name, id) => {
    for (const sd of SEEDS) {
      const r = tier0(id, starter, spendOnly, sd);
      expect(r.outcome, `seed ${sd}`).not.toBe("capped");
      expect(r.ended, `seed ${sd}`).toBeLessThanOrEqual(40);
    }
  });
});

describe("lint 1, Tier 0: a bot that only attacks passes every ordinary case with enemies (rule 181)", () => {
  // Ten upgraded Jabs: 9 damage each, three a turn, and no Block.
  const jabs = Array.from({ length: 10 }, () => ({ card: "jab" as CardId, upgraded: true }));
  const ordinary = act1.filter((c) => c.tier === "normal" && c.enemies.length > 0);
  it.each(ordinary.map((c) => [c.name, c.id] as const))("%s", (_name, id) => {
    for (const sd of SEEDS) expect(tier0(id, jabs, attackOnly, sd), `seed ${sd}`).toMatchObject({ outcome: "victory", way: "passed" });
  });
});
