// The faces the page after this one draws, set in their sizes while this one stands (the shell's ui/card/FacesAhead.tsx):
// each by the same props as its own page draws it with, or nothing would be found of it there.

import type { CardFace, DesignBox, Size } from "../../../packages/shell/src/game.ts";
import { TEXT_MORE } from "../../../packages/shell/src/theme/text.ts";
import type { FaceAhead } from "../../../packages/shell/src/ui/card/FacesAhead.tsx";
import { laidFace, rowFace } from "./course.tsx";
import { handBlocks, handFace, handReads, handStands, raisedWidth, upAnew } from "./hand.tsx";
import { phoneTraderLayout } from "./phone/pages.tsx";
import { phoneRewardAt } from "./phone/views.tsx";
import { phoneRoom } from "./frame/room.ts";
import type { DelveObs, Model } from "./shape.tsx";
import { OWN_UID, WARE_UID, shelvesOf, stallOf, stallLayout } from "./stall.tsx";
import { cellAt, encounterOf, faceOf, handSlots, layoutOfModel } from "./table.tsx";
import { deskPair, pairReads } from "./pair.tsx";
import { CARD, firstOffer, offeredAt, placesWon, rewardKind, rewardParts, wareFace } from "./views.tsx";
import { gainedOf } from "./slice.tsx";
import { fellOn } from "./slabs.tsx";
import { oreWon } from "./won.tsx";
import { laidAs } from "./wide.ts";

const none: readonly FaceAhead[] = [];

/** The hand of a turn's page `o` on a desk, each card from its place there: as it stands in the row, and as it comes up under the pointer where that is another face (hand.tsx `HandCard`). A phone's is tabs (phone/hand.tsx). */
function handOn(there: Model, o: DelveObs, box: DesignBox): { readonly rests: readonly FaceAhead[]; readonly ups: readonly FaceAhead[] } {
  const l = layoutOfModel(there, box), laid = new Set(o.row.map((x) => x.uid)), widths = o.turn?.widths ?? {};
  const whole = encounterOf(o.inner)?.hand ?? [];
  const hand = whole.flatMap((c) => {
    const uid = c.uid as unknown as number;
    return laid.has(uid) ? [] : [{ face: faceOf(c, uid, o.inner, widths[uid], undefined, o.turn?.counted[uid]).face, takes: widths[uid] ?? 1 }];
  });
  const spots = handSlots(l, hand.map((c) => c.takes)), stands = handStands(spots, null, l.hand.w);
  const reads = handReads(l, handBlocks(whole, widths));
  const ups = hand.flatMap(({ face }, i) => {
    const { wide } = handStands(spots, i, l.hand.w, undefined, raisedWidth(face, spots[i]!, true, reads))[i]!;
    return upAnew(stands[i]!, wide) ? [handFace(face, stands[i]!, wide, reads).up] : [];
  });
  return { rests: hand.map((c, i) => handFace(c.face, stands[i]!, 0, reads).rest), ups };
}

/** The faces the hand of the page that stands comes up with. */
export function raisedOn(m: Model, box: DesignBox): readonly FaceAhead[] {
  const o = m.shown ?? m.obs;
  return o === null || box.form === "phone" || encounterOf(o.inner) === null ? none : handOn(m, o, box).ups;
}

/** How many marks of what the fight gave a phone's reward `o` has, come to from the page of `m`. */
function gainsOn(m: Model, o: DelveObs): number {
  if (m.obs === null || encounterOf(m.obs.inner) === null) return 0;
  const got = gainedOf({ before: m.obs, after: o }, {}), healed = o.inner.run.hp > m.obs.inner.run.hp;
  return (healed ? 1 : 0) + ((got?.gold ?? 0) > 0 ? 1 : 0) + oreWon(got, o.paid ?? null).length + (o.kit === undefined ? 0 : 1);
}

/** The faces of a reward's cards, in the order they stand there. */
function rewardOn(there: Model, o: DelveObs, box: DesignBox, gains: number): readonly FaceAhead[] {
  const { cards, relics } = rewardParts(there), phone = box.form === "phone";
  if (cards.length === 0) return none;
  const won = rewardKind(o.inner) === "fight", pairs = cards.some((c) => c.partner !== null);
  const face = (c: Pick<(typeof cards)[number], "face" | "uid">, at: Size, reads?: FaceAhead["reads"]): FaceAhead => ({ ...wareFace(faceOf(c.face, c.uid, o.inner).face, at), reads });
  if (phone) {
    const { l } = phoneRewardAt(there, o, box.size, gains);
    return cards.flatMap((c, i) => {
      if (l.pair === null || c.partner === null) return [face(c, { w: l.wide[i] ?? l.face.w, h: l.face.h })];
      const reads = pairReads(l.pair.front);
      return [face(c, l.pair.front, reads), face(c.partner, l.pair.behind, reads)];
    });
  }
  const more = TEXT_MORE[there.shell.settings.text], pair = deskPair(box.size.w, more), offers = won ? placesWon(box.size, fellOn(there), { cards, relics }, o.face !== undefined, more).offers : null, first = firstOffer(box.size.h);
  return cards.flatMap((c, i) => (c.partner === null ? [face(c, offeredAt(offers?.[i] ?? first))] : [face(c, pair.front), face(c.partner, pair.behind)]));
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
  const face = (card: Parameters<typeof faceOf>[0], uid: number): CardFace => faceOf(card, uid, o.inner).face;
  return [...stall.first.map((c) => face(c.slot.card, WARE_UID + c.index)), ...stall.own.map((c) => face(c.slot.card, OWN_UID + c.index))].map((f, i) => wareFace(f, wares[i]!));
}

/** The face of the card `uid` as it lies on the course of `o`, on a desk; a phone's is its picture alone. */
export function laidOn(m: Model, o: DelveObs, uid: number, box: DesignBox): readonly FaceAhead[] {
  const laid = o.row.find((x) => x.uid === uid), faced = laid === undefined ? null : rowFace(o, uid);
  if (box.form === "phone" || laid === undefined || faced === null) return none;
  return [laidFace(faced.face, cellAt(layoutOfModel({ ...m, obs: o, shown: o }, box).course, laid.at, o.turn?.widths[uid] ?? 1))];
}
