// A card of the hand raised, as arithmetic: how large it is and where it stands, how far each of the others goes aside for
// it (row.ts), and what of the row answers the pointer meanwhile. The shared hand (Hand.tsx) is drawn from it. Asked for so
// by the owner, 2026-12-23, of every game: a raised card comes up whole and its neighbours go aside, and what answers the
// pointer is a card's place in the row. Everything is in px of the row, from its top left. Nothing here reads a page.

import type { Rect } from "../../game.ts";
import type { HandSpot } from "./lay.ts";
import type { Room, Strip } from "./row.ts";
import { answers, goAside, inSight } from "./row.ts";
import type { Level } from "./use-row.ts";
import { lineOf } from "./use-row.ts";

export type Size = { readonly w: number; readonly h: number };

/** A raised card as it is drawn, and how far each card of the hand stands aside for it (left is less than 0; its own is 0). */
export type Raised = { readonly rect: Rect; readonly by: readonly number[] };

/**
 * The card at `at` raised: about the middle of its place, or over the `pointer` that reads it (`goAside`), its foot on the
 * foot of its line, `lift` px higher. It is as large as `size`, or as there is room for: beside the others in its line, and
 * up to `top`, which it stays under as long as it is no lower than the cards of the row.
 */
export function raise(spots: readonly HandSpot[], at: number, size: Size, room: Room, { lift = 0, top = Number.NEGATIVE_INFINITY, pointer }: { readonly lift?: number; readonly top?: number; readonly pointer?: number | undefined } = {}): Raised {
  const own = spots[at]!, foot = own.y + own.h - lift;
  const line = lineOf(spots, own), row = line.map((i) => spots[i]!);
  const tall = Math.max(own.h, Math.min(size.h, foot - top));
  // A size narrower than its place would leave the pointer that raised it beside it.
  const wide = Math.max(inSight(row, line.indexOf(at)), (size.w * tall) / size.h);
  const { x, w, by } = goAside(row, line.indexOf(at), wide, room, pointer);
  // Made narrower for want of room it has at least the shape it has in the row, so it is larger both ways.
  const h = Math.max(own.h, Math.min(tall, w * Math.max(size.h / size.w, own.h / own.w)));
  const out = spots.map(() => 0);
  line.forEach((i, n) => (out[i] = by[n]!));
  return { rect: { x, y: foot - h, w, h }, by: out };
}

/**
 * What answers the pointer for each card, from where across the row and how wide. At rest and while the pointer reads a
 * card it is the place in the row, half way over to its neighbours, whatever is raised and whoever stands aside; `off` is
 * how far the line of the place `line` stands from under the pointer (use-row.ts). While the raised card takes the pointer itself
 * (`over`: it is up, or was raised by a key), it is each card where it is seen beside it.
 */
export function answering(spots: readonly HandSpot[], off: { readonly line: Level | null; readonly by: number }, over: { readonly at: number; readonly raised: Raised } | null): readonly Strip[] {
  const kept = off.line === null ? [] : lineOf(spots, off.line);
  return spots.map((s, i) => {
    const line = lineOf(spots, s);
    const aside = over !== null && line.includes(over.at) ? over.raised : null;
    const row = line.map((k): Strip => (aside === null ? spots[k]! : k === over!.at ? aside.rect : { x: spots[k]!.x + aside.by[k]!, w: spots[k]!.w }));
    const { from, to } = answers(row, line.indexOf(i));
    return { x: from - (aside === null && kept.includes(i) ? off.by : 0), w: Math.max(0, to - from) };
  });
}

/** What stands over the row, for a raised card to stay under: the lowest foot of what is over the hand (`over`), and the page's top, in px of the row. What reaches into the row itself no card can stay clear of. */
export function roofOf(over: readonly Rect[], row: Rect, page = 4): number {
  const feet = over.flatMap((r) => (r.x < row.x + row.w && r.x + r.w > row.x && r.y + r.h <= row.y + CLOSE ? [r.y + r.h - row.y + CLEAR] : []));
  return Math.max(page - row.y, ...feet);
}
/** How far what is over the row may reach into it and still be over it, and how much is left between it and a raised card. */
const CLOSE = 8, CLEAR = 2;
