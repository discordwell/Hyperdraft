// How a player makes each legal action (packages/shell/src/game.ts `Gestures`; the T7 fight unit, 2026-12-09), read by
// the frames runner (every legal action has its control on the page), the input loop's play spec and the whole-game
// test. The gesture table:
//
//   lay    a drag of the hand card onto its block            (fight.tsx; a click on the card, then on the block, too)
//   lift   a drag of the laid card off the course, to the hand (a mouse's click takes it up, to go along: carried.ts; a
//                                                             finger's tap and a key's press on it lift it too)
//   move   a drag of the laid card, or of the hand card, onto the block it is put on, where laid cards make room for it
//                                                            (rearrange.ts; a laid card dragged off the course is a lift)
//   work   a click on Work, at the course's far end          (the E key too, fight.tsx `fightKeys`; its keycap shows in
//                                                             Work's tooltip once a key has been used, as every shell
//                                                             keycap does, app/input.ts)
//   inner  a click on the control that carries its key      (the run layer, the reward, the forge, the ending; a card
//                                                             taken out or burned, after a click on what opens the
//                                                             deck and one on the card: ADDENDUM-12, LN539; a card
//                                                             Keld raises at the bunk, after a click on her choice; what
//                                                             costs something, after a click on the thing: as asked,
//                                                             2026-12-24, "only that button ... pays")
//   inner  a drag of a card of the pack at the trader's onto the one of hers it pays for (stall.tsx; onto the take-out
//                                                             tile it opens the deck with that card picked). Cards just
//                                                             alike stand once, so it is a drag of the first of them

import type { Gestures, Legal } from "../../../packages/shell/src/game.ts";
import { sel } from "../../../packages/shell/src/page.ts";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { NIGHT_ACT } from "../mechanics/course/bunk.ts";
import { ROAD, keyAt } from "./choice-signs.tsx";
import { eachOnce } from "./listed.tsx";
import type { DelveObs, Shape } from "./shape.tsx";
import { CONTROL, DROP, ZONE } from "./shape.tsx";
import { FREE } from "./views.tsx";

/** A laid card's selector: the card on its first block. */
const laidCard = (uid: number, at: number): string => `${sel.card(uid)}[data-card-zone="${ZONE.block(at)}"]`;

/** A hand card's selector: the card drawn in the hand, not its copy in a drawer or on a block. */
const handCard = (uid: number): string => `${sel.card(uid)}[data-card-zone="${ZONE.hand}"]`;

/** The band under the course that the hand lies on (fight.tsx `HandBand`): a laid card let go there is in the hand again. */
const HAND_BAND = '[data-region="band"]';

/** The card that stands for `uid` in a list of the deck: the first of those just like it (listed.tsx `eachOnce`). */
const firstAlike = (uid: number, o: DelveObs): number => Math.min(...(eachOnce(o.inner.run.deck, o.inner).find((k) => k.uids.includes(uid))?.uids ?? [uid]));

/**
 * The block a card held by its middle is let go over to lie from block `at` on (table.tsx `liesOn`): a card two blocks
 * wide over its first, one three wide over its second.
 */
const over = (at: number, width: number): string => sel.drop(DROP.block(at + Math.floor((width - 1) / 2)));

/** Whether an action costs something of hers, so that a press on its thing only takes it up, and the button its price becomes takes the action. */
export function costs(l: Legal<Shape>, o: DelveObs): boolean {
  if (l.action.t !== "inner") return false;
  const a = l.action.action;
  if (a.t === "buyCard" || a.t === "buyRelic") return true;
  if (a.t !== "mech") return false;
  const s = o.inner.screen, raise = s.view === "board" || s.view === "reward" ? s.hub?.find((h) => h.key === (l.key as string)) : undefined;
  if (raise !== undefined) return /raise:\d+$/.test(raise.key) && raise.instead !== true && raise.price !== FREE;
  const at = o.event, dig = at?.dig;
  const signs = at?.choices.find((c) => c.payload === a.payload) ?? dig?.blocks.find((b) => b.swing?.payload === a.payload)?.signs ?? (dig?.out.payload === a.payload ? { ...ROAD, pays: dig.out.pays } : null);
  return signs !== null && keyAt(signs) !== null;
}

export const gestures: Gestures<Shape> = (l, o) => {
  const a = l.action;
  switch (a.t) {
    case "lay":
      return { kind: "drag", from: handCard(a.card), to: over(a.at, o.turn?.widths[a.card] ?? 1) };
    case "move": {
      const from = o.row.find((x) => x.uid === a.card);
      return { kind: "drag", from: from === undefined ? handCard(a.card) : laidCard(a.card, from.at), to: over(a.at, o.turn?.widths[a.card] ?? 1) };
    }
    case "work":
      return { kind: "click", at: sel.control(CONTROL.work) };
    case "inner": {
      // 2026-12-22 (stall.tsx): at the trader's a card of the pack is dragged onto the one it pays for.
      if (a.action.t === "tradeCard") return { kind: "drag", from: handCard(firstAlike(a.action.give, o)), to: sel.drop(DROP.trade(a.action.card)) };
      // A card the trader takes out, one that burns, or one Keld raises in a night at the bunk is picked in what a press
      // opens (takeout.tsx, bunk.tsx `NightList`), and the button beside it takes it.
      const out = (open: string, uid: number) => ({ kind: "click", at: sel.action(l.key), via: [sel.control(open), sel.control(TAKE_OUT.pick(uid))] }) as const;
      if (a.action.t === "removeCard") return out(TAKE_OUT.open, firstAlike(a.action.card as unknown as number, o));
      const [, night, uid] = (a.action.t === "mech" ? NIGHT_ACT.exec(a.action.payload) : null) ?? [];
      if (night === "burn" || night === "sit") return out(CONTROL[night], Number(uid));
      if (costs(l, o)) return { kind: "click", at: sel.action(l.key), via: [sel.goods(l.key)] };
      return { kind: "click", at: sel.action(l.key) };
    }
    case "lift": {
      const from = o.row.find((x) => x.uid === a.card);
      return from === undefined ? { kind: "click", at: sel.action(l.key) } : { kind: "drag", from: laidCard(a.card, from.at), to: HAND_BAND };
    }
  }
};
