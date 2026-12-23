// T5 r4 p0: the gate's fights.every-fight-ends (LN154) and band content.dud-census. The first-time player's thin decks
// lost the Pay Wagon three times with a count coming back every round (seeds 1000087, 1000129 and 1000108).
// T4 round 4 (unit forks) carries every class on the pack as it stands, an empty turn ended by staying on (payload
// `ride`); the census's routes are the new pool's (players/census.ts); the soft-lock reading keeps its finding and drops
// round 2's claim that two of the seeds are won from their second turn, which read that build's foes.

import { describe, expect, it } from "vitest";
import { firstTimerTraps, makeBot, parseFlags, widerSpec } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS, card } from "../content/keys.ts";
import { lineDataOf } from "../mechanics/line/cards.ts";
import type { Kind, ReaderCount } from "../mechanics/types.ts";
import { censusRoutes } from "../players/census.ts";

describe("band content.dud-census: every reader is read in a route deck that feeds its count", () => {
  /** The kind a count of the bar is fed by, or null for a count the run feeds (blessings, debts, rides paid). Lean On It's Block is the grind tricks' (T4 r4 fixer). */
  const FED_BY: Readonly<Record<ReaderCount, Kind | null>> = { otherSpins: "spin", otherGrinds: "grind", otherFlips: "flip", handsWithGrip: "hands", kinds: null, ridden: null, grindBlock: "grind", blessings: null, debtsLetGo: null };

  it("each card with a reader is held by some census route", () => {
    const readers = CARD_KEYS.filter((k) => lineDataOf(k)?.reader !== undefined);
    expect(readers.length).toBeGreaterThan(0);
    const held = new Set(censusRoutes.flatMap((r) => r.cards));
    expect(readers.filter((k) => !held.has(card(k)))).toEqual([]);
  });

  it("a reader of a kind on the bar is read in a route whose other cards print that kind, two of them at least", () => {
    for (const k of CARD_KEYS) {
      const reader = lineDataOf(k)?.reader;
      const kind = reader === undefined ? null : FED_BY[reader.count];
      if (kind === null) continue;
      const fed = censusRoutes.some((r) => r.cards.includes(card(k)) && r.cards.filter((c) => c !== card(k) && (lineDataOf(c as CardKey)?.symbols[0][kind] ?? 0) > 0).length >= 2);
      expect(fed, k).toBe(true);
    }
  });
});

describe("the first-time player's Pay Wagon fights the gate read as soft locks", () => {
  // The gate's measuring player (fights.every-fight-ends: the ladder's search rung) and one five times as wide.
  const spec = parseFlags(["--game", "only-skating", "--bot", "p4", "--policy", "prior", "--la-kinds", "hub", "--la-beam", "4", "--la-samples", "2", "--la-horizon", "0", "--probes", "1", "--distinct", "1", "--hard"]).spec;

  it("seeds 1000087, 1000108 and 1000129: no fight it loses is one no play wins from", () => {
    const r = firstTimerTraps(game, makeBot(game, { bot: "first" }), makeBot(game, spec), makeBot(game, widerSpec(spec, 5)), [1000087, 1000108, 1000129], "hard", 100, 5);
    expect(r.traps.filter((t) => t.fault === "soft-lock").map((t) => t.says)).toEqual([]);
  });
});
