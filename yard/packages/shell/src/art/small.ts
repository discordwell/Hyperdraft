// Every painting's own very small copy, soft and in its own colours, which stands in its place until it is here. The
// build packs them into two sheets (node/small.ts): what a run shows first is asked for with the page's script, the rest
// once the page waits for nothing. A game that has them (`ArtTable.small`) never shows the drawing made in code for a
// thing it has a painting of: before the sheet itself is here its place is empty. Only a sheet that does not come leaves
// its paintings' places to those drawings, until it has. Regression (a stranger's first look,
// 2026-12-23): two men made of rectangles stood beside a painted cow and a card's picture was a blue box, and he thought
// something had failed to load.

import { again } from "./again.ts";
import { askFor, quiet } from "./coming.ts";

/** A sheet: its address, and each painting on it by its name with its place and size there ("card.ram 0 28 24 28"), a semicolon between. */
export type SmallSheet = { readonly url: string; readonly of: string };
/** A game's small copies: its sheets, the first the one a run needs first, and the address of a painting by the name it has there; null for one the page never asks for. */
export type Small = { readonly sheets: readonly SmallSheet[]; address(name: string): string | null };

type Place = { readonly sheet: number; readonly at: readonly [x: number, y: number, w: number, h: number] };

/** Each painting's place, by its address; the sheets that are here; and what was cut from them. */
const places = new Map<string, Place>();
const here = new Map<number, HTMLImageElement>();
const lost = new Set<number>();
const cut = new Map<string, HTMLCanvasElement>();
const addresses = new Map<string, string>();

const told = new Set<() => void>();
/** Calls back as each sheet comes or does not, until what this returns is called. */
export function onSmall(f: () => void): () => void {
  told.add(f);
  return () => void told.delete(f);
}
/** Another number each time one does. */
export const smallTurn = (): number => turn;
let turn = 0;
function tell(): void {
  turn++;
  for (const f of [...told]) f();
}

/** Takes a game's small copies: asks for the first sheet now, and for each other once the page waits for no picture. */
export function keepSmall(small: Small): void {
  small.sheets.forEach((s, sheet) => {
    for (const one of s.of.split(";")) {
      const [name, ...at] = one.split(" ");
      const url = small.address(name!);
      if (url !== null) places.set(url, { sheet, at: at.map(Number) as unknown as Place["at"] });
    }
    if (typeof Image === "undefined") return;
    void (sheet === 0 ? Promise.resolve() : quiet()).then(() => get(s.url, sheet));
  });
}

function get(url: string, sheet: number): void {
  const img = new Image();
  if (sheet === 0) img.fetchPriority = "high";
  const over = askFor(url);
  img.onload = () => {
    over();
    here.set(sheet, img);
    lost.delete(sheet);
    tell();
  };
  img.onerror = () => {
    over();
    lost.add(sheet);
    tell();
    again(url, () => get(url, sheet));
  };
  img.src = url;
}

/** Whether a painting has a small copy, here or on its way. */
export function hasSmall(url: string): boolean {
  const place = places.get(url);
  return place !== undefined && !lost.has(place.sheet);
}

/** A copy is drawn larger than it is kept, so that it is soft at any size and not in squares. */
const SOFT = 4;

/** A painting's small copy, or null while its sheet is on its way and for one that has none. */
export function smallOf(url: string): HTMLCanvasElement | null {
  const had = cut.get(url);
  if (had !== undefined) return had;
  const place = places.get(url);
  const sheet = place === undefined ? undefined : here.get(place.sheet);
  if (place === undefined || sheet === undefined) return null;
  const [x, y, w, h] = place.at;
  const c = document.createElement("canvas");
  c.width = w * SOFT;
  c.height = h * SOFT;
  const g = c.getContext("2d");
  if (g === null) return null;
  g.imageSmoothingQuality = "high";
  g.drawImage(sheet, x, y, w, h, 0, 0, c.width, c.height);
  cut.set(url, c);
  return c;
}

/** The same as a picture's address. */
export function smallAddress(url: string): string | null {
  const had = addresses.get(url);
  if (had !== undefined) return had;
  const made = smallOf(url)?.toDataURL() ?? null;
  if (made !== null) addresses.set(url, made);
  return made;
}

/** Resolves once a painting's sheet is here, with its small copy; with null for one that has none, and where the sheet does not come. */
export function smallComes(url: string): Promise<HTMLCanvasElement | null> {
  return new Promise((done) => {
    const look = (): boolean => {
      const c = smallOf(url);
      const over = c !== null || !hasSmall(url);
      if (over) done(c);
      return over;
    };
    if (look()) return;
    const stop = onSmall(() => look() && stop());
  });
}

/** Forgets every sheet, for tests. */
export function forgetSmall(): void {
  for (const sheet of [places, here, lost, cut, addresses]) sheet.clear();
}
