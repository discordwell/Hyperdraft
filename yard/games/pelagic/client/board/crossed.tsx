// The hunter's own rule while a card of hers crosses it out (Says Who?): green while that card is in the hand, a line
// through it once it is let go, and the line drawn back as the rule counts again (the order of the twelve cards, 2026-12-24:
// "crossed out in the hand of the plate itself, and comes back when it counts again, seen"; and where there is nothing to
// cross out "it stays dark, and the tip says so").

import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import { NO_HUSH } from "../../mechanics/fall/observe.ts";
import type { Hush } from "../../mechanics/fall/own.ts";
import { PLATE } from "./skin-paint.ts";

const DRAWN = "calc(.42s * var(--pace, 1)) cubic-bezier(.5, 0, .2, 1)";
/** What stands under the line. */
export const fainter = (on: boolean): CSSProperties => ({ display: "inline-flex", opacity: on ? 0.5 : 1, transition: `opacity ${DRAWN}` });
export const RULE_BACK = `@keyframes own-back { 0% { transform: none; } 35% { transform: scale(1.22); } 100% { transform: none; } }
[data-region="own-rule"][data-back] { animation: own-back calc(.6s * var(--pace, 1)) ease-in-out calc(.3s * var(--pace, 1)); }`;

/** Of a rule on the plate: how the card in the hand stands to it, if that is one that crosses it out, and whether it is crossed out. */
export type Crossing = { readonly held: Hush | null; readonly hushed: number };
/** What pointing at the rule says first while a card is held that finds nothing to cross out. */
export const whyNot = (held: Hush | null): string => (held === null || held === "stops" ? "" : `${NO_HUSH[held]} `);

/** What the rule's own element says of itself, and the ring it wears. */
export function useCrossing(c: Crossing): { readonly attrs: Readonly<Record<string, string | undefined>>; readonly ring: CSSProperties } {
  const was = useRef(c.hushed);
  const [back, set] = useState(false);
  useEffect(() => {
    const lifts = was.current > 0 && c.hushed === 0;
    was.current = c.hushed;
    set(lifts);
  }, [c.hushed]);
  const takes = c.held === "stops";
  return {
    attrs: { "data-crossed": c.hushed > 0 ? "" : undefined, "data-back": back ? "" : undefined, "data-takes": takes ? "" : undefined },
    ring: { transition: "box-shadow calc(.14s * var(--pace, 1))", ...(takes ? { border: `1.6px solid ${PLATE.marked}`, boxShadow: `0 0 0 3px ${PLATE.marked}, 0 0 0 6px rgba(27,65,53,.85), 0 0 26px 6px rgba(201,245,101,.6)` } : {}) },
  };
}

/** A sign with the plate's own bar through it, as a part of a sign has that does not happen (sign.tsx). `tilt`: how steep it lies, in degrees: across one short number it lies between its marks, or "×2" reads as "−2". */
export function Barred(props: { readonly on: boolean; readonly tilt?: number; readonly children: ReactNode }) {
  return (
    <span style={{ position: "relative", display: "inline-flex", gap: 6 }}>
      {props.children}
      <span data-bar="" aria-hidden="true" style={{ position: "absolute", left: -7, right: -7, top: "50%", height: props.tilt === undefined ? 3.4 : 2.4, marginTop: props.tilt === undefined ? -1.7 : -1.2, borderRadius: 2, background: "var(--paper)", boxShadow: "0 0 0 1.4px var(--ink)", transformOrigin: props.tilt === undefined ? "0 50%" : "50% 50%", transform: `rotate(${-(props.tilt ?? 7)}deg) scaleX(${props.on ? 1 : 0})`, opacity: props.on ? 1 : 0, transition: `transform ${DRAWN}, opacity .06s linear ${props.on ? "0s" : "calc(.36s * var(--pace, 1))"}`, pointerEvents: "none" }} />
    </span>
  );
}

/** Words with a line drawn through them, one row after the other. */
export function Struck(props: { readonly on: boolean; readonly children: ReactNode }) {
  return (
    <span data-struck={props.on ? "" : undefined} style={{ backgroundImage: "linear-gradient(currentColor, currentColor)", backgroundRepeat: "no-repeat", backgroundPosition: "0 56%", backgroundSize: `${props.on ? 100 : 0}% 2px`, transition: `background-size ${DRAWN}` }}>
      <span style={{ ...fainter(props.on), display: "inline" }}>{props.children}</span>
    </span>
  );
}
