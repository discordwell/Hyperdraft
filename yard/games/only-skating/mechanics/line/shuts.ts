// Which of her cards what whoever steps in next does shuts out of her next turn, before she lands: her hand is thrown away
// as the turn ends, so it is those of it that stay, and those still to draw. The page marks these and no others
// (client/shut-out.tsx).

import type { CardUid, EncSim } from "../../../../packages/core/src/index.ts";
import { cloneState, createLog, drawBeforeRoom, encSim, handAtEndOfTurn } from "../../../../packages/core/src/index.ts";
import { lineOf } from "../state.ts";
import type { LineState, Shuts, SpotArrival } from "../types.ts";
import { barSize } from "../types.ts";
import { lineDraw, putsHere } from "./cardop.ts";

/** How many cards she draws after a landing now. */
function drawsNext(es: EncSim): number {
  const copy = encSim({ game: es.game, state: cloneState(es.state), log: createLog(false) }), s = lineOf(copy)!;
  copy.enc.turn += 1;
  s.rode = false;
  return lineDraw(copy, s, drawBeforeRoom(copy));
}

/**
 * The cards `a` shuts out of her next turn, or null for none. A rope takes every one of its kind; whoever has seen her next
 * trick, whichever she plays first, so of those still to draw none is marked for him. Those still to draw are listed by
 * number: the order of the pile is not hers to know.
 */
export function shutsOut(es: EncSim, s: LineState, a: SpotArrival | null): Shuts | null {
  if (a === null || a.n === 0 || (a.does !== "rope" && a.does !== "hush")) return null;
  const { kind } = a, hits = (uid: CardUid): boolean => ((put) => put !== null && (kind === undefined ? barSize(put) : put[kind]) > 0)(putsHere(es, s, uid));
  const { hand, window, unseen, discard } = es.enc.piles, goes = new Set(handAtEndOfTurn(es).thrown), stays = hand.map((h) => h.uid).filter((uid) => !goes.has(uid));
  const pile = [...window, ...unseen], rope = a.does === "rope", round = rope && pile.length < drawsNext(es);
  const marked = (uids: readonly CardUid[]): readonly number[] => uids.filter(hits).map(Number);
  const out: Shuts = { hand: marked(stays), draw: rope ? [...marked(pile)].sort((x, y) => x - y) : [], played: round ? marked([...discard, ...goes]) : [] };
  return out.hand.length + out.draw.length + out.played.length === 0 ? null : out;
}
