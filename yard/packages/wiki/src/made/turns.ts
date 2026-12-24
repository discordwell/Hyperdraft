// What foes do turn by turn, played and never worked out: each fight stands in the engine against somebody with more
// health than any fight takes, who only ends their turn, and the signs over each foe are read as the game's own page
// draws them (`Reader`).

import type { Difficulty, EnemyDef, Game, GameState } from "@yard/core";
import { legalActions, observe, step } from "@yard/core";
import { encounterState } from "@yard/sim";
import { pickOdds } from "../behaviour.ts";
import type { Course, FightRow, Turn, TurnSign } from "../entries.ts";
import type { Meant } from "../registry.ts";

/** How a state is read: the signs the game's page draws over a foe, by its uid, null for one that shows none; and the state with nothing that hides one. */
export type Reader = { readonly signs: (state: GameState, uid: number) => readonly Meant[] | null; readonly unhidden: (state: GameState) => GameState };

/** How many turns of a fight the wiki tells. */
export const TURNS = 8;
const TOUGH = 99_999;

/** One foe of a played fight: who it is, the first turn it moves in, and its turns from there. */
export type Played = { readonly foe: string; readonly from: number; readonly turns: readonly Turn[] };

const signOf = ({ glyph, n, times, say, at, tone }: Meant): TurnSign => ({
  sign: glyph, ...(n === null ? {} : { n: String(n) }), ...(times > 1 ? { times } : {}), ...(at === undefined ? {} : { at }), say, ...(tone === undefined ? {} : { tone }),
});
const sum = (xs: readonly Meant[], on: "you" | "other"): number => xs.reduce((n, x) => (x.hurts === on ? n + (x.n ?? 0) * x.times : n), 0);

/** One foe's turn as its page shows it. */
export function turnOf(name: string | undefined, all: readonly Meant[]): Turn {
  const [takes, other] = [sum(all, "you"), sum(all, "other")];
  return { ...(name === undefined ? {} : { name }), signs: all.map(signOf), ...(takes > 0 ? { takes } : {}), ...(other > 0 ? { takesOther: other } : {}) };
}

/** The game with health enough for any fight. */
export const toughened = (game: Game): Game => ({ ...game, content: { ...game.content, economy: { ...game.content.economy, maxHp: TOUGH } } });

/** The name of the move a foe is about to make, where its page shows none: a move that does nothing has no sign, and still is one. */
function idleName(game: Game, s: GameState, uid: number): string | undefined {
  if (s.screen.screen !== "encounter") return undefined;
  const e = s.screen.enc.enemies.find((x) => (x.uid as unknown as number) === uid);
  return e === undefined ? undefined : game.content.enemies[e.enemy]?.pattern.actions.find((a) => a.id === e.intent?.action)?.name;
}

/** A fight played for `TURNS` turns, or fewer: each foe in the order they stand, those who come later after them. */
export function playFight(game: Game, caseId: string, difficulty: Difficulty, read: Reader, seed: number, turns = TURNS): Played[] {
  const g = toughened(game);
  const c = g.content.cases[caseId as keyof typeof g.content.cases]!;
  const card = g.content.starterDeck[0]!;
  let s = encounterState(g, { caseId: c.id, difficulty, soured: false, deck: [{ card, upgraded: false }], relics: [], flags: [], hp: TOUGH, act: c.act }, seed);
  const met = new Map<number, { foe: string; from: number; turns: Turn[] }>();
  for (let t = 1; t <= turns; t++) {
    if (s.screen.screen !== "encounter") break;
    const shown = read.unhidden(s);
    const o = observe(g, shown);
    if (o.screen.view !== "encounter") break;
    for (const e of o.screen.enemies) {
      if (e.justIn === true) continue;
      const uid = e.uid as unknown as number;
      const was = met.get(uid) ?? { foe: e.enemy as string, from: t, turns: [] };
      met.set(uid, was);
      while (was.turns.length < t - was.from) was.turns.push({ signs: [] });
      was.turns.push(turnOf(e.intent?.name ?? idleName(g, shown, uid), read.signs(shown, uid) ?? []));
    }
    const end = legalActions(g, s).find((a) => a.action.t === "endTurn");
    if (end === undefined) break;
    const r = step(g, s, end.action);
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
  const all = Object.values(c.cases);
  // A room with data of its own has it for its own foes.
  const at = all.find((x) => x.act === act && x.tier === "normal" && x.mech === undefined) ?? all.find((x) => x.act === act && x.tier === "normal") ?? all.find((x) => x.act === act) ?? all[0]!;
  const slot = { ...at.enemies[0]!, enemy: foe } as (typeof at.enemies)[number] & { skip?: number };
  delete slot.skip;
  return { game: { ...game, content: { ...c, cases: { ...c.cases, [at.id]: { ...at, enemies: [slot], waves: [] } } } }, caseId: at.id };
}

/** The runs of luck a fight is played on: a turn that is the same on all of them is sure. */
export const SEEDS: readonly number[] = [7, 1013, 40009];
/** More of them, for its first two turns alone: a fight that opens in one of two ways would pass for a sure one on few. */
const OPENINGS: readonly number[] = [...SEEDS, 3, 11, 29, 101, 977];

/** How many of a foe's turns, from its first, are the same however the luck falls. */
export function sureTurns(all: readonly (readonly Turn[])[]): number {
  const most = Math.min(...all.map((x) => x.length));
  for (let t = 0; t < most; t++) if (!all.every((x) => same(x[t], all[0]![t]))) return t;
  return most;
}

/**
 * What a foe picks from once its sure turns are over: each move as it is first shown there, with its share where the pack
 * weighs them. A move that luck gives another number is there with each.
 */
function picksFrom(def: EnemyDef, all: readonly (readonly Turn[])[], sure: number): NonNullable<Course["then"]> {
  const { then, actions } = def.pattern;
  const moves: Turn[] = [];
  const had = new Map<string | undefined, number>();
  for (let t = sure; t < Math.max(...all.map((x) => x.length)); t++) for (const run of all) {
    const now = run[t];
    if (now === undefined || now.signs.length === 0 || (had.get(now.name) ?? t) < t || moves.some((m) => same(m, now))) continue;
    had.set(now.name, t);
    moves.push(now);
  }
  if (then.kind !== "pick") return { line: sure === 0 ? "It is luck which of these it begins with." : "After that it is luck which of these comes.", moves };
  const share = pickOdds(then.options).later;
  const chance = (name: string | undefined): number => then.options.reduce((n, o, i) => (actions.find((a) => a.id === o.action)?.name === name ? n + share[i]! : n), 0);
  return {
    line: then.options.every((o) => o.notTwice) ? "One of these, never the same twice in a row." : "One of these, as the luck falls.",
    moves: moves.map((t) => ({ ...t, chance: Math.round(chance(t.name) * 100) / 100 })).sort((a, b) => b.chance - a.chance),
  };
}

function courseOf(def: EnemyDef, all: readonly (readonly Turn[])[]): Course {
  const turns = all[0]!;
  const sure = sureTurns(all);
  return sure === turns.length ? { turns } : { turns: turns.slice(0, sure), then: picksFrom(def, all, sure) };
}

/** A fight's rows on both difficulties, played on these runs of luck. */
export function rowsOf(game: Game, caseId: string, read: Reader, seeds: readonly number[] = SEEDS): FightRow[] {
  const on = (d: Difficulty, some: readonly number[]): Played[][] => some.map((seed) => playFight(game, caseId, d, read, seed));
  const first = on("regular", seeds.slice(0, 2));
  // Two runs of luck that come out the same: nothing in this fight is left to chance.
  const more = first.length === 2 && same(first[0], first[1]) ? 1 : seeds.length;
  const [regular, hard] = [more === 1 ? first : [...first, ...on("regular", seeds.slice(2))], on("hard", seeds.slice(0, more))];
  const nth = new Map<string, number>();
  return regular[0]!.map((r): FightRow => {
    const k = nth.get(r.foe) ?? 0;
    nth.set(r.foe, k + 1);
    const def = game.content.enemies[r.foe as keyof typeof game.content.enemies]!;
    const course = (runs: readonly Played[][]): Course | null => {
      const its = runs.flatMap((run) => run.filter((x) => x.foe === r.foe)[k] ?? []);
      return its.length === 0 ? null : courseOf(def, its.map((x) => x.turns));
    };
    const [easy, h] = [course(regular)!, course(hard)];
    return { foe: r.foe, ...(r.from > 1 ? { from: r.from } : {}), regular: easy, ...(h === null || same(h, easy) ? {} : { hard: h }) };
  });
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
