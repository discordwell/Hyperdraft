// The faces the page after this one draws, set in their sizes while this one stands (the shell's ui/card/FacesAhead.tsx):
// each by the same props as its own page draws it with, or nothing would be found of it there.

import type { DesignBox, Size } from "../../../packages/shell/src/game.ts";
import { TEXT_MORE } from "../../../packages/shell/src/theme/text.ts";
import type { FaceAhead } from "../../../packages/shell/src/ui/card/FacesAhead.tsx";
import { laidFace, laidRow, rowFace } from "./course.tsx";
import { handBlocks, handFace, handOf, handStands, raisedReads, raisedWidth, turnReads, upAnew } from "./hand.tsx";
import type { OnFace } from "./reckon.ts";
import { lieBy, pocketHolds } from "./pocket.tsx";
import { phoneTraderLayout } from "./phone/pages.tsx";
import { phoneRewardAt } from "./phone/views.tsx";
import { phoneRoom } from "./frame/room.ts";
import type { DelveObs, Model } from "./shape.tsx";
import { shelvesOf, stallOf, stallLayout, waresOn } from "./stall.tsx";
import { cellAt, encounterOf, faceOf, handFull, handPlaces, layoutOfModel } from "./table.tsx";
import { deskPair, pairFaces, pairsRead } from "./pair.tsx";
import { CARD, firstOffer, offeredAt, placesWon, rewardKind, rewardParts, wareFace } from "./views.tsx";
import { gainedOf } from "./slice.tsx";
import { fellOn } from "./slabs.tsx";
import { oreWon } from "./won.tsx";
import { laidAs } from "./wide.ts";

/** A face, and the cards it is read with where the player has the text larger (card.tsx `Card`). */
type Ahead = FaceAhead & { readonly among?: readonly OnFace[] | undefined };
const none: readonly Ahead[] = [];
const largerOf = (m: Model): number => 1 + TEXT_MORE[m.shell.settings.text];
/** Those of one row or list. */
const inOne = (faces: readonly FaceAhead[], larger: number): readonly Ahead[] => (larger <= 1 ? faces : faces.map((f) => ({ ...f, among: faces })));

/** The hand of a turn's page `o` on a desk, each card from its place there: as it stands in the row, and as it comes up under the pointer where that is another face (hand.tsx `HandCard`). A phone's is tabs (phone/hand.tsx). */
function handOn(there: Model, o: DelveObs, box: DesignBox): { readonly rests: readonly FaceAhead[]; readonly ups: readonly FaceAhead[] } {
  const l = layoutOfModel(there, box), laid = new Set(o.row.map((x) => x.uid)), widths = o.turn?.widths ?? {};
  const whole = encounterOf(o.inner)?.hand ?? [];
  const hand = whole.flatMap((c) => {
    const uid = c.uid as unknown as number;
    return laid.has(uid) ? [] : [{ uid, face: faceOf(c, uid, o.inner, widths[uid], undefined, o.turn?.counted[uid]).face, takes: widths[uid] ?? 1 }];
  });
  const { order, kept, holds } = lieBy(hand.map((c) => c.uid), pocketHolds(o), (uid) => whole.some((c) => (c.uid as unknown as number) === uid && c.type === "junk"));
  hand.sort((a, b) => order.indexOf(a.uid) - order.indexOf(b.uid));
  const { spots } = handPlaces(l, hand.map((c) => c.takes), holds === 0 ? null : kept), stands = handStands(spots, null, l.hand.w, undefined, 0, kept);
  const reads = turnReads(l, handBlocks(whole, widths), largerOf(there), handOf(o));
  const ups = hand.flatMap(({ face }, i) => {
    const { wide } = handStands(spots, i, l.hand.w, undefined, raisedWidth(face, spots[i]!, true, reads.row), kept)[i]!;
    return upAnew(stands[i]!, wide, reads.larger) ? [handFace(face, stands[i]!, wide, reads.row, raisedReads(face, { w: wide, h: handFull(spots[i]!).h }, reads)).up] : [];
  });
  return { rests: hand.map((c, i) => handFace(c.face, stands[i]!, 0, reads.row).rest), ups };
}

/** The faces the hand of the page that stands comes up with. */
export function raisedOn(m: Model, box: DesignBox): readonly FaceAhead[] {
  const o = m.shown ?? m.obs;
  return o === null || box.form === "phone" || encounterOf(o.inner) === null ? none : handOn(m, o, box).ups;
}

/** How many marks of what the fight gave a phone's reward `o` has, come to from the page of `m`, and one of who waits in the next (phone/views.tsx `gains`). */
function gainsOn(m: Model, o: DelveObs): number {
  if (m.obs === null || encounterOf(m.obs.inner) === null) return 0;
  const got = gainedOf({ before: m.obs, after: o }, {}), healed = o.inner.run.hp > m.obs.inner.run.hp;
  return (healed ? 1 : 0) + ((got?.gold ?? 0) > 0 ? 1 : 0) + oreWon(got, o.paid ?? null).length + (o.kit === undefined ? 0 : 1) + (o.atNext === undefined ? 0 : 1);
}

/** The faces of a reward's cards, in the order they stand there. */
function rewardOn(there: Model, o: DelveObs, box: DesignBox, gains: number): readonly Ahead[] {
  const { cards, relics } = rewardParts(there), phone = box.form === "phone";
  if (cards.length === 0) return none;
  const won = rewardKind(o.inner) === "fight", pairs = cards.some((c) => c.partner !== null);
  const larger = largerOf(there), face = (c: Pick<(typeof cards)[number], "face" | "uid">, at: Size, reads?: FaceAhead["reads"]): FaceAhead => ({ ...wareFace(faceOf(c.face, c.uid, o.inner).face, at), reads });
  if (phone) {
    const { l } = phoneRewardAt(there, o, box.size, gains);
    if (l.pair === null) return inOne(cards.map((c, i) => face(c, { w: l.wide[i] ?? l.face.w, h: l.face.h })), larger);
    const { front, behind } = l.pair, reads = pairsRead(l.pair, pairFaces(cards, o.inner), larger, true);
    return cards.flatMap((c) => (c.partner === null ? [] : [face(c, front, reads.front), face(c.partner, behind, reads.behind)]));
  }
  const more = TEXT_MORE[there.shell.settings.text], pair = deskPair(box.size.w, more), offers = won ? placesWon(box.size, fellOn(there), { cards, relics }, o.face !== undefined, more).offers : null, first = firstOffer(box.size.h);
  if (!cards.some((c) => c.partner !== null)) return inOne(cards.map((c, i) => face(c, offeredAt(offers?.[i] ?? first))), larger);
  const reads = pairsRead(pair, pairFaces(cards, o.inner), larger, false);
  return cards.flatMap((c) => (c.partner === null ? [] : [face(c, pair.front, reads.front), face(c.partner, pair.behind, reads.behind)]));
}

/** The faces the page of `o` opens with, and a hand's after them as each card comes up; none for a page that draws no card, or draws it by itself. */
export function facesOn(m: Model, o: DelveObs, box: DesignBox): readonly FaceAhead[] {
  const phone = box.form === "phone", there = { ...m, obs: o, shown: o };
  if (encounterOf(o.inner) !== null) {
    if (phone) return none;
    const { rests, ups } = handOn(there, o, box);
    return [...rests, ...ups];
  }
  const stall = stallOf(o, o.legal);
  if (stall === null) return rewardOn(there, o, box, gainsOn(m, o));
  const shelves = shelvesOf(stall), wares: readonly Size[] = phone ? phoneTraderLayout(phoneRoom(box.size), { ...shelves, line: "", leftover: stall.rest.length }).wares.filter((x) => x.group !== "keepsake").map(({ r }) => ({ w: r.w, h: r.h })) : ((l) => [...l.first, ...l.own].map((r) => laidAs(r, CARD)))(stallLayout(box.size, shelves));
  return inOne(waresOn(stall, o.inner, wares), largerOf(m));
}

/** The face of the card `uid` as it lies on the course of `o`, on a desk; a phone's is its picture alone. */
export function laidOn(m: Model, o: DelveObs, uid: number, box: DesignBox): readonly Ahead[] {
  const laid = o.row.find((x) => x.uid === uid), faced = laid === undefined ? null : rowFace(o, uid);
  if (box.form === "phone" || laid === undefined || faced === null) return none;
  const l = layoutOfModel({ ...m, obs: o, shown: o }, box), lies = laidFace(faced.face, cellAt(l.course, laid.at, o.turn?.widths[uid] ?? 1));
  return [largerOf(m) <= 1 ? lies : { ...lies, among: laidRow(l, handOf(o)) }];
}
