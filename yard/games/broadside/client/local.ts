// What the page remembers that the run does not: which pile is open, how it is sorted, which card is picked out.

import type { Difficulty } from "../../../packages/run/src/types.ts";
import type { Fought, Picked } from "./engine.ts";

/** What can be opened over any page. */
export type Look = "deck" | "draw" | "gone" | "artifacts" | "chart";
export type Sort = "build" | "cost" | "name" | "taken";

export type Local = {
  readonly look: Look | null;
  readonly sort: Sort;
  /** The card of a grid that is shown large, by its uid. */
  readonly picked: string | null;
  /** A new run was asked for while another is saved: it starts on the second press. */
  readonly sure: Difficulty | null;
  /** What the last step did to a card of the deck. */
  readonly last: Picked | null;
  /** The fight's last act, for the board to play; `n` counts them. */
  readonly played: { readonly n: number; readonly step: Fought } | null;
};

export type Msg =
  | { readonly m: "look"; readonly look: Look | null }
  | { readonly m: "sort"; readonly sort: Sort }
  | { readonly m: "picked"; readonly uid: string | null }
  | { readonly m: "sure"; readonly difficulty: Difficulty | null };

export const fresh: Local = { look: null, sort: "build", picked: null, sure: null, last: null, played: null };

export function update(at: Local, msg: Msg): Local {
  switch (msg.m) {
    case "look":
      return { ...at, look: msg.look, picked: null };
    case "sort":
      return { ...at, sort: msg.sort };
    case "picked":
      return { ...at, picked: msg.uid };
    case "sure":
      return { ...at, sure: msg.difficulty };
  }
}

/** Escape lets go of one thing at a time; null when nothing is held. */
export const letGo = (at: Local): Local | null => (at.look !== null ? { ...at, look: null, picked: null } : at.picked !== null ? { ...at, picked: null } : at.sure !== null ? { ...at, sure: null } : null);
