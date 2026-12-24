// A run come to an event that is dug (content/digs.ts), for the tests: on a map of its own where that event stands, one
// row before it and then on it, as travel enters a stop. What the page shows there is client/event.ts's.

import type { GameEvent, GameState } from "../../../../packages/core/src/index.ts";
import { actionKey, cloneState, legalActions, makeMap, newRun, seed, step } from "../../../../packages/core/src/index.ts";
import type { DigView } from "../../client/event.ts";
import { eventPage } from "../../client/event.ts";
import type { DigKey } from "../../content/digs.ts";
import { DIGS } from "../../content/digs.ts";
import { EVENTS } from "../../content/events.ts";
import { game } from "../../content/index.ts";
import { eventHere } from "../../mechanics/course/events.ts";
import { COURSE } from "../../mechanics/types.ts";
import type { CourseRun } from "../../mechanics/types.ts";
import { flat } from "./course-fixture.ts";
import { intoFirstFight } from "./first-fight.ts";

export type AtDig = { readonly state: GameState; readonly page: DigView };

/** The event a site is dug at. */
export const eventOf = (key: DigKey) => EVENTS.find((e) => e.dig === key)!;

/** Every run of the seeds from `from` that comes to this site in this act, `most` of them, as she arrives. */
export function atDigs(key: DigKey, act: 1 | 2 | 3, most: number, from = 1): GameState[] {
  const out: GameState[] = [];
  for (let n = from; out.length < most && n < from + 40 * most; n++) {
    const s = cloneState(intoFirstFight(game, newRun(game, { seed: seed(n), difficulty: "regular" })));
    s.screen = { screen: "board" };
    s.run.act = act;
    const map = makeMap(game, s.run, act);
    s.run.map = map;
    const r = s.run.mech?.[COURSE] ?? null;
    const stop = map.stops.find((x) => {
      map.at = x.id;
      return x.kind === "bench" && x.row > 0 && eventHere(game, s.run, r)?.def.dig === key;
    });
    if (stop === undefined) continue;
    map.at = map.stops.find((x) => x.row === stop.row - 1 && x.to.includes(stop.id))!.id;
    s.run.day = stop.row;
    const go = legalActions(game, s).find((l) => actionKey(l.action) === `travel:${stop.id}`);
    if (go === undefined) throw new Error(`no way on to ${stop.id}: ${legalActions(game, s).map((l) => actionKey(l.action)).join(", ")}`);
    const r2 = step(game, s, go.action);
    if (!r2.ok) throw new Error(r2.rejected.reason);
    out.push(r2.state);
  }
  return out;
}

/** What the page of the event shows, or null once she has gone on. */
export const digPage = (s: GameState): DigView | null => eventPage(game, s)?.dig ?? null;

/** Takes one of the site's acts. */
export function digStep(s: GameState, payload: string): { readonly state: GameState; readonly events: GameEvent[] } {
  const r = step(game, s, { t: "mech", id: COURSE, payload });
  if (!r.ok) throw new Error(`${payload}: ${r.rejected.reason}`);
  return { state: r.state, events: flat(r.events) };
}

export const courseRun = (s: GameState): CourseRun => s.run.mech![COURSE] as CourseRun;
export { DIGS };
