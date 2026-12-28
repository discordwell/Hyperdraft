// One whole run of a test player on one build, as `bin/play-build.ts` writes it: a line of JSON. What each field means is
// said here once; the readers (reading.ts, the route's numbers, the habits' shares) take rows and nothing else.
//
// A kit file (kit.ts): it is copied into the build it runs on, so it imports nothing but types.

import type { ActsPart } from "./acts.ts";
import type { Turned } from "./from-act.ts";
import type { Whole } from "./genre.ts";
import type { Stayed } from "./stay.ts";

/** A fight of the run. */
export type KitFight = {
  readonly act: number;
  readonly day: number;
  /** The fight's id and its name on the screen. */
  readonly case: string;
  readonly name: string;
  /** "normal", "elite" (a hard fight) or "boss". */
  readonly tier: string;
  /** Health as it began. */
  readonly hpIn: number;
  /** Health as it ended, before anything the win healed; 0 where it was lost. */
  readonly hpOut: number;
  readonly maxHp: number;
  /** The turn it ended on. */
  readonly turns: number;
  /** The turn health was last lost in, 0 where none was: the turns after it are quiet ones (`quietTurns`). Absent in a row of before 2026-12-24. */
  readonly lastHurt?: number;
  /** False too for a fight still going as the run was cut off: its `hpOut` is above 0. */
  readonly won: boolean;
  /**
   * What the run held as the fight began: money, relics, and the deck by card id, a "+" after it for each tier it was raised. A row written before
   * 22 December 2026 has none; one written on that day has one "+" at most.
   */
  readonly held?: { readonly gold: number; readonly relics: readonly string[]; readonly deck: readonly string[] };
  /** Health lost to hits, health lost to what Block does not stop, and health that came back, all within the fight. As old as `held`. */
  readonly health?: { readonly hits: number; readonly pastBlock: number; readonly healed: number };
  /**
   * Each end of a turn made another way than the plain one, where the game gives more than one: how (what its payload
   * says last, after a colon), the turn, and the foes' health standing before it and after, of what they began with.
   */
  readonly ends?: readonly { readonly turn: number; readonly how: string; readonly foes: number; readonly left: number; readonly of: number }[];
};

export type KitRow = {
  readonly v: 1;
  readonly game: string;
  /** The build: its commit in full; "<commit>-dirty-<hash>" for a tree with changes of its own. */
  readonly commit: string;
  /** The player as it was asked for ("strongest", "strongest --habits bold"). */
  readonly player: string;
  readonly seed: number;
  readonly difficulty: string;
  /** 0: the player as the build's own sim plays it. Another number: the same player guessing otherwise at what it cannot see. */
  readonly salt: number;
  /** The named tuning of the game it was played under (`--tuning`). Absent: the build as it is. */
  readonly tuning?: string;
  /** The run log the start came from (`--starts`), by its run id; or the turn of an act it went on from (`--states`). */
  readonly start?: string;
  /** Of a fight set up by hand (`--positions`, whose id `start` is): what the run's modules hold as it ends, a best line or a purse of their own. */
  readonly mech?: unknown;
  /** "capped": cut off, by the sim's own limits on a fight's turns and a run's actions, with no end. */
  readonly result: "won" | "lost" | "capped";
  /**
   * Of a run cut off in a fight: whether its player, in one of the last ten turns, ended the turn where a legal play or
   * another way to end it hurt a foe or worked a step. If so the player stood still, and the fault is likelier its own
   * than the game's. If not, it did what it could see to do, and the fight may have no end. Absent in a row of before
   * 2026-12-22.
   */
  readonly idle?: boolean;
  /** Where it ended. */
  readonly act: number;
  readonly day: number;
  /** Seconds of one processor the run took, not seconds on the clock: a busy machine does not change it much. */
  readonly seconds: number;
  /** The fight it died in; null for a run that was not lost in a fight. */
  readonly end: { readonly case: string; readonly name: string; readonly tier: string; readonly hpIn: number; readonly maxHp: number } | null;
  readonly fights: readonly KitFight[];
  /**
   * Each time cards were offered. "reward": after a fight. "shop": one entry for each card bought, with what was on sale
   * as it was bought, or one entry with `took` null for a visit that bought none. "other": the run's opening choice, a
   * prize on the map.
   */
  readonly cards: readonly { readonly act: number; readonly from: "reward" | "shop" | "other"; readonly offered: readonly string[]; readonly took: string | null }[];
  /**
   * Each rest stop or day off, with what it offered and what was done: "rest" heals, "study" makes a card better,
   * "fence" is the shop. A stop of a map that offers one thing alone has it alone in `open`.
   */
  readonly rests: readonly { readonly act: number; readonly hp: number; readonly maxHp: number; readonly open: readonly string[]; readonly chose: string }[];
  /**
   * Each choice of a way on where a hard fight and another way were both open. On a map a kind is the stop's kind; on a
   * board of leads it is "elite" (a lead to a hard fight), "lead" (any other), or a day off by what it does.
   * `hard`: it took a hard fight.
   */
  readonly forks: readonly { readonly act: number; readonly hp: number; readonly maxHp: number; readonly open: readonly string[]; readonly took: string; readonly hard: boolean }[];
  /**
   * Each time and place a module of the game offered something between fights that could be left or chosen among, and what
   * was taken of it: ids, "<module>:<act>", or "relic:<id>" for a boss's relic that may be left. `names`: what the
   * screen calls each of `offered`, in the same order. An offer walked away from has `took` empty: the act that does so
   * ("Walk on") is in neither list where the screen tells it from the others (kit-record.ts). A module whose acts none of
   * them say what they give cannot be told so: there the way out stands among the rest, by its name. An act that hands a
   * gift back is one of the acts offered, and stands in `took` when it was done.
   */
  readonly gifts: readonly { readonly act: number; readonly offered: readonly string[]; readonly took: readonly string[]; readonly names: readonly string[] }[];
  /**
   * Each visit to a shop that had relics: those on its shelf, those of them the gold could pay at some time of the visit, and
   * those bought. Absent where no shop had one, and in a row of 23 December 2026, 08:30 UTC, or before.
   */
  readonly shelf?: readonly { readonly act: number; readonly offered: readonly string[]; readonly could: readonly string[]; readonly took: readonly string[] }[];
  /** The deck at the end by card id, a "+" after it for each tier it was raised (one at most in a row of 22 December 2026 or before). */
  readonly deck: readonly string[];
  /** The cards owned at the end that sat out the fights, said as `deck` says its own; absent where none did. */
  readonly home?: readonly string[];
  readonly relics: readonly string[];
  /** With `--acts`: what there was to do in each turn and what was done, and every choice between fights (acts.ts). */
  readonly acts?: ActsPart;
  /** With `--draft genre`: the deck it had in mind at the end, and how whole it was (genre.ts). */
  readonly mind?: Whole;
  /** With `--draft plans`: the plans it went for, in order, and the act each began in (plan-draft.ts). */
  readonly went?: readonly { readonly act: number; readonly plan: string }[];
  /** With `--to-act`: the acts it turned, each to go on from (from-act.ts). A run that came past that act is "capped", its `act` the one after. */
  readonly turned?: readonly Turned[];
  /** With `--stay`: the fights it stayed in though it could have won (stay.ts). */
  readonly stays?: readonly Stayed[];
  /** What the player was on this build, spelled out: the flags of the build's own sim, and what the kit laid on top. */
  readonly plays: string;
  /** The kit that played it, by the hash of its files. */
  readonly kit: string;
  /** The build's search did not take the clock of a long fight (clock.ts): its player may have stood still in one. */
  readonly noClock?: true;
  /** With `--given`: the run had the thing already, so this fight is the one without it (given.ts). */
  readonly had?: true;
  /** With `--given`: health that came or went with the thing itself, before the fight, as with a relic that raises the most health. */
  readonly gave?: number;
  /** With `start`: whether the run began in the very state the log began in. Absent where the build cannot say. */
  readonly sameStart?: boolean;
};

/** Which run a row is: two rows with one key are the same run, and hold the same but for `seconds`. */
export function runKey(r: Pick<KitRow, "game" | "commit" | "player" | "seed" | "difficulty" | "salt"> & { readonly start?: string | undefined; readonly tuning?: string | undefined }): string {
  return [r.game, r.commit, r.player, r.seed, r.difficulty, r.salt, r.start ?? "", ...(r.tuning === undefined ? [] : [r.tuning])].join("|");
}

/** The rows of a file `play-build.ts` wrote. A line cut short (its writer was killed) is left out: that run is played again. */
export function readRows(text: string): KitRow[] {
  const out: KitRow[] = [];
  for (const line of text.split("\n")) {
    if (line.trim() === "") continue;
    let row: unknown;
    try {
      row = JSON.parse(line);
    } catch {
      continue;
    }
    if (typeof row !== "object" || row === null || (row as { v?: unknown }).v !== 1) throw new Error(`not a row of play-build.ts: ${line.slice(0, 80)}`);
    out.push(row as KitRow);
  }
  return out;
}
