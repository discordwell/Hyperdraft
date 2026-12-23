// A card is a ticket with two parts, for it has two uses: PLAY above and COUPLE below, a line of holes between them where
// it tears, and a half round punched out of both edges there. Its corners are punched too, and in an upgraded one's sit
// four bolts. A card that says one thing (the Cinder) is a stub, with no line to tear at.

import type { CardShape } from "../../../packages/shell/src/game.ts";

/** The frame's line, and the plum that stands round it on the land, in px. */
const LINE = 3;
const ROUND = 2;
/** How large the punched corners and the notches are, on a face as wide as the hand's and on a narrower one, whose words stand nearer its edge. */
const PUNCH = { wide: { from: 136, corner: 6.5, notch: 5.5 }, narrow: { corner: 5, notch: 4.5 } } as const;
/** The holes of the line: how far apart, and how wide. */
const HOLES = { apart: 7, wide: 3 } as const;

/** The ticket's edge, `seam` down it the notches, or none. */
export function ticketPath(w: number, h: number, corner: number, notch: number, seam: number | null): string {
  const [l, t, r, b] = [LINE / 2, LINE / 2, w - LINE / 2, h - LINE / 2];
  const punched = (x: number, y: number, size: number): string => `A${size} ${size} 0 0 0 ${x} ${y}`;
  const right = seam === null ? "" : `V${seam - notch}${punched(r, seam + notch, notch)}`;
  const left = seam === null ? "" : `V${seam + notch}${punched(l, seam - notch, notch)}`;
  return `M${l + corner} ${t}H${r - corner}${punched(r, t + corner, corner)}${right}V${b - corner}${punched(r - corner, b, corner)}H${l + corner}${punched(l, b - corner, corner)}${left}V${t + corner}${punched(l + corner, t, corner)}Z`;
}

/** A bolt's head in a corner, its slot turned as the corner is. */
function Bolt(props: { readonly x: number; readonly y: number; readonly r: number; readonly turn: number }) {
  return (
    <g data-bolt="" transform={`translate(${props.x} ${props.y}) rotate(${props.turn})`}>
      <circle r={props.r} style={{ fill: "var(--game-ink-steel)", stroke: "var(--game-ink-plum-deep)", strokeWidth: 1.5 }} />
      <path d={`M${-props.r * 0.55} 0H${props.r * 0.55}`} style={{ stroke: "var(--game-ink-plum-deep)", strokeWidth: 1.5, strokeLinecap: "round" }} />
    </g>
  );
}

/** A card's ground and frame (`CardSlots.shape`). */
export function TicketFace({ face, w, h, ink, seam }: CardShape) {
  const { corner, notch } = w < PUNCH.wide.from ? PUNCH.narrow : PUNCH.wide;
  const edge = ticketPath(w, h, corner, notch, seam);
  const holes = Math.floor((w - 2 * (LINE + notch + HOLES.wide)) / HOLES.apart);
  const at = corner * 0.42;
  return (
    <>
      <path d={edge} style={{ fill: "none", stroke: "var(--game-ink-plum-deep)", strokeWidth: LINE + 2 * ROUND, strokeLinejoin: "round" }} />
      <path data-frame="" d={edge} style={{ fill: "var(--card)", stroke: ink, strokeWidth: LINE, strokeLinejoin: "round" }} />
      {seam !== null && <path data-tear="" d={`M${(w - holes * HOLES.apart) / 2} ${seam}h${holes * HOLES.apart + 0.1}`} style={{ fill: "none", stroke: "var(--game-ink-plum-light)", strokeWidth: HOLES.wide, strokeLinecap: "round", strokeDasharray: `0 ${HOLES.apart}` }} />}
      {face.upgraded && [[at, at, 45], [w - at, at, -45], [w - at, h - at, 45], [at, h - at, -45]].map(([x, y, turn], i) => <Bolt key={i} x={x!} y={y!} r={corner * 0.68} turn={turn!} />)}
    </>
  );
}
