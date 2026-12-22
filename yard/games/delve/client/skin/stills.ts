// The cards' pictures (still.ts) as the pages use them: each drawn by the game itself the first time a card is shown at a
// size, and kept. They are drawn one at a time while the page has nothing to do, a part at a time, so that no frame waits
// for one; until a picture is there its card wears its sign, and it wears it for good where there is no canvas to draw on.

import { still } from "./still.ts";

/** The pictures kept: a deck's, at the sizes of a few windows. A picture is about 8 KB. */
const KEEP = 400;
/** The rows of cells a picture has, about: one cell is a whole number of the screen's own pixels. */
const ROWS = 64;
/** What of an idle moment is left alone, in ms: a part of a picture takes no more. */
const SPARE = 4;

/** A page that is never idle draws a part this often all the same, in ms. */
const LATE = 80;

const made = new Map<string, string>();
/** The last picture made of each card, for whoever draws it at a size of its own (the card held in a drag, the wiki). */
const last = new Map<string, string>();
/** What the page shows, and after it what it is likely to show next. */
const asked: string[] = [], later: string[] = [];
const heard = new Set<() => void>();
let now: { readonly key: string; readonly parts: Generator<void, HTMLCanvasElement> } | null = null;
let waiting = false;

/** The size of a picture in a window `w` by `h` of the screen's own pixels, in cells. */
export function stillSize(w: number, h: number): string {
  const cell = Math.max(1, Math.round(h/ROWS));
  return `${Math.max(1, Math.round(w/cell))}x${Math.max(1, Math.round(h/cell))}`;
}
export const stillKey = (card: string, size: string): string => `card/${card}/${size}`;

/** A picture by its key, or the last one made of its card: at another size until this one is there, and by `card/<id>` alone. */
export const stillOf = (key: string): string | null => made.get(key) ?? last.get(key.split("/", 2).join("/")) ?? null;

export function onStill(tell: () => void): () => void {
  heard.add(tell);
  return () => heard.delete(tell);
}

/** Has a picture drawn, unless it is there or on its way: `ahead`, once all that the page shows has its own. */
export function askStill(key: string, ahead = false): void {
  if (typeof document === "undefined" || made.has(key) || now?.key === key || asked.includes(key)) return;
  const i = later.indexOf(key);
  if (i >= 0 && ahead) return;
  if (i >= 0) later.splice(i, 1);
  (ahead ? later : asked).push(key);
  idle();
}

function idle() {
  if (waiting) return;
  waiting = true;
  if (typeof requestIdleCallback === "function") requestIdleCallback(work, { timeout: LATE });
  else setTimeout(work, 30);
}

function work(left?: IdleDeadline) {
  waiting = false;
  if (now === null) {
    const key = asked.shift() ?? later.shift();
    if (key === undefined) return;
    now = { key, parts: still(...cardOf(key)) };
  }
  const { key, parts } = now;
  let step = parts.next();
  while (!step.done && left !== undefined && left.timeRemaining() > SPARE) step = parts.next();
  if (!step.done) return idle();
  step.value.toBlob((blob) => {
    const url = blob === null ? null : URL.createObjectURL(blob), img = new Image();
    if (url === null) return done(key, null);
    img.src = url;
    // Decoded before it shows, so nothing flickers in.
    img.decode().then(() => done(key, url), () => done(key, null));
  });
}

function done(key: string, url: string | null) {
  now = null;
  if (url !== null) {
    made.set(key, url);
    last.set(key.slice(0, key.lastIndexOf("/")), url);
    const [oldest, gone] = made.entries().next().value!;
    // One that a card's last picture still is stays loaded.
    if (made.size > KEEP && made.delete(oldest) && last.get(oldest.slice(0, oldest.lastIndexOf("/"))) !== gone) URL.revokeObjectURL(gone);
    for (const tell of heard) tell();
  }
  if (asked.length > 0 || later.length > 0) idle();
}

function cardOf(key: string): [card: string, w: number, h: number] {
  const [, card, size] = key.split("/"), [w, h] = size!.split("x").map(Number);
  return [card!, w!, h!];
}
