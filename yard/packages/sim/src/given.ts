// A fight of a run that was played (`--again ROWS --given FILE`), begun anew with one thing more: the same deck, health
// and shuffles, with it and without it, both played by the player asked for. What a thing is worth to the decks that a
// player comes to a fight with, where a fight set up by hand (position.ts) has only what somebody thought of.
//
// A kit file (kit.ts).

import * as core from "@yard/core";
import type { CardId, Game, GameState, RelicId } from "@yard/core";
import type { KitRow } from "./kit-row.ts";

/** What is given: relics by id, cards into the deck (a "+" after one that is better by a tier), and what goes on a list a module keeps for the run, as { train: { riders: ["mabel"] } }. */
export type Given = {
  readonly id: string;
  readonly relics?: readonly string[];
  readonly cards?: readonly string[];
  readonly run?: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>>;
  /** The acts it can be had in; absent, all. */
  readonly acts?: readonly number[];
};

const FIELDS: readonly string[] = ["id", "relics", "cards", "run", "acts"] satisfies (keyof Given)[];

/** The things of a file's text. One that gives nothing, or by a word nobody reads, is refused: its fights would come out as they were. */
export function thingsOf(text: string): Given[] {
  const things = JSON.parse(text) as Given[];
  for (const g of things) {
    const strange = Object.keys(g).filter((k) => !FIELDS.includes(k));
    if (strange.length > 0) throw new Error(`${g.id}: nothing is given by ${strange.join(", ")} (${FIELDS.join(", ")})`);
    if (!g.relics?.length && !g.cards?.length && lists(g).length === 0) throw new Error(`${g.id}: nothing is given`);
  }
  return things;
}

/** The run's fight of this number, from 0, as it came to it, or with `given`. */
export type AtFight = { readonly id: string; readonly fight: number; readonly given?: Given };

/**
 * One who had it already plays the fight without it: `had` says so, and the fight as it came is then the one with it. A
 * card is never had: another copy of it is one card more, as it is where it is offered.
 */
export type Began = { readonly state: GameState; readonly had?: true };

/** Goes through the run's actions to the fight and begins it. */
export function fightOf(game: Game, start: GameState, keys: readonly string[], at: AtFight): Began {
  let state = start;
  let begun = -1;
  for (const key of keys) {
    const next = step(game, state, key);
    if (state.screen.screen !== "encounter" && next.screen.screen === "encounter" && ++begun === at.fight) {
      if (at.given === undefined) return { state: next };
      const had = holds(state, at.given);
      const its = step(game, given(game, state, at.given, had), key);
      if (its.screen.screen !== "encounter") throw new Error(`${at.id}: the fight is over as it begins`);
      return { state: its, ...(had ? { had } : {}) };
    }
    state = next;
  }
  throw new Error(`${at.id}: the run has ${begun + 1} fights`);
}

function step(game: Game, state: GameState, key: string): GameState {
  const legal = core.legalAction(game, state, key as Parameters<typeof core.legalAction>[2]);
  const next = legal === null ? null : core.step(game, state, legal.action, { events: false });
  if (next === null || !next.ok) throw new Error(`the run cannot be gone through again: ${key} is refused in act ${state.run.act}, on day ${state.run.day}`);
  return next.state;
}

type Mech = Record<string, Record<string, readonly string[] | undefined> | undefined>;
const lists = (g: Given): (readonly [string, string, readonly string[]])[] => Object.entries(g.run ?? {}).flatMap(([m, its]) => Object.entries(its).map(([k, v]) => [m, k, v] as const));

function holds(state: GameState, g: Given): true | false {
  const mech = (state.run as { readonly mech?: Mech }).mech;
  return g.cards === undefined && (g.relics ?? []).every((r) => state.run.relics.includes(r as RelicId)) && lists(g).every(([m, k, v]) => v.every((x) => mech?.[m]?.[k]?.includes(x) === true));
}

/** The state with it, or without it where the run had it. */
function given(game: Game, state: GameState, g: Given, had: boolean): GameState {
  const its = structuredClone(state);
  const change = <T>(of: readonly T[], what: readonly T[]): T[] => (had ? of.filter((x) => !what.includes(x)) : [...of, ...what.filter((x) => !of.includes(x))]);
  const strange = (g.relics ?? []).filter((r) => !Object.hasOwn(game.content.relics, r));
  if (strange.length > 0) throw new Error(`${g.id}: this build has no ${strange.join(", ")}`);
  its.run.relics = change(its.run.relics, (g.relics ?? []) as readonly RelicId[]);
  const like = Object.values(its.run.deck)[0]!;
  for (const c of g.cards ?? []) {
    const card = c.replace(/\++$/, "") as CardId;
    if (!Object.hasOwn(game.content.cards, card)) throw new Error(`${g.id}: this build has no card ${card}`);
    core.createCard(its.run, card, c.length - card.length, like.lifetime, "given" as Parameters<typeof core.createCard>[4]);
  }
  const mech = (its.run as { readonly mech?: Mech }).mech;
  for (const [m, k, v] of lists(g)) {
    if (mech?.[m] === undefined) throw new Error(`${g.id}: this build's runs keep nothing under ${m}`);
    mech[m]![k] = change(mech[m]![k] ?? [], v);
  }
  return its;
}

type Fought = Pick<KitRow, "seed" | "salt" | "fights">;

/** `each` fights of every act and kind, from as many runs as there are, every act's first before any second. */
export function fightsFor<R extends Fought>(rows: readonly R[], tiers: readonly string[], each: number): { readonly row: R; readonly fight: number; readonly act: number; readonly id: string }[] {
  const all = rows.flatMap((row) => row.fights.map((f, fight) => ({ row, fight, act: f.act, tier: f.tier, id: `${row.seed}.${row.salt} act ${f.act} day ${f.day} ${f.case}` })));
  const kinds = [...new Set(all.map((f) => f.act))].sort((x, y) => x - y).flatMap((act) =>
    tiers.map((tier) => {
      // A run's second fight of a kind waits until every run has had its first.
      const nth = new Map<R, number>();
      const its = all.filter((f) => f.act === act && f.tier === tier).map((f) => ({ f, n: nth.set(f.row, (nth.get(f.row) ?? 0) + 1).get(f.row)! }));
      return its.sort((x, y) => x.n - y.n).slice(0, each).map((x) => x.f);
    }),
  );
  return Array.from({ length: each }, (_, i) => kinds.flatMap((k) => k[i] ?? [])).flat().map(({ row, fight, act, id }) => ({ row, fight, act, id }));
}

/** Each fight as it came to be, and with each thing that can be had by then. */
export const askedOf = (id: string, fight: number, act: number, things: readonly Given[]): AtFight[] => [
  { id, fight },
  ...things.filter((g) => g.acts === undefined || g.acts.includes(act)).map((g) => ({ id: `${id} | ${g.id}`, fight, given: g })),
];
