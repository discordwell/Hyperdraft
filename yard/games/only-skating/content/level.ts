// Each act's level. The acts' foes are written at one small scale (act1.ts, act2.ts, act3.ts); here each one's health and
// every hit are raised by its act and by who it is, as `actPackOf` makes the act. The Bailiffs (gods.ts) and the Last
// Park's foes (park.ts) keep their own numbers.
//
// A foe's words keep its numbers true: a move that grows each round (a trait says "hits 4 more each time") grows by its
// step times the level, rounded once, so every round grows the same and the trait says that step.

import type { Amount, Difficulty, EnemyDef, Op, TraitDef } from "../../../packages/core/src/index.ts";
import { LINE } from "../mechanics/types.ts";

/** `later`: what the moves a man makes after his first hit for, times this in place of `hit` (`levelled`); a setting it doesn't name has them at `hit`, as his first. */
export type ActLevel = { readonly hp: number; readonly hit: number; readonly later?: Readonly<Partial<Record<Difficulty, number>>> };

/** Who stands in a fight: anybody, a hard fight's foe, an act's last. */
export type Rank = "plain" | "elite" | "boss";

/**
 * By act and by who it is: a foe's health and its hits times these.
 *
 * Set for Hard on 2026-12-23 as one thing with the rules that meet a strong deck and spare a weak one: several rooms, each
 * cleared by a landing of its own; whoever steps in swings as he comes; and what stayed in the line lands only behind a
 * card. So the first hits here are low and the rooms many; in Acts 2 and 3 whoever is left standing hits hard from his second
 * move on, since that is where a deck that was built and one that was not come apart. Not in Act 2 on Regular: a newcomer's
 * small deck is just whom that would meet. What is wanted, what stands and what was tried: docs/yard/only-skating/level.md.
 *
 * Read a change with `players/rows.ts`: of 100 whole runs on Hard `careful` should win 35 to 50, a person's habits
 * (`habits`) no more than it, and cards taken at random under 20. An ordinary fight of Act 3 costs a good deck 5 to 10
 * health and three to five turns, a hard one 10 to 20, an act's last 15 to 30 and five turns or more.
 */
export const LEVEL: Readonly<Record<1 | 2 | 3, Readonly<Record<Rank, ActLevel>>>> = {
  1: { plain: { hp: 1.4, hit: 1.1 }, elite: { hp: 1.68, hit: 1.43 }, boss: { hp: 1.68, hit: 1.65 } },
  2: { plain: { hp: 4, hit: 1.7, later: { hard: 4 } }, elite: { hp: 5, hit: 1.9 }, boss: { hp: 5, hit: 1.6 } },
  3: { plain: { hp: 6.2, hit: 1.5, later: { hard: 5, regular: 2.5 } }, elite: { hp: 4.8, hit: 1.75 }, boss: { hp: 9.5, hit: 2.4 } },
};
/**
 * What whoever steps into a cleared room of Act 2 or 3 hits for as he does (act2.ts, act3.ts), of his first hit. A tap, for
 * she has just done what a room asks. In Act 3 it was 1.3 with every move of theirs at `hit`: a turn that cleared a room cost
 * every deck 1 to 2 health and one that left somebody standing cost 0.9, so nothing a deck had taken could show (2026-12-24,
 * level.md). The whole of it where his later moves are no harder.
 */
export const STEPS_IN: Readonly<Record<2 | 3, Readonly<Record<Difficulty, number>>>> = { 2: { hard: 0.4, regular: 1 }, 3: { hard: 0.3, regular: 0.3 } };
const rankOf = (def: EnemyDef): Rank => (def.role === "boss" || def.role === "elite" ? def.role : "plain");

/**
 * Regular's share of a foe's health and hits in every act; Hard has them whole (core `hardBaseHp`, `hardEffect`,
 * `hardSays`). The Bailiffs and the Last Park's foes are the same on both.
 *
 * Set so a newcomer reaches Act 2 on a first or second try (2026-12-22, a look at the game that found Regular was Hard
 * without a Pebble). A simulated one plays any card she can, now and then stops short, takes any card and any road, and
 * lands on the weakest foe seven turns in ten, else rides; a steadier one never stops short and lands four in five. Of 200
 * first runs they reached Act 2 in 140 and 187 at 60 in 100 of the hits, before Act 1's places asked anything of their own,
 * and in 73 and 159 with them (2026-12-23). So the hits came down to half: 95 and 171. A third of the others end in the
 * undercity, which is meant to be the hardest road there is; of those who leave it alone 107 of 119 steady ones get through.
 */
export const REGULAR = { hp: 0.65, hit: 0.5 } as const;

/** How much of his later moves' number a man of an act's plain fights hits for with his first, by the setting; null where they are alike on both. */
export function evenOf(act: 1 | 2 | 3): Readonly<Record<Difficulty, number>> | null {
  const { hit, later } = LEVEL[act].plain;
  return later === undefined ? null : { regular: later.regular === undefined ? 1 : (hit * REGULAR.hit) / later.regular, hard: later.hard === undefined ? 1 : hit / later.hard };
}

/**
 * The share of that health and of those hits a foe has again on Regular, where his fight asks more of a small deck than the
 * others' do: the Giant hits every turn, harder the longer he stands, and two of twelve fell to him; the Pay Wagon fires every turn, at somebody with next to no Block who is there for the first time. The
 * Prizefighter with the whole of it would be larger than the Receiver is there (LN601). In The Collection it is his
 * pieces that cost her on Hard, so his own hit is small there, and 8 on Regular (mechanics/line/spots-bosses.ts `COLLECTION`).
 */
const APART: Readonly<Record<string, Partial<Pick<ActLevel, "hp" | "hit">>>> = { giant: { hp: 0.62 }, pay_wagon: { hp: 0.916 }, prizefighter: { hp: 0.9 }, lord_collection: { hit: 4 / 3 } };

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
  const at = (hp: number, hit: number, after: number | undefined, block: number): EnemyDef => scaled(def, { hp, hit, later: after ?? hit, block: rankOf(def) === "boss" ? block : 1 }, later);
  const hard = at(own.hp, own.hit, own.later?.hard, 1);
  const less = { hp: REGULAR.hp * (APART[def.id]?.hp ?? 1), hit: REGULAR.hit * (APART[def.id]?.hit ?? 1) };
  const regular = at(own.hp * less.hp, own.hit * less.hit, own.later?.regular, less.hp);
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
