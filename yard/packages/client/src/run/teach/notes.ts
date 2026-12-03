// Margin notes (SPEC §11.2): during a real run, the first time each idea
// matters, one or two plain sentences appear beside the element they are
// about, with the rules they quote and links to the example and the wiki. A
// note never blocks input. At most one new note appears per turn (a day on
// the board); when two are due, the one about the current decision wins, so
// the table below is in that order.
//
// Regression (2026-12-03, VERIFY-client defect 1): no note existed, and the
// MARGIN NOTES setting and RESET MARGIN NOTES changed nothing.

import type { EncounterView, Observation, Statuses } from "@yard/core";
import { keywordsIn } from "../../shared/ui/card/keywords.ts";

export type NoteId =
  | "drinking"
  | "current-step"
  | "floor-hunch"
  | "scry"
  | "both-pocket"
  | "paired"
  | "bleeding-exhaust"
  | "exposed"
  | "intents"
  | "spending"
  | "optional"
  | "arrivals"
  | "heat"
  | "leads"
  | "off-duty"
  | "rewards";

/** What a note points at; each screen turns this into a rectangle. */
export type NoteAnchor =
  | { readonly at: "clip" | "current-step" | "side" | "scene" | "title" | "window" | "player" | "leads" | "off-duty" | "reward" }
  | { readonly at: "hand"; readonly uid: number }
  | { readonly at: "enemy"; readonly uid: number };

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
  { id: "drinking", text: "Drunk past 2 costs a spend for each point. It drops by 1 each turn.", rules: [82, 84], example: "drinking" },
  { id: "current-step", text: "Only the lit step takes symbols. When it fills, the rest move on, and what no step can take is lost.", rules: [28, 31, 33], example: "hunch-and-floor" },
  { id: "floor-hunch", text: "Two spends that place nothing still earn one wild. Four different symbols in one turn's spends earn a wild too.", rules: [26, 29], example: "hunch-and-floor" },
  { id: "scry", text: "Place each revealed card in your window or discard it. You draw from the front of the window.", rules: [86, 88], example: "scry-and-the-window" },
  { id: "both-pocket", text: "A Both card's symbols are spent too, outside your limit. A Pocket card you keep stays in your hand.", rules: [7, 8], example: "both-and-pocket" },
  { id: "paired", text: "A drawn card that shares a symbol with the card to its left makes both Paired.", rules: [91], example: "paired-text" },
  { id: "bleeding-exhaust", text: "Bleeding costs HP as its owner's turn starts, past Block. An Exhausted card is gone until the encounter ends.", rules: [6, 77], example: "bleeding-and-exhaust" },
  { id: "exposed", text: "Exposed adds half again, rounded down.", rules: [65], example: "exposed-rounds-down" },
  { id: "intents", text: "An intent shows the hit as it will land if you end your turn now.", rules: [47], example: "grit-and-shaken" },
  { id: "spending", text: "A card you do not play can go in the clip. When you end the turn, its symbols go on the case.", rules: [21, 22], example: "hunch-and-floor" },
  { id: "optional", text: "The side step is optional. The rival's meter fills from its intents, and when it is full its result happens.", rules: [41, 60, 61], example: "optional-rival-rewrite" },
  { id: "arrivals", text: "The Scene keeps sending enemies until the case closes. Closing the case ends the encounter, whoever is standing.", rules: [39, 49, 54], example: "wine-cellar" },
  {
    id: "heat",
    text: "From the Heat turn, enemies gain Grit each turn. With no enemy on the board, you lose HP at the end of each enemy turn instead.",
    rules: [51, 153],
    example: "stalling",
  },
  { id: "leads", text: "Each day you follow one lead or take a day off duty. A lead goes cold after its last day. Its symbol hints at what its case asks for.", rules: [106, 108, 112, 113], example: "day-two" },
  { id: "off-duty", text: "You have 4 off-duty days an act: Rest, Study or the Fence. Each uses a day.", rules: [109, 110], example: "rest-and-walk-the-beat" },
  { id: "rewards", text: "Take one of these cards into your deck, or skip.", rules: [96], example: null },
];

const BY_ID = new Map(NOTES.map((n) => [n.id, n]));

export function noteDef(id: string): NoteDef | null {
  return BY_ID.get(id as NoteId) ?? null;
}

/** What the screen shows right now, as far as the notes need it. Built by the screen from public data only. */
export type NoteFacts = {
  readonly obs: Observation;
  /** The player has not finished a run yet. */
  readonly firstRun: boolean;
  /** The staged spend's preview: symbols lost and Floor wilds; null with nothing legal staged. */
  readonly spend: { readonly lost: number; readonly floorWilds: number } | null;
  /** Kinds of symbol the staged cards and Both cards show. */
  readonly stagedKinds: number;
  /** The selected card's play would take Drunk past the free amount. */
  readonly drinkPastFree: boolean;
};

export type DueNote = { readonly id: NoteId; readonly anchor: NoteAnchor };

const hasKeyword = (text: string, name: string): boolean => keywordsIn(text).some((h) => h.keyword.name === name);
const some = (s: Statuses, k: keyof Statuses): boolean => s[k] > 0;

function encounterNote(id: NoteId, f: NoteFacts, enc: EncounterView): NoteAnchor | null {
  switch (id) {
    case "drinking":
      return f.drinkPastFree ? { at: "clip" } : null;
    case "current-step":
      return f.spend !== null && f.spend.lost > 0 ? { at: "current-step" } : null;
    case "floor-hunch":
      return (f.spend !== null && f.spend.floorWilds > 0) || f.stagedKinds >= 3 ? { at: "clip" } : null;
    case "scry":
      return enc.pending?.choice === "scryPlace" ? { at: "window" } : null;
    case "both-pocket": {
      const c = enc.hand.find((h) => hasKeyword(h.text, "Both") || hasKeyword(h.text, "Pocket"));
      return c === undefined ? null : { at: "hand", uid: c.uid };
    }
    case "paired": {
      const c = enc.hand.find((h) => h.text.includes("Paired:"));
      return c === undefined ? null : { at: "hand", uid: c.uid };
    }
    case "bleeding-exhaust": {
      const e = enc.enemies.find((x) => some(x.statuses, "bleeding"));
      if (e !== undefined) return { at: "enemy", uid: e.uid };
      if (some(enc.statuses, "bleeding")) return { at: "player" };
      const c = enc.hand.find((h) => hasKeyword(h.text, "Exhaust"));
      return c === undefined ? null : { at: "hand", uid: c.uid };
    }
    case "exposed": {
      const e = enc.enemies.find((x) => some(x.statuses, "exposed"));
      if (e !== undefined) return { at: "enemy", uid: e.uid };
      return some(enc.statuses, "exposed") ? { at: "player" } : null;
    }
    case "intents": {
      const e = enc.enemies.find((x) => (some(x.statuses, "grit") || some(x.statuses, "shaken")) && x.intent?.attack != null);
      return e === undefined ? null : { at: "enemy", uid: e.uid };
    }
    case "spending":
      return f.firstRun && f.obs.run.day === 1 && enc.turn === 1 ? { at: "clip" } : null;
    case "optional":
      return enc.optional !== null || enc.meter !== null ? { at: "side" } : null;
    case "arrivals":
      return enc.scene.intent !== null && /arriv/i.test(enc.scene.intent.text) ? { at: "scene" } : null;
    case "heat":
      return enc.turn >= enc.heatTurn ? { at: "title" } : null;
    default:
      return null;
  }
}

/** The note due now, the first unseen one in priority order whose moment has come. */
export function dueNote(f: NoteFacts, seen: ReadonlySet<string>): DueNote | null {
  const s = f.obs.screen;
  for (const n of NOTES) {
    if (seen.has(n.id)) continue;
    let anchor: NoteAnchor | null = null;
    if (s.view === "encounter") {
      if (s.pending !== null && n.id !== "scry") continue;
      anchor = encounterNote(n.id, f, s);
    } else if (s.view === "board") {
      if (n.id === "leads" && s.leads.length > 0) anchor = { at: "leads" };
      else if (n.id === "off-duty" && s.offDutyLeft > 0) anchor = { at: "off-duty" };
    } else if (s.view === "reward" && n.id === "rewards" && s.choice.choice === "card") anchor = { at: "reward" };
    if (anchor !== null) return { id: n.id, anchor };
  }
  return null;
}

/** The turn a note belongs to: an encounter turn, or a day on a run screen. One new note per turn. */
export function noteTurn(obs: Observation): string {
  const s = obs.screen;
  return s.view === "encounter" ? `${obs.run.act}:${obs.run.day}:${s.case.id}:${s.turn}` : `${obs.run.act}:${obs.run.day}:${s.view}`;
}
