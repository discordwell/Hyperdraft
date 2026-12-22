// How hard Acts 2 and 3 are, in one place. A fight's file says who is in it and prints his numbers; here they are raised,
// by the act and by who he is: one of the ordinary people, a hard case's own man, or the act's boss. Act 1 stays as its
// files print it.
//
//   LEVEL  what Hard makes of a man's health, of each of his hits, and of what a step of his case asks; and how much sooner
//          the late ones come, on both settings
//   GROWS  the health the days add, for whoever is walked in on late, on both settings (core `CaseDef.grows`)
//   HARD   what else Hard adds, in every act (economy.ts)
//
// Every number a player reads is the raised one: a hit is an effect on Hard (core `hardEffect`), so the figure over his
// head, his words and the wiki all come from it. A number that a fight's rule says in its line ("8 for each") is the
// rule's own, in the fight's file, and is not raised here (OWN).

import type { ActionDef, Amount, CaseDef, Economy, Effect, EnemyDef, Growth, NonEmpty, Op, PatternDef, SymbolsGoal, WaveTurn } from "@yard/core";

/** Times what is printed: his health, each hit, and the symbols each step asks. `sooner`: how many turns earlier those who come late come, on both settings. */
type Level = { readonly hp: number; readonly hit: number; readonly asks: number; readonly sooner: number };
type Who = "ordinary" | "hard" | "boss";

export const LEVEL: Readonly<Record<2 | 3, Readonly<Record<Who, Level>>>> = {
  2: {
    ordinary: { hp: 1.2, hit: 1, asks: 1.3, sooner: 1 },
    hard: { hp: 1.4, hit: 1.15, asks: 1.3, sooner: 1 },
    boss: { hp: 1.5, hit: 1.3, asks: 1.3, sooner: 0 },
  },
  3: {
    ordinary: { hp: 1.5, hit: 1.15, asks: 1.4, sooner: 1 },
    hard: { hp: 1.7, hit: 1.3, asks: 1.4, sooner: 1 },
    boss: { hp: 1.6, hit: 1.4, asks: 1.3, sooner: 0 },
  },
};

/** A deck is stronger each day, and so is everybody in a case. In a hard case only its own man is; a boss has his day, and no other. */
export const GROWS: Readonly<Record<2 | 3, Readonly<Partial<Record<Who, Growth>>>>> = {
  2: { ordinary: { days: [2, 9], healthBps: [12500, 20000] }, hard: { days: [2, 9], healthBps: [10000, 20000] } },
  3: { ordinary: { days: [2, 9], healthBps: [10000, 14000] }, hard: { days: [2, 9], healthBps: [10000, 14000] } },
};

export const HARD: Economy["hard"] = { leadLifespan: 1, eliteBossHp: 11000, elites: 3, firstEliteBy: 10, largestStepExtra: 0, waveEarlier: 1 };

/** Times what a room does to you by itself: cold water, a fall. Nobody stands in those rooms, so it is all there is. */
const ROOM = 1.6;

/** Whose numbers are a rule's own: the line that is read before the first card names them, or his health is what the fight is about. */
const OWN: ReadonlySet<string> = new Set<string>([
  // On the Book: 8 for each you owe. Yes or No: 6 for each symbol. The Quiet House: 7 for a sleeper woken.
  "mr_pope", "alden_rooke", "ward_sleeper",
  // To be kept alive, or not to be hit at all.
  "agnes_bloor", "ore_car_man", "jimmy_zelenko", "miss_vera_toole",
  // His health is traded for yours.
  "man_in_the_glass",
]);

const times = (n: number, k: number): number => (n <= 0 ? n : Math.max(1, Math.round(n * k)));

const whoOf = (e: EnemyDef): Who => (e.role === "boss" ? "boss" : e.role === "elite" ? "hard" : "ordinary");

/** A plain hit is raised. One that counts something ("10, and 6 for every man you've beaten") is the fight's own. */
const raised = (amount: Amount, k: number): Amount => (typeof amount === "number" ? times(amount, k) : amount);

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** What a move does on Hard: its hits raised, and the Block it puts up as his health is. */
function harder(effect: Effect, hit: number, hp: number): Effect {
  return effect.map((o): Op => {
    if (o.op === "attack") return { ...o, amount: raised(o.amount, hit) };
    if (o.op === "damage" && o.target.sel === "player") return { ...o, amount: raised(o.amount, hit) };
    if (o.op === "gainBlock") return { ...o, amount: times(o.amount, hp) };
    if (o.op === "if") return { ...o, then: harder(o.then, hit, hp), else: harder(o.else, hit, hp) };
    return o;
  });
}

function harderMoves(pattern: PatternDef, hit: number, hp: number): PatternDef {
  const actions = pattern.actions.map((a): ActionDef => {
    const effect = harder(a.effect, hit, hp);
    return same(effect, a.effect) ? a : { ...a, hardEffect: effect };
  }) as unknown as NonEmpty<ActionDef>;
  return { ...pattern, actions };
}

/** One of an act's people at the act's level on Hard; on Regular he is as he is printed. */
export function levelled(e: EnemyDef, act: 2 | 3): EnemyDef {
  if (OWN.has(e.id)) return e;
  const who = whoOf(e);
  const { hp, hit } = LEVEL[act][who];
  // HARD gives a hard case's man and a boss a tenth more; the table's figure is the whole of it.
  const whole = who === "ordinary" ? times(e.hp, hp) : Math.max(1, Math.round((e.hp * hp * 10000) / HARD.eliteBossHp));
  return { ...e, hardBaseHp: whole, pattern: harderMoves(e.pattern, hit, hp) };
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

/** Cases with a way of their own (all in one turn, with a watchman on his rounds; out of ten cards), and what is theirs. */
const ITS_OWN: Readonly<Record<string, Partial<Level>>> = { the_old_mans_last_box: { asks: 1.17, sooner: 0 }, ten_cards: { asks: 1.1 } };

/** A deck closes a case in three turns or four, so whoever comes on the fourth or later comes to an empty room. Never before turn 3 on Regular. */
const sooner = (turn: WaveTurn, by: number): WaveTurn => {
  const at = (n: number): number => (n <= 3 ? n : Math.max(3, n - by));
  return turn === null ? null : typeof turn === "number" ? at(turn) : at(turn[0]) === at(turn[1]) ? at(turn[0]) : [at(turn[0]), at(turn[1])];
};

/** One of an act's cases at the act's level: what its steps ask on Hard, and the days' growth unless it names its own. */
export function levelledCase(c: CaseDef, act: 2 | 3): CaseDef {
  const who: Who = c.tier === "boss" ? "boss" : c.tier === "elite" ? "hard" : "ordinary";
  const grows = GROWS[act][who];
  const own = { ...LEVEL[act][who], ...ITS_OWN[c.id] };
  const scene = c.scene.pattern === null ? c.scene : { ...c.scene, pattern: harderMoves(c.scene.pattern, ROOM, 1) };
  const more = { ...c, scene, beats: askingMore(c.beats, own.asks), waves: c.waves.map((w) => ({ ...w, turn: sooner(w.turn, own.sooner) })) };
  return grows === undefined ? more : { grows, ...more };
}
