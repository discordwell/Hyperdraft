// Each act's level. The acts' foes are written at one small scale (act1.ts, act2.ts, act3.ts); here each one's health and
// every hit are raised by its act and by who it is, as `actPackOf` makes the act. The gods' daemons (gods.ts) and the Last
// Park's foes (park.ts) keep their own numbers.
//
// A foe's words keep its numbers true: a move that grows each round (a trait says "hits 4 more each time") grows by its
// step times the level, rounded once, so every round grows the same and the trait says that step.

import type { Amount, Difficulty, EnemyDef, Op, TraitDef } from "../../../packages/core/src/index.ts";
import { LINE } from "../mechanics/types.ts";

/** `later`: what the moves a man makes after his first hit for, times this in place of `hit` (`levelled`). */
export type ActLevel = { readonly hp: number; readonly hit: number; readonly later?: number };

/** Who stands in a fight: anybody, a hard fight's foe, an act's last. */
export type Rank = "plain" | "elite" | "boss";

/**
 * By act and by who it is: a foe's health and its hits times these.
 *
 * Set for Hard on 2026-12-23 as one thing with the rules that meet a strong deck and spare a weak one: several rooms, each
 * cleared by a landing of its own; whoever steps in swings as he comes; and what stayed in the line lands only behind a
 * card. So the first hits here are low and the rooms many; in Acts 2 and 3 whoever is left standing hits hard from his second
 * move on, since that is where a deck that was built and one that was not come apart. What is wanted, what stands and what
 * was tried: docs/yard/only-skating/level.md.
 *
 * Read a change with `players/rows.ts`: of 100 whole runs on Hard `careful` should win 35 to 50, a person's habits
 * (`habits`) no more than it, and cards taken at random under 20. An ordinary fight of Act 3 costs a good deck 5 to 10
 * health and three to five turns, a hard one 10 to 20, an act's last 15 to 30 and five turns or more.
 */
export const LEVEL: Readonly<Record<1 | 2 | 3, Readonly<Record<Rank, ActLevel>>>> = {
  1: { plain: { hp: 1.4, hit: 1.1 }, elite: { hp: 1.68, hit: 1.43 }, boss: { hp: 1.68, hit: 1.65 } },
  2: { plain: { hp: 4, hit: 1.7, later: 4 }, elite: { hp: 5, hit: 1.9 }, boss: { hp: 5, hit: 1.6 } },
  3: { plain: { hp: 6.2, hit: 1.5, later: 5 }, elite: { hp: 4.8, hit: 1.75 }, boss: { hp: 9.5, hit: 2.4 } },
};
/**
 * What whoever steps into a cleared room of Act 2 or 3 hits for as he does (act2.ts, act3.ts), of his first hit. In Act 2 a
 * tap, for she has just done what a room asks. In Act 3 a blow in earnest, which NEXT IN shows from the fight's first turn and
 * her Block meets: a strong deck clears a room a turn, so nobody who stands there gets to hit it. With a tap there too (0.3,
 * until 2027-01-01) all that cost it health were prices of 1 to 6 past its Block, four a fight (level.md, "Act 3 without the
 * small losses"). On Hard it is higher since 2027-01-02, and as high as it goes
 * with every such blow under 60 (level.md, "Hard, set anew").
 */
export const STEPS_IN = { 2: 0.4, 3: { regular: 3, hard: 4.3 } } as const;
const rankOf = (def: EnemyDef): Rank => (def.role === "boss" || def.role === "elite" ? def.role : "plain");

/**
 * Regular's share of a foe's health in every act, and of his hits by the act; Hard has them whole (core `hardBaseHp`,
 * `hardEffect`, `hardSays`). The gods' daemons have a share of their own (`DebtTuning.regular`), and the Last Park's foes have numbers of their own for each
 * (park-level.ts).
 *
 * From Act 2 on everybody hits as on Hard (2026-12-25; the owner, of another of our games: "Ordinary hallway fights should
 * cost health"): 29 of 40 first runs were won with half of the hits in every act, and nobody fell before Act 3 (level.md,
 * "Regular"). `hit[2]` and `hit[3]` are the numbers to turn if that is too much; the Prizefighter's and the Two Brothers'
 * blows have theirs apart, one for both settings (mechanics/line/spots-bosses.ts `PUNCH`, `PLANK`), and so have those of
 * Act 1's last three since 29 December (`GUN`, `HAMMERS`, the Clock's hour).
 *
 * Set so a newcomer reaches Act 2 on a first or second try (2026-12-22, a look at the game that found Regular was Hard
 * without a Pebble). A simulated one plays any card she can, now and then stops short, takes any card and any road, and
 * lands on the weakest foe seven turns in ten, else rides; a steadier one never stops short and lands four in five. Of 200
 * first runs they reached Act 2 in 140 and 187 at 60 in 100 of the hits, before Act 1's places asked anything of their own,
 * and in 73 and 159 with them (2026-12-23). So the hits came down to half: 95 and 171. A third of the others end in the
 * undercity, which is meant to be the hardest road there is; of those who leave it alone 107 of 119 steady ones get through.
 */
export const REGULAR = { hp: 0.65, hit: { 1: 0.5, 2: 1, 3: 1 } } as const;

/** How much of his later moves' number a man of an act's plain fights hits for with his first; null where all his moves are alike. */
export function evenOf(act: 1 | 2 | 3): number | null {
  const { hit, later } = LEVEL[act].plain;
  return later === undefined ? null : hit / later;
}

/**
 * The share of that health a foe has again on Regular, where his fight asks more of a small deck than the
 * others' do: the Giant hits every turn, harder the longer he stands, and two of twelve fell to him; the Pay Wagon fires every turn, at somebody with next to no Block who is there for the first time. The
 * Prizefighter with the whole of it would be larger than Her Highness is there (LN601).
 */
const APART: Readonly<Record<string, number>> = { giant: 0.62, pay_wagon: 0.916, prizefighter: 0.9 };

const times = (n: number, k: number): number => (n <= 0 ? n : Math.max(1, Math.round(n * k)));

/** A hit's amount times `k`: a number, or an amount's base (the Levy's 1 more for each trooper standing stays 1). */
function hitTimes(a: Amount, k: number): Amount {
  if (typeof a === "number") return times(a, k);
  return typeof (a as { base?: unknown }).base === "number" ? ({ ...a, base: times((a as { base: number }).base, k) } as Amount) : a;
}

/** The plain number an action's first attack hits for, or null. */
const firstHit = (effect: readonly Op[]): number | null => {
  const o = effect.find((x) => x.op === "attack");
  return o !== undefined && o.op === "attack" && typeof o.amount === "number" ? o.amount : null;
};

/**
 * A growing move's rounds, by name: each action of that name in the foe's order, its hit, and the step it grows by. A
 * move grows when three or more of its actions hit for numbers that rise by one step.
 */
function growing(def: EnemyDef): Map<string, { readonly base: number; readonly step: number }> {
  const out = new Map<string, { readonly base: number; readonly step: number }>();
  const byName = new Map<string, number[]>();
  for (const a of def.pattern.actions) {
    const n = firstHit(a.effect);
    if (n !== null) byName.set(a.name, [...(byName.get(a.name) ?? []), n]);
  }
  for (const [name, hits] of byName) {
    const sorted = [...new Set(hits)].sort((x, y) => x - y);
    if (sorted.length < 3) continue;
    const step = sorted[1]! - sorted[0]!;
    if (step > 0 && sorted.every((n, i) => n === sorted[0]! + step * i)) out.set(name, { base: sorted[0]!, step });
  }
  return out;
}

/** A foe's health times `by.hp`, each attack's amount times `by.hit`, its words following, and the Block it puts up times `by.block`: a boss's is as much less on Regular as his health. */
function scaled(def: EnemyDef, by: { readonly hp: number; readonly hit: number; readonly later: number; readonly block: number }, later: readonly string[]): EnemyDef {
  const { hp } = by;
  const grows = growing(def);
  const steps = new Map<number, number>();
  const effect = (name: string, ops: readonly Op[], hit: number): Op[] =>
    ops.map((o) => {
      if (o.op === "attack") {
        const g = grows.get(name);
        if (g === undefined || typeof o.amount !== "number") return { ...o, amount: hitTimes(o.amount, hit) };
        const step = times(g.step, hit);
        steps.set(g.step, step);
        return { ...o, amount: times(g.base, hit) + step * Math.round((o.amount - g.base) / g.step) };
      }
      if (o.op === "gainBlock" && typeof o.amount === "number") return { ...o, amount: times(o.amount, by.block) };
      // What breaks an aim is a share of the foe's health, and grows with it.
      if (o.op === "mech" && o.id === LINE && o.ev === "aim" && typeof o.n === "number") return { ...o, n: times(o.n, hp) };
      return o;
    });
  const actions = def.pattern.actions.map((x) => ({ ...x, effect: effect(x.name, x.effect, later.includes(x.id) ? by.later : by.hit) })) as unknown as EnemyDef["pattern"]["actions"];
  const said = (t: TraitDef): TraitDef => {
    let says = t.says;
    if (/each (time|round)/i.test(says)) for (const [from, to] of steps) says = says.replace(new RegExp(`\\b${from} more\\b`), `${to} more`);
    return says === t.says ? t : { ...t, says };
  };
  return { ...def, hp: Math.round(def.hp * hp), pattern: { ...def.pattern, actions }, ...(def.traits === undefined ? {} : { traits: def.traits.map(said) }) };
}

/**
 * One act's foe at the act's level, more again for a boss or a hard fight's foe: whole on Hard, `REGULAR`'s share on Regular.
 * Where the level has a `later`, his moves after the first are at that, but for one he opens on in some room (`opens`):
 * nobody's first blow is the hard one. Which they are goes with him (`FoeLine.later`), since in a hard fight the same men
 * hit alike with all of them (`CaseLine.even`).
 */
export function levelled(def: EnemyDef, act: 1 | 2 | 3, opens: ReadonlySet<string> = new Set()): EnemyDef {
  const own = LEVEL[act][rankOf(def)];
  const first = def.pattern.opener[0] ?? (def.pattern.then.kind === "cycle" ? def.pattern.then.order[0] : undefined);
  const later = own.later === undefined ? [] : def.pattern.actions.map((x) => x.id).filter((id) => id !== first && !opens.has(id));
  const at = (hp: number, hit: number): EnemyDef => scaled(def, { hp: own.hp * hp, hit: own.hit * hit, later: (own.later ?? own.hit) * hit, block: rankOf(def) === "boss" ? hp : 1 }, later);
  const hard = at(1, 1);
  const regular = at(REGULAR.hp * (APART[def.id] ?? 1), REGULAR.hit[act]);
  const same = (x: unknown, y: unknown): boolean => JSON.stringify(x) === JSON.stringify(y);
  return {
    ...regular,
    ...(later.length === 0 ? {} : { mech: { ...def.mech, [LINE]: { ...(def.mech?.[LINE] as object), later } } }),
    hardBaseHp: hard.hp,
    pattern: {
      ...regular.pattern,
      actions: regular.pattern.actions.map((x, i) => {
        const whole = hard.pattern.actions[i]!.effect;
        return same(x.effect, whole) ? x : { ...x, hardEffect: whole };
      }) as unknown as EnemyDef["pattern"]["actions"],
    },
    ...(regular.traits === undefined ? {} : { traits: regular.traits.map((t, i) => (t.says === hard.traits![i]!.says ? t : { ...t, hardSays: hard.traits![i]!.says })) }),
  };
}
