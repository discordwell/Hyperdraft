// What a run chose at its signals, as the pages tell it: which of them have words, and in which room of hers they are talked over.

import { book } from "../../../content/game.ts";
import { EVENTS } from "../../../look/event-shots.ts";
import NEW from "../../../story/comic/event-lines.json" with { type: "json" };
import LINES from "../../../story/comic/lines.json" with { type: "json" };
import { filledBy } from "./about.ts";
import type { Log, Note } from "./log.ts";

type Line = { readonly slot: string; readonly key: string; readonly say: readonly string[] };
/** What is said of `signal.choice`, with holes where a name of this run goes. */
const SAID = new Map<string, readonly string[]>(); for (const x of [...(LINES as readonly Line[]), ...(NEW as readonly Line[])]) if (x.slot === "event") SAID.set(x.key, [...(SAID.get(x.key) ?? []), x.say.join(" ")]);
/** Whether there are words for it, and somebody for every hole in them. */
const canTell = ({ id, about }: Happened): boolean => { const fill = filledBy(about); return (SAID.get(id) ?? []).some((t) => [...t.matchAll(/\{(\w+)\}/g)].every(([, k]) => ["when", "When"].includes(k!) || k!.charAt(0).toLowerCase() + k!.slice(1) in fill)); };
export type Happened = Extract<Note, { n: "event" }>;
/** What is told in these is somebody else's doing, who is not aboard: one of the crew alone in that picture is taken for them ("I looked for Nadia in it, and found Breshka instead"; one player, 2026-12-27). */
const OTHERS: ReadonlySet<string> = new Set(["afloat", "armBack", "asleep", "blanketBack", "bets", "boaster", "bribe", "bribePaid", "brunoCooks", "brunoMoves", "cleaner", "dinner", "eastSide", "fairExchange", "ferdieOwes", "ferdieSold", "hisPiece", "inesKin", "inesWeds", "jennifer", "judge", "khanCourt", "khanMother", "mirelaHeld", "mirelaOut", "models", "motherLeads", "motherVisits", "nadiaBack", "nadiaWrites", "oldestHuman", "onYourBack", "pilot", "pilotStays", "rentedArm", "twoIntoOne", "leftBehind", "maudBack", "supperPaid", "window"]);
export const ofOthers = (id: string): boolean => OTHERS.has(id.split(".")[0]!);
/** The signals that were painted (`look/event-shots.ts`), and what else there is a picture of: a print of it is what the picture shows, so that whoever the words are about can be seen (a pilot was told of, and there stood two of the crew who had nothing to do with him; a player, 2026-12-28). */
const PRINTS: Readonly<Record<string, readonly [file: string, w: number, h: number]>> = { ...Object.fromEntries(Object.entries(EVENTS).map(([id, { file, size: [w, h] }]) => [id, [file, w, h]])), onYourBack: ["who-dhan", 1536, 1024], /* whoever we had fed through the wall */ supperPaid: ["event-knocking", 1024, 1536], register: ["who-teacher", 1217, 1293], eastSide: ["event-jennifer", 1024, 1536], wilfWrites: ["strip-wilf", 534, 1160] };
export const printOf = (id: string): readonly [file: string, w: number, h: number] | undefined => PRINTS[signalOf(id)];
/** Whoever it is about, where the comic has a figure of them, aboard or not. */
const FIGURES: Readonly<Record<string, string>> = { claireAsked: "claire", maudBack: "maud", usher: "usher", usherAgain: "usher", usherLast: "usher" };
export const figureOf = (id: string): string | undefined => FIGURES[signalOf(id)];
export const signalOf = (id: string): string => id.split(".")[0]!;
/** Whoever came aboard with that choice, by their id. */
export const gainOf = (id: string): string | undefined => { const [signal, choice] = id.split("."), gain = book.signals[signal!]?.choices.find((c) => c.id === choice)?.gain.find((g) => g.v === "gain"); return gain === undefined ? undefined : String((gain as unknown as { readonly id: string }).id); };
/** Whether whoever this is about came back because of what was chosen before. */
const cameBack = (id: string): boolean => (book.signals[signalOf(id)] as { readonly back?: unknown } | undefined)?.back !== undefined;
/** What happened between the fights of this act and has words, those first that something had led to: with them two things of a run hang together. */
export function happenedIn(steps: Log["steps"]): readonly Happened[] {
  // What was given for it and found no room aboard is not told as given ("insisted on paying for their passage", and the hold was full: "I got nothing"; one player, 2026-12-27).
  const notes = steps.flatMap((s) => s.notes ?? []), lost = (i: number): boolean => { for (const x of notes.slice(i + 1)) { if (x.n === "behind") return true; if (x.n === "event" || x.n === "day" || x.n === "begun") return false; } return false; };
  const all = notes.filter((x, i): x is Happened => x.n === "event" && canTell(x) && !lost(i));
  return all.toSorted((a, b) => Number(cameBack(b.id)) - Number(cameBack(a.id)));
}
