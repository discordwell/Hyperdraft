// How hard Acts 2 and 3 are, in one place. A fight's file says who is in it and prints his numbers; here they are raised,
// by the act and by who he is: one of the ordinary people, a hard case's own man, or the act's boss. Act 1 stays as its
// files print it.
//
//   LEVEL  what Hard makes of a man's health, of each of his hits, and of what a step of his case asks; and how much sooner
//          the late ones come, on both settings
//   GROWS  the health the days add, for whoever is walked in on late, on both settings (core `CaseDef.grows`)
//   MEANWHILE  what the man of a hard case hits for, on Hard, with a move that only gets him ready
//   HARD   what else Hard adds, in every act (economy.ts)
//
// Every number a player reads is the raised one: a hit is an effect on Hard (core `hardEffect`), so the figure over his
// head, his words and the wiki all come from it. A number that a fight's rule says in its line ("8 for each") is the
// rule's own, in the fight's file, and is not raised here (MEN).

import type { ActionDef, Amount, CaseDef, Economy, Effect, EnemyDef, Growth, NonEmpty, Op, PatternDef, SymbolsGoal, WaveTurn } from "@yard/core";
import { attack } from "./dsl.ts";

/** Times what is printed: his health, each hit, and the symbols each step asks. `sooner`: how many turns earlier those who come late come, on both settings. */
type Level = { readonly hp: number; readonly hit: number; readonly asks: number; readonly sooner: number };
type Who = "ordinary" | "hard" | "boss";

export const LEVEL: Readonly<Record<2 | 3, Readonly<Record<Who, Level>>>> = {
  2: {
    ordinary: { hp: 1, hit: 1, asks: 1.2, sooner: 1 },
    hard: { hp: 1.4, hit: 1.25, asks: 1.25, sooner: 1 },
    boss: { hp: 1.35, hit: 1.15, asks: 1.25, sooner: 0 },
  },
  3: {
    ordinary: { hp: 1.35, hit: 1.1, asks: 1.35, sooner: 1 },
    hard: { hp: 1.7, hit: 1.3, asks: 1.35, sooner: 1 },
    boss: { hp: 1.6, hit: 1.3, asks: 1.3, sooner: 0 },
  },
};

/** A deck is stronger each day, and so is everybody in a case. In a hard case only its own man is; a boss has his day, and no other. */
export const GROWS: Readonly<Record<2 | 3, Readonly<Partial<Record<Who, Growth>>>>> = {
  2: { ordinary: { days: [2, 9], healthBps: [12500, 20000] }, hard: { days: [2, 9], healthBps: [10000, 20000] } },
  3: { ordinary: { days: [2, 9], healthBps: [10000, 14000] }, hard: { days: [2, 9], healthBps: [10000, 14000] } },
};

export const HARD: Economy["hard"] = { leadLifespan: 1, eliteBossHp: 11000, elites: 3, firstEliteBy: 10, largestStepExtra: 0, waveEarlier: 1 };

/** A hard case has no free turn in it on Hard: he pours, prays or puts his guard up, and hits for this much with it. A move that brings somebody, and one that is a rest, stays what it is. */
const MEANWHILE: Readonly<Record<2 | 3, number>> = { 2: 8, 3: 12 };

/** Times what a room does to you by itself: cold water, a fall. Nobody stands in those rooms, so it is all there is. */
const ROOM = 1.6;

/** People with a level of their own, over their row's. */
const MEN: Readonly<Record<string, Partial<Pick<Level, "hp" | "hit">>>> = {
  // The line that is read before the first card says what he hits for, 8 for each you owe.
  mr_pope: { hit: 1 },
  // To be kept alive, or not to be hit at all.
  agnes_bloor: { hp: 1, hit: 1 }, ore_car_man: { hp: 1, hit: 1 }, jimmy_zelenko: { hp: 1, hit: 1 }, miss_vera_toole: { hp: 1, hit: 1 },
  // What they gather up as they go does the rest.
  soldier_dace: { hit: 1.1 }, vail: { hit: 1.15 },
  // His health is traded for yours.
  man_in_the_glass: { hp: 1 },
  // The windows mend him, so more health is only more turns: he is sharper instead, and so is the man at the top of the Incline.
  ashworth_in_court: { hp: 1.2, hit: 1.6 }, ashworth_at_the_top: { hit: 1.6 },
};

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

/** A move that hits nobody: it makes somebody on his side stronger, or your deck worse. */
const onlyGetsReady = (effect: Effect): boolean =>
  effect.length > 0 && effect.every((o) => o.op === "advance" || o.op === "gainBlock" || o.op === "addJunk" || (o.op === "applyStatus" && o.status === "grit"));

function harderMoves(pattern: PatternDef, hit: number, hp: number, meanwhile = 0): PatternDef {
  const actions = pattern.actions.map((a): ActionDef => {
    // A move with numbers of its own for Hard keeps them (dsl.ts `onHard`): its fight's line gives them.
    const raisedMove = harder(a.effect, hit, hp);
    const effect = a.hardEffect ?? (meanwhile > 0 && onlyGetsReady(a.effect) ? [attack(meanwhile), ...raisedMove] : raisedMove);
    return same(effect, a.effect) ? a : { ...a, hardEffect: effect };
  }) as unknown as NonEmpty<ActionDef>;
  return { ...pattern, actions };
}

/** One of an act's people at the act's level on Hard; on Regular he is as he is printed. */
export function levelled(e: EnemyDef, act: 2 | 3): EnemyDef {
  const who = whoOf(e);
  const { hp, hit } = { ...LEVEL[act][who], ...MEN[e.id] };
  // HARD gives a hard case's man and a boss a tenth more; the table's figure is the whole of it.
  const whole = who === "ordinary" ? times(e.hp, hp) : Math.max(1, Math.round((e.hp * hp * 10000) / HARD.eliteBossHp));
  return { ...e, hardBaseHp: whole, pattern: harderMoves(e.pattern, hit, hp, who === "hard" ? MEANWHILE[act] : 0) };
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

/** Cases with a level of their own, over their row's; `grows` too. */
const CASES: Readonly<Record<string, Partial<Pick<Level, "asks" | "sooner">> & { readonly grows?: Growth }>> = {
  // All in one turn, with a watchman on his rounds. Out of ten cards.
  the_old_mans_last_box: { asks: 1.17, sooner: 0 }, ten_cards: { asks: 1.08 },
  // Two diggers that hit harder each turn, and a page that is full on the third: turns are dear there as it is.
  down_number_nine: { asks: 1.1, sooner: 0, grows: { days: [2, 9], healthBps: [10000, 15000] } }, on_the_book: { asks: 1.1, sooner: 0, grows: { days: [2, 9], healthBps: [10000, 16000] } },
  the_wire_chief: { asks: 1.15 },
  // Five witnesses are turns enough.
  pruitt_against_the_ashworth_trust: { asks: 1.15 },
  // The last fight before each boss comes by itself, to whoever is left: it is no harder than it was.
  union_hall_the_last_rally: { asks: 1.15, sooner: 0, grows: { days: [2, 9], healthBps: [10000, 15000] } }, the_reading_room: { asks: 1.15, sooner: 0, grows: { days: [2, 9], healthBps: [7500, 7500] } },
};

/** A deck closes a case in three turns or four, so whoever comes on the fourth or later comes to an empty room. Never before turn 3 on Regular. */
const sooner = (turn: WaveTurn, by: number): WaveTurn => {
  const at = (n: number): number => (n <= 3 ? n : Math.max(3, n - by));
  return turn === null ? null : typeof turn === "number" ? at(turn) : at(turn[0]) === at(turn[1]) ? at(turn[0]) : [at(turn[0]), at(turn[1])];
};

/** One of an act's cases at the act's level: what its steps ask on Hard, and the days' growth unless it names its own. */
export function levelledCase(c: CaseDef, act: 2 | 3): CaseDef {
  const who: Who = c.tier === "boss" ? "boss" : c.tier === "elite" ? "hard" : "ordinary";
  const { grows, ...own } = { ...LEVEL[act][who], grows: GROWS[act][who], ...CASES[c.id] };
  const scene = c.scene.pattern === null ? c.scene : { ...c.scene, pattern: harderMoves(c.scene.pattern, ROOM, 1) };
  const more = { ...c, scene, beats: askingMore(c.beats, own.asks), waves: c.waves.map((w) => ({ ...w, turn: sooner(w.turn, own.sooner) })) };
  return grows === undefined ? more : { grows, ...more };
}
