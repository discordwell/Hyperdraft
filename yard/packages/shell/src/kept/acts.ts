// The maps of the acts a run has behind it, which its save keeps as it goes (session/past.ts `RunKept`): a run begun on an older
// build than it ended on can't be stepped again, and its last state has the map of the last act alone.

import type { GameClient, GameShape, ObsOf } from "../game.ts";
import type { MapFacts } from "../page.ts";
import { lookOf } from "./run-look.ts";
import type { ActTold } from "./story.ts";

/** The map without what only a player who still goes over it needs: what each stop pays, and where he may go. */
export const mapKept = (map: MapFacts): MapFacts => ({
  ...map,
  stops: map.stops.map(({ id, kind, row, col, been, name, lifted }) => ({ id, kind, ...(row === undefined ? {} : { row }), ...(col === undefined ? {} : { col }), ...(been === undefined ? {} : { been }), ...(name === undefined ? {} : { name }), ...(lifted === undefined ? {} : { lifted }) })),
  next: [],
});

/**
 * The acts behind a run that went from `was` to `now`: with the one it left, as it left it, where another has begun.
 * Regression (played by hand, 2026-12-28): a run won over several builds was kept with its last act alone.
 */
export function actsBehind<G extends GameShape>(game: Pick<GameClient<G>, "sort" | "kept">, acts: readonly ActTold[] | undefined, was: ObsOf<G>, now: ObsOf<G>): readonly ActTold[] | undefined {
  const left = lookOf(game, was), on = lookOf(game, now);
  return left?.map === undefined || on === null || on.act === left.act ? acts : [...(acts ?? []).filter((a) => a.act !== left.act), { act: left.act, map: mapKept(left.map) }];
}
