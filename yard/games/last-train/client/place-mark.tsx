// The marks on the table while a card is held, of two kinds that never look alike.
//
// The owner, 24 December 2026: "we should show highlights of the acceptable positions".
//
// `PlaceMark`, lit: where it may be let go. Lemon corners round each place, a whole frame round the one it is over, and
// light on the ground of one that matters more than another just now (worth.ts). They all stand for as long as it is held
// (the owner, 2026-12-24); over one, the others are drawn with a thin line and little light, as lemon as before. On a desk
// the open ground's corners stand heavier with the card over it: a frame as large as the scene would run through the hand.
// A phone's ground is the strip over the counters, and is framed whole as any other place. Regression (a stranger's look by
// finger, 2026-12-24): its corners were half a pixel heavier where the card would be played than where it would go home.
//
// `AboutMark`, marked: what the card's line is about, the carriage it would destroy, the foe it would hit, the empty place
// it would load (mechanics/train/marks.ts). A thin ring, bone, closed and round-ended: nothing lit is bone or round, and
// what is lit is closed only under the card. It is one sign on all three, in no colour of a card's paint: rings in azure
// and jade were drawn as well, and were lost on a carriage of their own colour.

import type { Rect } from "../../../packages/shell/src/game.ts";

/** A mark's lines: how thick, how long a corner's arm at most, and the round of its corners, in px. */
const LINE = { desk: { rests: 4, quiet: 2, lit: 5, arm: 40, ground: 64, round: 8 }, phone: { rests: 2.5, quiet: 1.5, lit: 3, arm: 22, ground: 34, round: 5 } } as const;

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
  const [lit, quiet] = [props.lit === "lit", props.lit === "quiet"];
  const wide = quiet ? line.quiet : lit || more ? line.lit : line.rests;
  const d = lit && !(ground && props.form === "desk") ? whole(rect, line.round) : corners(rect, ground ? line.ground : line.arm, line.round);
  const eases = { transition: "stroke-width var(--t-fast) ease-out, opacity var(--t-fast) ease-out" };
  return (
    <svg data-place-mark={lit ? "lit" : more ? "more" : ""} data-quiet={quiet ? "" : undefined} aria-hidden="true" width="1" height="1" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      {more && <path d={whole(rect, line.round)} fill="var(--game-ring)" opacity={quiet ? 0.12 : 0.3} style={eases} />}
      <path d={d} fill="none" stroke="var(--game-ink-plum-deep)" strokeWidth={wide * 2 + (quiet ? 1 : 0)} strokeLinecap="round" strokeLinejoin="round" style={eases} />
      <path d={d} fill="none" stroke="var(--game-ring)" strokeWidth={wide} strokeLinecap="round" strokeLinejoin="round" style={eases} />
    </svg>
  );
}

/** The ring's line, the dark one under it, how far it stands off what it is round, and the round of its ends at most, px. */
const RING = { desk: { line: 2.5, under: 6, off: 4, round: 60 }, phone: { line: 1.75, under: 4, off: 2, round: 34 } } as const;

/** `of`: a carriage, a foe or an empty place, with its number. `rect`: what the ring goes round. */
export function AboutMark(props: { readonly of: string; readonly rect: Rect; readonly form: "desk" | "phone" }) {
  const { line, under, off, round } = RING[props.form];
  const box = { x: props.rect.x - off, y: props.rect.y - off, width: props.rect.w + 2 * off, height: props.rect.h + 2 * off };
  const ring = { ...box, rx: Math.min(round, box.width / 2, box.height / 2), fill: "none" };
  return (
    <svg data-about={props.of} aria-hidden="true" width="1" height="1" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", pointerEvents: "none" }}>
      <rect {...ring} stroke="var(--game-ink-plum-deep)" strokeWidth={under} />
      <rect {...ring} stroke="var(--game-ink-bone)" strokeWidth={line} />
    </svg>
  );
}
