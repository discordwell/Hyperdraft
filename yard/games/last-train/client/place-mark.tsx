// The marks on the table while a card is held, of two kinds that never look alike.
//
// The owner, 24 December 2026: "we should show highlights of the acceptable positions".
//
// `PlaceMark`, lit: where it may be let go. Lemon corners round each place, a whole frame round the one it is over, and
// light on the ground of one that matters more than another just now (worth.ts). They all stand for as long as it is held
// (the owner, 2026-12-24); over one, the others stand quieter. Over the open ground its corners stand heavier: a frame as
// large as the scene would run through the hand.
//
// `AboutMark`, marked: what the card's line is about, the carriage it would destroy, the foe it would hit
// (mechanics/train/marks.ts). A thin ring.

import type { Rect } from "../../../packages/shell/src/game.ts";

/** A mark's lines: how thick, how long a corner's arm at most, and the round of its corners, in px. */
const LINE = { desk: { rests: 4, lit: 5, arm: 40, ground: 64, round: 8 }, phone: { rests: 2.5, lit: 3, arm: 22, ground: 34, round: 5 } } as const;
/** How much of a lit place is left to see while the card is over another. */
const QUIET = 0.55;

/** Four corners, each arm no longer than a third of its side. */
function corners({ x, y, w, h }: Rect, most: number, r: number): string {
  const [a, b] = [Math.max(r, Math.min(most, w / 3)), Math.max(r, Math.min(most, h / 3))];
  const [X, Y] = [x + w, y + h];
  return `M${x} ${y + b}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + a}M${X - a} ${y}H${X - r}Q${X} ${y} ${X} ${y + r}V${y + b}M${X} ${Y - b}V${Y - r}Q${X} ${Y} ${X - r} ${Y}H${X - a}M${x + a} ${Y}H${x + r}Q${x} ${Y} ${x} ${Y - r}V${Y - b}`;
}

const whole = ({ x, y, w, h }: Rect, r: number): string => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}z`;

/** How a lit place stands: `lit` with the card over it, `quiet` with the card over another, `rests` with it over none. */
export type Lit = "rests" | "quiet" | "lit";

export function PlaceMark(props: { readonly rect: Rect; readonly lit: Lit; readonly ground?: boolean; readonly more?: boolean; readonly form: "desk" | "phone" }) {
  const { rect, ground = false, more = false } = props;
  const line = LINE[props.form];
  const lit = props.lit === "lit";
  const wide = lit || more ? line.lit : line.rests;
  const d = lit && !ground ? whole(rect, line.round) : corners(rect, ground ? line.ground : line.arm, line.round);
  return (
    <svg data-place-mark={lit ? "lit" : more ? "more" : ""} data-quiet={props.lit === "quiet" ? "" : undefined} aria-hidden="true" width="1" height="1" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none", opacity: props.lit === "quiet" ? QUIET : 1, transition: "opacity var(--t-fast) ease-out" }}>
      {more && <path d={whole(rect, line.round)} fill="var(--game-ring)" opacity={0.3} />}
      <path d={d} fill="none" stroke="var(--game-ink-plum-deep)" strokeWidth={wide * 2} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="var(--game-ring)" strokeWidth={wide} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** The ring's line, and the dark one under it, px. */
const RING = { desk: { line: 2.5, under: 5.5 }, phone: { line: 1.8, under: 4 } } as const;

/** `of`: a carriage, a foe or an empty place, with its number. */
export function AboutMark(props: { readonly of: string; readonly rect: Rect; readonly form: "desk" | "phone" }) {
  const { x, y, w, h } = props.rect;
  const ring = { cx: x + w / 2, cy: y + h / 2, rx: w / 2, ry: h / 2, fill: "none" };
  const { line, under } = RING[props.form];
  return (
    <svg data-about={props.of} aria-hidden="true" width="1" height="1" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <ellipse {...ring} stroke="var(--game-ink-plum-deep)" strokeWidth={under} />
      <ellipse {...ring} stroke="var(--game-ink-bone)" strokeWidth={line} />
    </svg>
  );
}
