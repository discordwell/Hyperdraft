// What he has put on the Site's things himself, one look for all of it (2026-12-24, asked for so): a slip of white paper
// under a strip of his pink tape. What a cage and a cell pay, a room's bonus, and what a one-hand room asks and pays.

import type { CSSProperties } from "react";
import { PALETTE } from "./skin/palette.ts";

/** The slip. Its place on the page is absolute, and the strip's place is the slip. */
export const SLIP: CSSProperties = { display: "inline-flex", alignItems: "center", background: PALETTE.paper, color: PALETTE.ink, whiteSpace: "nowrap", lineHeight: 1, boxShadow: "0 3px 0 0 color-mix(in srgb, var(--btn) 35%, transparent)" };
/** The same paper once it is his: what it says has come true. */
export const SLIP_LIT: CSSProperties = { background: PALETTE.ink, color: PALETTE.paper };

const STRIP = { small: { w: 30, h: 10, over: 6 }, large: { w: 44, h: 14, over: 8 } };

/** The strip over a slip's upper edge, torn off the roll at both ends. */
export function Strip(props: { readonly small: boolean }) {
  const { w, h, over } = STRIP[props.small ? "small" : "large"];
  return (
    <svg aria-hidden="true" width={w} height={h} viewBox="0 0 44 14" preserveAspectRatio="none" style={{ position: "absolute", left: `calc(50% - ${w / 2}px)`, top: -over, transform: "rotate(-3deg)", pointerEvents: "none" }}>
      <path d="M0 0 1.8 3.5 0 7 1.8 10.5 0 14H44L42.2 10.5 44 7 42.2 3.5 44 0Z" fill={PALETTE.pink} />
    </svg>
  );
}
