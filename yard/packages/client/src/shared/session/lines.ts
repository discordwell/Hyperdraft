// The way back as a list (UNDO held): from now down to where the case he stands in began, or between two cases to where the
// last was won or the day began (undo.ts). A line for each turn of the case, and for the reward and the morning, with what
// he took or bought there; what he went back over stays on it, to go forward by again. Pure; ui/WayBack.tsx draws it.

import type { JournalEntry } from "./journal.ts";
import type { Stands } from "./session.ts";

/** A thing he took or bought: its name, and its picture's key where it has one. */
export type Took = { readonly name: string; readonly art: string | null };

/** A line: the step of the way it stands before, what it says, what he took there, the day where another begins, and where it lies from him. */
export type Line = { readonly at: number; readonly says: string; readonly took: readonly Took[]; readonly day: number | null; readonly where: "ahead" | "here" | "behind" };

export type WayList = { readonly lines: readonly Line[]; readonly ends: string };

const ENDS = {
  run: "The run began here.",
  case: "The case began here. You can't go back further.",
  won: "A case you have won stays won. You can't go back further.",
  day: "The day began here. You can't go back further.",
  save: "This is as far back as you can go.",
} as const;

/** Why his last step stands, as the pale UNDO says it. */
export const STANDS: Readonly<Record<Stands, string>> = {
  case: ENDS.case,
  won: ENDS.won,
  save: ENDS.save,
  stop: "On Hard you can go back only until you move on, and not where chance decided what you got.",
  seen: "On Hard you can't go back over what showed you something new, such as a card you drew.",
};

type Entry = Pick<JournalEntry, "act" | "day" | "caseName" | "turn" | "t" | "key" | "name" | "said">;

const REWARD = "Reward";

/** What is chosen of a reward: the way begins at the boss's, with no case before it on the list. */
const REWARDS: ReadonlySet<string> = new Set(["takeRelic", "leaveRelic", "takeCard", "skipCard", "takeThing", "leavePiece"]);

/** What an action takes, by the kind of picture it has. */
const TAKES: Readonly<Record<string, "card" | "relic" | null>> = { takeCard: "card", buyCard: "card", takeRelic: "relic", buyRelic: "relic", takeThing: null };

/** The choice he regrets is what he looks for on the list. */
function tookOf({ t, key, said, name }: Entry): readonly Took[] {
  const kind = TAKES[t];
  if (kind === undefined) return [];
  return [{ name: (said ?? name).replace(/^take (.+)$/i, "$1").replace(/^buy (.+) for .+$/i, "$1"), art: kind === null ? null : `${kind}/${key.slice(key.indexOf(":") + 1)}` }];
}

/** The steps of a way he took in one place, one after another: a case, its reward, or a morning. */
type Part = { readonly act: number; readonly day: number; readonly name: string; readonly fight: boolean; readonly from: number; to: number };

function partsOf(steps: readonly Entry[]): readonly Part[] {
  const parts: Part[] = [];
  for (const [i, e] of steps.entries()) {
    const fight = e.turn !== undefined;
    const last = parts.at(-1);
    const sameDay = last !== undefined && last.act === e.act && last.day === e.day;
    if (sameDay && last.fight === fight && (!fight || e.turn! >= steps[last.to]!.turn!)) last.to = i;
    else {
      const reward = last === undefined ? REWARDS.has(e.t) : sameDay && last.fight;
      parts.push({ act: e.act, day: e.day, name: fight ? (e.caseName ?? "The case") : reward ? REWARD : "Morning", fight, from: i, to: i });
    }
  }
  return parts;
}

/** The lines, the newest first. He stands before the step numbered `at`; the way has come to `day`, which may be one its last step began. */
export function wayOf(way: { readonly steps: readonly Entry[]; readonly at: number; readonly day: number; readonly begins: "run" | "stop" | "save" }): WayList {
  const { steps, at } = way;
  const marks: { readonly at: number; readonly says: string; readonly took?: readonly Took[]; readonly day: number }[] = [];
  const parts = partsOf(steps);
  for (const p of parts) {
    // The last step's end is where he stands with nothing ahead of him: its case is his still, and its turns are told.
    const his = p.fight && at >= p.from && (at <= p.to || (at === steps.length && p === parts.at(-1)));
    const took = p.fight ? [] : steps.slice(p.from, p.to + 1).flatMap(tookOf);
    if (!his) marks.push({ at: p.from, says: p.name === REWARD && took.length === 0 ? `${REWARD}: nothing taken` : p.name, took, day: p.day });
    else for (let i = p.from; i <= p.to; i++) if (i === p.from || steps[i]!.turn !== steps[i - 1]!.turn) marks.push({ at: i, says: i === p.from ? `${p.name}: turn ${steps[i]!.turn}` : `Turn ${steps[i]!.turn}`, day: p.day });
  }
  marks.push({ at: steps.length, says: at === steps.length ? "Now" : "Where you were", day: way.day });
  // He stands in the part that began last before here.
  const here = marks.findLastIndex((m) => m.at <= at);
  const lines = marks.map((m, i): Line => ({ at: m.at, says: m.says, took: m.took ?? [], day: i === marks.length - 1 || marks[i + 1]!.day !== m.day ? m.day : null, where: i > here ? "ahead" : i === here ? "here" : "behind" }));
  const first = parts[0];
  return { lines: lines.reverse(), ends: ENDS[way.begins !== "stop" ? way.begins : first === undefined || first.name === REWARD ? "won" : first.fight ? "case" : "day"] };
}
