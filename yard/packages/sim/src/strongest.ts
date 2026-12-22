// The strongest player measured for each game, on Hard: players/strongest.json. The ladder's measuring player
// (harness/jobs/ladder.ts) and "strongest" of bin/play-build.ts take from it the route a game's player goes by.
//
// An entry names a route only where it was measured to win more than the player's own way on the same seeds, with the
// 95% interval of the difference above 0. Its numbers are the player's own (bin/route-numbers.ts), in players/route/.
// To measure a game again: play both arms with play-build ("--route own" is the player's own way), write the numbers
// file and the entry.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { RouteName } from "./route-price.ts";

/** Runs won of runs played. */
export type Wins = { readonly won: number; readonly of: number };

export type Strongest = {
  /** The player as bin/play-build.ts takes it after --player. */
  readonly player: string;
  /** The route laid on it, and the file of its numbers in players/. Absent: the player's own way. */
  readonly route?: { readonly name: RouteName; readonly numbers: string };
  /** The build it was measured on. */
  readonly build: string;
  readonly wins: Wins;
  /**
   * The route against the player's own way: the seeds both played, the runs each won there, and the difference in points
   * with its 95% interval. Kept where the route was not taken up too.
   */
  readonly routeGain?: { readonly route: RouteName; readonly build: string; readonly pairs: number; readonly own: number; readonly with: number; readonly points: number; readonly interval: readonly [number, number] };
};

const PLAYERS = "packages/sim/players";

/** What players/strongest.json of the checkout whose yard folder is `yard` says of a game; null where it names none. */
export function strongestOf(yard: string, game: string): Strongest | null {
  const file = join(yard, PLAYERS, "strongest.json");
  if (!existsSync(file)) return null;
  return (JSON.parse(readFileSync(file, "utf8")) as { readonly games: Readonly<Record<string, Strongest>> }).games[game] ?? null;
}

/** The route the game's strongest player goes by, its numbers' file by its path from `yard`; null for its own way. */
export function strongestRoute(yard: string, game: string): { readonly name: RouteName; readonly numbers: string } | null {
  const route = strongestOf(yard, game)?.route;
  return route === undefined ? null : { name: route.name, numbers: `${PLAYERS}/${route.numbers}` };
}
