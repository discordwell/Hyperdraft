// The boxes of what stands on the act's chart and is pressed or read there (sheet/Sheet.tsx draws them): the press on a
// stop, the name of whoever waits at the end of the line, and the board beside her that says what the stop she stands at
// offers. Pure.

import type { Rect } from "../../../../packages/shell/src/game.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import type { Laid, Place } from "./layout.ts";
import { clamp } from "./layout.ts";

/**
 * The name under whoever waits at the end of the line: its size, its top, its height and its lines. It is broken in two
 * where it would reach the stops before him.
 */
export function plateOf(laid: Laid, name: string): { readonly px: number; readonly y: number; readonly h: number; readonly lines: readonly string[] } {
  const px = laid.phone ? 14 : Math.max(18, 27 * (laid.w / 1696));
  const room = laid.rows.at(-2)! - 14 * laid.u - laid.rim;
  const words = name.split(" ");
  const half = (i: number): number => Math.max(words.slice(0, i).join(" ").length, words.slice(i).join(" ").length);
  const at = words.length < 2 || name.length * px * LETTER + px * 1.2 <= room ? 0 : words.map((_, i) => i).slice(1).sort((a, b) => half(a) - half(b))[0]!;
  const lines = at === 0 ? [name] : [words.slice(0, at).join(" "), words.slice(at).join(" ")];
  return { px, y: laid.at[laid.end]!.y + 14 * laid.u, h: px * (0.4 + 1.1 * lines.length), lines };
}
/** A capital's width in the bold display face with its tracking, for its size: a wide one, of a machine without the face. */
const LETTER = 0.74;

/** The press on a stop: a round one over its picture, larger where she can go now; the last stop's, over who waits there and his `name`. */
export function pressBox(laid: Laid, id: string, open: boolean, name: string): Rect {
  const { u, phone, bossW } = laid;
  const p = laid.at[id]!;
  if (id === laid.end) {
    const top = p.y - bossW * 0.6;
    const plate = plateOf(laid, name);
    return { x: p.x - bossW / 2, y: top, w: bossW, h: plate.y + plate.h - top };
  }
  const least = phone ? PHONE.tap / 2 : 17;
  const r = Math.max(open ? least + 1 : least, (open ? 48 : 38) * u);
  return { x: p.x - r, y: p.y - (open ? 27 : 30) * u - r, w: 2 * r, h: 2 * r };
}

/** Which side of her the board stands on: behind her, on the way she came, or over or under her where that is short of room. */
export type BoardSide = "behind" | "over" | "under";

/** Where the board stands, in a box of `size`, for her at `her`: never over a way on, which all run to her left. */
export function boardBox(laid: Laid, her: Place, size: { readonly w: number; readonly h: number }): Rect & { readonly side: BoardSide } {
  const { w: W, h: H, u, rim } = laid;
  const edge = rim + 8;
  const x = her.x + 74 * u;
  if (W - edge - x >= size.w) return { x, y: clamp(her.y - 34 * u - size.h / 2, edge, H - edge - size.h), ...size, side: "behind" };
  const over = her.y - 80 * u - size.h;
  const at = { x: W - edge - size.w, ...size };
  return over >= edge ? { ...at, y: over, side: "over" } : { ...at, y: Math.min(H - edge - size.h, her.y + 22 * u), side: "under" };
}
