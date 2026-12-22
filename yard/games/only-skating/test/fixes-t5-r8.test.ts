// T5 r8 p0 fixer (2026-12-21): regression tests for the gate's fights.every-fight-ends (LN154, B5.29-fights-end). Each
// fails without its fix.
//
// The gate read the first-time player's lost Walking Cathedral (seed 1000101 then) as a soft lock: "Hands, which the player
// raised every turn (to 1), was back where it started by the next turn". The strongest player landed every turn, and
// every other turn the Cathedral's Stained Glass laid 10 Block, which took a landing of one Hands trick whole. The
// landing empties the bar with the line (state.ts `freshLine`), so the kind was back at none by rule, not by anything a
// foe did to her. The four kinds now state `empties: "turn-end"` (line/counts.ts `kindCount`), as the line does.
//
// content.counts-explained (LN172) read sand as raised by nothing in 24 runs: only the lord throws it, and no plain run
// reached Act 3's boss. Sand now states the fight it stands in (core `CountDef.standsIn`), which the check lists apart.

import { describe, expect, it } from "vitest";
import type { Action, GameState } from "../../../packages/core/src/index.ts";
import { legalAction } from "../../../packages/core/src/index.ts";
import { firstTimerTraps, makeBot, parseFlags, playFightBy, stallWhy, widerSpec } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { lineCounts } from "../mechanics/line/counts.ts";
import { LINE } from "../mechanics/types.ts";
import { fightOf } from "./helpers/fight.ts";

/** The legal action of `key` in `s`, or null. */
const actionOf = (s: GameState, key: string): Action | null => legalAction(game, s, key)?.action ?? null;

describe("a landing that the foe's Block takes whole is not her work undone", () => {
  it("one Hands trick landed into Block every turn reads no count of the line as work undone", () => {
    // The Walking Cathedral, a deck of Nose Grabs: each turn she plays one and lands; the Cathedral holds Block enough
    // to take every landing whole, so the fight's progress never moves (the trap's turns behind Stained Glass).
    const start = fightOf(game, "a1_walker", Array.from({ length: 10 }, () => "nose_grab"), { hp: 400 });
    let turn = -1;
    const played = playFightBy(game, start, 6, (s) => {
      if (s.screen.screen !== "encounter") return null;
      const enc = s.screen.enc;
      if (enc.turn !== turn) {
        turn = enc.turn;
        const grab = enc.piles.hand.map((h) => h.uid as number).find((u) => actionOf(s, `play:${u}`) !== null);
        if (grab !== undefined) return actionOf(s, `play:${grab}`);
      }
      for (const e of enc.enemies) e.block = 999;
      return actionOf(s, "endTurn:land:1");
    });
    expect(played.log.length).toBeGreaterThanOrEqual(4);
    expect(stallWhy(played.log, 0).filter((w) => w.why === "work-undone")).toEqual([]);
  });
});

describe("the gate's first-time player, in the fights it loses", () => {
  // At 1004721 it loses the Unbending, which read as a soft lock with `empties` taken out of the four kinds, as the
  // Cathedral at 1000101 did before the player drafted by another table (2026-12-22). At the others it loses the Cathedral.
  const SEEDS = [1004721, 1000199, 1000290];
  // The gate's measuring player (fights.every-fight-ends: the ladder's search rung) and one five times as wide.
  const spec = parseFlags(["--game", "only-skating", "--bot", "p4", "--policy", "prior", "--la-kinds", "hub", "--la-beam", "4", "--la-samples", "2", "--la-horizon", "0", "--probes", "1", "--distinct", "1", "--max-steps", "50000", "--hard"]).spec;

  it("a landing spent by rule is not work undone: a fight no play wins from is a lost position, not a soft lock", () => {
    const r = firstTimerTraps(game, makeBot(game, { bot: "first" }), makeBot(game, spec), makeBot(game, widerSpec(spec, 5)), SEEDS, "hard", 100, 5);
    expect(r.traps.map((t) => t.fault)).toContain("lost");
    expect(r.traps.filter((t) => t.fault === "soft-lock").map((t) => t.says)).toEqual([]);
  }, 60_000);
});

describe("sand stands where its throwers stand", () => {
  it("the cases sand states it stands in are every case holding a foe whose move throws sand", () => {
    const throws = new Set(
      Object.values(game.content.enemies)
        .filter((e) => e.pattern.actions.some((a) => a.effect.some((o) => o.op === "mech" && (o as { id?: string }).id === LINE && (o as { ev?: string }).ev === "sand")))
        .map((e) => e.id as string),
    );
    expect(throws.size).toBeGreaterThan(0);
    const where = Object.entries(game.content.cases)
      .filter(([, c]) => c.enemies.some((e) => throws.has(e.enemy as string)))
      .map(([id]) => id)
      .sort();
    const sand = lineCounts().find((c) => c.id === "sand")!;
    expect([...(sand.standsIn ?? [])].sort()).toEqual(where);
  });
});
