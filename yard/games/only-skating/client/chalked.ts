// The rule's own numbers a place has chalked on it, and where on the page each stands. They are how its rule is read: nothing
// of the page lies on one, on any form (test/chalked.test.tsx), so whatever stands near one asks here first.

import type { DesignBox, Point, Rect } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { underCorner } from "./margins.ts";
import type { FightLayout, FightPlace, Share } from "./shape.tsx";
import { DRAWN_SHARE, FEET_DROP } from "./shape.tsx";

/** As shares of its stage, left to right: on the Bell Tower's three bells, at either lip of the Flyover's gap, over the eyes in the pit, on the palm of the stone hand, on the thing under the cloth and on the floor of the Deep End. */
const CHALKED: Readonly<Record<string, readonly (Share & { /** And on a phone. */ readonly near?: Share })[]>> = {
  "a1-bells": [
    { x: 0.56, y: 0.21 },
    { x: 0.724, y: 0.21 },
    { x: 0.922, y: 0.21 },
  ],
  "a2-boss": [{ x: 0.412, y: 0.572, near: { x: 0.386, y: 0.56 } }],
  "a2-gap": [
    { x: 0.272, y: 0.585 },
    { x: 0.447, y: 0.715 },
  ],
  "a2-road": [{ x: 0.398, y: 0.4 }],
  "a3-oath": [{ x: 0.424, y: 0.443 }],
  "a3-boss": [{ x: 0.398, y: 0.72 }],
};

/** How high such a number is, on a desk and on a phone, in px. */
export const CHALK_PX = { desk: 40, phone: 17 } as const;

/**
 * On a phone a bell's lip is hardly over the man under it, and the signs at the page's corner lie over the third: there the
 * three numbers hang under the lips, each over the man that bell falls on, and what he will do begins under them. So many
 * of the row have one over them, and so far down the page they come. Regression (2026-12-24, somebody new, by thumb): the
 * third bell's number was behind the map's sign.
 */
export const hangOver = (place: FightPlace | undefined, wide: number): { readonly n: number; readonly foot: number } => (place === "bells" ? { n: 3, foot: underCorner(wide, true) + CHALK_PX.phone - 1 } : { n: 0, foot: 0 });

/** Where the foot of a place's `i`th number is on the page, all of it on the page, or null where it has none. */
export function chalkedAt(key: string, i: number, { stage, foes }: Pick<FightLayout, "stage" | "foes">, phone: boolean): Point | null {
  if (key === "a2-plank") {
    // On the barrel the Two Brothers' plank lies over, which stands midway between them wherever they stand (skin/spots/camp.ts `seesaw`).
    const [left, right] = foes;
    return i > 0 || left === undefined || right === undefined ? null : { x: (left.feet.x + right.feet.x) / 2, y: Math.round(left.feet.y - (FEET_DROP + 0.03) * DRAWN_SHARE * left.height) };
  }
  const at = CHALKED[key]?.[i], to = phone ? (at?.near ?? at) : at;
  if (to === undefined) return null;
  const x = stage.x + to.x * stage.w;
  if (phone && key === "a1-bells") return { x: foes[i]?.feet.x ?? x, y: hangOver("bells", stage.w).foot };
  return { x, y: Math.max(stage.y + CHALK_PX[phone ? "phone" : "desk"], stage.y + to.y * stage.h) };
}

/** The room each of a place's numbers takes, two figures wide. */
export function chalkedRects(key: string, l: Pick<FightLayout, "stage" | "foes">, form: DesignBox["form"]): readonly Rect[] {
  const phone = form === "phone", high = CHALK_PX[phone ? "phone" : "desk"], rects: Rect[] = [];
  for (let i = 0, foot = chalkedAt(key, 0, l, phone); foot !== null; foot = chalkedAt(key, ++i, l, phone)) rects.push({ x: foot.x - high / 2, y: foot.y - high, w: high, h: high });
  return rects;
}

/** How far to the right something that begins at `from` may go between `top` and `foot` before one of these numbers. */
export const clearOfChalk = (numbers: readonly Rect[], from: number, top: number, foot: number): number =>
  Math.min(Infinity, ...numbers.filter((r) => r.x + r.w > from && r.y < foot && r.y + r.h > top).map((r) => r.x)) - PHONE.gap;
