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

/** A fight played for `TURNS` turns: each foe in the order they stand, those who come later after them. */
export function playFight(game: Game, caseId: string, difficulty: Difficulty, read: Reader, seed: number): Played[] {
  const g = toughened(game);
  const c = g.content.cases[caseId as keyof typeof g.content.cases]!;
  const card = g.content.starterDeck[0]!;
  let s = encounterState(g, { caseId: c.id, difficulty, soured: false, deck: [{ card, upgraded: false }], relics: [], flags: [], hp: TOUGH, act: c.act }, seed);
  const met = new Map<number, { foe: string; from: number; turns: Turn[] }>();
  for (let t = 1; t <= TURNS; t++) {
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
  const at = all.find((x) => x.act === act && x.tier === "normal") ?? all.find((x) => x.act === act) ?? all[0]!;
  const slot = { ...at.enemies[0]!, enemy: foe } as (typeof at.enemies)[number] & { skip?: number };
  delete slot.skip;
  return { game: { ...game, content: { ...c, cases: { ...c.cases, [at.id]: { ...at, enemies: [slot], waves: [] } } } }, caseId: at.id };
}

/** The runs of luck a fight is played on: a turn that is the same on all of them is sure. */
export const SEEDS: readonly number[] = [7, 1013, 40009];

/** How many of a foe's turns, from its first, are the same however the luck falls. */
export function sureTurns(all: readonly (readonly Turn[])[]): number {
  const most = Math.min(...all.map((x) => x.length));
  for (let t = 0; t < most; t++) if (!all.every((x) => same(x[t], all[0]![t]))) return t;
  return most;
}

/** What a foe picks from once its sure turns are over: each move as it is first shown there, with its share where the pack weighs them. */
function picksFrom(def: EnemyDef, later: readonly Turn[]): NonNullable<Course["then"]> {
  const { then, actions } = def.pattern;
  const moves = [...new Map([...later].reverse().filter((t) => t.signs.length > 0).map((t) => [t.name, t] as const)).values()].reverse();
  if (then.kind !== "pick") return { line: "What comes after that goes by how the fight goes: one of these.", moves };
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
  return sure === turns.length ? { turns } : { turns: turns.slice(0, sure), then: picksFrom(def, all.flatMap((x) => x.slice(sure))) };
}

/** A fight's rows on both difficulties. */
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
