// What she does in her turn, as core asks for it: each card's ways to be played (`plays`), what a card does (`cardOp`)
// and where it goes (`playedTo`), and the acts that are no card's (`acts`): a follower's Act, the ink, the stones'
// colours (rules 3, 6, 8, 9). The texts of what a play names are mechanics/how.ts's.
//
// `menu` lists a few good ways of each; `problem` takes every legal one. While the stones wait for their colours nothing
// else is legal: `plays.menu` is empty, and `problem` and END TURN's say why.

import type { Acts, CardFace, CardUid, EncSim, Mechanic, PlayedTo, Plays } from "../../../../packages/core/src/index.ts";
import type { FallState } from "../types.ts";
import { unbuilt } from "../unbuilt.ts";

const no = (what: string, ...x: readonly unknown[]): never => unbuilt("kernel", `${what} ${x.length}`);

/** Why this card cannot be played now in any way (no mana for any of its costs; nothing it could name), or null. */
export function fallCanPlay(es: EncSim, s: FallState, card: CardUid, face: CardFace): string | null { return no("fallCanPlay", es, s, card, face); }
export const fallPlays: Plays<FallState> = {
  menu: (es, s, card) => no("plays.menu", es, s, card),
  problem: (es, s, card, way) => no("plays.problem", es, s, card, way),
  name: (es, s, card, way) => no("plays.name", es, s, card, way),
};
export const fallActs: Acts<FallState> = {
  menu: (es, s) => no("acts.menu", es, s),
  problem: (es, s, payload) => no("acts.problem", es, s, payload),
  name: (es, s, payload) => no("acts.name", es, s, payload),
  apply: (es, s, payload) => no("acts.apply", es, s, payload),
};
export const fallCardOp: NonNullable<Mechanic<FallState>["cardOp"]> = {
  apply: (es, s, ev, n, at) => no("cardOp.apply", es, s, ev, n, at),
  text: (ev, n) => no("cardOp.text", ev, n),
};
export function fallPlayedTo(es: EncSim, s: FallState, card: CardUid): PlayedTo | null { return no("fallPlayedTo", es, s, card); }
