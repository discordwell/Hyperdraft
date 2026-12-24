// A slip of paper that says what a thing is (the owner's sheet, 2026-12-24, sections 8 and 10): its name in bone on a band
// of ink, and under it what it does in ink on the paper. The same slip lies under a part on the wall, beside a part in the
// shop, and is every explanation (sheet.ts draws that one over the shell's own box).

import type { CSSProperties, ReactNode } from "react";
import { useTextPx } from "../../../packages/shell/src/ui/text-px.ts";
import { shade, useThing } from "./cost.tsx";
import { COSTS } from "./skin/palette.ts";
import { letters, u } from "./unit.ts";
import { wideOf } from "./way-on.tsx";

/** A part's picture without its black square (the look draws each on one). */
export const ROUND: CSSProperties = { borderRadius: "50%", WebkitMask: "radial-gradient(closest-side, #000 82%, transparent)", mask: "radial-gradient(closest-side, #000 82%, transparent)" };

const CUT = "polygon(0 1%,.8% 0,99.4% .8%,100% 99%,98.8% 100%,.6% 99.3%)";

/** How large a name is written on a band `w` px wide: `f`, or as large as all of it has room there. */
export const nameSize = (name: string, w: number, f: number): number => Math.min(f, ((w - 2 * PAD * f) * 0.97) / wideOf(name));
const PAD = 0.42;

/** `w` px wide (unit.ts); `f`: how large its name is written where the band has room for it, `words`: the px of what it does; `aside`: beside the name. */
export function Slip(props: { readonly name: string; readonly w: number; readonly f: number; readonly words: number; readonly middle?: boolean; readonly aside?: ReactNode; readonly children?: ReactNode; readonly style?: CSSProperties }) {
  const { w, middle } = props, f = useTextPx()(props.f), pad = f * PAD, name = nameSize(props.name, w, f);
  return (
    <span data-slip="" style={{ position: "relative", display: "block", width: u(w), ...props.style }}>
      <span aria-hidden="true" style={{ position: "absolute", inset: `${u(3)} 0 ${u(-2)}`, background: shade(0.5), boxShadow: `0 ${u(5)} ${u(9)} ${shade(0.55)}` }} />
      <span style={{ position: "relative", display: "block", background: `${useThing("paper")}, ${COSTS.sheet}`, backgroundBlendMode: "multiply", color: COSTS.ink, clipPath: CUT, textAlign: middle === true ? "center" : "left" }}>
        <span style={{ display: "flex", alignItems: "center", justifyContent: middle === true ? "center" : "space-between", gap: u(8), boxSizing: "border-box", height: u(f * 1.55), padding: `0 ${u(pad)}`, background: COSTS.ink, color: COSTS.bone }}>
          <span className="display" data-part-name="" style={{ fontSize: u(name), lineHeight: 1, letterSpacing: "0.02em", whiteSpace: "nowrap" }}>{props.name}</span>
          {props.aside}
        </span>{" "}
        <span style={{ ["--paper" as string]: COSTS.ink, display: "flex", flexDirection: "column", alignItems: middle === true ? "center" : "flex-start", gap: u(4), padding: `${u(props.words * 0.42)} ${u(pad)} ${u(props.words * 0.58)}`, fontSize: letters(props.words), lineHeight: 1.24, textWrap: middle === true ? "balance" : "pretty" }}>{props.children}</span>
      </span>
    </span>
  );
}
