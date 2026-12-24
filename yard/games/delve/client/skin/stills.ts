// The cards' pictures (still.ts) as the pages use them: each drawn by the game itself the first time a card is shown at a
// size, or is about to be, and kept. They are drawn one at a time, a part at a time, in a few milliseconds of a frame:
// what the page shows, then what the next one offers, then the rest of the deck. Until a picture is there its window
// shows its ground alone (card.tsx); a card wears its sign only where there is no canvas to draw on.

import { TALL_STEPS } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { still } from "./still.ts";

/** The pictures kept: a deck's, at the sizes of a few windows. A picture is about 8 KB. */
const KEEP = 400;
/** The rows of cells a picture has, about: one cell is a whole number of the screen's own pixels. */
const ROWS = 64;
/** What of an idle moment is left alone, in ms: a part of a picture takes no more. */
const SPARE = 4;

/**
 * A page that is never idle draws what it shows, and what the next one offers, all the same: after this long, for this
 * long, in ms; of what may come later, none. 2026-12-22: a part each 80 ms made a card's picture take a second and a half
 * on a slow machine, and a reward opened on three signs.
 */
const LATE = 16, PART = 4;

const made = new Map<string, string>();
/** The last picture made of each card, for whoever draws it at a size of its own (the card held in a drag, the wiki). */
const last = new Map<string, string>();
/** When a picture is wanted: on the page now, on the one after it, or some time. */
export type When = "now" | "next" | "later";
const ORDER: readonly When[] = ["now", "next", "later"];
const asked: Readonly<Record<When, string[]>> = { now: [], next: [], later: [] };
/** Those nothing could draw. */
const lost = new Set<string>();
const heard = new Set<() => void>();
/** The picture in hand; its parts all drawn, it is on its way to an address. */
let now: { readonly key: string; readonly when: When; readonly parts: Generator<void, HTMLCanvasElement> | null } | null = null;
/** The next part's call: whether it comes on a page that is never idle too. */
let waiting: { readonly late: boolean; readonly stop: () => void } | null = null;

/** A card's window is as tall as its words leave it (the shell's `TALL_STEPS`). */
const [LOW, TALL] = [TALL_STEPS[0], TALL_STEPS.at(-1)!];

/**
 * The size of a picture in a window `w` by `h` of the screen's own pixels, in cells. One picture does for a card's window
 * at each of its heights: the tallest, which the others cut. So it can be drawn before the card is laid out, and a window
 * that grows as its picture comes has no second one drawn.
 */
export function stillSize(w: number, h: number): string {
  const whole = h >= LOW*w-2 && h <= TALL*w+2, cell = Math.max(1, Math.round((whole ? LOW*w : h)/ROWS));
  return `${Math.max(1, Math.round(w/cell))}x${Math.max(1, Math.round((whole ? TALL*w : h)/cell))}`;
}
export const stillKey = (card: string, size: string): string => `card/${card}/${size}`;

/** A picture by its key, or the last one made of its card: at another size until this one is there, and by `card/<id>` alone. */
export const stillOf = (key: string): string | null => made.get(key) ?? last.get(key.split("/", 2).join("/")) ?? null;

export function onStill(tell: () => void): () => void {
  heard.add(tell);
  return () => heard.delete(tell);
}

/** Whether a card's picture is there or will be: never without a canvas, nor for one that could not be drawn. */
export const stillComes = (card: string): boolean => typeof document !== "undefined" && !lost.has(card);

/** Has a picture drawn, unless it is there or on its way. One asked for sooner than before moves up. */
export function askStill(key: string, when: When = "now"): void {
  if (typeof document === "undefined" || made.has(key) || now?.key === key) return;
  for (const w of ORDER) {
    const i = asked[w].indexOf(key);
    if (i < 0) continue;
    if (ORDER.indexOf(w) <= ORDER.indexOf(when)) return;
    asked[w].splice(i, 1);
  }
  asked[when].push(key);
  idle();
}

function idle() {
  const late = asked.now.length + asked.next.length > 0 || (now !== null && now.when !== "later");
  if (waiting !== null && (waiting.late || !late)) return;
  waiting?.stop();
  if (typeof requestIdleCallback === "function") {
    const id = requestIdleCallback(work, late ? { timeout: LATE } : undefined);
    waiting = { late, stop: () => cancelIdleCallback(id) };
  } else {
    const id = setTimeout(work, 30);
    waiting = { late: true, stop: () => clearTimeout(id) };
  }
}

function work(left?: IdleDeadline) {
  waiting = null;
  if (now === null) {
    const when = ORDER.find((w) => asked[w].length > 0);
    if (when === undefined) return;
    const key = asked[when].shift()!;
    now = { key, when, parts: still(...cardOf(key)) };
  }
  const { key, when, parts } = now;
  if (parts === null) return;
  const until = performance.now() + (left === undefined || left.didTimeout ? PART : left.timeRemaining() - SPARE);
  let step: IteratorResult<void, HTMLCanvasElement>;
  try {
    do step = parts.next();
    while (!step.done && performance.now() < until);
  } catch (wrong) {
    // Its card wears its sign, and the rest are drawn.
    done(key, null);
    throw wrong;
  }
  if (!step.done) return idle();
  now = { key, when, parts: null };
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
  } else lost.add(cardOf(key)[0]);
  for (const tell of heard) tell();
  if (ORDER.some((w) => asked[w].length > 0)) idle();
}

function cardOf(key: string): [card: string, w: number, h: number] {
  const [, card, size] = key.split("/"), [w, h] = size!.split("x").map(Number);
  return [card!, w!, h!];
}
