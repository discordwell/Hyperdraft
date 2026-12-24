// What foes do turn by turn, played and never worked out: each fight stands in the engine against somebody with more
// health than any fight takes, who only ends their turn, and the signs over each foe are read as the game's own page
// draws them (`Reader`).

import type { Difficulty, Game, GameState } from "@yard/core";
import { legalActions, observe, step } from "@yard/core";
import { encounterState } from "@yard/sim";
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
      was.turns.push(turnOf(e.intent?.name, read.signs(shown, uid) ?? []));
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

/** A fight's rows on both difficulties. */
export function rowsOf(game: Game, caseId: string, read: Reader, seed = 7): FightRow[] {
  const [regular, hard] = (["regular", "hard"] as const).map((d) => playFight(game, caseId, d, read, seed)) as [Played[], Played[]];
  const nth = new Map<string, number>();
  return regular.map((r): FightRow => {
    const k = nth.get(r.foe) ?? 0;
    nth.set(r.foe, k + 1);
    const h = hard.filter((x) => x.foe === r.foe)[k];
    const course: Course = { turns: r.turns };
    return { foe: r.foe, ...(r.from > 1 ? { from: r.from } : {}), regular: course, ...(h === undefined || same(h.turns, r.turns) ? {} : { hard: { turns: h.turns } }) };
  });
}
