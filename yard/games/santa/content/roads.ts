// The map told to whoever reads it as text: who sleeps in which house and what they give for a present, what became of those he has been to, who
// comes after him, and the sack. The page says each where its house, Krampus or the sack is pointed at, in the same words (stops.ts); what the
// map's own lines say already (what a house pays, where its ways lead) is left to them, and so is the tale of whoever sleeps there.

import type { Game, MapStop, RunState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, aheadOf, bossCase, openStops, rewardText } from "../../../packages/core/src/index.ts";
import { HOUSE, livesHere } from "./houses.ts";
import { brought } from "./krampus.ts";
import { LAST_ACT, nightOf, sackOnMap } from "./night.ts";
import { said, type Sign } from "./signs.ts";
import { krampusTold, sackTold, stopTold } from "./stops.ts";

/** Lines of what is the same for several houses: the words, and each house they are for. */
function together(all: readonly (readonly [house: string, words: string])[]): readonly (readonly [string, readonly string[]])[] {
  const by = new Map<string, readonly string[]>();
  for (const [house, words] of all) by.set(words, [...(by.get(words) ?? []), house]);
  return [...by];
}

/** `MapView.owes` (packages/core/src/run/map.ts): the houses he can still come to, then those he has been in. One he can come to no more has nothing for him. */
export function roads(game: Game, run: RunState): readonly string[] {
  const { map } = run, night = nightOf(run);
  if (map === undefined || night === null) return [];
  const home = livesHere(run), been = (s: MapStop): boolean => map.taken.includes(s.id), can = new Set(openStops(game, run).flatMap((s) => [s.id, ...aheadOf(map, s.id)]));
  const signOf = (s: MapStop): Sign => {
    const who = home.get(s.id) ?? null, last = s.kind === LAST_STOP && !been(s) ? game.content.cases[bossCase(game, run)]! : null;
    // The last act's pays nothing: the night is over with it.
    const pays = last === null || run.act === LAST_ACT ? "" : rewardText(game, run, last, false);
    const { title, line } = stopTold({ place: HOUSE.get(s.kind)!, word: "", name: last?.name, pays, line: "", been: been(s) ? "taken" : undefined, who: who === null ? null : { ...who, did: "" }, lit: been(s) && who !== null && night.gave.includes(who.id), krampus: been(s) && s.id !== map.at, only: null });
    return { title, line: line.trim() };
  };
  const houses = map.stops.filter((s) => HOUSE.has(s.kind)).map((s) => ({ s, sign: signOf(s) })).filter(({ sign }) => sign.line !== "");
  return [
    // One person may sleep in several houses that no road joins.
    ...together(houses.filter(({ s }) => can.has(s.id)).map(({ s, sign }) => [s.id, said(sign)])).map(([words, at]) => `${at.join(" ")} ${words}`),
    ...together(houses.filter(({ s }) => been(s)).map(({ s, sign }) => [`${s.id} ${sign.title}`, sign.line])).map(([words, at]) => `${at.join(", ")}: ${words}`),
    ...(run.act === LAST_ACT ? [] : [said({ title: "Krampus", line: krampusTold({ brings: brought(game, run), left: night.been.filter((id) => !night.gave.includes(id)).length, gave: night.gave.length }) })]),
    said(sackTold(sackOnMap(run, night))),
  ];
}
