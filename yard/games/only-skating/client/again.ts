// What a trick done again in one line looks like, wherever its card lies: how far gone it is (mechanics/line/stale.ts) and why.
// A card of her hand has it, and so has one that a Scry lays out. Regression (played in the wiki, 2026-12-28): Manual, done
// once, came round in Long Game's Scry with other words than before, and nothing on it said why.

import type { CardFace } from "../../../packages/shell/src/game.ts";
import type { SortCardView } from "../../../packages/shell/src/ui/sort.ts";
import { againLine, againTold } from "../mechanics/line/stale.ts";
import type { FightMech, SkateObs } from "./shape.tsx";
import { mechOf } from "./shape.tsx";
import { countingLess } from "./signs.tsx";
import { faceOf } from "./table.tsx";

/** How far gone a card is that still counts for this share of itself: 1 to 3. */
export type Scuffs = 1 | 2 | 3;
export const scuffsOf = (share: number): Scuffs => (share === 0 ? 3 : share < 0.5 ? 2 : 1);

/** Why a card counts for less than the whole of itself: she has done it already. Null for one that is fresh. */
export function againOf(h: { readonly uid: number }, mech: FightMech | null): string | null {
  const uid = String(h.uid), share = mech?.line.worn[uid];
  return share === undefined ? null : againLine(share, mech!.line.wornBefore.includes(uid) ? "line" : "turn");
}

/** Of the first stale card of her hand, what is told of that once (sign-told.tsx); null with none. */
export function againFirst(o: SkateObs | null): string | null {
  const mech = mechOf(o), h = o?.screen.view !== "encounter" ? undefined : o.screen.hand.find((x) => mech?.line.worn[String(x.uid)] !== undefined);
  return h === undefined || mech === null ? null : againTold(h.name, mech.line.worn[String(h.uid)]!, mech.line.wornBefore.includes(String(h.uid)) ? "line" : "turn");
}

/** A card as a Scry lays it out. */
export function laidFace(c: SortCardView, o: SkateObs | null): CardFace {
  const face = faceOf(c as unknown as Parameters<typeof faceOf>[0]), again = againOf(c, mechOf(o));
  return again === null ? face : countingLess(face, again);
}
export function laidMarks(c: SortCardView, o: SkateObs | null): { readonly attrs: { readonly "data-scuffed": Scuffs }; readonly says: string } | null {
  const mech = mechOf(o), says = againOf(c, mech);
  return says === null ? null : { attrs: { "data-scuffed": scuffsOf(mech!.line.worn[String(c.uid)]!) }, says };
}
