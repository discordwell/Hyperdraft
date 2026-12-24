// Where her hands take hold of a ship, for a body whose hands are seen whole. Each has a place of its own along the hull, and none is so large that the ship is hidden by it: its outline and its number are seen with four hands on it (asked for so by the lead, 2026-12-23).

import type { Spot } from "./arms-types.ts";

/** The first has its middle, the second its bow, the third its stern; a fourth comes from under it and lies behind it, and so do all that come after. `along`: parts of the way from the middle to the bow; `aside`: how far its arm turns from straight below towards the bow; `under`: behind the hull. */
const PLACES = [{ along: 0, aside: 0 }, { along: 0.70, aside: 0.72 }, { along: -0.70, aside: -0.72 }, { along: 0.34, aside: 0.12, under: true }, { along: -0.34, aside: -0.12, under: true }, { along: 0.95, aside: 1.2, under: true }, { along: -0.95, aside: -1.2, under: true }] as const;
/** The breadth of a hand, from its thumb to its last finger, for half the breadth of its palm; and how much of a hull it may take. */
const BROAD = 4.35, MOST = 0.46;
/** Half as thick as a hull is, for half its length; and a spar. */
const THICK = 0.27, SPAR = 0.04;

export type Grasp = {
  /** The place on the hull, from the middle of the ship. */ readonly at: Spot;
  /** The way its arm comes from there, as an angle of the page. */ readonly turn: number;
  /** How far from that place its palm is, and its number, that stands on its wrist. */ readonly palm: number; readonly number: number;
  /** Half as thick as the hull is there. */ readonly thick: number;
  readonly under: boolean;
  /** It is a spar there and no hull: her fingers close round it. */ readonly slim: boolean;
  /** It lies in a hollow of a block. */ readonly deep?: true;
};

/** Half the breadth of a palm that would be `free` when it holds nothing. `bow`: from the middle of the ship to its bow. */
export const sized = (free: number, bow: Spot): number => Math.min(free, (MOST * 2 * Math.hypot(bow.x, bow.y)) / BROAD);

/** The i-th hand on a ship; `size`: half the breadth of its palm there; `px`: how large its number is; `spar`: whether it is thin there, by parts of the way from its middle to its bow. */
export function grasp(i: number, bow: Spot, size: number, px: number, spar: (along: number) => boolean = () => false): Grasp {
  const half = Math.hypot(bow.x, bow.y), q = PLACES[Math.min(i, PLACES.length - 1)]!, under = "under" in q, slim = !under && spar(q.along), thick = (slim ? SPAR : THICK) * half, palm = thick + size * (under ? 0.9 : slim ? 0.45 : 0.35), side = bow.x < 0 ? 1 : -1;
  return { at: { x: bow.x * q.along, y: bow.y * q.along }, turn: Math.PI / 2 + side * q.aside, palm, number: Math.max(palm + 1.1 * size, thick + 0.62 * px) + (under ? 0.95 * px : 0), thick, under, slim };
}

/** The i-th of `n` hands on a block that lies level, from the left: each in a hollow of its own, as long as there is one for each, or side by side with their fingers on its front, and all from below. Null: it is too short for so many (asked for so, 2026-12-24). */
export function onBlock(i: number, n: number, { left, right, y, thick, hollows }: { readonly left: number; readonly right: number; readonly y: number; readonly thick: number; readonly hollows: readonly Spot[] }, size: number, px: number): Grasp | null {
  const own = { turn: Math.PI / 2, under: false, slim: false }, hollow = n > hollows.length ? undefined : hollows[/* one alone is in the middle */ n === 1 ? Math.floor(hollows.length / 2) : i]; if (hollow !== undefined) return { ...own, deep: true, /* it points at the upper edge, for right over what it points at it knows no direction */ at: { x: hollow.x, y: hollow.y - 0.8 * size }, palm: 1.4 * size, number: 2.5 * size + 0.3 * px, thick: 0.2 * size };
  const step = (right - left) / n, palm = thick + 0.35 * size; return /* on a short one, as on a phone, each lies half over the next: they lay on one another in its middle (asked for so, 2026-12-24) */ step < size ? null : { ...own, at: { x: left + step * (n === 1 ? /* its door is seen */ 0.36 : i + 0.5), y }, palm, number: Math.max(palm + 1.1 * size, thick + 0.62 * px), thick };
}

/** So many hands have a place each; more of them are strewn along the hull. */
export const PLACED = 3;
/** The i-th of `n` hands that are strewn, from its bow to its stern: they lie apart before they lie on one another, every second one from behind its lower edge, and their arms come from both sides (asked for so, 2026-12-23). */
export function strewn(i: number, n: number, bow: Spot, size: number, px: number, spar: (along: number) => boolean = () => false): Grasp {
  const half = Math.hypot(bow.x, bow.y), along = 0.70 - (1.60 * i) / Math.max(1, n - 1), under = i % 2 === 1, slim = !under && spar(along), thick = (slim ? SPAR : THICK) * half, palm = slim ? thick + 0.45 * size : 0.72 * thick + size * (under ? 0.9 : 0.3), side = bow.x < 0 ? 1 : -1;
  return { at: { x: bow.x * along, y: bow.y * along }, turn: Math.PI / 2 + side * 0.34 * along, palm, number: palm + (under ? 1.2 : 1.0) * size + 0.2 * px, thick, under, slim };
}
/** How large a palm may be among so many. */
export const among = (n: number, bow: Spot): number => (n <= PLACED ? Infinity : (0.5 * 1.60 * Math.hypot(bow.x, bow.y)) / (n - 1));
