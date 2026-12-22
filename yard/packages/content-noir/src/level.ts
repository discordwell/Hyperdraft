// How hard Acts 2 and 3 are, in one place. A fight's file says who is in it and prints his numbers; here they are raised,
// by the act and by who he is: one of the ordinary people, a hard case's own man, or the act's boss. Act 1 stays as its
// files print it.
//
//   LEVEL  what Hard makes of a man's health, of each of his hits, and of what a step of his case asks
//   GROWS  the health the days add, for whoever is walked in on late, on both settings (core `CaseDef.grows`)
//   HARD   what else Hard adds, in every act (economy.ts)
//
// Every number a player reads is the raised one: a hit is an effect on Hard (core `hardEffect`), so the figure over his
// head, his words and the wiki all come from it. A number that a fight's rule says in its line ("8 for each") is the
// rule's own, in the fight's file, and is not raised here (OWN).

import type { ActionDef, Amount, CaseDef, Economy, Effect, EnemyDef, Growth, NonEmpty, Op, SymbolsGoal } from "@yard/core";

/** Times what is printed: his health, each hit, and the symbols each step asks. */
type Level = { readonly hp: number; readonly hit: number; readonly asks: number };
type Who = "ordinary" | "hard" | "boss";

export const LEVEL: Readonly<Record<2 | 3, Readonly<Record<Who, Level>>>> = {
  2: {
    ordinary: { hp: 1.25, hit: 1.2, asks: 1.3 },
    hard: { hp: 1.4, hit: 1.25, asks: 1.3 },
    boss: { hp: 1.5, hit: 1.3, asks: 1.3 },
  },
  3: {
    ordinary: { hp: 1.6, hit: 1.3, asks: 1.4 },
    hard: { hp: 1.7, hit: 1.35, asks: 1.4 },
    boss: { hp: 1.6, hit: 1.4, asks: 1.3 },
  },
};

/** A deck is stronger each day, and so is everybody in a case. In a hard case only its own man is; a boss has his day, and no other. */
export const GROWS: Readonly<Record<2 | 3, Readonly<Partial<Record<Who, Growth>>>>> = {
  2: { ordinary: { days: [2, 9], healthBps: [12500, 20000] }, hard: { days: [2, 9], healthBps: [10000, 20000] } },
  3: { ordinary: { days: [2, 9], healthBps: [10000, 14000] }, hard: { days: [2, 9], healthBps: [10000, 14000] } },
};

export const HARD: Economy["hard"] = { leadLifespan: 1, eliteBossHp: 11000, elites: 3, firstEliteBy: 10, largestStepExtra: 0, waveEarlier: 1 };

/** Whose numbers are a rule's own: the line that is read before the first card names them, or his health is what the fight is about. */
const OWN: ReadonlySet<string> = new Set<string>([
  // On the Book: 8 for each you owe. Yes or No: 6 for each symbol. The Quiet House: 7 for a sleeper woken.
  "mr_pope", "alden_rooke", "ward_sleeper",
  // To be kept alive, or not to be hit at all.
  "striker", "agnes_bloor", "ore_car_man", "jimmy_zelenko", "miss_vera_toole", "janos_sabo", "old_tuesday",
  // His health is traded for yours.
  "man_in_the_glass",
]);

const times = (n: number, k: number): number => (n <= 0 ? n : Math.max(1, Math.round(n * k)));

const whoOf = (e: EnemyDef): Who => (e.role === "boss" ? "boss" : e.role === "elite" ? "hard" : "ordinary");

/** A plain hit is raised. One that counts something ("10, and 6 for every man you've beaten") is the fight's own. */
const raised = (amount: Amount, k: number): Amount => (typeof amount === "number" ? times(amount, k) : amount);

function hits(effect: Effect, k: number): Effect {
  return effect.map((o): Op => {
    if (o.op === "attack") return { ...o, amount: raised(o.amount, k) };
    if (o.op === "if") return { ...o, then: hits(o.then, k), else: hits(o.else, k) };
    return o;
  });
}

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** One of an act's people at the act's level on Hard; on Regular he is as he is printed. */
export function levelled(e: EnemyDef, act: 2 | 3): EnemyDef {
  if (OWN.has(e.id)) return e;
  const who = whoOf(e);
  const { hp, hit } = LEVEL[act][who];
  // HARD gives a hard case's man and a boss a tenth more; the table's figure is the whole of it.
  const whole = who === "ordinary" ? times(e.hp, hp) : Math.max(1, Math.round((e.hp * hp * 10000) / HARD.eliteBossHp));
  const actions = e.pattern.actions.map((a): ActionDef => {
    const effect = hits(a.effect, hit);
    return same(effect, a.effect) ? a : { ...a, hardEffect: effect };
  }) as unknown as NonEmpty<ActionDef>;
  return { ...e, hardBaseHp: whole, pattern: { ...e.pattern, actions } };
}

/**
 * Every step in it, and every one that a move of somebody's puts in its place, asks more on Hard. One that asks a single
 * symbol is a single thing (a knock, a voter), and one that pays men off is paid by the man.
 */
function askingMore<T>(x: T, k: number): T {
  if (Array.isArray(x)) return x.map((y) => askingMore(y as unknown, k)) as T;
  if (typeof x !== "object" || x === null || "payroll" in x) return x;
  const goal = x as Partial<SymbolsGoal>;
  if (goal.goal === "symbols") return goal.count! > 1 ? { ...x, hardCount: times(goal.count!, k) } : x;
  return Object.fromEntries(Object.entries(x).map(([key, y]) => [key, askingMore(y as unknown, k)])) as T;
}

/** Cases that ask in a way of their own (all in one turn; out of ten cards; lines that last a turn), and what theirs is times. */
const ITS_OWN: Readonly<Record<string, number>> = { the_old_mans_last_box: 1.17, ten_cards: 1.1, the_night_exchange: 1, the_judges_private_bottle: 1 };

/** One of an act's cases at the act's level: what its steps ask on Hard, and the days' growth unless it names its own. */
export function levelledCase(c: CaseDef, act: 2 | 3): CaseDef {
  const who: Who = c.tier === "boss" ? "boss" : c.tier === "elite" ? "hard" : "ordinary";
  const grows = GROWS[act][who];
  const k = ITS_OWN[c.id] ?? LEVEL[act][who].asks;
  const more = { ...c, beats: askingMore(c.beats, k) };
  return grows === undefined ? more : { grows, ...more };
}
