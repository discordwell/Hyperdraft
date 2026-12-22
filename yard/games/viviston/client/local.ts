// What the page remembers that the run does not.

import type { CardOffer, Difficulty } from "../rules/types.ts";
import type { Fought } from "./engine.ts";
import type { SceneId } from "./say.ts";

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
  /** What she said to the last thing done, until the next. */
  readonly says: string | null;
  /** What is told over the page now, and what will be once the step that led to it has played. */
  readonly scene: SceneId | null;
  readonly soon: SceneId | null;
  /** Every line she has said in this run. */
  readonly said: ReadonlySet<string>;
};
export type Msg =
  | { readonly m: "look"; readonly look: Local["look"] }
  | { readonly m: "pair"; readonly pair: CardOffer | null }
  | { readonly m: "told" }
  | { readonly m: "sure"; readonly difficulty: Difficulty | null }
  | { readonly m: "stop"; readonly stop: string | null };

export const fresh: Local = { look: null, pair: null, sure: null, stop: null, sails: null, played: null, says: null, scene: null, soon: null, said: new Set() };

export function update(at: Local, msg: Msg): Local {
  switch (msg.m) {
    case "look": return { ...at, look: msg.look, pair: null };
    case "pair": return { ...at, pair: msg.pair };
    case "told": return { ...at, scene: null };
    case "sure": return { ...at, sure: msg.difficulty };
    case "stop": return { ...at, stop: msg.stop };
  }
}
/** Escape lets go of one thing at a time; null when nothing is held. */
export const letGo = (at: Local): Local | null => (at.scene !== null ? { ...at, scene: null } : at.pair !== null ? { ...at, pair: null } : at.look !== null ? { ...at, look: null } : at.sure !== null ? { ...at, sure: null } : null);
