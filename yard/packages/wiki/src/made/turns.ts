// What foes do turn by turn, played and never worked out: each fight stands in the engine against somebody with more
// health than any fight takes, who only ends their turn, and the signs over each foe are read as the game's own page
// draws them (`Reader`).

import type { Action, CaseId, Content, Difficulty, EnemyDef, EnemyId, FlagId, Game, GameState } from "@yard/core";
import { legalActions, observe, step } from "@yard/core";
import { encounterState } from "@yard/sim";
import { pickOdds } from "../behaviour.ts";
import type { Course, FightRow, Turn, TurnSign } from "../entries.ts";
import type { ComesInto } from "../entries-own.ts";
import { signOf } from "../meant.ts";
import type { Meant } from "../registry.ts";

/** How a state is read: the signs the game's page draws over a foe, by its uid, null for one that shows none; and the state with nothing that hides one. */
export type Reader = { readonly signs: (state: GameState, uid: number) => readonly Meant[] | null; readonly unhidden: (state: GameState) => GameState };

/** How many turns of a fight the wiki tells. */
export const TURNS = 8;
const TOUGH = 99_999;

/** One foe of a played fight: who it is, the first turn it moves in, and its turns from there. */
export type Played = { readonly foe: string; readonly from: number; readonly turns: readonly Turn[] };

const sum = (xs: readonly Meant[], on: "you" | "other"): number => xs.reduce((n, x) => (x.hurts === on ? n + (x.n ?? 0) * x.times : n), 0);

/** One foe's turn as its page shows it. */
export function turnOf(name: string | undefined, all: readonly Meant[]): Turn {
  const [takes, other] = [sum(all, "you"), sum(all, "other")];
  return { ...(name === undefined ? {} : { name }), signs: all.map(signOf), ...(takes > 0 ? { takes } : {}), ...(other > 0 ? { takesOther: other } : {}) };
}

const tough = new WeakMap<Game, Game>();
/** The game with health enough for any fight, the same one each time it is asked for: a run weighs the whole content of a game it has not seen. */
export function toughened(game: Game): Game {
  const had = tough.get(game) ?? { ...game, content: { ...game.content, economy: { ...game.content.economy, maxHp: TOUGH } } };
  tough.set(game, had);
  return had;
}

/** The name of the move a foe is about to make, where its page shows none: a move that does nothing has no sign, and still is one. */
function idleName(game: Game, s: GameState, uid: number): string | undefined {
  if (s.screen.screen !== "encounter") return undefined;
  const e = s.screen.enc.enemies.find((x) => (x.uid as unknown as number) === uid);
  return e === undefined ? undefined : game.content.enemies[e.enemy]?.pattern.actions.find((a) => a.id === e.intent?.action)?.name;
}

/** What stands in place of a move where a foe is there from the first and still sits the first turn out, and its page has no sign for that. */
const SITS_OUT = "Just came in";

/** How many choices a game may put before a turn can be ended. */
const CHOICES = 6;
/** The state in which a turn can be ended, and what ends it: a choice the game asks for first is made, whichever stands first. Null where the fight is over. */
function endable(g: Game, state: GameState, ends: ComesInto["ends"]): { readonly s: GameState; readonly end: Action } | null {
  let s = state;
  for (let i = 0; i <= CHOICES && s.screen.screen === "encounter"; i++) {
    const all = legalActions(g, s);
    const ways = all.map((a) => a.action).filter((a) => a.t === "endTurn"), end = ends?.(ways) ?? ways[0];
    if (end !== undefined) return { s, end };
    const r = all[0] === undefined ? null : step(g, s, all[0].action);
    if (r === null || !r.ok) return null;
    s = r.state;
  }
  return null;
}

/**
 * What has happened in every run that comes to this case, where an act's boss is met here or there by it. Regression (a new player in Harrow's wiki,
 * 2026-12-28): the Ragman is on the roofs only once he has been warned, and then calls nobody, but the page's table had him call on turns 2 and 5.
 */
const happened = (content: Content, id: CaseId): readonly FlagId[] =>
  content.acts.flatMap((a) => a.boss.variants.find((v) => v.case === id)?.when.flatMap((w) => (w.cond === "flag" && w.set ? [w.flag] : [])) ?? []);

/** A fight played for `TURNS` turns, or fewer: each foe in the order they stand, those who come later after them; for one who comes `into` it, from just before. */
export function playFight(game: Game, caseId: string, difficulty: Difficulty, read: Reader, seed: number, turns = TURNS, into?: ComesInto): Played[] {
  const g = toughened(game);
  const c = g.content.cases[caseId as keyof typeof g.content.cases]!;
  const card = g.content.starterDeck[0]!;
  const begun = encounterState(g, { caseId: c.id, difficulty, soured: false, deck: [{ card, upgraded: false }], relics: [], flags: happened(g.content, c.id), hp: TOUGH, act: c.act }, seed);
  let s = into?.from(begun) ?? begun;
  const met = new Map<number, { foe: string; from: number; turns: Turn[] }>();
  for (let t = 1; t <= turns; t++) {
    const at = endable(g, s, into?.ends);
    if (at === null) break;
    const shown = read.unhidden(at.s);
    const o = observe(g, shown);
    // A fight that ends of itself as this turn does: nobody in it acts any more.
    if (o.screen.view !== "encounter" || o.screen.enemies.some((e) => e.intent?.nothing === "closes")) break;
    for (const e of o.screen.enemies) {
      // One that comes in later is told from the turn it first moves in; one that stands there from the first sits that turn out.
      if (e.justIn === true && t > 1) continue;
      const uid = e.uid as unknown as number;
      const was = met.get(uid) ?? { foe: e.enemy as string, from: t, turns: [] };
      met.set(uid, was);
      while (was.turns.length < t - was.from) was.turns.push({ signs: [] });
      const signs = read.signs(shown, uid) ?? [];
      // Whoever makes no move this turn has the name of none where a sign says so.
      const idle = e.justIn === true || e.intent?.hesitate === true, name = e.justIn === true ? SITS_OUT : (e.intent?.name ?? idleName(g, shown, uid));
      was.turns.push(turnOf(idle && signs.length > 0 ? undefined : name, signs));
    }
    const r = step(g, at.s, at.end);
    if (!r.ok) break;
    s = r.state;
  }
  return [...met.values()];
}

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/**
 * The game with a fight that holds one foe alone, for a foe no fight sends: the first fight of its act with that foe in the
 * place of its own. The client that reads the signs knows the fight by its id.
 */
export function aloneIn(game: Game, foe: string, act: number): { readonly game: Game; readonly caseId: string } {
  const c = game.content;
  // A room whose steps ask for somebody by the name he is shown under would look for him in vain.
  const all = Object.values(c.cases).filter((x) => x.enemies.length > 0 && x.enemies.every((e) => e.cast === null));
  // A room with data of its own has it for its own foes.
  const at = all.find((x) => x.act === act && x.tier === "normal" && x.mech === undefined) ?? all.find((x) => x.act === act && x.tier === "normal") ?? all.find((x) => x.act === act) ?? all[0]!;
  // What else a slot says is of the one it was written for: how it opens, its health there, what it needs to stand there.
  const slot = { enemy: foe as EnemyId, cast: null, ownStep: at.enemies[0]!.ownStep };
  return { game: { ...game, content: { ...c, cases: { ...c.cases, [at.id]: { ...at, enemies: [slot], waves: [] } } } }, caseId: at.id };
}

/** The runs of luck a fight is played on: a turn that is the same on all of them is sure. */
export const SEEDS: readonly number[] = [7, 1013, 40009];
/** More of them, for its first two turns alone: a fight that opens in one of two ways would pass for a sure one on few. */
const OPENINGS: readonly number[] = [...SEEDS, 3, 11, 29, 101, 977];

/** One turn out of the same turn on several runs of luck, a number that luck moves told as "9 to 13"; null where more than numbers differ. */
export function oneTurn(all: readonly Turn[]): Turn | null {
  const [a, ...more] = all as readonly [Turn, ...Turn[]];
  if (more.every((x) => same(x, a))) return a;
  if (more.some((x) => x.name !== a.name || x.signs.length !== a.signs.length)) return null;
  const signs = a.signs.map((s, i): TurnSign | null => {
    const its = all.map((x) => x.signs[i]!), blank = (x: TurnSign): unknown => ({ ...x, n: null, say: x.n === undefined ? x.say : x.say.replace(x.n, "#") });
    if (its.every((x) => same(x, s))) return s;
    if (!its.every((x) => same(blank(x), blank(s)))) return null;
    const ns = its.map((x) => Number(x.n)), n = `${Math.min(...ns)} to ${Math.max(...ns)}`;
    return ns.some(Number.isNaN) ? null : { ...s, n, say: s.say.replace(s.n!, n) };
  });
  if (signs.some((s) => s === null)) return null;
  const most = (of: "takes" | "takesOther"): number => Math.max(...all.map((x) => x[of] ?? 0));
  return { ...(a.name === undefined ? {} : { name: a.name }), signs: signs as TurnSign[], ...(most("takes") > 0 ? { takes: most("takes") } : {}), ...(most("takesOther") > 0 ? { takesOther: most("takesOther") } : {}) };
}

/** A foe's turns, from its first, that come however the luck falls: for one that picks its moves only those that are the same to the letter. */
export function sureTurns(def: EnemyDef, all: readonly (readonly Turn[])[]): Turn[] {
  const most = Math.min(...all.map((x) => x.length)), out: Turn[] = [];
  for (let t = 0; t < most; t++) {
    const its = all.map((x) => x[t]!), one = def.pattern.then.kind === "pick" && !its.every((x) => same(x, its[0])) ? null : oneTurn(its);
    if (one === null) break;
    out.push(one);
  }
  return out;
}

/**
 * What a foe picks from once its sure turns are over: each move as it is first shown there, with its share where the pack
 * weighs them. A move that luck gives another number is there with each.
 */
function picksFrom(def: EnemyDef, all: readonly (readonly Turn[])[], sure: number): NonNullable<Course["then"]> {
  const { then, actions } = def.pattern;
  const seen: Turn[] = [];
  const had = new Map<string | undefined, number>();
  for (let t = sure; t < Math.max(...all.map((x) => x.length)); t++) for (const run of all) {
    const now = run[t];
    if (now === undefined || now.signs.length === 0 || (had.get(now.name) ?? t) < t || seen.some((m) => same(m, now))) continue;
    had.set(now.name, t);
    seen.push(now);
  }
  const moves = [...new Set(seen.map((m) => m.name))].flatMap((name) => ((its): Turn[] => ((one) => (one === null ? its : [one]))(oneTurn(its)))(seen.filter((m) => m.name === name)));
  // Regression (a player with the wiki, 2026-12-27): "which of these" stood over one move, and over none.
  if (then.kind !== "pick") return { line: moves.length === 1 ? "It is luck on which turns it does this." : sure === 0 ? "It is luck which of these it begins with." : "After that it is luck which of these comes.", moves };
  const share = pickOdds(then.options).later;
  const chance = (name: string | undefined): number => then.options.reduce((n, o, i) => (actions.find((a) => a.id === o.action)?.name === name ? n + share[i]! : n), 0);
  return {
    line: then.options.every((o) => o.notTwice) ? "One of these, never the same twice in a row." : "One of these, as the luck falls.",
    moves: moves.map((t) => ({ ...t, chance: Math.round(chance(t.name) * 100) / 100 })).sort((a, b) => b.chance - a.chance),
  };
}

function courseOf(def: EnemyDef, all: readonly (readonly Turn[])[]): Course {
  const turns = sureTurns(def, all);
  if (turns.length === Math.min(...all.map((x) => x.length))) return { turns };
  const then = picksFrom(def, all, turns.length);
  return then.moves.length === 0 ? { turns } : { turns, then };
}

/** How many of a kind come in later before they are told as one: they would fill a table with the same line. */
const MANY = 4;
/** One kind of foe that keeps coming in, each doing what the first of them did, told once with when they come. */
function foldAgain(rows: readonly FightRow[]): FightRow[] {
  const later = (foe: string): readonly FightRow[] => rows.filter((r) => r.foe === foe && r.from !== undefined && r.when === undefined);
  const as = (c: Course | undefined, first: Course | undefined): boolean => (c === undefined || first === undefined ? c === first : same(c.turns, first.turns.slice(0, c.turns.length)));
  const folds = new Map([...new Set(rows.map((r) => r.foe))].flatMap((foe) => {
    const all = later(foe), [first] = all;
    return first === undefined || all.length < MANY || !all.every((r) => as(r.regular, first.regular) && as(r.hard, first.hard)) ? [] : [[first, all] as const];
  }));
  const folded = new Set([...folds.values()].flat());
  return rows.flatMap((r): FightRow[] => {
    const all = folds.get(r);
    if (all === undefined) return folded.has(r) ? [] : [r];
    const turns = [...new Set(all.map((x) => x.from!))], { from, ...one } = r;
    const every = turns.length > 2 && turns.every((t, i) => t === from! + i);
    return [{ ...one, when: every ? `More of them every turn from turn ${from} on` : `More of them on turn${turns.length === 1 ? ` ${from}` : `s ${turns.slice(0, -1).join(", ")} and ${turns.at(-1)}`}` }];
  });
}

/** A fight's rows on both difficulties, played on these runs of luck. */
export function rowsOf(game: Game, caseId: string, read: Reader, seeds: readonly number[] = SEEDS, into?: ComesInto): FightRow[] {
  const on = (d: Difficulty, some: readonly number[]): Played[][] => some.map((seed) => playFight(game, caseId, d, read, seed, TURNS, into));
  const first = on("regular", seeds.slice(0, 2));
  // Two runs of luck that come out the same: nothing in this fight is left to chance.
  const some = first.length === 2 && same(first[0], first[1]) ? seeds.slice(0, 1) : [...new Set([...seeds, ...(seeds.length < SEEDS.length ? [] : OPENINGS)])];
  const [regular, hard] = [some.length === 1 ? first : [...first, ...on("regular", some.slice(2))], on("hard", some)];
  const course = (runs: readonly Played[][], foe: string, k: number): Course | null => {
    const its = runs.flatMap((run) => run.filter((x) => x.foe === foe)[k] ?? []);
    return its.length === 0 ? null : courseOf(game.content.enemies[foe as keyof typeof game.content.enemies]!, its.map((x) => x.turns));
  };
  /** Each foe of a run with which of its kind it is. */
  const numbered = (run: readonly Played[]): readonly (readonly [Played, number])[] => run.map((r, i) => [r, run.slice(0, i).filter((x) => x.foe === r.foe).length]);
  const rows = numbered(regular[0]!).map(([r, k]): FightRow => {
    const [easy, h] = [course(regular, r.foe, k)!, course(hard, r.foe, k)];
    return { foe: r.foe, ...(r.from > 1 ? { from: r.from } : {}), regular: easy, ...(h === null || same(h, easy) ? {} : { hard: h }) };
  });
  const more = numbered(hard[0]!).filter(([r, k]) => course(regular, r.foe, k) === null).map(([r, k]): FightRow => ({ foe: r.foe, from: r.from, when: "Only on Hard", regular: course(hard, r.foe, k)! }));
  return foldAgain([...rows, ...more]);
}

/**
 * A fight as the wiki tells it. One that opens in one of a few ways, each of them sure from there on, is told whole for
 * each, first the way in which most of its foes begin where their own order does.
 */
export function fightRows(game: Game, caseId: string, read: Reader): { readonly rows: readonly FightRow[]; readonly or?: readonly (readonly FightRow[])[] } {
  const opens = new Map<string, { readonly opening: readonly Played[]; readonly seeds: number[] }>();
  for (const seed of OPENINGS) {
    const opening = playFight(game, caseId, "regular", read, seed, 2);
    const key = JSON.stringify(opening);
    const had = opens.get(key) ?? { opening, seeds: [] };
    opens.set(key, had);
    had.seeds.push(seed);
  }
  const ways = [...opens.values()];
  const sure = ({ seeds: [one, two] }: (typeof ways)[number]): boolean => two === undefined || same(playFight(game, caseId, "regular", read, one!), playFight(game, caseId, "regular", read, two));
  if (ways.length < 2 || ways.length > 3 || !ways.every(sure)) return { rows: rowsOf(game, caseId, read, [...new Set([...ways.map((w) => w.seeds[0]!), ...SEEDS])].slice(0, Math.max(ways.length, SEEDS.length))) };
  const usual = ({ opening }: (typeof ways)[number]): number => opening.filter((p) => {
    const { pattern } = game.content.enemies[p.foe as keyof typeof game.content.enemies]!;
    const first = pattern.opener[0] ?? (pattern.then.kind === "cycle" ? pattern.then.order[0] : undefined);
    return pattern.actions.find((a) => a.id === first)?.name === p.turns[0]?.name;
  }).length;
  const [rows, ...or] = ways.map((w) => ({ w, n: usual(w) })).sort((a, b) => b.n - a.n).map(({ w }) => rowsOf(game, caseId, read, w.seeds.slice(0, 2)));
  return { rows: rows!, or };
}
