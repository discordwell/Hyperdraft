// Every painting's own very small copy, soft and in its own colours, which stands in its place until it is here. The
// build packs them into two sheets (node/small.ts): what a run shows first, and the rest, asked for once the page waits
// for nothing. Every game has them. Until its sheet is here a painting's place has the drawing made in code.
//
// A game may choose its copies itself (`ArtTable.small`). It never shows that drawing for a thing it has a painting of:
// before the sheet itself is here its place is empty. Only a sheet that does not come leaves its paintings' places to
// those drawings, until it has. Regression (a stranger's first look, 2026-12-23): two men made of rectangles stood beside
// a painted cow and a card's picture was a blue box, and he thought something had failed to load.

import { again } from "./again.ts";
import { askFor, quiet } from "./coming.ts";

/** A sheet: its address, and each painting on it by its name with its place and size there and how large it is itself ("card.ram 0 28 24 28 600 700"), a semicolon between. */
export type SmallSheet = { readonly url: string; readonly of: string };
/** A game's small copies: its sheets, the first the one a run needs first, and the address of a painting by the name it has there; null for one the page never asks for. */
export type Small = { readonly sheets: readonly SmallSheet[]; address(name: string): string | null };

/** The name of the `<meta>` that names the file of the build's own list of sheets: `SmallSheet[]`, each sheet's file beside the list, each painting by `keyOf`. */
export const SMALL_LIST = "yard-small";

/** What a built file's address has of its own, the hash in its name; null for one that has none. */
export const keyOf = (url: string): string | null => /-([\w-]{8})\.\w+(?:[?#].*)?$/.exec(url)?.[1] ?? null;

type Place = { readonly sheet: number; readonly at: readonly [x: number, y: number, w: number, h: number, wide: number, high: number] };

/** Each painting's place, by its address or its `keyOf`; each sheet's own address, and which are asked for; those that are here; and what was cut from them. */
const places = new Map<string, Place>();
const placeOf = (url: string): Place | undefined => places.get(url) ?? places.get(keyOf(url) ?? "");
/** Whether the game chose them itself. */
let chosen = false;
let sheets: readonly string[] = [];
const asked = new Set<number>();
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

/**
 * Takes the game's small copies, those it chose or else the ones the build made: asks for the first sheet now (a built page
 * has it already, node/small.ts), and for each other after `then`, once the page waits for no picture, or for one of its copies.
 */
export function keepSmall(small?: Small, then: Promise<unknown> = Promise.resolve()): void {
  chosen = small !== undefined;
  if (small !== undefined) take(small, then);
  else if (typeof document !== "undefined") {
    const list = document.querySelector<HTMLMetaElement>(`meta[name="${SMALL_LIST}"]`)?.content;
    // Beside this script, which may come from another place than the page.
    if (list !== undefined) void fetchList(new URL(list, import.meta.url).href, then);
  }
}

/** The build's own list. One that does not come is not asked for again: every painting comes without it too. */
async function fetchList(url: string, then: Promise<unknown>): Promise<void> {
  const over = askFor(url, false);
  try {
    const got = await fetch(url);
    if (!got.ok) return;
    const list = (await got.json()) as readonly SmallSheet[];
    take({ sheets: list.map((s) => ({ ...s, url: new URL(s.url, url).href })), address: (key) => key }, then);
  } catch {
    // The line is down, or the build is gone from there.
  } finally {
    over();
  }
}

function take(small: Small, then: Promise<unknown>): void {
  sheets = small.sheets.map((s) => s.url);
  small.sheets.forEach((s, sheet) => {
    for (const one of s.of.split(";")) {
      const [name, ...at] = one.split(" ");
      const url = small.address(name!);
      if (url !== null) places.set(url, { sheet, at: at.map(Number) as unknown as Place["at"] });
    }
    if (typeof Image === "undefined") return;
    void (sheet === 0 ? Promise.resolve() : then.then(() => quiet())).then(() => ask(sheet));
  });
}

function ask(sheet: number): void {
  if (asked.has(sheet) || typeof Image === "undefined") return;
  asked.add(sheet);
  get(sheets[sheet]!, sheet);
}

function get(url: string, sheet: number): void {
  const img = new Image();
  // A canvas gives nothing back of a picture from another place than the page that was asked for without this.
  img.crossOrigin = "anonymous";
  if (sheet === 0) img.fetchPriority = "high";
  const over = askFor(url, false);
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
function comes(url: string): boolean {
  const place = placeOf(url);
  return place !== undefined && !lost.has(place.sheet);
}

/** Whether nothing but its small copy stands in a painting's place, that being here or on its way. */
export const hasSmall = (url: string): boolean => comes(url) && (chosen || here.has(placeOf(url)!.sheet));

/** How large a painting is itself, in its own dots; null for one that has no small copy. */
export function sizeOf(url: string): { readonly w: number; readonly h: number } | null {
  const place = placeOf(url);
  return place === undefined ? null : { w: place.at[4], h: place.at[5] };
}

/** A copy is drawn larger than it is kept, so that it is soft at any size and not in squares. */
const SOFT = 4;

/** A painting's small copy, or null while its sheet is on its way and for one that has none. */
export function smallOf(url: string): HTMLCanvasElement | null {
  const had = cut.get(url);
  if (had !== undefined) return had;
  const place = placeOf(url);
  const sheet = place === undefined ? undefined : here.get(place.sheet);
  if (place === undefined || sheet === undefined) return null;
  const [x, y, w, h] = place.at;
  const c = document.createElement("canvas");
  c.width = w * SOFT;
  c.height = h * SOFT;
  // Its dots are read, for its address and for what a game makes out of it: out of a graphics card that takes long.
  const g = c.getContext("2d", { willReadFrequently: true });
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

/** Asks for a painting's sheet, and resolves once that is here, with the small copy; with null for one that has none, and where the sheet does not come. */
export function smallComes(url: string): Promise<HTMLCanvasElement | null> {
  const place = placeOf(url);
  if (place !== undefined) ask(place.sheet);
  return new Promise((done) => {
    const look = (): boolean => {
      const c = smallOf(url);
      const over = c !== null || !comes(url);
      if (over) done(c);
      return over;
    };
    if (look()) return;
    const stop = onSmall(() => look() && stop());
  });
}

/** Forgets every sheet, for tests. */
export function forgetSmall(): void {
  chosen = false;
  for (const sheet of [places, asked, here, lost, cut, addresses]) sheet.clear();
}
