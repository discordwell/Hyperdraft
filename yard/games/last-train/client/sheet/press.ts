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
  const lines = name.length * px * LETTER + px * 1.2 <= room ? [name] : inTwo(name);
  return { px, y: laid.at[laid.end]!.y + 14 * laid.u, h: px * (0.4 + 1.1 * lines.length), lines };
}
/** A capital's width in the bold display face with its tracking, for its size: a wide one, of a machine without the face. */
const LETTER = 0.74;

/** A name's words in one line, or in two as near one length as they go. */
function inTwo(name: string): readonly string[] {
  const words = name.split(" ");
  if (words.length < 2) return [name];
  const lines = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
  const longest = (x: readonly string[]): number => Math.max(...x.map((l) => l.length));
  return lines.sort((a, b) => longest(a) - longest(b))[0]!;
}

/** The slip with a stop's own name on it: under its track or over its picture, in one line or two, where it hides the least of the stops round it. */
export function slipOf(laid: Laid, id: string, name: string, others: readonly string[]): Rect & { readonly px: number; readonly lines: readonly string[] } {
  const { u, phone, w: W, h: H, rim } = laid;
  const p = laid.at[id]!;
  const px = phone ? 12 : 14;
  const pictures = others.filter((x) => x !== id).map((x) => laid.at[x]!).map((q) => ({ x: q.x - 38 * u, y: q.y - 66 * u, w: 76 * u, h: 76 * u }));
  const slips = [[name], inTwo(name)].flatMap((lines) => {
    const size = { w: Math.max(...lines.map((l) => l.length)) * px * 0.72 + 14, h: lines.length * px * 1.25 + 3 };
    const x = clamp(p.x - size.w / 2, rim, W - rim - size.w);
    return [p.y + 9 * u, p.y - 54 * u - size.h].map((y) => ({ x, y, ...size, px, lines }));
  });
  const shared = (a: Rect, b: Rect): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
  const hides = (s: Rect): number => pictures.reduce((n, q) => n + shared(s, q), 0) + (s.y < rim || s.y + s.h > H - rim ? s.w * s.h : 0);
  return slips.reduce((best, s) => (hides(s) < hides(best) - 4 ? s : best));
}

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
