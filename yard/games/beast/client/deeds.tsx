// Mr. Deeds by the hand (BRIEF 5.182, 2026-12-25: "there were a place to the side of your hand you could drag the fable card
// to"). While Butler's Hand Bell is held he stands beside the picture at the hand's left and holds out a small silver tray:
// the card on it is the one that stays as the turn ends (own-hand.ts). A white glove, a cuff and a black sleeve that comes in
// from the page's edge, and never a face; drawn with the colours of his glove on the bell itself (scp-drawn.ts).
//
// It stands still. Another card laid on it dips it once.

import { useEffect, useMemo, useRef } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import type { HandSpot } from "../../../packages/shell/src/ui/hand/lay.ts";
import { useTip } from "../../../packages/shell/src/ui/Tip.tsx";
import type { SignWords } from "../mechanics/cage/words.ts";
import { run, useMoves } from "./door.tsx";
import { inked } from "./ink.ts";
import { ellipse, flat, n, stroke } from "./lines.ts";
import type { SlotSize } from "./table.tsx";
import { handSlots } from "./table.tsx";
import { TRAY, besideTray } from "./tray.ts";

const { max, min, sin, PI } = Math;

/** How far over the card's foot his thumb and the tray's far edge reach. */
const OVER = 14;

/** The places of `count` cards beside his tray in a hand `room` wide: in the middle of the page's hand, where that leaves him his. */
export function rowBeside(count: number, room: number, slot: SlotSize): readonly HandSpot[] {
  const from = besideTray(slot), spots = handSlots(count, room - from, slot), last = spots.at(-1)!;
  const wide = last.x + last.w - spots[0]!.x, x = max(from, Math.floor((room - wide) / 2));
  return spots.map((s) => ({ ...s, x: s.x - spots[0]!.x + x }));
}

const GLOVE = "#ffffff", FOLD = "#b9c6cf", SLEEVE = { cloth: "#343b4d", light: "#5b6680" }, SILVER = { rim: "#e6eef4", well: "#aebdca", edge: "#cfdbe4" } as const;

/** His arm and the tray on it, for a card `w` wide whose foot is at 0: the tray from 0 across, his arm from `arm` left of it. */
function drawn(w: number, arm: number): string {
  const wide = w + 2 * TRAY.rim, mid = wide / 2, y = 3, flatter = 9, thick = 4, foot = TRAY.under + 8;
  const finger = (to: number, top: number, h: number): string => inked(`M-10 ${n(top)}H${n(to - h / 2)}a${n(h / 2)} ${n(h / 2)} 0 0 1 0 ${n(h)}H-10Z`, GLOVE, 2.4);
  return (
    inked(`M${n(-arm - 6)} 7H-46L-42 ${foot}H${n(-arm - 6)}Z`, SLEEVE.cloth, 2.4) + stroke(`M${n(-arm)} 10.5H-50`, SLEEVE.light, 2.2) +
    // Under the tray: two of his fingers along it, and the ball of his hand.
    finger(wide * 0.56, 19, 10) + finger(wide * 0.66, 12, 10) +
    inked(`M-32 9Q-16 5 0 10Q18 12 17 22Q15 ${foot - 6} -4 ${foot - 6}H-32Z`, GLOVE, 2.4) + flat("M4 14.5h16v5.6h-16ZM4 22.4h16v5h-16Z", GLOVE) + stroke("M-19 15H-9M-19 20H-7M-19 25H-9", FOLD, 1.8) +
    inked(`M-46 5Q-38 3 -30 6L-28 ${foot}H-43Z`, GLOVE, 2.4) + stroke(`M-34 7L-32 ${foot}`, FOLD, 1.8) + inked(ellipse(-39, 18, 2.4, 2.4), SILVER.well, 1.6) +
    inked(`M0 ${y}a${n(mid)} ${flatter} 0 0 0 ${n(wide)} 0v${thick}a${n(mid)} ${flatter} 0 0 1 ${n(-wide)} 0Z`, SILVER.edge, 2.4) +
    inked(ellipse(mid, y, mid, flatter), SILVER.rim, 2.4) + flat(ellipse(mid, y - 0.4, mid - 9, flatter - 3.4), SILVER.well) +
    stroke(`M${n(wide * 0.6)} ${n(y + flatter - 1.7)}Q${n(wide * 0.78)} ${n(y + flatter - 2.8)} ${n(wide * 0.9)} ${n(y + 4.6)}`, GLOVE, 2) +
    // His thumb, over its edge.
    inked("M-22 13Q-18 1 -5 -4.5Q6 -9 12 -5Q16 0 9 3Q0 5 -5 15Z", GLOVE, 2.4) + flat("M-21 12.6l15 1.6-1 4h-15Z", GLOVE)
  );
}

/** One dip of the tray: how long, and how deep. */
const DIP = { ms: 260, deep: 4 } as const;

/**
 * He and his tray, behind the card that stands on it at `spot`; `arm`: from the tray's left end to the page's edge; `u`: his
 * size, 1 on a desk; `card`: the card that is seen on it.
 */
export function Deeds(props: { readonly spot: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }; readonly arm: number; readonly u: number; readonly card: number | null; readonly says: SignWords }) {
  const { spot, arm, u } = props;
  // What it says stands clear of the card on it too.
  const whole = useRef<HTMLSpanElement>(null), tip = useTip(props.says, { focusable: false, anchor: () => whole.current });
  const at = useRef<HTMLSpanElement>(null), lay = useRef(props.card), store = useStore(), moves = useMoves();
  useEffect(() => {
    if (props.card === null || props.card === lay.current) return undefined;
    const first = lay.current === null;
    lay.current = props.card;
    if (first || !moves) return undefined;
    return run(store.clock, (ms) => {
      if (at.current !== null) at.current.style.translate = ms >= DIP.ms ? "" : `0 ${(DIP.deep * u * sin(PI * min(1, ms / DIP.ms))).toFixed(2)}px`;
      return ms < DIP.ms;
    });
  }, [props.card, moves]);
  const w = spot.w / u, reach = arm / u, wide = w + 2 * TRAY.rim, high = OVER + TRAY.under;
  const body = useMemo(() => `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="${n(-reach)} ${-OVER} ${n(reach + wide + 4)} ${high}" preserveAspectRatio="none">${drawn(w, reach)}</svg>`, [w, reach]);
  const left = spot.x - TRAY.rim * u, foot = spot.y + spot.h;
  return (
    <>
      <span ref={at} data-tray="" aria-hidden="true" style={{ position: "absolute", left: left - arm, top: foot - OVER * u, width: arm + (wide + 4) * u, height: high * u, pointerEvents: "none", lineHeight: 0 }} dangerouslySetInnerHTML={{ __html: body }} />
      <span ref={whole} aria-hidden="true" style={{ position: "absolute", left, top: spot.y, width: wide * u, height: spot.h + TRAY.under * u, pointerEvents: "none" }} />
      <span {...tip} role="img" aria-label={props.says.line} style={{ position: "absolute", left: left - TRAY.glove * u, top: foot - OVER * u, width: (wide + TRAY.glove) * u, height: high * u }} />
    </>
  );
}
