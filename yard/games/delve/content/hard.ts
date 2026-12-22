// What each foe gains on Hard, and nothing else: a foe's own file writes it as Regular meets it, and this file grows it,
// but for a foe whose own file writes both numbers side by side (`Num`)
// (2026-12-22; the owner: "Hard difficulty should be: you're able to win at about 25% of the time with Optimize strategy
// with full notes"; "A good player, a player who plays with optimal strategy, should be able to beat hard"). The
// reference player won 69.5% of Hard runs [65.7, 73.1] on the foes as they were, and most fights of Acts 2 and 3 cost it
// no health. Regular keeps its foes: they were the same on both, and a player who plays every card as the hand lays it
// wins 38% of Regular runs, so a growth both shared would have made Regular the hard one.
//
// A foe grows in its hits and its Rise more than in its health, so a fight is more dangerous and no longer. Core plays a
// move's `hardEffect` on Hard in place of its `effect`, and a foe's `hardBaseHp` in place of its `hp` (an elite's and a
// boss's then take `economy.hard.eliteBossHp` too). The measures behind each number are beside its act below.

import type { ActionDef, Difficulty, Economy, EnemyDef, Op } from "../../../packages/core/src/index.ts";
import type { FoeKey } from "./foes.ts";
import { RISE } from "./statuses.ts";

/**
 * A foe's number as each difficulty meets it, Regular then Hard; one number is both. A foe written so has no row in
 * `GROWS` below, which would grow it a second time.
 */
export type Num = number | readonly [regular: number, hard: number];

export const onEither = (n: Num, on: Difficulty): number => (typeof n === "number" ? n : n[on === "hard" ? 1 : 0]);

/** What Hard gives an elite's and a boss's health by itself, in ten-thousandths (the economy's `eliteBossHp`). */
export const ELITE_BOSS_HP = 11000;

/** A foe's `hardBaseHp` for the health `met` a player meets on Hard: an elite's and a boss's before `ELITE_BOSS_HP`. */
export const hardBase = (role: EnemyDef["role"], met: number): number => (role === "elite" || role === "boss" ? Math.floor((met * 10000) / ELITE_BOSS_HP) : met);

/**
 * What Hard changes in the run (`economy.hard`): an elite's and a boss's health over its own (`ELITE_BOSS_HP`), and the
 * lead board's parts. Hard's elite is followed by day 4, the day before the midpoint must be (core leads.ts
 * firstEliteBy): on day 5 both were due, and the midpoint was dropped unfought (T5 r1).
 */
export const HARD: Economy["hard"] = { leadLifespan: 0, eliteBossHp: ELITE_BOSS_HP, elites: 1, firstEliteBy: 4, largestStepExtra: 0, waveEarlier: 0 };

/** What a move gains on Hard beyond its size, in words the game has. */
export type MoveGain = {
  /** Rise it puts on itself as well. */
  readonly rise?: number;
  /** Its hits pass walls. */
  readonly reach?: true;
  /** Each of its hits, times this, in place of its foe's own `hits`. */
  readonly hits?: number;
  /** Each of its hits that passes walls already, times this, in place of `hits`. */
  readonly past?: number;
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
 * Each foe's growth. Sized on dev[0..300), Hard, the reference player (t2 with games/delve/players/run-policy.json).
 * Confirmed on confirm[800..1000), the same seeds before and after: 129 to 79 of 200 won (64.5% to 39.5% [33.0, 46.4]),
 * the mean fight 4.15 to 4.12 turns. Then act three's hidden blows were cut down (below) and its hits at the walls grown:
 * on dev[100..300) and confirm[1000..1200) it wins 166 of 400, 41.5% [36.8, 46.4] (156 on the same seeds before), the
 * King ends 33 runs (36 before), and of the runs that reach each act 19.0%, 30.9% and 25.9% end in it. A foe that is not
 * named here is as its own file has it.
 */
const GROWS: Partial<Record<FoeKey, Growth>> = {
  // ---- act one: as Regular has it, every foe of it (the owner, 2026-12-10: "Act One being a pushover when you know what
  // you're doing ... I think the balance there, at least, is fine"; asked for again on 2026-12-22). The Ice Cave, the
  // Standing Stones and the Great Tor stood here at 1.28, 1.32 and 1.32 from commit 0d6caf663, only because the reference
  // player died there in 15% of its runs: with his habits 16 of 55 runs then ended in act one, and 5 of 31 without the rows.

  // ---- act two: a strong deck lost no health in three plain fights of four, or to either harder foe. A foe whose turn
  // was only its Guard now rises as it holds, so a fight a player draws out gets worse and not safer (LN563: Muffle with
  // Shake Loose dug ore for as long as a slow foe let them).
  shell: { hits: 1.6, health: 1.15, moves: { "Close Up": { rise: 3 } } },
  hod: { hits: 1.6, health: 1.15 },
  climber: { hits: 1.6, health: 1.15 },
  serpent: { hits: 1.6, health: 1.2, rise: 3 },
  // His Drive breaks walls and his Sweep comes over them, so neither a row of walls nor Guard alone holds him: at 1.55
  // with a plain Sweep he ended 0 of 43 runs that met him.
  foreman: { hits: 1.6, health: 1.2, rise: 3, moves: { Sweep: { reach: true } } },
  // First written at 1.45, 1.12 and 3, where he ended 25% of the 150 confirm runs that met him and the act more runs
  // than the third.
  maren: { hits: 1.42, health: 1.1, rise: 2 },

  // ---- act three. Its dark hides every foe's next move until a light stands, so no blow takes more than about half of
  // Wren's 70 health past her walls (2026-12-22, a rule asked for; test/hard.test.ts holds it). As first grown, the King's
  // Great Blow took 67 past them on his second turn, the Lamp-thief's Snatch 42 on its first and the Lamp-eater's Grasp
  // 38: a loss nobody could explain. Half of the Great Blow now meets the walls (act3/foes.ts): 29 past them and 40 at them
  // on that turn. What these foes gave up they have in the hits that walls and Guard answer.
  hornblower: { hits: 1.5, health: 1.12 },
  hallminer: { hits: 1.5, health: 1.12 },
  thief: { hits: 1.8, health: 1.2, moves: { Snatch: { hits: 1 } } },
  stowe: { hits: 1.4, rise: 2, moves: { "Call the Rows": { hits: 1.28 }, "The Great Blow": { hits: 1.55, past: 1.05 } } },
};

function grown(ops: readonly Op[], g: Growth, gain: MoveGain): Op[] {
  return ops.map((op): Op => {
    if (op.op === "attack" && typeof op.amount === "number") {
      const times = (op.flags?.includes("reach") === true ? gain.past : undefined) ?? gain.hits ?? g.hits;
      const hit = { ...op, amount: Math.round(op.amount * times) };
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
