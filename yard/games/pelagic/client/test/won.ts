// A run on the page of a reward for a hunt it has just won, for said.test.tsx, said.browser.ts and stops.test.tsx.

import type { GameState, Json, RewardChoice } from "../../../../packages/core/src/index.ts";
import { cloneState, deckCards, relicPool } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { fightId } from "../../content/fights.ts";
import { FIGHTS, STOP } from "../../content/keys.ts";
import type { FallRun } from "../../mechanics/types.ts";
import { FALL } from "../../mechanics/types.ts";
import { fresh, id, runOf } from "../../test/helpers/run.ts";

export type Won = { readonly before?: readonly string[]; readonly home?: readonly string[]; readonly gone?: readonly string[] };

/** The pages a fight of this tier pays: a keepsake first where it is hard or a boss's, then a card of three. */
export function paysOf(key: string): readonly RewardChoice[] {
  const f = FIGHTS.find((x) => x.key === key)!;
  const card: RewardChoice = { choice: "card", options: ["rockfish", "wreckfish", "nip"].map((k) => ({ card: id(k), tier: 0 })) };
  if (f.tier === "normal") return [card];
  const run = { ...fresh(game).run, act: f.act };
  return [f.tier === "boss" ? { choice: "bossRelic", options: Object.values(game.content.relics).filter((r) => r.place?.at === "case" && r.place.cases.includes(fightId(key))).map((r) => r.id) } : { choice: "eliteRelic", options: relicPool(game, run, ["common"]).slice(0, 2) }, card];
}

/**
 * The run on its reward for `key`, on the page `at` of it. `before`: the hunts won earlier in the act; `home` and
 * `gone`: the cards, by key, that stayed at home or left the deck.
 */
export function wonAt(key: string, at = 0, { before = [], home = [], gone = [] }: Won = {}): GameState {
  const f = FIGHTS.find((x) => x.key === key)!;
  const s = cloneState(fresh(game));
  const map = s.run.map!;
  const kindOf = (k: string): string => (FIGHTS.find((x) => x.key === k)!.tier === "elite" ? STOP.hard : STOP.fight);
  const last = f.tier === "boss" ? map.stops.find((x) => x.kind === "last")! : undefined;
  const road = map.stops.filter((x) => x.kind !== "last").slice(0, before.length + 1);
  const won = [...before, ...(last === undefined ? [key] : [])];
  const stops = map.stops.map((x) => {
    const k = won[road.indexOf(x)];
    return x === last ? { ...x, case: fightId(key) } : k === undefined ? x : { ...x, kind: kindOf(k), case: fightId(k) };
  });
  const here = last ?? road[won.length - 1]!;
  s.run.act = f.act;
  s.run.lastEncounter = { case: fightId(key), result: "victory", way: null, turns: 4 };
  // Hurt, so PASS says all it pays and is at its widest.
  s.run.hp = s.run.maxHp - 20;
  s.run.map = { ...map, act: f.act, stops, at: here.id, taken: [...road.slice(0, before.length).map((x) => x.id), here.id] };
  s.run.deck = Object.fromEntries(Object.entries(s.run.deck).filter(([, c]) => !gone.some((k) => c.card === id(k))));
  const r: FallRun = { ...runOf(s), home: deckCards(s.run).filter((c) => home.some((k) => c.card === id(k))).map((c) => c.uid) };
  s.run.mech = { ...s.run.mech, [FALL]: r as unknown as Json };
  return { ...s, screen: { screen: "reward", queue: paysOf(key).slice(at), later: [], followUps: [], bossClosed: f.tier === "boss" } };
}
