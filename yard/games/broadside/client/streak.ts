// What the player has done over all runs: how many, how many were won, and the wins in a row on each difficulty. A lost run
// ends the row, and so does one given up for another.

import type { Difficulty } from "../../../packages/run/src/types.ts";

export type Row = { readonly now: number; readonly best: number };
export type Profile = {
  readonly runs: number;
  readonly won: number;
  /** The run that has begun and not ended. */
  readonly on: Difficulty | null;
  readonly rows: Readonly<Record<Difficulty, Row>>;
};

const none: Row = { now: 0, best: 0 };
const broken = (p: Profile, on: Difficulty): Profile => ({ ...p, rows: { ...p.rows, [on]: { ...p.rows[on], now: 0 } } });
const count = (x: unknown): number => (typeof x === "number" && x > 0 ? Math.floor(x) : 0);

export const profiles = {
  fresh: { runs: 0, won: 0, on: null, rows: { regular: none, hard: none } } as Profile,
  /** A profile from before rows were counted reads as none. */
  parse(raw: unknown): Profile {
    const p = (typeof raw === "object" && raw !== null ? raw : {}) as { readonly [k in keyof Profile]?: unknown };
    const rows = (typeof p.rows === "object" && p.rows !== null ? p.rows : {}) as Partial<Record<Difficulty, Partial<Record<keyof Row, unknown>>>>;
    const row = (d: Difficulty): Row => ({ now: count(rows[d]?.now), best: count(rows[d]?.best) });
    return { runs: count(p.runs), won: count(p.won), on: p.on === "regular" || p.on === "hard" ? p.on : null, rows: { regular: row("regular"), hard: row("hard") } };
  },
  /** A run that begins while another is on ends that one's row. */
  started: (p: Profile, s: { readonly difficulty: Difficulty }): Profile => ({ ...(p.on === null ? p : broken(p, p.on)), on: s.difficulty }),
  afterRun(p: Profile, s: { readonly difficulty: Difficulty }, result: "won" | "lost"): Profile {
    const won = result === "won";
    const { now, best } = p.rows[s.difficulty];
    const at = won ? now + 1 : 0;
    return { runs: p.runs + 1, won: p.won + (won ? 1 : 0), on: null, rows: { ...p.rows, [s.difficulty]: { now: at, best: Math.max(best, at) } } };
  },
  /** A new build cannot open the run that was on: that is nobody's loss. */
  refused: (p: Profile): Profile => ({ ...p, on: null }),
};
