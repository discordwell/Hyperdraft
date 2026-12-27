// What a run chose at its signals, as the pages tell it: which of them have words, and in which room of hers they are talked over.

import { book } from "../../../content/game.ts";
import NEW from "../../../story/comic/event-lines.json" with { type: "json" };
import LINES from "../../../story/comic/lines.json" with { type: "json" };
import type { Log, Note } from "./log.ts";

type Line = { readonly slot: string; readonly key: string };
/** `signal.choice` of all that can be told of. */
const TOLD: ReadonlySet<string> = new Set([...(LINES as readonly Line[]), ...(NEW as readonly Line[])].flatMap((x) => (x.slot === "event" ? [x.key] : [])));
export type Happened = Extract<Note, { n: "event" }>;
export const signalOf = (id: string): string => id.split(".")[0]!;
/** Whoever came aboard with that choice, by their id. */
export const gainOf = (id: string): string | undefined => { const [signal, choice] = id.split("."), gain = book.signals[signal!]?.choices.find((c) => c.id === choice)?.gain.find((g) => g.v === "gain"); return gain === undefined ? undefined : String((gain as unknown as { readonly id: string }).id); };
/** Whether whoever this is about came back because of what was chosen before. */
const cameBack = (id: string): boolean => (book.signals[signalOf(id)] as { readonly back?: unknown } | undefined)?.back !== undefined;
/** What happened between the fights of this act and has words, those first that something had led to: with them two things of a run hang together. */
export function happenedIn(steps: Log["steps"]): readonly Happened[] {
  const all = steps.flatMap((s) => s.notes ?? []).filter((x): x is Happened => x.n === "event" && TOLD.has(x.id));
  return all.toSorted((a, b) => Number(cameBack(b.id)) - Number(cameBack(a.id)));
}
