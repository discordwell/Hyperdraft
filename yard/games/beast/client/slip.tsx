// SCP-049's slip (mechanics/cage/foes/scp_049.ts; 2026-12-23), on the desk's stage and a phone's: the paper in his hand
// with its signs down it, a box by each with a tick in it once it is filled, and the one that is next lit. With a
// card held it stands as playing it would leave it, what is new in his dashed chalk, as what would be is everywhere. The
// cards of the hand that fit the next sign wear that tick too, so nobody has to work out which are quiet.

import type { ReactNode } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { Slip } from "../mechanics/types.ts";
import type { FoeSign, PlayPreview } from "./shape.tsx";
import { PALETTE } from "./skin.tsx";

const INK = PALETTE.ink, TICK = "#1f7a4a", RUB = "#b23a48";
const FITS: readonly FoeSign["kind"][] = ["ticks", "fills"];

/** Whether a card fits the next sign, of what each play of it does. */
export const fitsSlip = (plays: readonly (PlayPreview | null)[]): boolean => plays.length > 0 && plays.every((p) => p?.does.some((s) => FITS.includes(s.kind)) === true);

/** How much of the slip would be filled, of what the card held does; null where it leaves it as it is. */
export function filledBy(slip: Slip, does: readonly FoeSign[], uid: number): number | null {
  const s = does.find((x) => x.foe === uid && (x.kind === "blots" || FITS.includes(x.kind)));
  return s === undefined ? null : s.kind === "blots" ? 0 : s.kind === "fills" ? slip.signs.length : (s.n ?? 0);
}

/** A tick in his pencil, `size` across. */
function Tick(props: { readonly size: number; readonly would?: boolean }) {
  return (
    <svg width={props.size} height={props.size} viewBox="0 0 20 20" aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      <path d="M3 11L8 16.5L18 2.5" fill="none" stroke={props.would === true ? PALETTE.pink : TICK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" {...(props.would === true ? { strokeDasharray: "5 4" } : {})} />
    </svg>
  );
}

/** What he is told of the slip, by a hover and to a reader. */
export function slipTip(slip: Slip, then: number | null): { readonly title: string; readonly line: string } {
  const { signs, filled } = slip;
  if (filled === signs.length) return { title: "His slip is full", line: "He's writing it down, so he makes no move this turn. He holds out a new one next turn." };
  if (then === signs.length) return { title: "This card fills his slip", line: "He writes it down and makes no move this turn. His patients still make theirs." };
  if (then === 0) return { title: "This card doesn't fit his slip", line: "It does all it says, and the slip starts again from its first sign." };
  return { title: `His slip: ${then ?? filled} of ${signs.length}`, line: "Play cards in a row that fit all its signs, top to bottom, quiet or Loud, and he makes no move this turn. Next turn he holds out a new one." };
}

/** How big a slip of so many signs is drawn, before `u`. */
export const slipSize = (signs: number): { readonly w: number; readonly h: number } => ({ w: 74, h: 14 + 34 * signs });

/** Where it hangs from his fingers, by his figure's box. */
const slipAt = (figure: Rect, signs: number, u: number): Rect => {
  const { w, h } = slipSize(signs);
  return { x: figure.x + figure.w * 0.04 - w * u * 0.6, y: figure.y + figure.h * 0.42 - Math.max(0, h - 116) * u * 0.6, w: w * u, h: h * u };
};

/** The slip in his hand. `then`: how much of it would be filled once the card held is played, null for no change. */
export function HeldSlip(props: { readonly who: string; readonly uid: number; readonly slip: Slip; readonly then: number | null; /** His figure's box. */ readonly figure: Rect; readonly u: number }) {
  const { slip, then, u } = props;
  const { signs, filled } = slip;
  const tip = useTip(slipTip(slip, then));
  const stands = then ?? filled;
  const full = filled === signs.length;
  const box = slipAt(props.figure, signs.length, u);
  const row = (sign: Slip["signs"][number], i: number): ReactNode => {
    const was = i < filled, will = i < stands;
    const next = !full && i === stands;
    return (
      <span key={i} data-sign={sign} {...(was ? { "data-filled": "" } : {})} {...(will !== was ? { "data-preview": will ? "ticks" : "blots" } : {})} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flex: "1 1 0", padding: `0 ${5 * u}px`, borderRadius: 4 * u, background: next ? PALETTE.lemon : "transparent" }}>
        <Glyph name={sign} size={25 * u} />
        <span style={{ position: "relative", width: 22 * u, height: 22 * u, boxSizing: "border-box", border: `${2 * u}px solid ${INK}`, borderRadius: 3 * u, background: PALETTE.creamLight, display: "flex", alignItems: "center", justifyContent: "center" }}>
          {(was || will) && <span style={{ opacity: was && !will ? 0.35 : 1, marginTop: -4 * u }}><Tick size={22 * u} would={!was} /></span>}
          {was && !will && <span style={{ position: "absolute", left: -5 * u, right: -5 * u, top: "50%", borderTop: `${3.5 * u}px dashed ${RUB}`, transform: "rotate(-24deg)" }} />}
        </span>
      </span>
    );
  };
  return (
    <span {...tip} data-slip={String(props.uid)} data-slip-filled={String(filled)} {...(then === null ? {} : { "data-slip-then": String(then) })} role="img" aria-label={`${props.who}. ${slipTip(slip, then).title}. ${slipTip(slip, then).line}`} style={{ position: "absolute", left: box.x, top: box.y, width: box.w, height: box.h, zIndex: "var(--z-live)", transform: "rotate(-4deg)", transformOrigin: "80% 100%" }}>
      <span style={{ position: "absolute", inset: 0, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 2 * u, padding: `${9 * u}px ${4 * u}px ${5 * u}px`, background: PALETTE.cream, border: `${2.5 * u}px ${then === null ? "solid" : "dashed"} ${then === null ? INK : PALETTE.pink}`, borderRadius: 4 * u, boxShadow: `0 ${3 * u}px 0 ${INK}`, color: INK }}>
        {signs.map(row)}
      </span>
    </span>
  );
}

/** The slip on a phone, by his figure's box, and as the card held would leave it. */
export function PhoneSlip(props: { readonly who: string; readonly uid: number; readonly slip: Slip; readonly figure: Rect; readonly does: readonly FoeSign[] }) {
  const u = 0.62;
  return <HeldSlip who={props.who} uid={props.uid} slip={props.slip} then={filledBy(props.slip, props.does, props.uid)} figure={props.figure} u={u} />;
}

/** On a card of the hand that fits the next sign, at its top edge's left end: the tick it would put on the slip. */
export function FitsMark(props: { readonly name: string; readonly u?: number }) {
  const u = props.u ?? 1;
  const tip = useTip({ title: "It fits his slip", line: `Play ${props.name} next and SCP-049 ticks the next sign on his slip.` }, { focusable: false });
  return (
    <span {...tip} data-fits="" role="img" aria-label={`${props.name}: it fits SCP-049's slip`} style={{ position: "absolute", left: -7 * u, top: -19 * u, width: 26 * u, height: 26 * u, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", background: PALETTE.cream, border: `${2 * u}px solid ${INK}`, borderRadius: 4 * u, transform: "rotate(-4deg)" }}>
      <Tick size={17 * u} />
    </span>
  );
}

/** How wide the same tick is on a phone's tab, at its foot. */
export const FITS_W = 17;
export function FitsTab(props: { readonly right: number; readonly name: string }) {
  return (
    <span data-fits="" role="img" aria-label={`${props.name}: it fits SCP-049's slip`} style={{ position: "absolute", right: props.right, bottom: 1, width: FITS_W, height: FITS_W, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center", background: PALETTE.cream, border: `1.5px solid ${INK}`, borderRadius: 3 }}>
      <Tick size={11} />
    </span>
  );
}
