/// <reference path="../../../../../packages/shell/node_modules/vite/client.d.ts" />
// The cards' pictures for the wiki, as it is built (packages/wiki/bin/which-game.ts): those the game itself drew
// (taken.ts). One of a card whose shot has been changed since, or of another body of his, is made here: the game's own shots
// (shots.ts, staged.ts), stood as the page stands them (set.ts) and put together by the same hand (compose.ts), with a plain
// pen and a plain plate in place of a page's, and without his fur.

import { drawn, sheets } from "../compose.ts";
import { keyOf } from "../acts.ts";
import { bodyIs } from "../body/man.ts";
import { makeOne, paws } from "../body/one.ts";
import { HIGH, WIDE } from "../paint.ts";
import { castHim, castThing, makeSet, pose } from "../set.ts";
import { shotOf } from "../shots.ts";
import { markOf, plainBody, plainFiles } from "./body.ts";
import { PlainCanvas } from "./pen.ts";
import { plateOf } from "./plate.ts";
import { takenOf, type Taken } from "./taken.ts";

/** A picture in cells, each its ink ("#rrggbb"), rows from the top. */
export type Cells = { readonly w: number; readonly h: number; readonly pixels: readonly string[]; readonly smooth: true };

type Rgb = readonly [number, number, number];

/** How many inks one is written in: with more the file is heavier, with fewer his fur shows steps. */
const INKS = 64;
/** Cells to each one asked for, along its side: these pictures are smooth, and are shown on fine screens. A small one stands among a hundred, so it is lighter. */
const finer = (w: number): number => (w < 100 ? 1.5 : 2);

// He stands in the pictures in his body, where the build has one (body.ts).
const his = await plainFiles();
if (his !== null) bodyIs(await plainBody(his), makeOne, paws);

/** Those the game drew, as a module: a picture kept from an earlier build is made anew once they are taken again. */
const TAKEN = Object.values(import.meta.glob<Taken>("./taken.json", { eager: true, import: "default" }))[0], MARK = his === null ? null : markOf(his.glb);
if (TAKEN !== undefined && TAKEN.of !== MARK) console.warn("The wiki's pictures of the cards are of another body of the Beast than the game's, so they are drawn without his fur: take them again (node games/beast/art/wiki-cards.ts).");
/** One in the shape of `w` by `h`, all of its height, as `cardPicture` cuts it. */
const imaged = (url: string, w: number, h: number): { readonly w: number; readonly h: number; readonly image: string } => {
  const wide = (h * WIDE) / HIGH;
  return { w, h, image: `<image x="${((w - wide) / 2).toFixed(2)}" width="${wide.toFixed(2)}" height="${h}" preserveAspectRatio="none" href="${url}"/>` };
};

let studio: { readonly set: ReturnType<typeof makeSet>; readonly on: ReturnType<typeof sheets> } | null = null;
const made = new Map<string, Uint8ClampedArray>();

/** The whole picture, `WIDE` by `HIGH`, four numbers a pixel. */
function whole(card: string): Uint8ClampedArray {
  const had = made.get(card);
  if (had !== undefined) return had;
  studio ??= { set: makeSet(castHim(), castThing()), on: sheets(() => new PlainCanvas() as unknown as OffscreenCanvas) };
  const shot = shotOf(card), { face, eye } = pose(studio.set, card, shot);
  const canvas = drawn(studio.on, { name: card, shot, face, pixels: plateOf(studio.set, eye) }) as unknown as PlainCanvas;
  const picture = Uint8ClampedArray.from(canvas.getContext().data);
  made.set(card, picture);
  return picture;
}

/** A card's picture in the shape of `w` by `h`: all of its height, and of its width the middle, as a card's window shows it. */
export function cardPicture(id: string, w: number, h: number): Cells | ReturnType<typeof imaged> {
  const taken = takenOf(TAKEN, MARK, id);
  if (taken !== null) return imaged(taken, w, h);
  const from = whole(keyOf(id)), wide = w * finer(w), high = h * finer(w), step = HIGH / high, left = (WIDE - wide * step) / 2;
  const cells = Array.from({ length: wide * high }, (_, k) => mean(from, left + (k % wide) * step, Math.floor(k / wide) * step, step));
  return { w: wide, h: high, pixels: inFew(cells, INKS), smooth: true };
}

/** The mean colour of a square of the picture. */
function mean(from: Uint8ClampedArray, x: number, y: number, side: number): Rgb {
  const sum = [0, 0, 0];
  let all = 0;
  for (let j = Math.floor(y); j < Math.min(HIGH, y + side); j++)
    for (let i = Math.floor(x); i < Math.min(WIDE, x + side); i++) {
      const share = (Math.min(i + 1, x + side) - Math.max(i, x)) * (Math.min(j + 1, y + side) - Math.max(j, y));
      if (share <= 0) continue;
      all += share;
      for (let n = 0; n < 3; n++) sum[n]! += share * from[4 * (j * WIDE + i) + n]!;
    }
  return [sum[0]! / all, sum[1]! / all, sum[2]! / all];
}

/** The cells in `many` inks at most: all their colours, halved again and again where they lie furthest apart, each part its mean. */
function inFew(cells: readonly Rgb[], many: number): string[] {
  type Part = { readonly at: number[]; readonly n: 0 | 1 | 2; readonly apart: number };
  const partOf = (at: number[]): Part => {
    const apart = ([0, 1, 2] as const).map((n) => { let low = 255, top = 0; for (const k of at) { low = Math.min(low, cells[k]![n]); top = Math.max(top, cells[k]![n]); } return top - low; });
    const n = apart.indexOf(Math.max(...apart)) as 0 | 1 | 2;
    return { at, n, apart: apart[n]! * Math.sqrt(at.length) };
  };
  const parts = [partOf(cells.map((_, k) => k))];
  while (parts.length < many) {
    const most = parts.reduce((a, b) => (b.apart > a.apart ? b : a));
    if (most.apart === 0) break;
    const { at, n } = most, middle = at.reduce((sum, k) => sum + cells[k]![n], 0) / at.length;
    const low = at.filter((k) => cells[k]![n] <= middle), top = at.filter((k) => cells[k]![n] > middle);
    if (low.length === 0 || top.length === 0) break;
    parts.splice(parts.indexOf(most), 1, partOf(low), partOf(top));
  }
  const out = new Array<string>(cells.length);
  for (const { at } of parts) {
    const ink = `#${([0, 1, 2] as const).map((n) => Math.round(at.reduce((sum, k) => sum + cells[k]![n], 0) / at.length).toString(16).padStart(2, "0")).join("")}`;
    for (const k of at) out[k] = ink;
  }
  return out;
}
