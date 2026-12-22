// What each foe gains on Hard, and nothing else: a foe's own file writes it as Regular meets it, and this file grows it
// (2026-12-22; the owner: "Hard difficulty should be: you're able to win at about 25% of the time with Optimize strategy
// with full notes"; "A good player, a player who plays with optimal strategy, should be able to beat hard"). The
// reference player won 69.5% of Hard runs [65.7, 73.1] on the foes as they were, and most fights of Acts 2 and 3 cost it
// no health. Regular keeps its foes: they were the same on both, and a player who plays every card as the hand lays it
// wins 38% of Regular runs, so a growth both shared would have made Regular the hard one.
//
// A foe grows in its hits and its Rise more than in its health, so a fight is more dangerous and no longer. Core plays a
// move's `hardEffect` on Hard in place of its `effect`, and a foe's `hardBaseHp` in place of its `hp` (an elite's and a
// boss's then take `economy.hard.eliteBossHp` too). The measures behind each number are beside its act below.

import type { ActionDef, EnemyDef, Op } from "../../../packages/core/src/index.ts";
import type { FoeKey } from "./foes.ts";
import { RISE } from "./statuses.ts";

/** What a move gains on Hard beyond its size, in words the game has. */
export type MoveGain = {
  /** Rise it puts on itself as well. */
  readonly rise?: number;
  /** Its hits pass walls. */
  readonly reach?: true;
};

export type Growth = {
  /** Each of its hits, times this. */
  readonly hits: number;
  /** Its health, times this. */
  readonly health?: number;
  /** Rise added to each raise it already gives itself. */
  readonly rise?: number;
  /** What its moves gain, by the move's name. */
  readonly moves?: Readonly<Record<string, MoveGain>>;
};

/**
 * Each foe's growth. Sized on dev[0..100), Hard, the reference player (games/delve/players/run-policy.json): 64 of 100
 * runs won on the foes as they were, 38 on these. Confirmed on confirm[600..800): 80 of 200 won, 40.0% [33.5, 46.9]; of
 * the runs that reach each act, 15.0%, 34.1% and 28.6% end in it. A foe that is not named here is as Regular has it.
 */
const GROWS: Partial<Record<FoeKey, Growth>> = {
  // ---- act one: its plain foes are the first fights', and stay kind to a starter deck; its two harder fights and its boss
  // grow. At 1.25 and 1.22 the act ended 28% of runs, past its share.
  thaw: { hits: 1.17 },
  ringstone: { hits: 1.2, health: 1.1 },
  tor: { hits: 1.2, rise: 1 },

  // ---- act two: a strong deck lost no health in three plain fights of four, or to either harder foe. A foe whose turn
  // was only its Guard now rises as it holds, so a fight a player draws out gets worse and not safer (LN563: Muffle with
  // Shake Loose dug ore for as long as a slow foe let them).
  eel: { hits: 1.6, health: 1.15 },
  shell: { hits: 1.6, health: 1.15, moves: { "Close Up": { rise: 3 } } },
  crawler: { hits: 1.6, health: 1.15 },
  watch: { hits: 1.6, health: 1.15, moves: { "Hold the Stair": { rise: 2 } } },
  hod: { hits: 1.6, health: 1.15 },
  climber: { hits: 1.6, health: 1.15 },
  serpent: { hits: 1.6, health: 1.2, rise: 3 },
  // His Drive breaks walls and his Sweep comes over them, so neither a row of walls nor Guard alone holds him: at the
  // same size with a plain Sweep he ended 0 of 43 runs that met him.
  foreman: { hits: 1.6, health: 1.2, rise: 3, moves: { Sweep: { reach: true } } },
  maren: { hits: 1.45, health: 1.12, rise: 3 },

  // ---- act three
  household: { hits: 1.5, health: 1.12, moves: { "Close Ranks": { rise: 2 } } },
  hornblower: { hits: 1.5, health: 1.12 },
  tender: { hits: 1.5, health: 1.12 },
  hungry: { hits: 1.5, health: 1.12 },
  hound: { hits: 1.5, health: 1.12 },
  hallminer: { hits: 1.5, health: 1.12 },
  tender2: { hits: 1.5, health: 1.12, rise: 2 },
  thief: { hits: 1.5, health: 1.12, rise: 2 },
  bearer: { hits: 1.5, health: 1.12 },
  stowe: { hits: 1.28, rise: 2 },
};

function grown(ops: readonly Op[], g: Growth, gain: MoveGain): Op[] {
  return ops.map((op): Op => {
    if (op.op === "attack" && typeof op.amount === "number") {
      const hit = { ...op, amount: Math.round(op.amount * g.hits) };
      return gain.reach === true ? { ...hit, flags: [...(op.flags ?? []), "reach"] } : hit;
    }
    if (op.op === "applyStatus" && op.status === RISE && op.target.sel === "self" && typeof op.stacks === "number") return { ...op, stacks: op.stacks + (g.rise ?? 0) };
    if (op.op === "if") return { ...op, then: grown(op.then, g, gain), else: grown(op.else, g, gain) };
    return op;
  });
}

/** A foe with what it gains on Hard written beside what it is. */
export function onHard(key: FoeKey, def: EnemyDef): EnemyDef {
  const g = GROWS[key];
  if (g === undefined) return def;
  const names = new Set(def.pattern.actions.map((a) => a.name));
  for (const m of Object.keys(g.moves ?? {})) if (!names.has(m)) throw new Error(`content/hard.ts: ${def.name} has no move ${m}`);
  const actions = def.pattern.actions.map((a): ActionDef => {
    const gain = g.moves?.[a.name] ?? {};
    const effect = grown(a.effect, g, gain);
    if (gain.rise !== undefined) effect.push({ op: "applyStatus", status: RISE, stacks: gain.rise, target: { sel: "self" } });
    return { ...a, hardEffect: effect };
  }) as [ActionDef, ...ActionDef[]];
  return { ...def, ...(g.health === undefined ? {} : { hardBaseHp: Math.round(def.hp * g.health) }), pattern: { ...def.pattern, actions } };
}
