// A card's rule as data (rules 12): one line is
//
//   [keep: | spent | anywhere] WHEN [WHOM] [if COND] [once | oncefight | each]: DO; DO
//   static NAME: EXPR
//
// WHEN is an event (types.ts `What`), or `cast` (a trick's effect), `act` (a follower's Act), `laid` (a source's), `fight`,
// `won`, `run` (a keepsake's, outside a turn). WHOM: me (when nothing is said), other, yours, any, kin, fry, host.
// `keep:` listens from one of Maren's arms, `spent` from the spent pile, `anywhere` from the hand and the deck too.
// COND and EXPR are numbers and names with + - * / // % == != < <= > >= and or not ( ) and calls; DO is a verb's call, or
// `name = EXPR`. The names a line may read are the ledger's counts, what stands now (food, sources, heat, yours, room,
// hunter, turn), who the line is about (me, it, sub, host, aim, aims, picked, n, blocked) and the picks (big, small,
// big_other, small_other, big_kin, newest, kins, foes, everything).
//
// Compiled once to closures and kept by its text: a turn of the search runs thousands of them. `lineFaults` is what the
// content's check calls: an unknown verb, name or event is a fault in the pack, never a throw in a fight.

import type { EncSim } from "../../../../packages/core/src/index.ts";
import type { FallState, What } from "../types.ts";
import { unbuilt } from "../unbuilt.ts";

export type LineWhen = What | "cast" | "act" | "laid" | "fight" | "won" | "run" | "static";
export type LineWhom = "me" | "other" | "yours" | "any" | "kin" | "fry" | "host";
export type LineWhere = "floor" | "keep" | "spent" | "anywhere";
/** What a line's names and verbs are read against. Built by the queue for the line's bearer and the event it hears. */
export type Ctx = { readonly es: EncSim; readonly s: FallState; readonly names: Record<string, unknown> };
export type Line = {
  readonly id: string;
  readonly where: LineWhere;
  readonly when: LineWhen;
  readonly whom: LineWhom;
  readonly once: "once" | "oncefight" | "each" | null;
  /** For a static: its name; its value is `cond`. */
  readonly name: string | null;
  readonly cond: ((c: Ctx) => unknown) | null;
  readonly run: ((c: Ctx) => void) | null;
};

/** A line's text, compiled. Throws on a text `lineFaults` faults. */
export function lineOf(text: string): Line {
  return unbuilt("kernel", `lineOf ${text}`);
}
/** What is wrong with a line's text, in words; empty for a sound one. */
export function lineFaults(text: string): readonly string[] {
  return unbuilt("kernel", `lineFaults ${text}`);
}
