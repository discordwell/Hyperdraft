// The notes of the first-time teaching (Margin.tsx draws them): what each says, when, and the thing it is about. By
// themselves, so that a browser's test can go through every one of them.

import type { TellView, Tuning } from "@yard/core";
import type { Snapshot } from "../../shared/app/store.ts";
import { HUNCH_SHOWN, RELICS_FIRST, WINDOW_SHOWN, demoOwed, knows, relicsOwed, slipTells } from "./teaching.ts";

export type Note = {
  readonly id: string;
  /** One plain sentence, in the game's own words (VOICE.md rule 7); one with a rule's number in it reads the rule. */
  readonly line: string | ((t: Tuning, s: Snapshot) => string);
  readonly on: (s: Snapshot) => boolean;
  /** The thing it points at: the first element matching, its closest button if it is inside one. */
  readonly at: string;
};

const onHub = (at: Snapshot["hub"]["at"]) => (s: Snapshot) => s.screen === "board" && s.hub.at === at && !s.resting;
// A fight's notes wait for the first fight's showing (encounter/Demo.tsx), and then say what it showed; and until what the
// steps are for has been read on the odd rule's slip, where one lies out (encounter/Says.tsx).
const inFight = (s: Snapshot) => s.screen === "encounter" && !s.busy && !demoOwed(s) && !slipTells(s);

/** What the steps are for: the first thing a fight says. */
export const STEP_LINE = "Fill the steps to close the case.";
/** Where his relics' symbols go as a case opens. */
export const RELICS_LINE = "Press a step and your relics' symbols go there first.";

const afterShowing = (id: string) => (s: Snapshot) => inFight(s) && knows(s, id);
/** Whoever the sign at the door says comes in next turn, or null. */
const told = (s: Snapshot) => s.encounter?.scene.tell ?? null;
const count = (n: number): string => ["no", "one", "two", "three", "four", "five"][n] ?? String(n);

/** How many the sign tells, in words: "Two more come in next turn." `sooner`: and at once into an empty room. */
export function comeNext(tell: TellView | null, sooner = false): string {
  const n = tell?.arrivals.reduce((sum, a) => sum + a.count, 0) ?? 1;
  const when = sooner ? "next turn, or as soon as nobody is left standing." : "next turn.";
  if (n === 1) return `Another one comes in ${when}`;
  const more = `${count(n)} more come in ${when}`;
  return tell!.upTo !== null ? `Up to ${more}` : `${more.charAt(0).toUpperCase()}${more.slice(1)}`;
}

/** §8's table, in the order a run meets them. */
export const NOTES: readonly Note[] = [
  // Not on a day whose one way on is the door (hub/way-on.ts): the map takes nobody out that day (the Her Mark 4c look,
  // finding 6), so the note waits for a day it does.
  { id: "office", line: "Press the map to go out.", on: onHub("office"), at: '[data-region="office"]:not([data-way-on-day]) [data-thing="wall_map"]' },
  { id: "beat", line: "No leads today. Go out anyway and you'll find a case.", on: onHub("office"), at: "[data-walk-door]" },
  // A lead on its last day is taught first: it is gone tomorrow, and the map's first note took the whole first visit (the
  // words build's lookers, 2026-12-09: "This one goes cold after today." never showed, with the Fire Bell on its last day).
  { id: "last-day", line: "This one goes cold after today.", on: onHub("map"), at: '[data-pin][data-last-day="true"]' },
  { id: "map", line: "Each pin is a lead. You can follow one a day.", on: onHub("map"), at: "[data-pin]" },
  { id: "red-pencil", line: "Leads ringed in red are harder and pay a relic.", on: onHub("map"), at: '[data-pin][data-elite="true"]' },
  { id: "soured", line: "This lead went sour. It's harder now, with 2 fewer cards to choose from.", on: onHub("map"), at: '[data-pin][data-soured="true"]' },
  { id: "red-string", line: "Both pins lead to the same case, so you can only follow one.", on: onHub("map"), at: '[data-pin][data-route="0"]' },
  // The last act's kit (Her Mark 4c, K4): the first piece a profile sees land on the run bar, on whatever screen it lands.
  { id: "kit", line: "These help in the last case, and you can carry four.", on: (s) => !s.busy && !demoOwed(s) && ((s.shown ?? s.obs)?.run.kit?.length ?? 0) > 0, at: "[data-region=kit] [data-kit-piece], [data-blotter-piece]" },
  // At an open day off: the office's cot and lamp, or the map's SHOP. It looked for `data-action-key`, which no day off's
  // sign carries, so it never showed (the words build's lookers, 2026-12-09).
  { id: "day-off", line: "Instead of a case today, you can rest, study or shop.", on: (s) => onHub("map")(s) || onHub("office")(s), at: '[data-region="office"] button[data-ask-off]:not([data-closed]), [data-dayoff]:not([data-closed]) > button[data-ask-off]' },
  { id: "step", line: STEP_LINE, on: inFight, at: '[data-beat-state="open"] [data-step-key]' },
  { id: "spend", line: "Drag a card here to spend it instead of playing it.", on: inFight, at: '[data-region="clip"]' },
  // At the sign at the door, which has his face. Regression (2026-12-24, a first player on a phone): it pointed at the
  // sign's tail, which runs up to the edge of the picture, and so at the MAP over it.
  // As many as the sign at the door has. Regression (a player, 2026-12-24): "Another one comes in next turn." beside a door and a 2.
  { id: "wave", line: (_, s) => comeNext(told(s), told(s) !== null && s.encounter?.ifCleared?.wave?.i === told(s)!.wave), on: (s) => inFight(s) && told(s) !== null, at: "[data-tell]" },
  { id: "rival", line: "Close the case before this fills.", on: inFight, at: '[data-region="rival"]' },
  { id: "optional", line: "Extra pay, if you fill it. Press it and it goes first.", on: inFight, at: '[data-optional-beat="true"]:not([data-done])' },
  // Where the case has an odd rule, the slip that says it says this too (encounter/Says.tsx).
  { id: RELICS_FIRST, line: RELICS_LINE, on: (s) => inFight(s) && relicsOwed(s), at: '[data-beat-state="open"] [data-step-key]:has([data-tile-relic])' },
  // Each after its showing (encounter/Lessons.tsx), and says what it showed.
  { id: "hunch", line: ({ hunch }) => `Spend ${count(hunch.threshold)} different symbols in one turn and you get ${hunch.wilds === 1 ? "a wild, which fits" : `${count(hunch.wilds)} wilds, which fit`} any step.`, on: afterShowing(HUNCH_SHOWN), at: '[data-region="clip"]' },
  { id: "window", line: "Your window is the cards you have seen on top of your draw pile.", on: afterShowing(WINDOW_SHOWN), at: '[data-region="window"], [data-pile="draw"]' },
];
