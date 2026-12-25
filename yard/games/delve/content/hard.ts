// What each foe gains on Hard, what those of Acts 2 and 3 gain on Regular (`HITS_ON_REGULAR`, `BOSS_HP_ON_REGULAR`), and
// nothing else: a foe's own file writes one number for both, or both side by side (`Num`), and this file grows them
// (2026-12-22; the owner: "Hard difficulty should be: you're able to win at about 25% of the time with Optimize strategy
// with full notes"; "A good player, a player who plays with optimal strategy, should be able to beat hard"). The
// reference player won 69.5% of Hard runs [65.7, 73.1] on the foes as they were, and most fights of Acts 2 and 3 cost it
// no health. Regular kept its foes: they were the same on both, and a player who plays every card as the hand lays it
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
  // 2026-12-25, as asked (kinder to a first run): 1.7 until then. The same packs lost 45 to three of them (`a2.open.crawlers`) on a first run
  // and 37 at 1.4, and in the strongest's hands 18 and 16.
  crawler: { health: 1.4, hits: 1.05 },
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
  // 2026-12-23: 2.2 until the strongest test player had felled him in 5 turns 29 times of 29, for 8 health each.
  stowe: { health: 3 },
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

/**
 * How hard the foes of Acts 2 and 3 hit on Regular, times what their files write: every blow of a move, never above the
 * same blow on Hard. Act 1 stays.
 * 2026-12-25, as asked (of a hundred first runs on Regular about thirty are to be won): 1 until then, and the test player who plays as
 * somebody on a first run won 24 of 40. With the rules' own blows (`rulesBlow`) left as they were it won 21 of the same 40 at 1.3 and 19
 * at 1.5. So they grow too, but for the Gas Toad's blast, which strikes the toad as well, and what a light adds to the Lamp-eater's blow.
 * At 1.5 with them it won 19: hits alone hardly move it.
 */
export const HITS_ON_REGULAR = 1.5;

/**
 * The health of the bosses of Acts 2 and 3 on Regular, times what their files write, and never above what they have on Hard.
 * 2026-12-25, as asked: 1 until then. A boss is a race: that test player won its fights in three to five turns or lost them from turn five on, and
 * came to them with nearly all its health. With their health at 1.3 it won 16 of the same 40 runs and not 19: three it had won it lost, all to
 * a boss, and none the other way.
 */
const BOSS_HP_ON_REGULAR = 1.3;
export const bossHpOnRegular = (written: number): number => Math.round(written * BOSS_HP_ON_REGULAR);

/** A blow that is a foe's own rule and stands in its words by this number, Regular and Hard. */
export const rulesBlow = (regular: number, hard: number): readonly [regular: number, hard: number] => [Math.min(Math.round(regular * HITS_ON_REGULAR), hard), hard];

/** What a sentence adds for Hard, where Hard's number is another than Regular's. */
export const onHardToo = ([regular, hard]: readonly [regular: number, hard: number], says: string): string => (regular === hard ? "" : says);

/** The moves whose blows are such a number, and have grown already. */
const RULES_OWN: Partial<Record<FoeKey, readonly string[]>> = {
  eel: ["Shock"],
  toad: ["Breathe Out"],
  maren: ["Break"],
  geode: ["Throw", "Snap"],
  household: ["Pick"],
  thief: ["Snatch"],
  kinghouse: ["Step", "Kick"],
  kinggold: ["First Blow", "The Great Blow", "Two Blows"],
};

const blowsIn = (ops: readonly Op[]): number[] => ops.flatMap((op) => (op.op === "if" ? [...blowsIn(op.then), ...blowsIn(op.else)] : op.op === "attack" && typeof op.amount === "number" ? [op.amount] : []));

/** A move of Regular's with each blow as hard as `HITS_ON_REGULAR` makes it; `most` are Hard's, in the same order. */
function harder(ops: readonly Op[], most: number[]): Op[] {
  return ops.map((op): Op => {
    if (op.op === "if") return { ...op, then: harder(op.then, most), else: harder(op.else, most) };
    if (op.op !== "attack" || typeof op.amount !== "number") return op;
    return { ...op, amount: Math.min(Math.round(op.amount * HITS_ON_REGULAR), most.shift() ?? Infinity) };
  });
}

function onRegular(key: FoeKey, def: EnemyDef): EnemyDef {
  if (def.acts.includes(1)) return def;
  const actions = def.pattern.actions.map(({ hardEffect, ...a }): ActionDef => {
    const effect = RULES_OWN[key]?.includes(a.name) === true ? a.effect : harder(a.effect, blowsIn(hardEffect ?? a.effect));
    // A page gives a move a number on Hard only where that is another (wiki/index.ts).
    return { ...a, effect, ...(hardEffect === undefined || JSON.stringify(hardEffect) === JSON.stringify(effect) ? {} : { hardEffect }) };
  }) as [ActionDef, ...ActionDef[]];
  const grown = { ...def, pattern: { ...def.pattern, actions } };
  if (def.role !== "boss") return grown;
  const hardBaseHp = def.hardBaseHp ?? def.hp;
  return { ...grown, hp: Math.min(bossHpOnRegular(def.hp), Math.floor((hardBaseHp * ELITE_BOSS_HP) / 10000)), hardBaseHp };
}

/** A foe with what it gains on Hard written beside what it is. */
export const onHard = (key: FoeKey, def: EnemyDef): EnemyDef => onRegular(key, grownOnHard(key, def));

function grownOnHard(key: FoeKey, def: EnemyDef): EnemyDef {
  const g = GROWS[key];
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
