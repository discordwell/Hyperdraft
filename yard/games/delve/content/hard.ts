// What each foe gains on Hard, and nothing else: a foe's own file writes it as Regular meets it, or writes both numbers
// side by side (`Num`), and this file grows what Hard meets
// (2026-12-22; the owner: "Hard difficulty should be: you're able to win at about 25% of the time with Optimize strategy
// with full notes"; "A good player, a player who plays with optimal strategy, should be able to beat hard"). The
// reference player won 69.5% of Hard runs [65.7, 73.1] on the foes as they were, and most fights of Acts 2 and 3 cost it
// no health. Regular keeps its foes: they were the same on both, and a player who plays every card as the hand lays it
// wins 38% of Regular runs, so a growth both shared would have made Regular the hard one.
//
// The foes of Acts 2 and 3 have a question each since the foes' round (2026-12-22). They grow in health, since six fights
// in ten were over within two turns, before the question was asked twice; those of act two in what they hit for as well,
// and four of act three hit for less, where two or three strike together (`hits`). Core plays a
// move's `hardEffect` on Hard in place of its `effect`, and a foe's `hardBaseHp` in place of its `hp` (an elite's and a
// boss's then take `economy.hard.eliteBossHp` too). The measures behind each number are beside its act below.

import type { ActionDef, Difficulty, Economy, EnemyDef, Op } from "../../../packages/core/src/index.ts";
import type { FoeKey } from "./foes.ts";
import { RISE } from "./statuses.ts";

/**
 * A foe's number as each difficulty meets it, Regular then Hard; one number is both. A row in `GROWS` below grows the
 * second.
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
  /** Each of its hits, times this; as they are without it. */
  readonly hits?: number;
  /** Its health on Hard, times this. */
  readonly health?: number;
  /** Rise added to each raise it already gives itself. */
  readonly rise?: number;
  /** What its moves gain, by the move's name. */
  readonly moves?: Readonly<Record<string, MoveGain>>;
};

/**
 * Each foe's growth. Sized on Hard with the searching player and bold habits (t2, games/delve/players/run-policy.json) on
 * the same seeds, dev[600..) (2026-12-22). With no growth it won 27 of 40. Commit bf03d2afc's size won 27 of 60, a player
 * with a person's habits 22 of 60 and random cards 11 of 100; Act 3's plain fights then cost more than its harder ones.
 * The rows of the Miner, the Menders and the Shield-bearer below are newer: sized over single fights, each played again
 * with the hands runs had met it with, and not yet over whole runs.
 * A foe that is not named here is as its own file has it.
 */
const GROWS: Partial<Record<FoeKey, Growth>> = {
  // ---- act one: as Regular has it, every foe of it (the owner, 2026-12-10: "Act One being a pushover when you know what
  // you're doing ... I think the balance there, at least, is fine"; asked for again on 2026-12-22). The Ice Cave, the
  // Standing Stones and the Great Tor stood here at 1.28, 1.32 and 1.32 from commit 0d6caf663, only because the reference
  // player died there in 15% of its runs: with the bold habits 16 of 55 runs then ended in act one, and 5 of 31 without the rows.

  // ---- act two. The Eel's and the Shell-Beast's questions are what makes them hard, so they grow least. The Serpent is
  // six coils of 40 and the Horn-blower stands behind a Watch: as they are.
  // What its Shock hits for on each block is its rule's (mechanics/course/foes/eel.ts `SHOCK`).
  eel: { health: 1.4 },
  shell: { health: 1.4 },
  crawler: { health: 1.7, hits: 1.05 },
  watch: { health: 1.9, hits: 1.1 },
  hod: { health: 2, hits: 1.25 },
  climber: { health: 2, hits: 1.2 },
  foreman: { health: 1.6 },
  maren: { health: 1.6 },

  // ---- act three, and the King's Miner, whom the horn calls into act two as well. Where two or three strike at once
  // (the Miners, a Mender behind one, the Shield-bearer and his) they hit for about what they do on Regular, the
  // Menders a little less (as asked on 2026-12-22: over whole runs on Hard the Mender behind a Miner took 32 health a
  // fight). The Lamp-thief grows least for his question, the Shield-bearer for his rule, the Hound for being what the
  // noise wakes.
  // What his Pick strikes for is his rule's too (content/act3/foes.ts `MINERS_PICK`).
  household: { health: 2.5, hits: 0.8, moves: { Pick: { hits: 1 } } },
  tender: { health: 2.2, hits: 0.55 },
  tender2: { health: 1.6, hits: 0.6 },
  hungry: { health: 2 },
  hound: { health: 2 },
  thief: { health: 1.8 },
  bearer: { health: 1.6, hits: 0.7 },
  hallminer: { health: 1.9 },
  stowe: { health: 2.2 },
};

function grown(ops: readonly Op[], g: Growth, gain: MoveGain): Op[] {
  return ops.map((op): Op => {
    if (op.op === "attack" && typeof op.amount === "number") {
      const times = (op.flags?.includes("reach") === true ? gain.past : undefined) ?? gain.hits ?? g.hits ?? 1;
      const hit = { ...op, amount: Math.round(op.amount * times) };
      return gain.reach === true ? { ...hit, flags: [...(op.flags ?? []), "reach"] } : hit;
    }
    if (op.op === "applyStatus" && op.status === RISE && op.target.sel === "self" && typeof op.stacks === "number") return { ...op, stacks: op.stacks + (g.rise ?? 0) };
    if (op.op === "if") return { ...op, then: grown(op.then, g, gain), else: grown(op.else, g, gain) };
    return op;
  });
}

/** PROBE, never merged: what a measuring run asks for from outside (DELVE_PROBE, a JSON object). */
type Probe = { readonly h2?: number; readonly h3?: number; readonly b2?: number; readonly b3?: number; readonly hp2?: number; readonly hp3?: number; readonly heal?: readonly [number, number, number] };
export const PROBE: Probe = JSON.parse(process.env["DELVE_PROBE"] ?? "{}") as Probe;
const IN_TWO = new Set<string>(["eel", "shell", "crawler", "watch", "hod", "climber", "foreman", "serpent", "coil", "hornblower"]);
const IN_THREE = new Set<string>(["household", "tender", "tender2", "hungry", "hound", "thief", "bearer", "hallminer"]);
function probed(key: string, g: Growth): Growth {
  const hits = key === "maren" ? PROBE.b2 : key === "stowe" ? PROBE.b3 : IN_TWO.has(key) ? PROBE.h2 : IN_THREE.has(key) ? PROBE.h3 : undefined;
  const hp = IN_TWO.has(key) || key === "maren" ? PROBE.hp2 : IN_THREE.has(key) || key === "stowe" ? PROBE.hp3 : undefined;
  if (hits === undefined && hp === undefined) return g;
  const moves = g.moves === undefined ? {} : { moves: Object.fromEntries(Object.entries(g.moves).map(([k, m]) => [k, { ...m, ...(m.hits === undefined ? {} : { hits: m.hits * (hits ?? 1) }), ...(m.past === undefined ? {} : { past: m.past * (hits ?? 1) }) }])) };
  return { ...g, ...moves, hits: (g.hits ?? 1) * (hits ?? 1), ...(hp === undefined ? {} : { health: (g.health ?? 1) * hp }) };
}

/** A foe with what it gains on Hard written beside what it is. */
export function onHard(key: FoeKey, def: EnemyDef): EnemyDef {
  const g = GROWS[key] === undefined && Object.keys(PROBE).length === 0 ? undefined : probed(key, GROWS[key] ?? {});
  if (g === undefined) return def;
  const names = new Set(def.pattern.actions.map((a) => a.name));
  for (const m of Object.keys(g.moves ?? {})) if (!names.has(m)) throw new Error(`content/hard.ts: ${def.name} has no move ${m}`);
  const actions = def.pattern.actions.map((a): ActionDef => {
    const gain = g.moves?.[a.name] ?? {};
    const effect = grown(a.hardEffect ?? a.effect, g, gain);
    if (gain.rise !== undefined) effect.push({ op: "applyStatus", status: RISE, stacks: gain.rise, target: { sel: "self" } });
    return JSON.stringify(effect) === JSON.stringify(a.hardEffect ?? a.effect) ? a : { ...a, hardEffect: effect };
  }) as [ActionDef, ...ActionDef[]];
  return { ...def, ...(g.health === undefined ? {} : { hardBaseHp: Math.round((def.hardBaseHp ?? def.hp) * g.health) }), pattern: { ...def.pattern, actions } };
}
