// Margin notes (SPEC §11.2): during a real run, the first time each idea
// matters, one or two plain sentences appear beside the element they are
// about, with the rules they quote and links to the example and the wiki. A
// note never blocks input. At most one new note appears per turn (a day on
// the board); when two are due, the one about the current decision wins, so
// the table below is in that order.
//
// Regression (2026-12-03, VERIFY-client defect 1): no note existed, and the
// MARGIN NOTES setting and RESET MARGIN NOTES changed nothing.
//
// Notes stand on the run screens only (screen look 3, defect 2, 2026-12-05): on
// a played encounter they put 35 to 57 words on settled screens the owner's
// rule holds to 30 (BRIEF 5.4: "I want the combat to be visual"), and what they
// said is the tooltip of the chip, card or slot they were about. Two said what
// encounter v2 no longer does ("The Scene keeps sending enemies until the case
// closes"; "what no step can take is lost").

import type { Observation } from "@yard/core";

export type NoteId = "leads" | "off-duty" | "rewards";

/** What a note points at; each screen turns this into a rectangle. */
export type NoteAnchor = { readonly at: "leads" | "off-duty" | "reward" };

export type NoteDef = {
  readonly id: NoteId;
  readonly text: string;
  readonly rules: readonly number[];
  /** The wiki example that shows the idea, or null. */
  readonly example: string | null;
};

// SPEC §11.2's table, in priority order. owner 2026-12-02 (BRIEF, SPEC §11.2): plain, exact, no praise and no
// strategy advice in a note.
export const NOTES: readonly NoteDef[] = [
  { id: "leads", text: "Each day you follow one lead or take a day off duty. A lead goes cold after its last day. Its symbol hints at what its case asks for.", rules: [106, 108, 112, 113], example: "day-two" },
  { id: "off-duty", text: "You have 4 off-duty days an act: Rest, Study or the Fence. Each uses a day.", rules: [109, 110], example: "rest-and-walk-the-beat" },
  { id: "rewards", text: "Take one of these cards into your deck, or skip.", rules: [96], example: null },
];

const BY_ID = new Map(NOTES.map((n) => [n.id, n]));

export function noteDef(id: string): NoteDef | null {
  return BY_ID.get(id as NoteId) ?? null;
}

/** What the screen shows right now, as far as the notes need it: the observation, public data only. */
export type NoteFacts = { readonly obs: Observation };

export type DueNote = { readonly id: NoteId; readonly anchor: NoteAnchor };

/** The note due now, the first unseen one in priority order whose moment has come. */
export function dueNote(f: NoteFacts, seen: ReadonlySet<string>): DueNote | null {
  const s = f.obs.screen;
  for (const n of NOTES) {
    if (seen.has(n.id)) continue;
    let anchor: NoteAnchor | null = null;
    if (s.view === "board") {
      if (n.id === "leads" && s.leads.length > 0) anchor = { at: "leads" };
      else if (n.id === "off-duty" && s.offDutyLeft > 0) anchor = { at: "off-duty" };
    } else if (s.view === "reward" && n.id === "rewards" && s.choice.choice === "card") anchor = { at: "reward" };
    if (anchor !== null) return { id: n.id, anchor };
  }
  return null;
}

/** The turn a note belongs to: a day on a run screen. One new note per turn. */
export function noteTurn(obs: Observation): string {
  return `${obs.run.act}:${obs.run.day}:${obs.screen.view}`;
}
