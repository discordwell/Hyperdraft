// The strongest player measured for each game, on Hard: players/strongest.json. The ladder's measuring player
// (harness/jobs/ladder.ts) and "strongest" of bin/play-build.ts take up from it what a game was won more by: flags of the
// sim, such as a deeper search in a boss's fight, and a route (route-price.ts).
//
// Something is taken up only where it was measured against the player without it on the same seeds and won more, with the
// 95% interval of the difference above 0 and the sign test under 0.05. What was tried and not taken up is kept too, so
// nobody plays it again unknowing. A route's numbers are the player's own (bin/route-numbers.ts), in players/route/.
// To measure a game again: play both arms with bin/play-build.ts, then write the entry.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { RouteName } from "./route-price.ts";

/** Runs won of runs played. */
export type Wins = { readonly won: number; readonly of: number };

/** One trial: `laid` on the player `on` and played against it, on the seeds both ended. */
export type Tried = {
  readonly laid: string;
  /** As bin/play-build.ts takes it after --player. */
  readonly on: string;
  readonly build: string;
  readonly pairs: number;
  /** Runs won without it and with it. */
  readonly own: number;
  readonly with: number;
  /** The difference in points of a hundred, its 95% interval, and the sign test over the seeds only one of the two won. */
  readonly points: number;
  readonly interval: readonly [number, number];
  readonly p: number;
};

export type Strongest = {
  /** The player that won most, as bin/play-build.ts takes it after --player. */
  readonly player: string;
  readonly build: string;
  readonly wins: Wins;
  /** Flags taken up: they go after the measuring player's own. */
  readonly flags?: string;
  /** The route taken up, and the file of its numbers in players/. */
  readonly route?: { readonly name: RouteName; readonly numbers: string };
  readonly tried?: readonly Tried[];
};

const PLAYERS = "packages/sim/players";

/** What players/strongest.json of the checkout whose yard folder is `yard` says of a game; null where it names none. */
export function strongestOf(yard: string, game: string): Strongest | null {
  const file = join(yard, PLAYERS, "strongest.json");
  if (!existsSync(file)) return null;
  return (JSON.parse(readFileSync(file, "utf8")) as { readonly games: Readonly<Record<string, Strongest>> }).games[game] ?? null;
}

/** What the game's measuring player takes up: flags to go after its own, and a route, its numbers' file by its path from `yard`. */
export type TakenUp = { readonly flags: readonly string[]; readonly route: { readonly name: RouteName; readonly numbers: string } | null };

export function takenUp(yard: string, game: string): TakenUp {
  const s = strongestOf(yard, game);
  return {
    flags: s?.flags?.split(" ") ?? [],
    route: s?.route === undefined ? null : { name: s.route.name, numbers: `${PLAYERS}/${s.route.numbers}` },
  };
}
