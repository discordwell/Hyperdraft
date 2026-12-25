// The boxes of what stands on the act's chart and is pressed or read there (sheet/Sheet.tsx draws them): the press on a
// stop, the name of whoever waits at the end of the line, and the board beside her that says what the stop she stands at
// offers. Pure.

import type { Rect } from "../../../../packages/shell/src/game.ts";
import { PHONE } from "../../../../packages/shell/src/theme/css.ts";
import type { TextPx } from "../text.ts";
import { DRAWN_PX, triedFrom } from "../text.ts";
import type { Laid, Place, Way } from "./layout.ts";
import { clamp, way } from "./layout.ts";

/**
 * The name under whoever waits at the end of the line: its size, its top, its height and its lines. It is broken in two
 * where it would reach the stops before him, and as large as the player has the words where two lines hold them.
 */
export function plateOf(laid: Laid, name: string, tx: TextPx = DRAWN_PX): { readonly px: number; readonly y: number; readonly h: number; readonly lines: readonly string[] } {
  const room = laid.rows.at(-2)! - 14 * laid.u - laid.rim;
  const holds = (lines: readonly string[], px: number, letter: number): boolean => Math.max(...lines.map((l) => l.length)) * px * letter + px * 1.2 <= room;
  const tries = triedFrom([platePx(laid)], tx);
  const px = tries.find((px) => holds(inTwo(name), px, OWN_LETTER)) ?? tries.at(-1)!;
  const lines = holds([name], px, LETTER) ? [name] : inTwo(name);
  return { px, y: laid.at[laid.end]!.y + 14 * laid.u, h: px * (0.4 + 1.1 * lines.length), lines };
}
/** How large that name is drawn. */
const platePx = (laid: Laid): number => (laid.phone ? 14 : Math.max(18, 27 * (laid.w / 1696)));
/** A capital's width in the bold display face with its tracking, for its size: a wide one, of a machine without the face. */
const LETTER = 0.74;
/** The same in the face itself. */
const OWN_LETTER = 0.62;

/** A name's words in one line, or in two as near one length as they go. */
function inTwo(name: string): readonly string[] {
  const words = name.split(" ");
  if (words.length < 2) return [name];
  const lines = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
  const longest = (x: readonly string[]): number => Math.max(...x.map((l) => l.length));
  return lines.sort((a, b) => longest(a) - longest(b))[0]!;
}

/** The area two boxes share. */
const shared = (a: Rect, b: Rect): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/** A stop's picture. */
const pictureOf = (laid: Laid, id: string): Rect => ({ x: laid.at[id]!.x - 38 * laid.u, y: laid.at[id]!.y - 66 * laid.u, w: 76 * laid.u, h: 76 * laid.u });

/** The part of another stop's picture a name may hide. */
const MUCH = 0.1;
/** A letter's width in the display face as a stop's name is written in it, for its size, with room to spare. */
const SMALL_LETTER = 0.5;

/**
 * The slip with a stop's own name on it: against its picture, in one line or two, where it is clear of the stops round it
 * (`others`; those that are `gone`, behind her or closed, matter little), and there at its foot sooner than over it or
 * beside it. Null where every place by it hides much of another stop, as on the shortest phones: its words name it there.
 * `taken`: what other names have, which it keeps clear of.
 * Regression (a player's look, 2026-12-23): the names of two Unknowns lay on the stations under them. Regression (a
 * player's look at a phone, 2026-12-24): a name beside its tunnel, against a fight and nearly on its flames, was read as the
 * fight's, and another over a station as the station's.
 */
function slipOf(laid: Laid, id: string, name: string, others: readonly string[], gone: readonly string[], taken: readonly Rect[], px: number, tx: TextPx): (Rect & { readonly px: number; readonly lines: readonly string[] }) | null {
  const { u, w: W, h: H, rim } = laid;
  const p = laid.at[id]!;
  const round = (ids: readonly string[]): readonly Rect[] => ids.filter((x) => x !== id && Math.abs(laid.at[x]!.x - p.x) < 260 * u + 160).map((x) => pictureOf(laid, x));
  const near = round(others);
  const dark = round(gone);
  // The room of the name under whoever waits, in two lines: no other name lies on it.
  const end = laid.at[laid.end]!;
  const plate = { x: end.x - laid.bossW / 2, y: end.y + 14 * u, w: laid.bossW, h: 2.7 * tx(platePx(laid)) };
  // Its own picture, and what says there that it is an Unknown: the stone round that may lie under the name.
  const own = { x: p.x - 38 * u, y: p.y - 52 * u, w: 76 * u, h: 57 * u };
  const sign = { x: p.x - 14 * u, y: p.y - 43 * u, w: 28 * u, h: 43 * u };
  let best: { readonly at: Rect; readonly lines: readonly string[]; readonly cost: number } | null = null;
  for (const lines of [[name], inTwo(name)]) {
    const w = Math.max(...lines.map((l) => l.length)) * px * SMALL_LETTER + 15;
    const h = lines.length * px * 1.25 + 3;
    // Round its picture, touching it or nearly: from beside it on the left to beside it on the right, over it to under it.
    for (let y = p.y - 68 * u - h; y <= p.y + 20 * u; y += 3)
      for (let x = p.x - 42 * u - w; x <= p.x + 42 * u; x += 5) {
        if (x < rim + 2 || y < rim + 2 || x + w > W - rim - 2 || y + h > H - rim - 2) continue;
        // Over it, under it or beside it, never off its corner, where it reads as the next stop's.
        const [middle, level] = [x + w > p.x - 14 * u && x < p.x + 14 * u, y + h / 2 > p.y - 62 * u && y + h / 2 < p.y - 4 * u];
        if (!middle && !level) continue;
        const at = { x, y, w, h };
        if (shared(at, plate) > 0 || taken.some((q) => shared(at, q) > 0)) continue;
        const hidden = shared(at, sign) + near.reduce((n, q) => n + shared(at, q), 0);
        // A name against a stop's edge reads as its name too, and lies on the ring round it once it is marked.
        const close = near.reduce((n, q) => n + shared(at, { x: q.x - 9 * u, y: q.y - 9 * u, w: q.w + 18 * u, h: q.h + 18 * u }), 0);
        const off = Math.max(0, own.x - x - w, x - own.x - own.w, own.y - y - h, y - own.y - own.h);
        const cost = 20 * hidden + dark.reduce((n, q) => n + shared(at, q), 0) + 5 * close + 20 * off + Math.abs(x + w / 2 - p.x) + 3 * Math.abs(y - p.y - 4 * u) + (lines.length > 1 ? 30 : 0);
        if (best === null || cost < best.cost) best = { at, lines, cost };
      }
  }
  if (best === null) return null;
  const { at, lines } = best;
  return near.some((q) => shared(at, q) > MUCH * q.w * q.h) ? null : { ...at, px, lines };
}

/** The least a name's press is, on a desk: a line of it and a hair. */
const NAME_LEAST = 26;
/**
 * The press on a stop's own name: its slip (`slipOf`), grown to a finger's size on a phone, to whichever side the stops'
 * pictures (`stops`) and the other names (`taken`) leave it, so that each keeps its own.
 */
function namePress(laid: Laid, slip: Rect, stops: readonly string[], taken: readonly Rect[]): Rect {
  const least = laid.phone ? PHONE.tap : NAME_LEAST;
  const [w, h] = [Math.max(slip.w, least), Math.max(slip.h, least)];
  const near = [...stops.map((x) => pictureOf(laid, x)), ...taken].filter((q) => shared(q, { x: slip.x - w, y: slip.y - h, w: 3 * w, h: 3 * h }) > 0);
  let best: { readonly at: Rect; readonly cost: number } | null = null;
  for (let i = 0; i <= 8; i++)
    for (let j = 0; j <= 8; j++) {
      const at = { x: clamp(slip.x - ((w - slip.w) * i) / 8, 0, laid.w - w), y: clamp(slip.y - ((h - slip.h) * j) / 8, 0, laid.h - h), w, h };
      const cost = near.reduce((n, q) => n + shared(at, q), 0) * 10 + Math.abs(i - 4) + Math.abs(j - 4);
      if (best === null || cost < best.cost) best = { at, cost };
    }
  return best!.at;
}

/** The room a name leaves between its slip and another's press where it can, and how much of its own press may lie on that one. */
const NAME_ROOM = 13;
const ON_ANOTHER = 0.1;
const wider = (by: number) => (r: Rect): Rect => ({ x: r.x - by, y: r.y - by, w: r.w + 2 * by, h: r.h + 2 * by });

/** A name on the chart: the slip it is written on, its letters and lines, and the press on it. */
export type NameLaid = { readonly slip: Rect; readonly px: number; readonly lines: readonly string[]; readonly press: Rect };

/**
 * Every name there is on the chart, by its stop, each with a slip and a press that lie clear of the ones before it: two
 * names by one another are two things to press. `others`, `gone`: as `slipOf` has them. One with no room for it is left out.
 * Regression (2026-12-24): on a phone the Company Store's name lay over the Offer's, and a finger held on the one was told
 * of the other.
 * As large as the player has the words where one stands so, and less down to as it is drawn where it does not.
 */
export function namesLaid(laid: Laid, named: readonly { readonly id: string; readonly name: string }[], others: readonly string[], gone: readonly string[] = [], tx: TextPx = DRAWN_PX): Readonly<Record<string, NameLaid>> {
  const sizes = triedFrom([laid.u < 0.75 ? 12 : 14], tx);
  const out: Record<string, NameLaid> = {};
  for (const { id, name } of named) {
    const taken = Object.values(out).map((x) => x.press);
    for (const size of sizes) {
      // With room round it for its press, where there is any.
      const slip = slipOf(laid, id, name, others, gone, taken.map(wider(NAME_ROOM)), size, tx) ?? slipOf(laid, id, name, others, gone, taken, size, tx);
      if (slip === null) continue;
      const { px, lines, ...at } = slip;
      const press = namePress(laid, at, others, taken);
      if (!taken.every((q) => shared(press, q) <= press.w * press.h * ON_ANOTHER)) continue;
      out[id] = { slip: at, px, lines, press };
      break;
    }
  }
  // Once all stand, each press is grown again, to the side the names that came after it have left.
  for (const [id, x] of Object.entries(out)) out[id] = { ...x, press: namePress(laid, x.slip, others, Object.entries(out).flatMap(([y, o]) => (y === id ? [] : [o.press]))) };
  return out;
}

/** The press on a stop: a round one over its picture, larger where she can go now; the last stop's, over who waits there and his `name`. */
export function pressBox(laid: Laid, id: string, open: boolean, name: string, tx: TextPx = DRAWN_PX): Rect {
  const { u, phone, bossW } = laid;
  const p = laid.at[id]!;
  if (id === laid.end) {
    const top = p.y - bossW * 0.6;
    const plate = plateOf(laid, name, tx);
    return { x: p.x - bossW / 2, y: top, w: bossW, h: plate.y + plate.h - top };
  }
  const least = phone ? PHONE.tap / 2 : 17;
  const r = Math.max(open ? least + 1 : least, (open ? 48 : 38) * u);
  return { x: p.x - r, y: p.y - (open ? 27 : 30) * u - r, w: 2 * r, h: 2 * r };
}

/** How much larger the picture of a stop she can go to is drawn (pictures.tsx `StopPicture`). */
export const OPEN = 1.2;

/**
 * The box a stop's picture is drawn in, from its press's own corner (`pressBox`): a press anywhere on the picture is the
 * stop's. A hard fight's has flames round it.
 * Regression (a stranger's run, 2026-12-24): a press on a Station did nothing. The press is round and the board is square: a
 * fifth of the picture, its corners, was drawn as a thing to press and took none.
 */
export function pictureBox(laid: Laid, id: string, open: boolean, kind: string): Rect {
  const press = pressBox(laid, id, open, "");
  const p = laid.at[id]!;
  const u = laid.u * (open ? OPEN : 1);
  const { half, up } = DRAWN[kind] ?? { half: 42, up: 74 };
  return { x: p.x - half * u - press.x, y: p.y - up * u - press.y, w: 2 * half * u, h: (up + 9) * u };
}
/** Where a kind's picture is drawn wider and higher than most, or lower: how far to each side of the track's middle, and how far over it. */
const DRAWN: Readonly<Record<string, { readonly half: number; readonly up: number }>> = { hard: { half: 45, up: 82 }, pickup: { half: 39, up: 65 }, unknown: { half: 42, up: 56 } };

/**
 * The sign that something is taken off her as she comes to a row (Sheet.tsx `Omen`): a plate in that row's own column, as
 * high in it as it stands clear of every stop's picture, the flames of a hard fight and the names (`names`), and of the
 * track where it can; its letters as large as the player has them where there is such a place for it so. `press`: what a
 * finger is given round it, which lies under the stops' own presses.
 */
export function omenBox(laid: Laid, row: number, stops: readonly { readonly id: string; readonly kind: string }[], names: readonly Rect[], ways: readonly Pick<Way, "pts">[], tx: TextPx = DRAWN_PX): { readonly plate: Rect; readonly press: Rect; readonly px: number } {
  const { u, rim, phone } = laid;
  const mid = laid.rows[row]!;
  const top = rim + (phone ? 3 : 5);
  const pictures = stops.filter((s) => s.id !== laid.end).map(({ id, kind }) => {
    const { x, y } = laid.at[id]!;
    const { half, up } = kind === "hard" ? DRAWN["hard"]! : { half: 38, up: 66 };
    return wider(4 * u)({ x: x - half * u, y: y - up * u, w: 2 * half * u, h: (up + 10) * u });
  });
  const things = [...pictures, ...names.map(wider(3))];
  const track = ways.flatMap((x) => x.pts);
  const laidAt = (px: number) => {
    const [w, h] = [px * 3.3 + 11, px * 1.45 + (phone ? 4 : 8)];
    // It leans off its column's middle by less than half its own width, so the row's line always hangs from it.
    const lean = 4 * Math.floor((w / 2 - 5) / 4);
    const [from, to] = [mid - lean - w / 2, mid + lean + w / 2];
    const near = things.filter((r) => r.x < to && r.x + r.w > from);
    const rails = track.filter(([x]) => x > from - 6 * u && x < to + 6 * u);
    let best: { readonly plate: Rect; readonly hidden: number; readonly cost: number } | null = null;
    // No place lower down is better once it costs more by its height alone.
    for (let y = top; y <= laid.h - rim - h - 3 && 0.25 * (y - top) < (best?.cost ?? Infinity); y += 3)
      for (let dx = -lean; dx <= lean; dx += 4) {
        const plate = { x: mid + dx - w / 2, y, w, h };
        const hidden = near.reduce((n, q) => n + shared(plate, q), 0);
        const on = rails.filter(([a, b]) => a > plate.x - 6 * u && a < plate.x + w + 6 * u && b > y - 7 * u && b < y + h + 7 * u).length;
        const cost = 50 * hidden + 6 * on + 0.6 * Math.abs(dx) + 0.25 * (y - top);
        if (best === null || cost < best.cost) best = { plate, hidden, cost };
      }
    return { px, plate: best!.plate, clear: best!.hidden === 0 };
  };
  const tries = triedFrom([phone ? 13 : Math.max(15, 22 * (laid.w / 1696))], tx).map(laidAt);
  const { px, plate } = tries.find((t) => t.clear) ?? tries.at(-1)!;
  const [w, h] = phone ? [Math.max(plate.w, PHONE.tap), Math.max(plate.h, PHONE.tap)] : [plate.w, plate.h];
  return { plate, px, press: { x: clamp(plate.x + (plate.w - w) / 2, 0, laid.w - w), y: clamp(plate.y + (plate.h - h) / 2, 0, laid.h - h), w, h } };
}

/**
 * Where a stop's words stand in the sky over whoever waits, once a finger has marked it (Sheet.tsx `Asked`): as wide as
 * the last rows' stops and what else is there (`kept`) leave it, and as high as `said` letters and a line under them come to there; its words as large as
 * the player has them where they lie on no stop so.
 */
export function askedBox(laid: Laid, said: number, tx: TextPx = DRAWN_PX, kept: readonly Rect[] = []): Rect & { readonly px: number } {
  const { phone, rim } = laid;
  const [drawn, most, least] = phone ? [12, 210, 130] : [16, 330, 200];
  const x = rim + (phone ? 6 : 12);
  const stops = [...Object.keys(laid.at).filter((id) => id !== laid.end).map((id) => pictureOf(laid, id)), ...kept];
  const boxed = (px: number) => {
    const high = (w: number): number => (Math.ceil((said * px * 0.6) / (w - 24)) + 1) * px * 1.25 + 11;
    const on = (w: number): boolean => stops.some((q) => shared(q, { x, y: x, w, h: high(w) }) > 0);
    let w = (most * px) / drawn;
    while (w > least && on(w)) w -= 5;
    return { x, y: x, w, h: high(w), px, clear: !on(w) };
  };
  const tries = triedFrom([drawn], tx).map(boxed);
  const { clear: _, ...box } = tries.find((b) => b.clear) ?? tries.at(-1)!;
  return box;
}

/** The act's name, at the right end of the top edge: its size, where its last letter ends, and the line it stands on. */
export function titleOf(laid: Laid, tx: TextPx = DRAWN_PX): { readonly px: number; readonly x: number; readonly y: number } {
  const { w: W, phone } = laid;
  const k = W / 1696;
  const [drawn, x, y] = phone ? [15, W - 10, 18] : [Math.max(20, 38 * k), W - 24 * k, 48 * k];
  // It grows down from the line its letters' heads stand on.
  return { px: tx(drawn), x, y: y + 0.72 * (tx(drawn) - drawn) };
}

/** Which side of her the board stands on: behind her, on the way she came, or over or under her where that is short of room. */
export type BoardSide = "behind" | "over" | "under";

/**
 * Where the board stands, in a box of `size`, for her at `her` with the stops `next` to go on to. Behind her it covers no way
 * on, as they all run to her left. Short of room there (the act's first stops), it stands at the sheet's right edge, as
 * high or as low as hides the least: the presses and the ways she chooses among first, then the stops past them (`ahead`),
 * then the act's name, and near her. `near`: it stands by her engine, and its arrow points at her; one farther off has none.
 */
export function boardBox(laid: Laid, her: Place, size: { readonly w: number; readonly h: number }, next: readonly string[], ahead: readonly string[], tx: TextPx = DRAWN_PX): Rect & { readonly side: BoardSide; readonly near: boolean } {
  const { w: W, h: H, u, rim } = laid;
  const edge = rim + 8;
  const beside = her.x + 74 * u;
  const [highest, lowest] = [edge, H - edge - size.h];
  if (W - edge - beside >= size.w) return { x: beside, y: clamp(her.y - 34 * u - size.h / 2, highest, lowest), ...size, side: "behind", near: true };
  const x = W - edge - size.w;
  /** The middle of her engine. */
  const level = her.y - 30 * u;
  const title = titleOf(laid, tx);
  const kept: readonly (readonly [Rect, number])[] = [
    [{ x: her.x - 60 * u, y: her.y - 76 * u, w: 124 * u, h: 92 * u }, 8],
    ...next.filter((id) => id !== laid.end).map((id) => [pressBox(laid, id, true, ""), 16] as const),
    ...next.flatMap((id) => way(her, laid.at[id]!, u).map(([px, py]) => [{ x: px - 6 * u, y: py - 6 * u, w: 12 * u, h: 12 * u }, 3] as const)),
    ...ahead.map((id) => [pictureOf(laid, id), 2] as const),
    [{ x: title.x - 12 * title.px, y: title.y - title.px, w: 12 * title.px, h: 1.2 * title.px }, 6],
  ];
  const cost = (y: number): number => kept.reduce((n, [r, weight]) => n + weight * shared({ x, y, ...size }, r), 0) + Math.abs(y + size.h / 2 - level);
  const steps = Math.max(1, Math.ceil((lowest - highest) / 6));
  const ys = Array.from({ length: steps + 1 }, (_, i) => highest + ((lowest - highest) * i) / steps);
  const y = ys.reduce((best, at) => (cost(at) < cost(best) ? at : best));
  const side = x > her.x + 40 * u && y < level && level < y + size.h ? "behind" : y + size.h / 2 < level ? "over" : "under";
  const gap = side === "over" ? her.y - 76 * u - (y + size.h) : side === "under" ? y - (her.y + 16 * u) : 0;
  return { x, y, ...size, side, near: gap <= 26 * u };
}
