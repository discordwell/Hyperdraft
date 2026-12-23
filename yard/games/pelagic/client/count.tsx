// A mark and its number, as the fight's page writes them (fight.tsx, pool.tsx), and the chip small things stand on.

import type { CSSProperties, ReactNode } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { PHONE } from "../../../packages/shell/src/theme/css.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { GlyphName } from "./shape.tsx";

export const CHIP: CSSProperties = { background: "var(--chip)", color: "var(--on-chip)", border: "1.5px solid var(--chip-frame)", borderRadius: 8 };

/**
 * A mark and a number, its words in a tooltip; a number not known yet is left blank, never 0. `quiet`: a part of a
 * larger anchor of words (a phone's sources and mana, one anchor a finger can find), drawn with no tooltip of its own.
 * On a phone an anchor is never smaller than a tap (`PHONE.tap`, LN4011): its box grows round what it draws.
 */
export function Count(props: { readonly glyph?: GlyphName; readonly n: number | null; readonly title: string; readonly line: string; readonly said?: string; readonly field?: string; readonly zone?: string; readonly thing?: string; readonly size: number; readonly quiet?: boolean; readonly style?: CSSProperties; readonly children?: ReactNode }) {
  // Its page rides on its tooltip (LN2094); a quiet part of a larger anchor carries none, its anchor's is the one.
  const tip = useTip({ title: props.title, line: props.line }, props.thing === undefined ? {} : { page: props.thing });
  const phone = useForm() === "phone";
  const room: CSSProperties = phone && props.quiet !== true ? { minWidth: PHONE.tap, minHeight: PHONE.tap, justifyContent: "center", boxSizing: "border-box" } : {};
  return (
    <span {...(props.quiet === true ? {} : tip)} data-zone={props.zone} role="img" aria-label={props.said ?? (props.n === null ? props.title : `${props.title} ${props.n}`)} className="display" style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: props.size, lineHeight: 1, ...room, ...props.style }}>
      {props.glyph !== undefined && <Glyph name={props.glyph} size={Math.round(props.size * 1.15)} />}
      {props.children}
      {props.n === null ? null : <span data-value-of={props.field}>{props.n}</span>}
    </span>
  );
}
