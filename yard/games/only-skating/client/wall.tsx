// The wall between fights: what a fight pays and what Wheels gives hangs on it (the owner's sheet, 2026-12-24, section 10).

import { useDesignBox } from "../../../packages/shell/src/app/box.ts";
import { useThing } from "./cost.tsx";
import { unitOf } from "./unit.ts";

/** The wall of the place she has just cleared, across the whole page over the kerb (docs/yard/only-skating/frame.md 4). */
export function Wall(props: { readonly w: number; readonly h: number }) {
  const { w, h } = props, box = useDesignBox(), k = Math.max(w / WALL_AT.of, box === null || box.form === "phone" ? 0 : unitOf(box));
  return <div data-region="reward-wall" aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: w, height: h, pointerEvents: "none", background: `${WALL_LIT}, ${useThing("wall")} 50% ${WALL_AT.top * k}px / ${WALL_AT.w * k}px auto` }} />;
}
/** The light on it lies in the middle, where the page's things are; and how wide its picture is on a page `of` px, and how far over the page's top it begins (the owner's sheet, section 10). */
const WALL_LIT = "radial-gradient(120% 90% at 50% 40%, transparent 40%, rgba(9, 11, 16, .55))", WALL_AT = { w: 1800, of: 1728, top: -14 } as const;
