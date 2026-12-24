// The faces the page after this one draws, set in their sizes while this one stands (the shell's ui/card/FacesAhead.tsx):
// each by the same props as its own page draws it with, or nothing would be found of it there.

import type { CardFace, DesignBox } from "../../../packages/shell/src/game.ts";
import type { FaceAhead, RowAhead } from "../../../packages/shell/src/ui/card/FacesAhead.tsx";
import { laidFace, rowFace } from "./course.tsx";
import { handFace, handStands, raisedWidth, upAnew } from "./hand.tsx";
import { phoneTraderLayout } from "./phone/pages.tsx";
import { phoneRewardAt } from "./phone/views.tsx";
import { phoneRoom } from "./frame/room.ts";
import type { DelveObs, Model } from "./shape.tsx";
import { OWN_UID, WARE_UID, shelvesOf, stallOf } from "./stall.tsx";
import { cellAt, encounterOf, faceOf, handSlots, layoutOfModel } from "./table.tsx";
import { deskPair } from "./pair.tsx";
import { CARD, firstOffer, offeredAt, offeredFace, placesWon, rewardKind, rewardParts, wareFace } from "./views.tsx";
import { gainedOf } from "./slice.tsx";
import { fellOn } from "./slabs.tsx";
import { oreWon } from "./won.tsx";

const none: readonly RowAhead[] = [];
/** One on a level of its own. */
const alone = (face: FaceAhead): RowAhead => ({ faces: [face], level: true });
/** Each by itself: no row of them says what it does on one level. */
const apart = (faces: readonly FaceAhead[]): readonly RowAhead[] => faces.map((face) => ({ faces: [face], level: false }));

/** The hand of a turn's page `o` on a desk, each card from its place there: as it stands in the row, and as it comes up under the pointer where that is another face (hand.tsx `HandCard`). A phone's is tabs (phone/hand.tsx). */
function handOn(there: Model, o: DelveObs, box: DesignBox): { readonly rests: readonly FaceAhead[]; readonly ups: readonly FaceAhead[] } {
  const l = layoutOfModel(there, box), laid = new Set(o.row.map((x) => x.uid)), widths = o.turn?.widths ?? {};
  const hand = (encounterOf(o.inner)?.hand ?? []).flatMap((c) => {
    const uid = c.uid as unknown as number;
    return laid.has(uid) ? [] : [{ face: faceOf(c, uid, o.inner, widths[uid], undefined, o.turn?.counted[uid]).face, takes: widths[uid] ?? 1 }];
  });
  const spots = handSlots(l, hand.map((c) => c.takes)), stands = handStands(spots, null, l.hand.w);
  const ups = hand.flatMap(({ face }, i) => {
    const { wide } = handStands(spots, i, l.hand.w, undefined, raisedWidth(face, spots[i]!))[i]!;
    return upAnew(stands[i]!, wide) ? [handFace(face, stands[i]!, wide).up] : [];
  });
  return { rests: hand.map((c, i) => handFace(c.face, stands[i]!, 0).rest), ups };
}

/** The faces the hand of the page that stands comes up with, one at a time. */
export function raisedOn(m: Model, box: DesignBox): readonly RowAhead[] {
  const o = m.shown ?? m.obs;
  return o === null || box.form === "phone" || encounterOf(o.inner) === null ? none : handOn(m, o, box).ups.map(alone);
}

/** How many marks of what the fight gave a phone's reward `o` has, come to from the page of `m`. */
function gainsOn(m: Model, o: DelveObs): number {
  if (m.obs === null || encounterOf(m.obs.inner) === null) return 0;
  const got = gainedOf({ before: m.obs, after: o }, {}), healed = o.inner.run.hp > m.obs.inner.run.hp;
  return (healed ? 1 : 0) + ((got?.gold ?? 0) > 0 ? 1 : 0) + oreWon(got, o.paid ?? null).length + (o.kit === undefined ? 0 : 1);
}

/** The faces of a reward's cards, in the order they stand there. */
function rewardOn(there: Model, o: DelveObs, box: DesignBox, gains: number): readonly RowAhead[] {
  const { cards, relics } = rewardParts(there), phone = box.form === "phone";
  if (cards.length === 0) return none;
  const won = rewardKind(o.inner) === "fight", pairs = cards.some((c) => c.partner !== null);
  const face = (c: Pick<(typeof cards)[number], "face" | "uid">, at: { readonly w: number; readonly h: number }): FaceAhead => offeredFace(faceOf(c.face, c.uid, o.inner).face, at);
  if (phone) {
    const { l } = phoneRewardAt(there, o, box.size, gains);
    return apart(cards.flatMap((c) => (l.pair === null || c.partner === null ? [face(c, l.face)] : [face(c, l.pair.front), face(c.partner, l.pair.behind)])));
  }
  const pair = deskPair(box.size.w), offers = won ? placesWon(box.size, fellOn(there), { cards, relics }, o.face !== undefined).offers : null, first = firstOffer(box.size.h);
  return [{ level: true, faces: cards.flatMap((c, i) => (c.partner === null ? [face(c, offeredAt(offers?.[i] ?? first))] : [face(c, pair.front), face(c.partner, pair.behind)])) }];
}

/** The faces the page of `o` opens with, a row of them at a time; none for a page that draws no card, or draws it by itself. */
export function facesOn(m: Model, o: DelveObs, box: DesignBox): readonly RowAhead[] {
  const phone = box.form === "phone", there = { ...m, obs: o, shown: o };
  if (encounterOf(o.inner) !== null) {
    if (phone) return none;
    const { rests, ups } = handOn(there, o, box);
    return rests.length === 0 ? none : [{ faces: rests, level: true }, ...ups.map(alone)];
  }
  const stall = stallOf(o, o.legal);
  if (stall === null) return rewardOn(there, o, box, gainsOn(m, o));
  const at = phone ? phoneTraderLayout(phoneRoom(box.size), { ...shelvesOf(stall), line: "", leftover: stall.rest.length }).face : CARD;
  const face = (card: Parameters<typeof faceOf>[0], uid: number): CardFace => faceOf(card, uid, o.inner).face;
  return apart([...stall.first.map((c) => face(c.slot.card, WARE_UID + c.index)), ...stall.own.map((c) => face(c.slot.card, OWN_UID + c.index))].map((f) => wareFace(f, at)));
}

/** The face of the card `uid` as it lies on the course of `o`, on a desk; a phone's is its picture alone. */
export function laidOn(m: Model, o: DelveObs, uid: number, box: DesignBox): readonly RowAhead[] {
  const laid = o.row.find((x) => x.uid === uid), faced = laid === undefined ? null : rowFace(o, uid);
  if (box.form === "phone" || laid === undefined || faced === null) return none;
  return apart([laidFace(faced.face, cellAt(layoutOfModel({ ...m, obs: o, shown: o }, box).course, laid.at, o.turn?.widths[uid] ?? 1))]);
}
