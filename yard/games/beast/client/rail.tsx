// The rail his hand hangs on and the pegs that hold it there (hang.ts says how it hangs, and why).

import type { CSSProperties, ReactNode, RefObject } from "react";
import { useEffect } from "react";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { ATTR } from "../../../packages/shell/src/page.ts";
import { run, useMoves } from "./door.tsx";
import { SWING, onKnock, swingAt, tiltOf } from "./hang.ts";
import { PALETTE } from "./skin.tsx";

/** On what hangs at rest: a card pointed at or picked stands straight, in front, and does not swing. */
export const HANGS = "data-hangs";

/** How rare a card is waits until it is pointed at: white tags beside grey ones were read as cards that can be played and cards that cannot (a first look, 2026-12-23). */
export const HUNG_CSS = `[${HANGS}] [data-rarity-mark] { visibility: hidden; }`;

/** The lowest rail of his cage across the picture, `h` high about the band's edge, with what the video has played of the room in its groove. */
export function Rail(props: { readonly w: number; readonly h: number; readonly children?: ReactNode }) {
  const { w, h } = props;
  return (
    <span {...{ [ATTR.dress]: "item" }} aria-hidden="true" style={{ position: "absolute", left: 0, top: -h / 2, width: w, height: h, pointerEvents: "none", boxSizing: "border-box", borderTop: `2px solid ${PALETTE.ink}`, borderBottom: `2px solid ${PALETTE.ink}`, background: `linear-gradient(${PALETTE.paper}, ${PALETTE.steel} 30%, ${PALETTE.steelDark} 85%, ${PALETTE.concrete})` }}>
      <span style={{ position: "absolute", left: 0, right: 0, top: h / 2 - 2, height: 0, transform: "scaleY(0.6)" }}>{props.children}</span>
    </span>
  );
}

/**
 * The peg a snapshot hangs by, as on a line: over the rail and on the snapshot's edge, `bite` of it over the card. In his
 * pink where the card can be played, in bare steel where it cannot.
 */
export function Peg(props: { readonly plays: boolean; readonly w: number; readonly drop: number; readonly bite: number; readonly wide?: number }) {
  const h = props.drop + props.bite;
  const wide = props.wide ?? 15;
  return (
    <svg data-peg={props.plays ? "plays" : "waits"} aria-hidden="true" width={wide} height={h} viewBox={`0 0 ${wide} ${h}`} style={{ position: "absolute", left: props.w / 2 - wide / 2, top: -props.drop, pointerEvents: "none", overflow: "visible" }}>
      <rect x="1" y="1" width={wide - 2} height={h - 2} rx="3" style={{ fill: props.plays ? PALETTE.chalk : PALETTE.steelDark, stroke: PALETTE.ink }} strokeWidth="2" />
      <path d={`M${wide / 2} 3V${h - 3}`} style={{ stroke: PALETTE.ink }} strokeWidth="1.5" />
      <path d={`M1 ${h * 0.42}H${wide - 1}`} style={{ stroke: props.plays ? PALETTE.paper : PALETTE.steel }} strokeWidth="3" />
    </svg>
  );
}

/** A snapshot on its peg: white to its edge, small round corners, at its own small angle. No shadow: the darkest ink is lighter than the band, and glowed round it. */
export const hangs = (uid: number, w: number): CSSProperties => ({ ...SNAPSHOT, transform: `rotate(${tiltOf(uid, w).toFixed(2)}deg)` });
/** One that others lie over hangs straight, so that the same of each is in sight; it swings about the peg over that. */
export const liesUnder = (inSight: number): CSSProperties => ({ ...SNAPSHOT, transformOrigin: `${inSight / 2}px 0` });
/** The card that is up: in his hand with its peg, straight, whole and `by` as large, its top at `y`. */
export const heldUp = (by: number, y: number): CSSProperties => ({ ...SNAPSHOT, transformOrigin: "0 0", transform: `translateY(${y}px) scale(${by})` });
const SNAPSHOT = { "--radius-card": "4px", borderRadius: 4, transformOrigin: "50% 0" } as CSSProperties;

/** What hangs in `on` swings with the cage, a little and once; with reduced motion it hangs still. */
export function useSwings(on: RefObject<HTMLElement | null>): void {
  const store = useStore();
  const moves = useMoves();
  useEffect(() => {
    if (!moves) return;
    let stop = (): void => {};
    const off = onKnock((by) => {
      stop();
      const cards = [...(on.current?.querySelectorAll<HTMLElement>(`[${HANGS}]`) ?? [])];
      const turn = (ms: number): boolean => {
        // Each a little behind the one at its left, as the knock runs along the rail.
        cards.forEach((el, i) => (el.style.rotate = ms >= SWING.ms + 12 * i || !el.hasAttribute(HANGS) ? "" : `${swingAt(ms - 12 * i, by).toFixed(3)}deg`));
        return ms < SWING.ms + 12 * cards.length;
      };
      const halt = run(store.clock, turn);
      stop = () => {
        halt();
        turn(Infinity);
      };
    });
    return () => {
      off();
      stop();
    };
  }, [store, moves, on]);
}
