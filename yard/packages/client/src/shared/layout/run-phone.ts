// The run pages on the phone form (the YARD kit, DESIGN 1.1): the card reward and the Fence lay their card faces out
// from the box's size, so a face's rules text is never under PHONE.rules and the faces never run past the box's foot.
// Desk pages keep their own scales (run/Reward.tsx rewardFaceScale, run/Fence.tsx fenceFaceScale).

import { PHONE } from "./phone.ts";
import type { Size } from "./screens.ts";
import { hisPlaces } from "./his.ts";

/** A card face's design size (skin.card.wide) and the smallest size its fitted rules text takes (Card.tsx TEXT_SIZES). */
export const FACE = { w: 152, h: 212, least: 11, first: 13 } as const;

/** What his leaf takes of a phone's width, and his tabs of its height. */
const HIS = hisPlaces({ w: 844, h: 390 }, "phone");

/**
 * `beside`: the column of his leaf and his block. `bar`: the height of his tabs. `pad`: the page's padding. `gap`: between the
 * page's columns and rows. `receipt`: the reward's receipt column. `foot`: the reward's foot (the deck strip and SKIP).
 * `ware`: what an offer's button adds to its face (run/Reward.tsx OFFER_WARE). `offerGap`: between two offers. `rosa`:
 * the Fence's host column. `shelfGap`: between two of the Fence's cards. `side`: what a list of cards has beside it, its
 * counts over its presses.
 */
export const RUN_PHONE = { beside: HIS.column, bar: HIS.head, pad: 8, gap: 12, receipt: 176, foot: 48, ware: 16, offerGap: 12, rosa: 148, shelfGap: 8, side: 88 } as const;

/** The least scale a face is drawn at on a phone: its first text size is then still PHONE.rules. */
export const PHONE_FACE_LEAST = Math.ceil((PHONE.rules / FACE.first) * 1000) / 1000;

const down = (k: number): number => Math.floor(k * 1000) / 1000;

/** The text floor a face drawn at `k` passes to Card (its `textFloor`), so its rules are never under PHONE.rules. */
export function phoneTextFloor(k: number): number {
  return PHONE.rules / k;
}

/**
 * A list of cards on a phone (Study, a take-out, the deck, a pile): how large a face is drawn, and the least its words are
 * set at on it, 15 px as they are seen: they are read there without a tap, and three whole cards stand in sight. Asked for
 * by the owner of every game, 2026-12-23: "words whole, 15 px or more ... It may scroll; it may not shrink."
 */
export const PHONE_LIST = { k: 1.25, floor: 12 } as const;

/**
 * The reward's offers on a phone: in the case's open file (`filed`), its stamp and pay on the file's upper edge; or beside
 * whoever gives them, a column at the left. They stand over the foot, as large as
 * the height between the bar and the foot holds; narrower when `n` faces need it, but never under PHONE_FACE_LEAST
 * (the row then scrolls sideways: an elite's five).
 */
export function phoneRewardFaceScale(box: Size, n: number, filed = false): number {
  const P = RUN_PHONE;
  const tall = (box.h - P.bar - 2 * P.pad - P.foot - P.gap - P.ware) / FACE.h;
  if (n <= 0) return down(tall);
  const room = box.w - P.beside - 2 * P.pad - (filed ? 0 : P.receipt + P.gap);
  const wide = (room - (n - 1) * P.offerGap - n * P.ware) / (n * FACE.w);
  return down(Math.max(PHONE_FACE_LEAST, Math.min(tall, wide)));
}

/** Whether `n` offers at `k` run past the reward's row (it then scrolls sideways). */
export function phoneRewardOverflows(box: Size, n: number, k: number, filed = false): boolean {
  const P = RUN_PHONE;
  const room = box.w - P.beside - 2 * P.pad - (filed ? 0 : P.receipt + P.gap);
  return n * (FACE.w * k + P.ware) + (n - 1) * P.offerGap > room + 0.5;
}

/**
 * The Fence's cards on a phone: as many columns as the shelf holds at scale 1 or more (the shelf scrolls down to the
 * second row and the relics), at most 1.15 as on a wide desk.
 */
export function phoneFenceShelf(box: Size): { readonly cols: number; readonly k: number } {
  const P = RUN_PHONE;
  const shelf = box.w - P.beside - 2 * P.pad - P.rosa - P.gap;
  for (let cols = 6; cols >= 2; cols--) {
    const k = (shelf - (cols - 1) * P.shelfGap) / (cols * FACE.w);
    if (k >= 1) return { cols, k: down(Math.min(1.15, k)) };
  }
  return { cols: 1, k: down(Math.min(1.15, shelf / FACE.w)) };
}

/**
 * The title's cover on a phone (run/Title.tsx): `pad` above and below, `side` at the sides; the menu's rows a tap tall,
 * `gap` apart; the kicker's line; `between` the kicker and the title;
 * `streak`, a line of wins in a row over the menu and its gap. Regression (unit hermark-phone,
 * verify r2): the cover kept the desk's 56 px of padding and its 96 px title, so its WIKI, SETTINGS and CREDITS row ran
 * past the screen's foot at 750 by 340 and at 800 by 360, and at 844 by 390 with a run to CONTINUE, and the cover
 * does not scroll.
 */
export const TITLE_PHONE = { pad: 12, side: 24, row: PHONE.tap, gap: 8, kicker: 16, between: 4, least: 40, streak: 28 } as const;

/** The height of the title's menu of `rows` rows on a phone. */
export function phoneTitleMenu(rows: number): number {
  return rows * TITLE_PHONE.row + Math.max(0, rows - 1) * TITLE_PHONE.gap;
}

/**
 * The title's word size on a phone `h` tall whose menu has `rows` rows: as large as the room over the menu holds (its
 * lines 0.9 of it), never over the desk's `desk`, never under `least`.
 */
export function phoneTitleSize(h: number, rows: number, desk: number): number {
  const T = TITLE_PHONE;
  const room = h - 2 * T.pad - phoneTitleMenu(rows) - T.gap - T.kicker - T.between;
  return Math.max(T.least, Math.min(desk, Math.floor(room / 0.9)));
}
