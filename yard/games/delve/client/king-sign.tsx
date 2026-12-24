// The King at the foot of the rock's layers on every map of a run, small, as he comes this time (content/act3/ways.ts;
// 2026-12-24, as asked): the layers at the page's right edge are the whole run, so what stands under the last of them is
// its end. Pointing at him, or holding a finger on him, says how he fights in one sentence. On a phone he stands in the
// press of those layers (frame/frame.tsx `Depth`): a tap on him is a tap on them.

import type { Size } from "../../../packages/shell/src/game.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { KingComes } from "../content/act3/ways.ts";
import { frameCell, usePixels } from "./card.tsx";
import { Cells } from "./painted.tsx";
import { kingHollow } from "./skin/king-comes.ts";
import { handTop } from "./table.tsx";
import { kingsPage } from "./things.tsx";

/** Where he stands: under the last layer, over her pack. On a phone it is as large as a finger. */
export const kingAt = (s: Size, phone: boolean) => (phone ? { x: s.w - 44, y: s.h - 98, w: 44, h: 48 } : { x: s.w - 60, y: handTop(s) + 4, w: 60, h: 72 });

/** The sign. `within`: where the press it stands in begins on the page; a tap on it is that press's. */
export function KingSign(props: { readonly comes: KingComes; readonly size: Size; readonly within?: { readonly x: number; readonly y: number } }) {
  const { comes, within } = props, phone = within !== undefined, r = kingAt(props.size, phone), cell = frameCell(usePixels(), phone), tip = useTip({ title: "The King", line: comes.says }, { page: kingsPage(comes), ...(phone ? { acts: true, focusable: false } : {}) });
  return (
    <span {...tip} role="img" aria-label={`The King. ${comes.says}`} data-king-comes={comes.way} style={{ position: "absolute", left: r.x - (within?.x ?? 0), top: r.y - (within?.y ?? 0), width: r.w, height: r.h, display: "grid", placeItems: "end", ...(phone ? {} : { zIndex: "calc(var(--z-live) + 1)" }) }}>
      <Cells of={kingHollow(`${comes.way}:${Math.floor(r.w / cell)}:${Math.floor(r.h / cell)}`)} cell={cell} />
    </span>
  );
}
