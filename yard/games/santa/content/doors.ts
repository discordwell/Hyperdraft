// Doors into the night, by address (`?start=krampus-list`): a run set down where a real one stood, so that a late act or a boss can be
// looked at without the night before it. starts.ts holds what those runs had with them, by ids; the run goes on from there as any does.

import type { ActNo, CardUid, Game, GameState, Sim } from "../../../packages/core/src/index.ts";
import { LAST_STOP, SCHEMA, caseAt, cardId, caseId, contentHash, createLog, deckCards, ensureMap, initialRun, openStops, relicId, rowOf, seed, startDay, travel } from "../../../packages/core/src/index.ts";
import { STARTS, type StartName } from "./starts.ts";
import type { Night } from "./night.ts";

/** What a run had with it as it came there. A card with a plus is improved. */
export type Start = {
  /** The run it was taken from: its map, who sleeps in which house, and what comes up in its hands. */
  readonly seed: number;
  readonly act: ActNo;
  /** The fight it opens on, the act's last, and the stops of this act on the way there; without them it opens on the act's map. */
  readonly boss?: string;
  readonly road?: readonly string[];
  /** What is left of the night, and how long it was. */
  readonly hp: number; readonly maxHp: number;
  readonly cookies: number;
  readonly deck: readonly string[];
  /** The reindeer among them; and how many fights those that wear out have been through. */
  readonly artifacts: readonly string[]; readonly worn?: Readonly<Record<string, number>>;
  readonly sack: number;
  /** Who got a present; at whose desk he stood in the acts before, and in this one. */
  readonly gave: readonly string[]; readonly before: readonly string[]; readonly here: readonly string[];
  /** The skylights he looked into. */
  readonly met: Night["met"];
  /** Cards of the deck: the one in every first hand, and the one that finished the first foe of the night. */
  readonly first?: string; readonly bested?: string;
  readonly moved?: true;
  /** Cards a machine has taken out for cookies. */
  readonly removed?: number;
};

export function open(game: Game, s: Start): GameState {
  const deck = s.deck.map((c) => ({ card: cardId(c.replace("+", "")), upgraded: c.endsWith("+") }));
  const run = initialRun(game, { seed: seed(s.seed), difficulty: "regular", deck, hp: s.hp, gold: s.cookies, relics: s.artifacts.map(relicId) });
  const uid = (c: string): CardUid => deckCards(run)[s.deck.indexOf(c)]!.uid;
  run.act = s.act;
  run.maxHp = s.maxHp;
  run.removals = s.removed ?? 0;
  if (s.worn !== undefined) run.worn = s.worn;
  const night: Night = { met: s.met, sack: s.sack, gave: s.gave, desk: null, been: [...s.before, ...s.here], before: s.before, halves: true, all34: true, ...(s.first === undefined ? {} : { first: uid(s.first) }), ...(s.bested === undefined ? {} : { bested: uid(s.bested) }), ...(s.moved === undefined ? {} : { moved: s.moved }) };
  run.mech = { ...run.mech, limit: night };
  const { boss } = s;
  const dealt = boss === undefined ? run : { ...run, deal: { last: [], ...run.deal, places: { ...run.deal?.places, [s.act]: { ...run.deal?.places[s.act], boss: caseId(boss) } } } };
  const sim: Sim = { game, state: { schema: SCHEMA, contentHash: contentHash(game.content), run: dealt, screen: { screen: "board" } }, log: createLog(false) };
  if (boss === undefined) startDay(sim);
  else toTheLast(sim, s.road ?? []);
  return sim.state;
}

/** Along the road to the act's last stop, and in. Where the maps are made otherwise by now, by the first way there is. */
function toTheLast(sim: Sim, road: readonly string[]): void {
  const { run } = sim.state, map = ensureMap(sim);
  for (;;) {
    const ways = openStops(sim.game, run), s = ways.find((x) => road.includes(x.id)) ?? ways[0]!;
    run.day = s.row + 1;
    if (s.kind === LAST_STOP) return travel(sim, s.id);
    const met = caseAt(map, s);
    if (met !== null) run.closed.push(met);
    map.at = s.id;
    map.taken.push(s.id);
    map.passed.push(...rowOf(map, s.row).flatMap((x) => (x.id === s.id ? [] : [x.id])));
  }
}

/** Every door, as the engine has them: always the same run, whatever the page rolled. */
export const doors = (game: Game): Readonly<Record<StartName, () => GameState>> => Object.fromEntries(Object.entries<Start>(STARTS).map(([name, s]) => [name, () => open(game, s)])) as Record<StartName, () => GameState>;
