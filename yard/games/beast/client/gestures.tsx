// How a player makes each legal action (packages/shell/src/game.ts `Gestures`; the T7 fight unit, round 10 on the cage,
// 2026-12-15), read by the frames runner (every legal action has its control on the page), the input loop's play spec
// and the whole-game test. The gesture table:
//
//   play            a drag of the hand card onto its thing (`data-drop="e<uid>"`), or onto the stage for a card with no
//                   target; one card can go to a thing in the cage too (Trick or Treat)
//   endTurn:press   a click on the next-video disc (`data-control="end-turn"`); E too (fight.tsx `fightKeys`)
//   endTurn:hold    a click on the held door (`data-control="hold-door"`), drawn only while the pack offers it; H too
//   removeCard      a click on the Shop's take-out offer, which opens his deck over it (A5, LN539), on the card to
//                   pick it, then on the button under it, which carries the key (the shell's `TAKE_OUT`): no single
//                   click takes a card out (round 1's regression, kept by the pages)
//   upgrade, copyCard, removeCard on Ruth's page; buyCard, buyRelic; offDuty:rest; a room's bonus
//                   a click on the card, the tray, the bunk or the bonus, which takes it up, and one on the button it then
//                   has, which alone does it (2026-12-24)
//   chooseCard      of a page to pick from (pick-page.tsx): a click on the card, then on the button beside the list
//   anything else   a click on the control that carries its key (a choice from the hand, the run on the Site's plan, a
//                   reward, a shop, the rest, the ending)

import type { ActionKey, Gestures } from "../../../packages/shell/src/game.ts";
import { sel } from "../../../packages/shell/src/page.ts";
import { pickThen } from "../../../packages/shell/src/ui/CardsBeside.tsx";
import { TAKE_OUT } from "../../../packages/shell/src/ui/TakeOut.tsx";
import { listAsked } from "./card-now.ts";
import type { BeastObs, Shape } from "./shape.tsx";
import { CONTROL, DROP, ZONE } from "./shape.tsx";
import { likeOf } from "./table.tsx";

/** A hand card's selector: the card drawn in the hand, not its copy in a drawer, the peek or the drag's ghost. */
export const handCard = (uid: number): string => `${sel.card(uid)}[data-card-zone="${ZONE.hand}"]`;

/** Equal cards stand once in a list (list.tsx), and a press on it takes the first of them: that one's place, for any of them. */
export function firstLike(o: Pick<BeastObs, "run">, uid: number): number {
  const c = o.run.deck.find((x) => x.uid === uid);
  return c === undefined ? uid : o.run.deck.find((x) => x.card === c.card && x.tier === c.tier)!.uid;
}

/** What takes something: a press takes the thing up, and the button it then has does it (the shell's `useTaken`). */
const takenUp = (key: string): ReturnType<Gestures<Shape>> => ({ kind: "click", at: sel.action(key), via: [sel.goods(key)] });

export const gestures: Gestures<Shape> = (l, o) => {
  const a = l.action;
  if (a.t === "play") return { kind: "drag", from: handCard(a.card as unknown as number), to: sel.drop(a.target === null ? DROP.stage : DROP.thing(a.target as unknown as number)) };
  if (a.t === "endTurn") return { kind: "click", at: sel.control(a.payload === "hold" ? CONTROL.holdDoor : a.payload === "enter" ? CONTROL.goIn : CONTROL.endTurn) };
  if (a.t === "removeCard" || a.t === "upgrade" || a.t === "copyCard") {
    const uid = firstLike(o, a.card as unknown as number), key = `${a.t}:${uid}` as ActionKey;
    return o.screen.view === "fence" ? { kind: "click", at: sel.action(key), via: [sel.control(TAKE_OUT.open), sel.control(TAKE_OUT.pick(uid))] } : takenUp(key);
  }
  const list = a.t === "chooseCard" ? listAsked(o) : null;
  if (a.t === "chooseCard" && list !== null) {
    const card = list.cards.find((x) => x.card.uid === a.card)!.card, first = list.cards.find((x) => likeOf(o, x.card) === likeOf(o, card))!.card.uid as unknown as number;
    return pickThen(first, `chooseCard:${first}`);
  }
  if (a.t === "buyCard" || a.t === "buyRelic" || (a.t === "offDuty" && a.what === "rest") || (a.t === "mech" && o.screen.view === "reward")) return takenUp(l.key);
  return { kind: "click", at: sel.action(l.key) };
};
