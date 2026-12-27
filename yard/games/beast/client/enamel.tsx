// What the Site has put up in the room, one look for all of it (2026-12-24, asked for so): a plate of white enamel in an
// ink line with a steel rim, screwed to the wall. Under a thing it says how frightened it is, under the cage its bars and
// the push on them, over a thing its next move. It is read and never pressed.

import type { CSSProperties } from "react";
import { PALETTE } from "./skin/palette.ts";

const FACE = `linear-gradient(${PALETTE.enamelLight}, ${PALETTE.enamel} 55%, ${PALETTE.enamelDark})`;
const under = (px: number): string => `0 ${px}px 0 0 color-mix(in srgb, var(--btn) 45%, transparent)`;

/** Between a plate and the foot of its place under the figures: its rim, its shadow and a hair. */
export const PLATE_FOOT = 6;

/** A plate's own look; a small one, on a phone or under one of many, in thinner lines. */
export const enamel = (small: boolean): CSSProperties => ({
  background: FACE,
  color: "var(--on-plate)",
  border: `${small ? "1.5px" : "var(--stroke)"} solid var(--plate-frame)`,
  borderRadius: 4,
  boxShadow: small ? `0 0 0 1.5px var(--line), ${under(3)}` : `0 0 0 2px var(--line), ${under(5)}`,
  boxSizing: "border-box",
});

/** The plate of one still to come (2026-12-27): dark as it stands there, and dashed as all is that is not yet. */
export const inTheDark = (small: boolean): CSSProperties => ({
  background: `color-mix(in srgb, ${PALETTE.ink} 78%, transparent)`,
  color: PALETTE.paper,
  border: `${small ? "1.5px" : "var(--stroke)"} dashed ${PALETTE.paper}`,
  borderRadius: 4,
  boxSizing: "border-box",
  ...({ "--on-plate": PALETTE.paper, "--plate-frame": PALETTE.paper, "--hp-trough": "transparent" } as CSSProperties),
});

/** A plate this wide has its screws, and keeps `SCREW_SIDE` for each: a narrower one needs the room for its numbers. */
export const SCREWED = 196;
export const SCREW_SIDE = 20;
/** The least between a plate's edge and what it says where it has no screws. */
export const PLATE_SIDE = 7;

/** The two screws that hold a plate, in the middle of its short sides. The plate is their place (`position`). */
export function Screws() {
  return ["left", "right"].map((side) => (
    <svg key={side} aria-hidden="true" width={9} height={9} viewBox="-4.5 -4.5 9 9" style={{ position: "absolute", [side]: 5, top: "calc(50% - 4.5px)" }}>
      <circle r={3.9} fill={PALETTE.steel} stroke={PALETTE.ink} />
      <path d="M-2.6 1.9 2.6-1.9" stroke={PALETTE.ink} strokeWidth={1.2} />
    </svg>
  ));
}

/** Over the shell's sheet: the signs over the things' heads, which the shell draws. One of the turn after next keeps its dashes and has no rim yet. */
export const ENAMEL_CSS = `
[data-intent-of] { --chip: ${FACE}; }
[data-intent-of] .display { border-radius: 4px !important; }
[data-intent-of] .display:not([style*="dashed"]) { box-shadow: 0 0 0 1.5px var(--line), ${under(3)}; }
`;
