// What the page remembers that the run does not.

import type { CardOffer, Difficulty } from "../rules/types.ts";
import type { Fought } from "./engine.ts";

export type Local = {
  /** What is open over the page. */
  readonly look: "her" | null;
  /** A part shown with both ways it can grow. */
  readonly pair: CardOffer | null;
  /** A new run was asked for while another is saved. */
  readonly sure: Difficulty | null;
  /** The stop of the chart that was pointed at last. */
  readonly stop: string | null;
  /** The way she is sailing while the days go by; null when she lies still. */
  readonly sails: { readonly way: readonly string[]; readonly days: number } | null;
  /** The fight's last act, for the board to play; `n` counts them. */
  readonly played: { readonly n: number; readonly step: Fought } | null;
  /** Containers that found no rack in the last thing done, and were left behind. */
  readonly behind: number;
  /** The last ship is shown over the page, before its fight; and it will be once the step that led to it has played. */
  readonly meeting: boolean;
  readonly soon: boolean;
};
export type Msg =
  | { readonly m: "look"; readonly look: Local["look"] }
  | { readonly m: "pair"; readonly pair: CardOffer | null }
  | { readonly m: "met" }
  | { readonly m: "sure"; readonly difficulty: Difficulty | null }
  | { readonly m: "stop"; readonly stop: string | null };

export const fresh: Local = { look: null, pair: null, sure: null, stop: null, sails: null, played: null, behind: 0, meeting: false, soon: false };

export function update(at: Local, msg: Msg): Local {
  switch (msg.m) {
    case "look": return { ...at, look: msg.look, pair: null };
    case "pair": return { ...at, pair: msg.pair };
    case "met": return { ...at, meeting: false };
    case "sure": return { ...at, sure: msg.difficulty };
    case "stop": return { ...at, stop: msg.stop };
  }
}
/** Escape lets go of one thing at a time; null when nothing is held. */
export const letGo = (at: Local): Local | null => (at.meeting ? { ...at, meeting: false } : at.pair !== null ? { ...at, pair: null } : at.look !== null ? { ...at, look: null } : at.sure !== null ? { ...at, sure: null } : at.stop !== null ? { ...at, stop: null } : null);
