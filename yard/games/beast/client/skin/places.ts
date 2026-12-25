// Where the Beast stands for a card (acts.ts says which side he would take; hero.ts walks him there). He lands beside the
// thing he frightens and never before it: its fright and its new number are what the card did, so they are seen on the
// blow's own frame (the coordinator, 2026-12-22, of a new player's picture with him in front of SCP-173). He goes there,
// stands and comes home behind everything in the room, and of the places by the thing he takes the one where the fewest
// of the others hide him; where one as tall as he is would hide him there, he goes before the others (FRONT). No three here.

import type { Act } from "../../../../packages/shell/src/stage/director.ts";
import type { Stand } from "./acts.ts";

/** Something that stands in the room, in his heights from his place: from its left side to its right, and how tall it is. */
export type Body = { readonly from: number; readonly to: number; readonly tall: number; /** Loose in the room, by its figure's id: one he may go to. */ readonly who?: string };

/** The room round him, in his heights from his place: where the open cage stands, how far he may go to the right, how wide it is, and who else is in it. */
export type Room = { readonly cage: readonly [from: number, to: number]; readonly end: number; readonly wide: number; readonly others?: readonly Body[] };
export const ROOM: Room = { cage: [0.5, 1.35], end: 4, wide: 5 };

export type Place = { readonly x: number; readonly z: number; readonly face: 1 | -1 };

/** Behind everything that stands in the room, and what he reaches out with too. */
export const BACK = -1.3;
/**
 * Before everything that stands in the room, where so much of him would be hidden behind something as tall as he is that
 * his face and his paws are not seen; one of the men hides his belly and no more. Regression (seen, 2026-12-24): he struck the Wrong Copy from behind SCP-914,
 * and at the blow one saw a paw and half his head over its gears.
 */
export const FRONT = 1.7, HIDES = 0.4, TALL = 0.95;
/** Half his width as he strikes, his arms counted for what they are seen of; and with his lamp held out, as he leans to it. */
const HALF = 0.4, LIT_HALF = 0.65;
/** Half the width of his head and its hair: nobody it is before is seen. */
const HEAD = 0.25;
/** How far up the floor one is far away, in his heights: SCP-1471 with three steps to go (../from-far.ts). */
export const FAR_UP = 0.2;
/** The open cage's door hangs this far out from its side. */
const DOOR = 0.2;
/** How much of him hidden weighs as much as a height further from the thing, and as standing on its other side. */
const AWAY = 0.9, OTHER_SIDE = 0.12;

const { abs, max, min } = Math;

/** How much of him that matters is behind something at `x`, 0 to 1: his legs may be, his face and his hands may not. */
export function hiddenAt(x: number, bodies: readonly Body[]): number {
  let hidden = 0;
  for (const b of bodies) hidden += (max(0, min(x + HALF, b.to) - max(x - HALF, b.from)) / (2 * HALF)) * max(0, min(1, (b.tall - 0.35) / 0.65));
  return min(1, hidden);
}

/** Whether any of him is before it or behind it at `x`, his lamp held out too. */
export const meets = (x: number, b: Body): boolean => x + LIT_HALF > b.from && x - LIT_HALF < b.to;

/**
 * The place beside `it`, on its `side` where that is as good: near it, in the window, and hidden by as little as can be.
 * `before`: he is drawn before them all there (his lamp in the dark, flies.ts), so he keeps clear of them, at home if need be.
 */
function beside(it: Body, side: 1 | -1, room: Room, before: boolean, aimed: Body | null): Place {
  const bodies: readonly Body[] = [...(room.others?.some((b) => b === it) === true ? [] : [it]), ...(room.others ?? []), { from: room.cage[0], to: room.cage[1] + DOOR, tall: 1 }];
  const middle = (it.from + it.to) / 2;
  let best = before ? { cost: Number.MAX_VALUE, x: 0 } : { cost: Number.POSITIVE_INFINITY, x: middle };
  for (const s of [side, side === 1 ? -1 : 1] as const) {
    const near = s === 1 ? it.to + HALF : it.from - HALF;
    for (let k = -4; k <= 8; k++) {
      const x = min(room.end, near + s * 0.1 * k);
      if (x < 0 || (x - middle) * s <= 0) continue;
      if (before && bodies.some((b) => meets(x, b))) continue;
      const cost = hiddenAt(x, bodies) + AWAY * abs(x - near) + (s === side ? 0 : OTHER_SIDE);
      if (cost < best.cost - 1e-6) best = { cost, x };
    }
  }
  const face = best.x < middle ? 1 : -1, others = room.others ?? [];
  // Before the others nothing hides him, so he stands right beside it, on the near side: he passes neither it nor the one he frightens.
  const x = it.from - HALF, clear = (b: Body): boolean => b === it || b.from >= x + HEAD || (b !== aimed && (b.tall >= TALL || b.to <= x - HEAD));
  if (!before && x >= 0 && others.every(clear) && hiddenAt(best.x, others.filter((b) => b !== it && b.tall >= TALL)) > HIDES) return { x, z: FRONT, face: 1 };
  return { x: best.x, z: BACK, face };
}

/** The one the act goes to: as it stands in the room, or by the stage's word alone. */
function aimOf(act: Act, room: Room): Body | null {
  if (act.to === null) return null;
  const { across, tall, who } = act.to;
  return room.others?.find((b) => b.who !== undefined && b.who === who) ?? { from: across - 0.42 * tall, to: across + 0.42 * tall, tall };
}

/** Where an act stands him, and which way he faces there. `looksBack`: he faces the other way from where he stays (a selfie). */
export function placeFor(stand: Stand, act: Act, room: Room, looksBack: boolean, before = false): Place {
  const face = looksBack ? -1 : 1;
  if (stand === "home") return { x: 0, z: 0, face };
  // One that stands so much further up the floor is far away and small: he roars at it from where he is. Regression (judged, 2026-12-25): he stood full size before SCP-1471
  // seven steps off, and it hung on his hoodie like a key fob.
  if (act.to !== null && act.to.up > FAR_UP && stand !== "cage" && stand !== "door") return { x: 0, z: 0, face };
  if (stand === "cage") return { x: max(0, room.cage[0] - 0.4), z: 0, face };
  // Clear of the cage, so what the door does to those in it is seen (2026-12-22).
  if (stand === "door") return { x: room.cage[1] + 0.56, z: BACK, face: -1 };
  const loose = (room.others ?? []).filter((b) => b.who !== undefined);
  const last = loose.reduce<Body | null>((a, b) => (a === null || b.to > a.to ? b : a), null);
  const it = stand === "end" ? (last ?? aimOf(act, room)) : aimOf(act, room);
  if (it === null) return { x: stand === "front" ? 0 : room.end, z: 0, face: stand === "front" ? 1 : -1 };
  // Down onto a small one from behind it, where he is seen over it.
  if (stand === "over" && it.tall < 0.7) return { x: (it.from + it.to) / 2, z: BACK, face: 1 };
  return beside(it, stand === "front" ? -1 : 1, room, before, aimOf(act, room));
}
