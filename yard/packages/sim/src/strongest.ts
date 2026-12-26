// The strongest player measured for each game, on Hard: players/strongest.json, and what "strongest" takes up from it.
//
// A thing is taken up only where it was measured against the player without it on the same seeds and won more, with the
// 95% interval of the difference above 0 and the sign test under 0.05. Five kinds of thing:
//
// - Flags of the sim, such as a deeper search in a boss's fight. The ladder's measuring player (harness/jobs/ladder.ts)
//   and "strongest" of bin/play-build.ts take them up on every build of the game whose sim knows them.
// - A draft by trial fights (trial-draft.ts), `--draft trials`. It tries the cards on the foes and the deck of the build it
//   plays, so where a player won more by it bin/play-build.ts lays it on just that player, on every build of the game. The
//   ladder, which plays by the sim's own flags, does not.
// - A draft by plans (plan-draft.ts), `--draft plans`: a deck found by playing on one build, in players/plans/GAME.json. It is
//   laid like the draft by trial fights, on every build of the game; where the game's cards change, it is to be found anew.
// - A route (route-price.ts). It plays by what fights cost on one build, and what it won there says little of the next: on
//   one game it won 32 of 40 where the player's own way won 22, and on another build of that game, whose fights cost far
//   more than its numbers say, it took a hurt player into a hard fight. So bin/play-build.ts lays it only on the player
//   and the build of a trial it won, and the ladder, which measures a build nobody has tried yet, never does.
// - The bold road over a map (road.ts). It has no numbers of a build, so like the draft it is laid on just that player, on
//   every build of the game.
//
// Where several of them won most together, the game names them as one, `laid`: then the bare "strongest" of
// bin/play-build.ts is that whole player on Hard, and nothing is looked up for it piece by piece.
//
// What was tried and not taken up is kept too, so nobody plays it again unknowing. A route's numbers are the player's own
// (bin/route-numbers.ts), in players/route/. To measure a game again: play both arms with bin/play-build.ts, then write
// the trial.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Laid } from "./kit-play.ts";
import { boldOf } from "./road.ts";
import { isRoute } from "./route-price.ts";

/** Runs won of runs played. */
export type Wins = { readonly won: number; readonly of: number };

/** One trial: `laid` on the player `on` and played against it, on the seeds both ended. */
export type Tried = {
  readonly laid: string;
  /** The player, as its rows name it (kit-row.ts). */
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
  /** Those of the pairs that were played after the trial was won, alone: a trial picked for having been won looks better than it is, and these were not picked. */
  readonly again?: { readonly pairs: number; readonly own: number; readonly with: number };
  /** For a route, the file of the numbers it was played by, in players/; one that was not taken up need not be kept. */
  readonly numbers?: string;
};

export type Strongest = {
  /** The player that won most, as bin/play-build.ts takes it after --player. */
  readonly player: string;
  readonly build: string;
  readonly wins: Wins;
  /** Flags taken up: they go after the measuring player's own. */
  readonly flags?: string;
  /** What is laid on `player`, all of it together: its last trial set the whole beside the same without one or more of its things, and it won more. */
  readonly laid?: Pick<Laid, "habits" | "route" | "camp" | "turned" | "draft">;
  readonly tried?: readonly Tried[];
};

const PLAYERS = "packages/sim/players";

/** What players/strongest.json of the checkout whose yard folder is `yard` says of a game; null where it names none. */
export function strongestOf(yard: string, game: string): Strongest | null {
  const file = join(yard, PLAYERS, "strongest.json");
  if (!existsSync(file)) return null;
  return (JSON.parse(readFileSync(file, "utf8")) as { readonly games: Readonly<Record<string, Strongest>> }).games[game] ?? null;
}

/**
 * A test player as it was measured on the game: "strongest" with the bot and flags that won most, "habits" with the same
 * under a person's habits; any other name as it is. By the name alone both play by the sim's own search, which is no
 * player of Last Train's: one of its stops asks what a sample does not hold, and every run ends there (2026-12-23).
 */
export function measuredAs(yard: string, game: string, name: string): string {
  const its = strongestOf(yard, game);
  // Flags taken up are laid on the bare name already (bin/play-build.ts).
  if ((name !== "strongest" && name !== "habits") || its === null || its.flags !== undefined || !/^strongest( |$)/.test(its.player)) return name;
  return its.player.replace(/^strongest/, name);
}

/** The whole player that won most of a game, where it is known as one: what "strongest" plays by there on Hard. Null: it is put together from the trials. */
export function wholeOf(yard: string, game: string): { readonly player: string; readonly laid: Laid } | null {
  const its = strongestOf(yard, game);
  return its?.laid === undefined ? null : { player: its.player, laid: its.laid };
}

/** Whether a trial showed that the player wins more with what was laid on it. */
export const wonMore = (t: Tried): boolean => t.interval[0] > 0 && t.p < 0.05;

/** The flags the game's measuring player takes up, to go after its own. */
export const flagsTakenUp = (yard: string, game: string): readonly string[] => strongestOf(yard, game)?.flags?.split(" ") ?? [];

/** How a player drafts on Hard where a trial of just that player was won, on any build of the game: the last one written decides. Null: by its own choice. */
export function draftTakenUp(yard: string, game: string, player: string): string | null {
  const last = strongestOf(yard, game)?.tried?.filter((t) => t.laid.startsWith("--draft ") && t.on === player).at(-1);
  return last !== undefined && wonMore(last) ? last.laid.replace(/^--draft /, "") : null;
}

/**
 * The way a player goes over the map, on Hard. A route priced on this very build, with the file of its numbers, where a
 * trial of just that was won; else the bold road, where its last trial of just that player was won, on any build of the
 * game. Null: its own way.
 */
export function routeTakenUp(yard: string, game: string, at: { readonly player: string; readonly build: string }): { readonly name: string; readonly numbers?: string } | null {
  const its = (strongestOf(yard, game)?.tried ?? []).filter((t) => t.on === at.player).map((t) => ({ ...t, name: t.laid.replace(/^--route /, "") }));
  for (const t of its) if (isRoute(t.name) && t.numbers !== undefined && t.build === at.build && wonMore(t)) return { name: t.name, numbers: join(yard, PLAYERS, t.numbers) };
  const bold = its.filter((t) => boldOf(t.name) !== null).at(-1);
  return bold !== undefined && wonMore(bold) ? { name: bold.name } : null;
}
