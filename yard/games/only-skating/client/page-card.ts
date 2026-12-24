// How large a card is on a page. It reads no other file, since the pages that lay cards out also read one another.

import type { Size } from "./shop.tsx";

/** The size a card's face is laid out for on a page. */
export const PAGE_CARD = { w: 152, h: 212 } as const;

/** The most of a page's height a card takes, in px on the owner's page of 934 and in its share on a taller one: past it a card says nothing more. */
export const cardMost = (page: number): number => Math.max(418, Math.round(page * 0.45));

/** The size of `n` cards side by side in a room, none taller than `most`. */
export function pickSize(n: number, room: Size, gap: number, most: number): Size {
  const w = Math.floor(Math.min((room.w - (n - 1) * gap) / Math.max(1, n), (Math.min(most, room.h) * PAGE_CARD.w) / PAGE_CARD.h));
  return { w, h: Math.round((w * PAGE_CARD.h) / PAGE_CARD.w) };
}
