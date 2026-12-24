// The act's name on its map stands on a plank, as asked (2026-12-23): "a plank on two posts in the meadow; in Acts 2 and 3
// there is no grass, so it hangs or is nailed to what is there".

import type { CSSProperties, ReactNode } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { type TipWords, useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import { frameCell, usePixels } from "./card.tsx";
import { Cells } from "./painted.tsx";
import { onPlank } from "./shelves.ts";
import { holds, plank } from "./skin/door.ts";

/** What holds it in each act: the ground under it, or the rock over the page. */
const BY = ["post", "rope", "chain"] as const;
/** How far a post stands up over the plank, in cells. */
const UP = 3;

/** The plank round its words, `high` px high, its top `top` px down the page; `ground`: how far down the act's ground is. */
export function Plank(props: { readonly act: number; readonly high: number; readonly top: number; readonly ground: number; readonly cell: number; readonly style?: CSSProperties; readonly children: ReactNode }) {
  const { act, cell, high, top, ground } = props, by = BY[act - 1] ?? "chain", n = Math.round(high / cell), { of, end } = plank(String(n));
  const long = by === "post" ? Math.round((ground - top) / cell) + UP + 3 : Math.ceil(top / cell) + 3;
  return (
    <span style={{ position: "relative", display: "inline-flex", height: n * cell }}>
      {["11%", "86%"].map((left) => (
        <span key={left} aria-hidden="true" style={{ position: "absolute", left, top: by === "post" ? -UP * cell : -top, pointerEvents: "none" }}>
          <Cells of={holds(`${by}:${long}`)} cell={cell} />
        </span>
      ))}
      <span style={{ position: "relative", display: "inline-flex", alignItems: "center", boxSizing: "border-box", height: "100%", whiteSpace: "nowrap", color: "var(--paper)", background: `${end} right 0 / auto 100% no-repeat, ${of} 0 0 / auto 100% no-repeat`, ...props.style }}>
        {props.children}
      </span>
    </span>
  );
}

/** What a list is of, as a sign on a small plank over it; what is done there stands under the pointer (as asked, 2026-12-24: no sentence on the page). */
export function PlankSign(props: { readonly name: string; readonly says: TipWords }) {
  const { name, says } = props, tip = useTip(says), px = usePixels(), phone = useForm() === "phone";
  return (
    <span {...tip} role="img" aria-label={`${says.title}. ${says.line}`} data-plank-sign={name} style={{ display: "inline-flex", alignItems: "center", ...onPlank(frameCell(px, phone)) }}>
      <Glyph name={name} size={30} />
    </span>
  );
}
