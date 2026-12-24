// The marks round what a held card can go to: lemon corners round each, a whole frame round the one it is over, and light
// on the ground of one that matters more than another just now (worth.ts). They all stand for as long as it is held (the
// owner, 2026-12-24). Over the open ground its corners stand heavier: a frame as large as the scene would run through the hand.

import type { Rect } from "../../../packages/shell/src/game.ts";

/** A mark's lines: how thick, how long a corner's arm at most, and the round of its corners, in px. */
const LINE = { desk: { rests: 4, lit: 5, arm: 40, ground: 64, round: 8 }, phone: { rests: 2.5, lit: 3, arm: 22, ground: 34, round: 5 } } as const;

/** Four corners, each arm no longer than a third of its side. */
function corners({ x, y, w, h }: Rect, most: number, r: number): string {
  const [a, b] = [Math.max(r, Math.min(most, w / 3)), Math.max(r, Math.min(most, h / 3))];
  const [X, Y] = [x + w, y + h];
  return `M${x} ${y + b}V${y + r}Q${x} ${y} ${x + r} ${y}H${x + a}M${X - a} ${y}H${X - r}Q${X} ${y} ${X} ${y + r}V${y + b}M${X} ${Y - b}V${Y - r}Q${X} ${Y} ${X - r} ${Y}H${X - a}M${x + a} ${Y}H${x + r}Q${x} ${Y} ${x} ${Y - r}V${Y - b}`;
}

const whole = ({ x, y, w, h }: Rect, r: number): string => `M${x + r} ${y}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - 2 * r}q0 ${r} ${-r} ${r}h${2 * r - w}q${-r} 0 ${-r} ${-r}v${2 * r - h}q0 ${-r} ${r} ${-r}z`;

export function PlaceMark(props: { readonly rect: Rect; readonly lit: boolean; readonly ground?: boolean; readonly more?: boolean; readonly form: "desk" | "phone" }) {
  const { rect, lit, ground = false, more = false } = props;
  const line = LINE[props.form];
  const wide = lit || more ? line.lit : line.rests;
  const d = lit && !ground ? whole(rect, line.round) : corners(rect, ground ? line.ground : line.arm, line.round);
  return (
    <svg data-place-mark={lit ? "lit" : more ? "more" : ""} aria-hidden="true" width="1" height="1" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      {more && <path d={whole(rect, line.round)} fill="var(--game-ring)" opacity={0.3} />}
      <path d={d} fill="none" stroke="var(--game-ink-plum-deep)" strokeWidth={wide * 2} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke="var(--game-ring)" strokeWidth={wide} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
