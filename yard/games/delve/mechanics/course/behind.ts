// Blows from behind (2026-12-23, as asked): on Hard, in the fights of Acts 2 and 3 that are no boss's, a part of each
// blow of a foe comes from behind Wren, from the fight's second turn on. A fight's own data may leave it out (`noHole`). By then 661 health of wall stood in the
// middle fight of Act 3, so blows two and three times as hard cost her nothing: something had to come from where no wall
// stands.
//
// The part is of the blow and never on top of it. It meets her Guard and no wall; the rest meets what Guard is left, then
// her walls (index.ts `beforeBlock`). The move's attack carries the word `behind` while the rule holds (index.ts
// `foeAttack`), so the plan over a foe's head and the blow it strikes read one source. A blow that goes past walls by a
// rule of its own does not carry it. The turn and the parts are tuning, by act (`behindFrom`, `behindPart`).

import type { CaseId, EncSim, Game } from "../../../../packages/core/src/index.ts";
import type { BehindView, CourseTuning, HitFlag } from "../types.ts";
import { caseData } from "./data.ts";
import { courseTuning } from "./tuning.ts";

/** A part in words, as a person says it: "a third", "half", "two fifths"; any other in percent. */
export function partWord(part: number): string {
  const known = ([[1 / 4, "a quarter"], [1 / 3, "a third"], [2 / 5, "two fifths"], [1 / 2, "half"], [3 / 5, "three fifths"], [2 / 3, "two thirds"], [3 / 4, "three quarters"]] as const).find(([n]) => Math.abs(n - part) < 0.005);
  return known === undefined ? `${Math.round(part * 100)}%` : known[1];
}

/** The hit word a blow carries while a part of it comes from behind. */
export const BEHIND = "behind" satisfies HitFlag;

/** The hole behind her in a fight as Hard plays it: the turn the first part comes and how much of each blow it is; null in a fight that has none. */
export function holeIn(g: Game, id: CaseId, t: CourseTuning): { readonly from: number; readonly part: number } | null {
  const fight = g.content.cases[id];
  if (fight === undefined || fight.tier === "boss" || caseData(g, id)?.noHole === true) return null;
  const from = t.behindFrom[fight.act - 1] ?? 0, part = t.behindPart[fight.act - 1] ?? 0;
  return from > 0 && part > 0 ? { from, part } : null;
}

const opensIn = (es: EncSim, t: CourseTuning) => (es.run.difficulty === "hard" ? holeIn(es.game, es.enc.caseId, t) : null);

/** How much of each blow of a foe comes from behind her this turn, from 0 to 1. */
export function partBehind(es: EncSim): number {
  const hole = opensIn(es, courseTuning(es.game));
  return hole !== null && es.enc.turn >= hole.from ? hole.part : 0;
}

/** The words of a foe's blow this turn, with `behind` among them while a part of it comes from there. A blow that reaches past walls has none that does. */
export const withBehind = (es: EncSim, flags: readonly string[]): readonly string[] => (partBehind(es) === 0 || flags.includes("reach") ? flags : [...flags, BEHIND]);

/** What of a blow of `amount` comes from behind, rounded down. A third of 30 is 10 however the third is written. */
export const fromBehind = (amount: number, part: number): number => Math.floor(amount * part + 0.01);

/** The hole behind her as a page draws it, from the first turn on; undefined in a fight that has none. */
export function behindView(es: EncSim): BehindView | undefined {
  const hole = opensIn(es, courseTuning(es.game));
  if (hole === null) return undefined;
  return { ...hole, boards: Math.max(0, Math.min(2, hole.from - es.enc.turn)), says: behindSays(hole.from, hole.part) };
}

/** Its one line: what comes, when and how much, and what stops it. */
export const behindSays = (from: number, part: number): string => `From turn ${from} ${partWord(part)} of each blow comes from behind you. Walls do not stop it, Guard does.`;

/** What a standing wall says of it: what it does not take, now or from the turn it starts. */
export const behindWall = ({ from, part, boards }: Pick<BehindView, "from" | "part" | "boards">): string => {
  const said = `${partWord(part)} of each blow comes from behind you, where no wall stands.`;
  return boards === 0 ? `${said.charAt(0).toUpperCase()}${said.slice(1)}` : `From turn ${from} ${said}`;
};

/** What a foe's plan says of its hit while the part comes. Its own words and never those of a hit that reaches past walls: it comes from the other side of her. */
export const behindWords = (part: number): string => `${partWord(part)} of it from behind`;

/** The acts whose fights have the hole, with the turn it opens and the part of a blow in words. */
export const behindActs = (t: CourseTuning) => t.behindFrom.flatMap((from, i) => (from > 0 && t.behindPart[i]! > 0 ? [{ act: i + 1, from, part: partWord(t.behindPart[i]!) }] : []));

/** The rule in the bible's words, read off the tuning (rule course.behind). */
export function behindRule(t: CourseTuning): string {
  const acts = behindActs(t);
  const [first] = acts;
  if (first === undefined) return "Every blow of a foe comes from the front.";
  const same = acts.every((a) => a.from === first.from && a.part === first.part);
  const names = `${acts.length === 1 ? "Act" : "Acts"} ${acts.map((a) => a.act).join(" and ")}`;
  const sizes = same ? `from turn ${first.from} on ${first.part} of each blow a foe strikes comes from behind Wren` : `a part of each blow a foe strikes comes from behind Wren: ${acts.map((a) => `${a.part} in Act ${a.act}, from turn ${a.from} on`).join("; ")}`;
  return `On Hard, in the fights of ${names} where there is a hole behind Wren, ${sizes}, rounded down. That part meets her Guard first and no wall. The rest meets the Guard that is left, then her walls. Get Behind the Wall has her walls meet the whole blow. A hit that reaches past walls, a snap, a foe's bite at its block and what a foe does as it falls come from the front, whole.`;
}
