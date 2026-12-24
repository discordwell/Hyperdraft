// A fight of a run that was played (`--again ROWS --given FILE`), begun anew with one thing more: the same deck, health
// and shuffles, with it and without it, both played by the player asked for. What a thing is worth to the decks that a
// player comes to a fight with, where a fight set up by hand (position.ts) has only what somebody thought of.
//
// A kit file (kit.ts).

import * as core from "@yard/core";
import type { CaseId, Game, GameState, RelicId, Sim } from "@yard/core";
import { cardNamed, flatten } from "./kit-record.ts";
import type { KitFight, KitRow } from "./kit-row.ts";

/** What is given: relics by id, cards into the deck (a "+" after one that is better by a tier), and what goes on a list a module keeps for the run, as { train: { riders: ["mabel"] } }. */
export type Given = {
  readonly id: string;
  readonly relics?: readonly string[];
  readonly cards?: readonly string[];
  readonly run?: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>>;
  /** Another fight at the same stop of the map, by its case, and nothing else with it: a room no run has met yet, before the decks of real runs. */
  readonly room?: string;
  /** The acts it can be had in; absent, all. */
  readonly acts?: readonly number[];
};

const FIELDS: readonly string[] = ["id", "relics", "cards", "run", "room", "acts"] satisfies (keyof Given)[];

/** The things of a file's text. One that gives nothing, or by a word nobody reads, is refused: its fights would come out as they were. */
export function thingsOf(text: string): Given[] {
  const things = JSON.parse(text) as Given[];
  if (!Array.isArray(things) || things.length === 0) throw new Error("it names no thing to give");
  for (const g of things) {
    const strange = Object.keys(g).filter((k) => !FIELDS.includes(k));
    if (strange.length > 0) throw new Error(`${g.id}: nothing is given by ${strange.join(", ")} (${FIELDS.join(", ")})`);
    const gives = Boolean(g.relics?.length) || Boolean(g.cards?.length) || lists(g).length > 0;
    if (g.room === undefined && !gives) throw new Error(`${g.id}: nothing is given`);
    if (g.room !== undefined && gives) throw new Error(`${g.id}: another room is met as the run came to it, with nothing given`);
  }
  return things;
}

/**
 * The run's fight of this number, from 0, as it came to it, or with `given`. `is`: which one its row says that is; `bosses`:
 * the cases of the bosses its row met, by act.
 */
export type AtFight = { readonly id: string; readonly fight: number; readonly is: Pick<KitFight, "act" | "day" | "case">; readonly bosses?: Readonly<Record<number, string>>; readonly given?: Given };

/**
 * One who had it already plays the fight without it: `had` says so, and the fight as it came is then the one with it. A
 * card is never had: another copy of it is one card more, as it is where it is offered. `gave`: the health that changed
 * hands with the thing itself, before the fight.
 */
export type Began = { readonly state: GameState; readonly had?: true; readonly gave?: number };

/** Goes through the run's actions to the fight and begins it. */
export function fightOf(game: Game, from: GameState, keys: readonly string[], at: AtFight): Began {
  const start = dealtAgain(game, from, at.bosses ?? {});
  let state = start;
  let begun = 0;
  // Some runs open in their first fight, before any action.
  if (start.screen.screen === "encounter" && begun++ === at.fight) {
    if (at.given !== undefined) throw new Error(`${at.id}: the run opens in this fight, so nothing can be given before it`);
    return { state: asked(start, at) };
  }
  for (const key of keys) {
    const { next, begins } = step(game, state, key);
    if (begins && begun++ === at.fight) {
      asked(next, at);
      if (at.given === undefined) return { state: next };
      if (at.given.room !== undefined) return { state: otherRoom(game, state, next, key, at.given.room, at.id) };
      if (state.screen.screen === "encounter") throw new Error(`${at.id}: it begins in the step that ends the fight before it, so nothing can be given between them`);
      const had = holds(state, at.given);
      const holding = given(game, state, at.given, had);
      const gave = holding.run.hp - state.run.hp;
      const its = step(game, holding, key).next;
      if (its.screen.screen !== "encounter") throw new Error(`${at.id}: the fight is over as it begins`);
      return { state: its, ...(had ? { had } : {}), ...(gave === 0 ? {} : { gave }) };
    }
    state = next;
  }
  throw new Error(`${at.id}: the run has ${begun} fights`);
}

/**
 * The run dealt the bosses its row met. A build that lists one boss more for an act deals the same seed another one, and the
 * run could not be gone through past it (The Beast and Pelagic, 2026-12-24). A boss the build no longer has stays as dealt.
 */
function dealtAgain(game: Game, start: GameState, met: Readonly<Record<number, string>>): GameState {
  const deal = start.run.deal;
  if (deal === undefined) return start;
  const places = { ...deal.places };
  for (const act of game.content.acts) {
    const place = places[act.act];
    const boss = [act.boss, ...(act.others?.bosses ?? [])].find((b) => [...b.variants.map((v) => v.case), b.fallback].includes(met[act.act] as CaseId));
    if (place?.boss !== undefined && boss !== undefined) places[act.act] = { ...place, boss: boss.fallback };
  }
  return { ...start, run: { ...start.run, deal: { ...deal, places } } };
}

/** The state, if the fight in it is the one asked for: a fight under another's name would be told as that one. */
function asked(state: GameState, { id, fight, is }: AtFight): GameState {
  const { run, screen } = state;
  const here = screen.screen === "encounter" ? `${screen.enc.caseId} in act ${run.act} on day ${run.day}` : "over as it begins";
  if (here !== `${is.case} in act ${is.act} on day ${is.day}`) throw new Error(`${id}: the run's fight ${fight + 1} is ${here}, and its row says ${is.case} in act ${is.act} on day ${is.day}`);
  return state;
}

/** Whether a fight begins is read off the events, as a row's fights are (kit-record.ts): one step can end a fight and begin the next. */
function step(game: Game, state: GameState, key: string): { readonly next: GameState; readonly begins: boolean } {
  const legal = core.legalAction(game, state, key as Parameters<typeof core.legalAction>[2]);
  const next = legal === null ? null : core.step(game, state, legal.action, { events: true });
  if (next === null || !next.ok) throw new Error(`the run cannot be gone through again: ${key} is refused in act ${state.run.act}, on day ${state.run.day}`);
  return { next: next.state, begins: flatten(next.events).some((e) => e.e === "encounterStarted") };
}

/**
 * The fight that `key` begins from `state` with this case at the stop it goes to; `next` is what came of going there. The
 * act's last stop names no fight: its boss stands in the act (ActDef.boss, or one dealt to the run), so there the act is
 * given this one alone. That way each of an act's bosses is met by the same decks (Last Train's three an act, 2026-12-24).
 */
function otherRoom(game: Game, state: GameState, next: GameState, key: string, room: string, id: string): GameState {
  if (!Object.hasOwn(game.content.cases, room)) throw new Error(`${id}: this build has no room ${room}`);
  const to = next.run.map?.at;
  if (to === undefined || to === state.run.map?.at) throw new Error(`${id}: the fight begins at no stop of a map, so no other can stand there`);
  const boss = (kase: string): boolean => game.content.cases[kase as CaseId]?.tier === "boss";
  const last = next.screen.screen === "encounter" && boss(next.screen.enc.caseId);
  if (last !== boss(room)) throw new Error(`${id}: ${room} is ${boss(room) ? "a boss" : "no boss"}, and the fight there is ${last ? "the act's boss" : "none"}`);
  const its = structuredClone(state);
  const map = its.run.map!;
  its.run.map = { ...map, stops: map.stops.map((s) => (s.id === to ? { ...s, case: room as CaseId } : s)) };
  const there = step(last ? withBoss(game, state.run.act, room as CaseId) : game, last ? state : its, key).next;
  const begun = there.screen.screen === "encounter" ? there.screen.enc.caseId : "over as it begins";
  if (begun !== room) throw new Error(`${id}: the fight there is ${begun}, whatever its stop says`);
  return there;
}

/** The game with this boss at the act's end for every run. */
function withBoss(game: Game, act: number, kase: CaseId): Game {
  const only = (a: Game["content"]["acts"][number]): typeof a => {
    const { bosses: _, ...others } = a.others ?? {};
    return { ...a, boss: { variants: [], fallback: kase }, others };
  };
  return { ...game, content: { ...game.content, acts: game.content.acts.map((a) => (a.act === act ? only(a) : a)) as unknown as Game["content"]["acts"] } };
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
  const sim: Sim = { game, state: its, log: core.createLog(false) };
  for (const r of (g.relics ?? []) as readonly RelicId[]) {
    if (had) taken(sim, r, g.id);
    else if (!its.run.relics.includes(r)) core.giveRelic(sim, r);
  }
  const like = Object.values(its.run.deck)[0]!;
  for (const c of g.cards ?? []) {
    const { card, tier } = cardNamed(game, c);
    if (!Object.hasOwn(game.content.cards, card)) throw new Error(`${g.id}: this build has no card ${card}`);
    core.createCard(its.run, card, tier ?? game.content.tuning.starterTier ?? 0, like.lifetime, "given" as Parameters<typeof core.createCard>[4]);
  }
  const mech = (its.run as { readonly mech?: Mech }).mech;
  for (const [m, k, v] of lists(g)) {
    if (mech?.[m] === undefined) throw new Error(`${g.id}: this build's runs keep nothing under ${m}`);
    mech[m]![k] = change(mech[m]![k] ?? [], v);
  }
  return its;
}

/** Takes a relic away with what it gave. A build from before the engine could has only the relic to take. */
function taken(sim: Sim, relic: RelicId, id: string): void {
  const away = (core as { readonly takeRelicAway?: typeof core.takeRelicAway }).takeRelicAway;
  if (away !== undefined) return away(sim, relic);
  if ((sim.game.content.relics[relic]?.maxHp ?? 0) !== 0) throw new Error(`${id}: the run had it, and this build cannot take back the most health it gave`);
  sim.state.run.relics = sim.state.run.relics.filter((r) => r !== relic);
}

type Fought = Pick<KitRow, "seed" | "salt" | "fights">;

type Of<R> = { readonly row: R; readonly fight: number; readonly is: AtFight["is"]; readonly bosses: Readonly<Record<number, string>>; readonly id: string };

/** What a fight is called: the run it is of, and which one it is there. */
export const fightName = (r: Pick<KitRow, "seed" | "salt">, f: AtFight["is"]): string => `${r.seed}.${r.salt} act ${f.act} day ${f.day} ${f.case}`;

/**
 * `each` fights of every act and kind, every act's first before any second. They are spread over the runs: a run's second
 * fight of a kind waits until every run has had its first, and of the runs that wait the one with the fewest fights so
 * far is next. Ten fights of one run say little more of a thing than one does: they are all of one deck.
 */
export function fightsFor<R extends Fought>(rows: readonly R[], tiers: readonly string[], each: number): Of<R>[] {
  const all = rows.flatMap((row) => {
    const bosses = Object.fromEntries(row.fights.filter((f) => f.tier === "boss").map((f) => [f.act, f.case]));
    return row.fights.map((f, fight) => ({ row, fight, is: { act: f.act, day: f.day, case: f.case }, bosses, tier: f.tier, id: fightName(row, f) }));
  });
  const kinds = [...new Set(all.map((f) => f.is.act))].sort((x, y) => x - y).flatMap((act) =>
    tiers.map((tier) => {
      const nth = new Map<R, number>();
      return all.filter((f) => f.is.act === act && f.tier === tier).map((f) => ({ f, n: nth.set(f.row, (nth.get(f.row) ?? 0) + 1).get(f.row)! }));
    }),
  );
  const used = new Map<R, number>();
  const uses = (r: R): number => used.get(r) ?? 0;
  return Array.from({ length: each }, () => kinds.flatMap((left) => {
    if (left.length === 0) return [];
    const next = left.reduce((x, y) => (y.n < x.n || (y.n === x.n && uses(y.f.row) < uses(x.f.row)) ? y : x));
    left.splice(left.indexOf(next), 1);
    used.set(next.f.row, uses(next.f.row) + 1);
    const { row, fight, is, bosses, id } = next.f;
    return [{ row, fight, is, bosses, id }];
  })).flat();
}

/** Each fight as it came to be, and with each thing that can be had by then. */
export const askedOf = ({ id, fight, is, bosses }: Pick<Of<unknown>, "id" | "fight" | "is" | "bosses">, things: readonly Given[]): AtFight[] => [
  { id, fight, is, bosses },
  ...things.filter((g) => g.acts === undefined || g.acts.includes(is.act)).map((g) => ({ id: `${id} | ${g.id}`, fight, is, bosses, given: g })),
];
