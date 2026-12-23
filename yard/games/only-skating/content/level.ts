// Each act's level. The acts' foes are written at one small scale (act1.ts, act2.ts, act3.ts); here each one's health and
// every hit are raised by its act and by who it is, as `actPackOf` makes the act. The Bailiffs (gods.ts) and the Last
// Park's foes (park.ts) keep their own numbers.
//
// A foe's words keep its numbers true: a move that grows each round (a trait says "hits 4 more each time") grows by its
// step times the level, rounded once, so every round grows the same and the trait says that step; the Pay Wagon's wages
// are a called Trooper's levelled health, and its trait says them.

import type { Amount, EnemyDef, Op, TraitDef } from "../../../packages/core/src/index.ts";
import { LINE } from "../mechanics/types.ts";

export type ActLevel = { readonly hp: number; readonly hit: number };

/** Who stands in a fight: anybody, a hard fight's foe, an act's last. */
export type Rank = "plain" | "elite" | "boss";

/**
 * By act and by who it is: a foe's health and its hits times these.
 *
 * On Hard a strong deck should pay for an ordinary fight of Acts 2 and 3 (8 to 10 health in Act 2) and stand in it three
 * or four turns; the hard fights and bosses ask their question by what they do ("getsUp", "aim", "fat", "seen" in
 * mechanics/line). A run without a risk in it should reach Act 3 a little too weak, so Act 3 ends more runs than Act 2.
 * Its hard fights and its boss are three rooms one after another (act3.ts `LATER3`), so one of them has less health than a
 * foe who stands alone would. The undercity's foes hit half as hard again as Act 1's others by their own numbers (act1.ts).
 *
 * Read a change with `players/rows.ts`: of 100 runs `careful` wins 45 to 60, `giftless` (a strong person's habits, and no
 * gift taken) 35 to 45, and cards taken at random well under those.
 */
export const LEVEL: Readonly<Record<1 | 2 | 3, Readonly<Record<Rank, ActLevel>>>> = {
  1: { plain: { hp: 1.4, hit: 1.1 }, elite: { hp: 1.68, hit: 1.43 }, boss: { hp: 1.68, hit: 1.65 } },
  2: { plain: { hp: 4, hit: 2.1 }, elite: { hp: 5, hit: 1.9 }, boss: { hp: 6.5, hit: 1.9 } },
  3: { plain: { hp: 6.2, hit: 2.4 }, elite: { hp: 4.8, hit: 1.75 }, boss: { hp: 9.5, hit: 3.4 } },
};
const rankOf = (def: EnemyDef): Rank => (def.role === "boss" || def.role === "elite" ? def.role : "plain");

/**
 * Regular's share of a foe's health and hits in every act; Hard has them whole (core `hardBaseHp`, `hardEffect`,
 * `hardSays`). The Bailiffs and the Last Park's foes are the same on both.
 *
 * Set so a newcomer reaches Act 2 on a first or second try (2026-12-22, a look at the game that found Regular was Hard
 * without a Pebble). A simulated one, who plays any card she can, now and then stops short, takes any card and any road,
 * and lands on the weakest foe seven turns in ten, else rides, reached Act 2 in 140 of 200 first runs here and in 7 of
 * 200 at Hard's numbers; one who never stops short and lands four in five, in 187 and 41.
 */
export const REGULAR: ActLevel = { hp: 0.65, hit: 0.6 };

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

/** A foe's health times `by.hp` and each attack's amount times `by.hit`, its words following; a trooper it calls is paid at `by.called`. */
function scaled(def: EnemyDef, by: ActLevel & { readonly called: number }): EnemyDef {
  const { hp, hit } = by;
  const grows = growing(def);
  const steps = new Map<number, number>();
  let wages: { readonly from: number; readonly to: number } | null = null;
  const effect = (name: string, ops: readonly Op[]): Op[] =>
    ops.map((o) => {
      if (o.op === "attack") {
        const g = grows.get(name);
        if (g === undefined || typeof o.amount !== "number") return { ...o, amount: hitTimes(o.amount, hit) };
        const step = times(g.step, hit);
        steps.set(g.step, step);
        return { ...o, amount: times(g.base, hit) + step * Math.round((o.amount - g.base) / g.step) };
      }
      // The Pay Wagon's wages: the health of the Trooper it calls, an act's plain foe at the act's health.
      if (o.op === "mech" && o.id === LINE && o.ev === "wages" && typeof o.n === "number") {
        const to = times(o.n, by.called);
        wages = { from: o.n, to };
        return { ...o, n: to };
      }
      // What breaks an aim is a share of the foe's health, and grows with it.
      if (o.op === "mech" && o.id === LINE && o.ev === "aim" && typeof o.n === "number") return { ...o, n: times(o.n, hp) };
      return o;
    });
  const actions = def.pattern.actions.map((x) => ({ ...x, effect: effect(x.name, x.effect) })) as unknown as EnemyDef["pattern"]["actions"];
  const said = (t: TraitDef): TraitDef => {
    let says = t.says;
    if (/each (time|round)/i.test(says)) for (const [from, to] of steps) says = says.replace(new RegExp(`\\b${from} more\\b`), `${to} more`);
    const w = wages as { readonly from: number; readonly to: number } | null;
    if (w !== null && /pays each/.test(says)) says = says.replace(new RegExp(`\\b${w.from}\\b`), String(w.to));
    return says === t.says ? t : { ...t, says };
  };
  return { ...def, hp: Math.round(def.hp * hp), pattern: { ...def.pattern, actions }, ...(def.traits === undefined ? {} : { traits: def.traits.map(said) }) };
}

/** One act's foe at the act's level, more again for a boss or a hard fight's foe: whole on Hard, `REGULAR`'s share on Regular. */
export function levelled(def: EnemyDef, act: 1 | 2 | 3): EnemyDef {
  const own = LEVEL[act][rankOf(def)];
  const at = (share: ActLevel): EnemyDef => scaled(def, { hp: own.hp * share.hp, hit: own.hit * share.hit, called: LEVEL[act].plain.hp * share.hp });
  const hard = at({ hp: 1, hit: 1 });
  const regular = at(REGULAR);
  const same = (x: unknown, y: unknown): boolean => JSON.stringify(x) === JSON.stringify(y);
  return {
    ...regular,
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
