// What the player has done over all runs: how many, how many were won, and the wins in a row on each difficulty. A lost run
// ends the row, and so does one given up for another. And what they have seen, for the next run to begin with something else (rules/fresh.ts).

import { type Had, NOTHING, type Shows, andThis } from "../rules/fresh.ts";
import type { Difficulty } from "../rules/types.ts";

/** Flat, and nothing but plain values and lists of them: the site's run store takes no object inside a profile, and the record of a run
 *  begins with it (tools/play-server/hosted.ts, `notAPerson`; test/record.test.ts). */
export type Profile = {
  readonly runs: number;
  readonly won: number;
  /** The run that has begun and not ended. */
  readonly on: Difficulty | null;
  /** Runs won one after another, to this day and at the most. */
  readonly nowRegular: number;
  readonly bestRegular: number;
  readonly nowHard: number;
  readonly bestHard: number;
} & Had;

/** How many runs have been won one after another on this difficulty, and the most there ever were. */
export const rowOf = (p: Profile, on: Difficulty): { readonly now: number; readonly best: number } => (on === "hard" ? { now: p.nowHard, best: p.bestHard } : { now: p.nowRegular, best: p.bestRegular });
const withRow = (p: Profile, on: Difficulty, now: number): Profile => {
  const best = Math.max(rowOf(p, on).best, now);
  return on === "hard" ? { ...p, nowHard: now, bestHard: best } : { ...p, nowRegular: now, bestRegular: best };
};
const count = (x: unknown): number => (typeof x === "number" && x > 0 ? Math.floor(x) : 0);

const lines = (x: unknown): readonly string[] => (Array.isArray(x) ? x.filter((line): line is string => typeof line === "string" && line !== "") : []);
/** Whoever has played before profiles kept this has met Wilf: he was the first to go home in every run until 2026-12-27. */
const MET: Had = { ...NOTHING, events: ["wilfWrites wilfBack"] };

type Begun = { readonly difficulty: Difficulty; readonly start?: string } & Shows;

export const profiles = {
  fresh: { runs: 0, won: 0, on: null, nowRegular: 0, bestRegular: 0, nowHard: 0, bestHard: 0, ...NOTHING } as Profile,
  /** What a profile of another shape does not say reads as none. */
  parse(raw: unknown): Profile {
    const p = (typeof raw === "object" && raw !== null ? raw : {}) as { readonly [k in keyof Profile]?: unknown };
    return {
      runs: count(p.runs), won: count(p.won), on: p.on === "regular" || p.on === "hard" ? p.on : null,
      nowRegular: count(p.nowRegular), bestRegular: count(p.bestRegular), nowHard: count(p.nowHard), bestHard: count(p.bestHard),
      ...(p.events === undefined && count(p.runs) > 0 ? MET : { events: lines(p.events), people: lines(p.people), ships: lines(p.ships) }),
    };
  },
  /** A run that begins while another is on ends that one's row. One that sets out another way (`start`) counts for nothing, and costs nothing. */
  started: (p: Profile, s: Begun): Profile => s.start !== undefined ? { ...p, on: null } : ({ ...(p.on === null ? p : withRow(p, p.on, 0)), on: s.difficulty }),
  afterRun(p: Profile, s: Begun, result: "won" | "lost"): Profile {
    const seen = andThis(p, s);
    if (s.start !== undefined) return { ...p, ...seen, on: null };
    const won = result === "won";
    return { ...withRow(p, s.difficulty, won ? rowOf(p, s.difficulty).now + 1 : 0), ...seen, runs: p.runs + 1, won: p.won + (won ? 1 : 0), on: null };
  },
  /** A run that is given up was seen as far as it went. */
  left: (p: Profile, s: Begun): Profile => ({ ...p, ...andThis(p, s) }),
  /** A new build cannot open the run that was on: that is nobody's loss. */
  refused: (p: Profile): Profile => ({ ...p, on: null }),
};
