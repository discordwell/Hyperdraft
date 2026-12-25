// The rule's own numbers a place has chalked on it, and where on the page each stands. They are how its rule is read: nothing
// of the page lies on one, on any form (test/chalked.test.tsx), so whatever stands near one asks here first.

import type { RefObject } from "react";
import { useLayoutEffect, useSyncExternalStore } from "react";
import type { DesignBox, Point, Rect } from "../../../packages/shell/src/game.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { designRect } from "../../../packages/shell/src/ui/drag.ts";
import { underCorner } from "./margins.ts";
import type { FightLayout, FightPlace, Share } from "./shape.tsx";
import { BLOW_H, DRAWN_SHARE, FEET_DROP } from "./shape.tsx";

/** As shares of its stage, left to right: on the Bell Tower's three bells, at either lip of the Flyover's gap, on the palm of the stone hand, on the thing under the cloth and on the floor of the Deep End. */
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
  "a3-oath": [{ x: 0.424, y: 0.443 }],
  "a3-boss": [{ x: 0.398, y: 0.72 }],
};

/** How high such a number is, on a desk and on a phone, in px. */
export const CHALK_PX = { desk: 40, phone: 17 } as const;

/**
 * A bell comes down on its own man wherever he stands (skin/spots/bells.ts `falling`), so its number hangs over him, on
 * every form. On a phone a bell's lip is hardly over him, and the signs at the page's corner lie over the third: there the
 * three hang under the lips, and what he will do begins under them. So many of the row have one over them, and so far down
 * the page they come. Regression (2026-12-24, somebody new, by thumb): the third bell's number was behind the map's sign.
 */
export const hangOver = (place: FightPlace | undefined, wide: number): { readonly n: number; readonly foot: number } => (place === "bells" ? { n: 3, foot: underCorner(wide, true) + CHALK_PX.phone - 1 } : { n: 0, foot: 0 });

type Laid = Pick<FightLayout, "stage" | "foes" | "u">;
/** On a desk they hang on the lips while the men stand under those. Whoever comes for a debt has them stand closer: then under the lips, over what the tallest of them will do. */
const overThree = ({ stage, foes, u }: Laid, lips: number): number => Math.max(stage.y + lips * stage.h, Math.min(...foes.slice(0, 3).map((f) => f.intent.y)) - (BLOW_H + 8) * u);
/** Who stands under the `i`th bell: they came in under them in order, and nobody takes a place that is empty (mechanics/line/spots1.ts `under`). */
const under = (foes: Laid["foes"], i: number): Laid["foes"][number] | undefined => foes.find((f) => f.uid === i + 1);

/** Where the foot of a place's `i`th number is on the page, all of it on the page, or null where it has none. */
export function chalkedAt(key: string, i: number, l: Laid, phone: boolean): Point | null {
  const { stage, foes } = l;
  if (key === "a2-plank") {
    // On the barrel the Two Brothers' plank lies over, which stands midway between them wherever they stand (skin/spots/camp.ts `seesaw`).
    const [left, right] = foes;
    return i > 0 || left === undefined || right === undefined ? null : { x: (left.feet.x + right.feet.x) / 2, y: Math.round(left.feet.y - (FEET_DROP + 0.03) * DRAWN_SHARE * left.height) };
  }
  const at = CHALKED[key]?.[i], to = phone ? (at?.near ?? at) : at;
  if (to === undefined) return null;
  const x = stage.x + to.x * stage.w;
  // Regression (2026-12-24, the Bell Tower at a desk with a Bailiff, somebody new): 2 hung over the third man, and 3 over the Bailiff, whom no bell hits, on what his debt asks.
  if (key === "a1-bells") return { x: under(foes, i)?.feet.x ?? x, y: phone ? hangOver("bells", stage.w).foot : overThree(l, to.y) };
  return { x, y: Math.max(stage.y + CHALK_PX[phone ? "phone" : "desk"], stage.y + to.y * stage.h) };
}

/** The room each of a place's numbers takes, two figures wide. */
export function chalkedRects(key: string, l: Laid, form: DesignBox["form"]): readonly Rect[] {
  const phone = form === "phone", high = CHALK_PX[phone ? "phone" : "desk"], rects: Rect[] = [];
  for (let i = 0, foot = chalkedAt(key, 0, l, phone); foot !== null; foot = chalkedAt(key, ++i, l, phone)) rects.push({ x: foot.x - high / 2, y: foot.y - high, w: high, h: high });
  return rects;
}

/** How far to the right something that begins at `from` may go between `top` and `foot` before one of these numbers. */
export const clearOfChalk = (numbers: readonly Rect[], from: number, top: number, foot: number): number =>
  Math.min(Infinity, ...numbers.filter((r) => r.x + r.w > from && r.y < foot && r.y + r.h > top).map((r) => r.x)) - PHONE.gap;

// ---- what lies on them for a while ---------------------------------------------------------------------------------------------

/** Where each of those that come over the stage for a while lies now, by its name. */
let lying: ReadonlyMap<string, Rect> = new Map();
const hears = new Set<() => void>();
const heard = (f: () => void): (() => void) => {
  hears.add(f);
  return () => hears.delete(f);
};
function lies(name: string, at: Rect | null): void {
  const was = lying.get(name) ?? null;
  if (was === at || (was !== null && at !== null && was.x === at.x && was.y === at.y && was.w === at.w && was.h === at.h)) return;
  const next = new Map(lying);
  if (at === null) next.delete(name);
  else next.set(name, at);
  lying = next;
  for (const f of hears) f();
}
/**
 * Said by what may come over the stage for a while, as wide as it is drawn: a number that would show from under it is not
 * there for as long (spot-board.tsx). Regression (2026-12-25, yard playable): the 60 and the 80 of the Gap stood half under
 * what is told of a small sign, and the 9 of the Oath under who is next in.
 */
export function useLiesOnChalk(name: string, el: RefObject<HTMLElement | null>): void {
  // After every drawing: what it says, and so how large it is, may be another.
  useLayoutEffect(() => lies(name, el.current === null ? null : designRect(el.current)));
  useLayoutEffect(() => () => lies(name, null), [name]);
}
export const useLyingOnChalk = (): readonly Rect[] => [...useSyncExternalStore(heard, () => lying, () => lying).values()];
