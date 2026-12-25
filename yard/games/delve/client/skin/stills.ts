// The cards' pictures (still.ts) as the pages use them: each drawn by the game itself, once at a size, and kept. A worker
// draws them beside the page (still-worker.ts), what the page shows first, then what the next one offers, then the rest.
// Where there is no worker to be had the page draws them itself, a part at a time, in a few milliseconds of a frame, and
// so it does what it shows while the worker is still on its way. Until a picture is there its window shows its ground
// with the card's sign (card.tsx); a card wears its sign alone only where there is no canvas to draw on.
//
// 2026-12-23, as asked: "a card is never seen without its picture". Measured then on a busy page: drawn there, a picture
// was 9 ms of work and came after two seconds, one of them the browser's own wait before `canvas.toBlob`.

import { WAITS } from "../../../../packages/shell/src/app/turn.ts";
import { askFor } from "../../../../packages/shell/src/art/coming.ts";
import { TALL_STEPS } from "../../../../packages/shell/src/ui/card/tall.ts";
import { Asked, sooner, type When } from "./asked.ts";
import type { Cells } from "./ground.ts";
import { blank } from "./paint.ts";
import { still } from "./still.ts";
import { STEP, cardOf } from "./still-key.ts";
import type { Told } from "./still-worker.ts";

export { stillKey } from "./still-key.ts";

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
/** The same under the picture of the page before (the shell's `WAITS`), where nothing moves: longer, for a page is as long in coming as its pictures are. */
const UNSEEN = 40;

/**
 * Every picture made, by its key, for as long as the page stands: a card in the hand or a copy of it in flight may load
 * its picture's address again at any time. A picture is about 15 KB. Regression (a whole run, 2026-12-23): past 400 the
 * oldest address was taken back, and a card that still wore it lost its picture.
 */
const made = new Map<string, string>();
/** The last picture made of each card, for whoever draws it at a size of its own (the card held in a drag, the wiki). */
const last = new Map<string, string>();
/** Every picture asked for and not there yet, and how soon it is wanted. */
const wanted = new Map<string, When>();
/**
 * Those of them whose card stands on the page in its sign, each with the call that says it does no more: on a slow line the
 * page before stays until they are drawn (the shell's app/whole.ts). Regression (130 KB a second, 2026-12-24): the worker's
 * script came after the first page, which opened with three of its six cards in their signs.
 */
const missed = new Map<string, () => void>();
/** The cards a picture was asked for. */
const known = new Set<string>();
/** Those nothing could draw. */
const lost = new Set<string>();
const heard = new Set<() => void>();

/** Who draws: a worker, which is handed what is asked for once it is ready, or the page alone. Null until a picture is asked for. */
type Drawer = { readonly worker: Worker; ready: boolean } | "page";
let drawer: Drawer | null = null;
/** What the page is to draw itself, or to hand to the worker once that is ready. */
const asked = new Asked();
/** The picture the page has in hand. */
let now: { readonly key: string; readonly when: When; readonly canvas: HTMLCanvasElement; readonly parts: Generator<void, void> } | null = null;
/** The next part's call: whether it comes on a page that is never idle too. */
let waiting: { readonly late: boolean; readonly stop: () => void } | null = null;

/** A card's window is as tall as its words leave it (the shell's `TALL_STEPS`). */
const [LOW, TALL] = [TALL_STEPS[0], TALL_STEPS.at(-1)!];

/**
 * The size of a picture in a window `w` by `h` of the screen's own pixels, in cells. One picture does for a card's window
 * at each of its heights: the tallest, which the others cut. So it can be drawn before the card is laid out, and a window
 * that grows as its picture comes has no second one drawn. A window lower than those has one for each `STEP` cells of its
 * height, cut the same way: a hand's windows are as low as its longest card asks, another height with every hand.
 */
export function stillSize(w: number, h: number): string {
  const whole = h >= LOW*w-2 && h <= TALL*w+2, cell = Math.max(1, Math.round((whole ? LOW*w : h)/ROWS));
  const rows = whole ? Math.round(TALL*w/cell) : h < LOW*w ? Math.ceil(h/cell/STEP)*STEP : Math.round(h/cell);
  return `${Math.max(1, Math.round(w/cell))}x${Math.max(1, rows)}`;
}

/** A picture by its key, or the last one made of its card: at another size until this one is there, and by `card/<id>` alone. */
export const stillOf = (key: string): string | null => made.get(key) ?? last.get(key.split("/", 2).join("/")) ?? null;

/** Whether a picture of a card was asked for, at whatever size. */
export const askedStill = (card: string): boolean => known.has(card);

export function onStill(tell: () => void): () => void {
  heard.add(tell);
  return () => heard.delete(tell);
}

/** Whether a card's picture is there or will be: never without a canvas, nor for one that could not be drawn. */
export const stillComes = (card: string): boolean => typeof document !== "undefined" && !lost.has(card);

/** Has a picture drawn, unless it is there or on its way. One asked for sooner than before moves up. */
export function askStill(key: string, when: When = "now"): void {
  if (typeof document === "undefined" || made.has(key) || lost.has(cardOf(key).card)) return;
  const was = wanted.get(key);
  if (was !== undefined && !sooner(when, was)) return;
  known.add(cardOf(key).card);
  wanted.set(key, when);
  if (when === "now" && stillOf(key) === null) missed.set(key, askFor(`still/${key}`));
  const by = (drawer ??= hire());
  if (by !== "page" && by.ready) return by.worker.postMessage({ key, when });
  if (now?.key === key) now = { ...now, when };
  else asked.add({ key, when });
  idle();
}

/** What stands behind a page (grounds.ts) and is with the worker, or waits for it, and who is told of it. */
const grounds = new Map<string, (cells: Cells) => void>();

/** Has the worker paint what may stand behind the next page, before any picture that may come later. False where there is no worker; where it fails, nobody is told. */
export function askGround(key: string, tell: (cells: Cells) => void): boolean {
  const by = typeof document === "undefined" ? "page" : (drawer ??= hire());
  if (by === "page") return false;
  if (by.ready && !grounds.has(key)) by.worker.postMessage({ key, when: "next" });
  grounds.set(key, tell);
  return true;
}

function hire(): Drawer {
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined") return "page";
  const worker = new Worker(new URL("./still-worker.ts", import.meta.url), { type: "module" }), hired = { worker, ready: false };
  worker.onmessage = ({ data }: MessageEvent<Told>) => {
    if (data === "ready") {
      hired.ready = true;
      for (let next = asked.take(); next !== null; next = asked.take()) worker.postMessage(next);
      for (const key of grounds.keys()) worker.postMessage({ key, when: "next" });
    } else if ("blob" in data) land(data.key, URL.createObjectURL(data.blob));
    else if ("cells" in data) {
      grounds.get(data.key)?.(data.cells);
      grounds.delete(data.key);
    } else {
      grounds.delete(data.key);
      done(data.key, null);
      throw new Error(`${data.key} was not drawn: ${data.wrong}`);
    }
  };
  // It could not be fetched, or cannot draw: the page does what is still to do.
  worker.onerror = () => {
    worker.terminate();
    drawer = "page";
    grounds.clear();
    for (const [key, when] of wanted) if (now?.key !== key) asked.add({ key, when });
    idle();
  };
  return hired;
}

/** How late what the page draws itself may be wanted: while a worker is on its way, what is shown now and nothing else. */
const until = (): When => (drawer === "page" ? "later" : "now");

function idle() {
  const next = asked.soonest(until());
  if (now !== null && next !== null && sooner(next, now.when)) {
    // Nothing wanted now waits behind what may come later: that one is begun again.
    asked.add(now);
    now = null;
  }
  const when = now?.when ?? next, late = when !== "later";
  if (when === null || waiting !== null && (waiting.late || !late)) return;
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
    const next = asked.take(until());
    if (next === null) return;
    const { card, w, h } = cardOf(next.key), canvas = blank(w, h);
    now = { ...next, canvas, parts: still(canvas.getContext("2d", { willReadFrequently: true })!, card) };
  }
  const { key, canvas, parts } = now;
  const end = performance.now() + (missed.size > 0 && document.documentElement.hasAttribute(WAITS) ? UNSEEN : left === undefined || left.didTimeout ? PART : left.timeRemaining() - SPARE);
  let over: boolean;
  try {
    do over = parts.next().done === true;
    while (!over && performance.now() < end);
  } catch (wrong) {
    // Its card wears its sign, and the rest are drawn.
    now = null;
    done(key, null);
    idle();
    throw wrong;
  }
  if (over) {
    now = null;
    // At once: `toBlob` waits for an idle page, a second at the most, and a busy one keeps every picture that second.
    land(key, canvas.toDataURL());
  }
  idle();
}

/** A picture is drawn: it shows once it is decoded, so nothing flickers in. */
function land(key: string, url: string) {
  const img = new Image();
  img.src = url;
  img.decode().then(() => done(key, url), () => done(key, null));
}

function done(key: string, url: string | null) {
  // One hurried while the worker was at it comes twice: the first is kept.
  if (!wanted.delete(key)) return;
  missed.get(key)?.();
  missed.delete(key);
  if (url !== null) {
    made.set(key, url);
    last.set(key.slice(0, key.lastIndexOf("/")), url);
  } else lost.add(cardOf(key).card);
  for (const tell of heard) tell();
}
