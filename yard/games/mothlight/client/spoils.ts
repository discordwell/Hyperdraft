// What a fight pays, as things. The buttons of a coat are thrown up where the last foe went down, tumble, fall on the water
// nearer to us and float there; as the page that comes next has opened they hop into the purse in Pip's boat, one after
// another, each heard and counted as it gets there. Health comes the same way from his lantern, or off his line of lights,
// to the heart beside it. (From film, 2026-12-24: after a win nothing happened for a second, and then small flat buttons
// lay at the page's edge.) Where none of it was thrown, the page says it in a row of its own (pages/offers.tsx).
//
// The pictures of them are one sheet (skin/spoils.ts), a row to a kind.

import { play } from "./audio/hand.ts";
import SHEET from "./pictures/spoils.webp?url";
import type { Sum } from "./sums.ts";
import { holds } from "./sums.ts";
import { bump } from "./taken.ts";

/** The sheet: how large one picture is, how many there are to half a turn, and how many rows. */
export const CELL = 88, TURNS = 16, KINDS = 5;
/** Its last row is the heart. The picture of a button that lies on the water. */
const HEART = KINDS - 1, LIES = 10;

export type Pay = { readonly gold: number; readonly health: number };
type Spot = { readonly x: number; readonly y: number };
/** One thrown: which button, where it falls from where it leaves, how high it goes, how long it is in the air, how long after the first it leaves, and over how many pictures it turns. All in `u`, a px of a window 934 high. */
export type Throw = { readonly kind: number; readonly dx: number; readonly dy: number; readonly up: number; readonly ms: number; readonly after: number; readonly turns: number };

/** 0 to 1, the same for the same `n`. */
const some = (n: number): number => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };

/** How `n` buttons are thrown, no two alike and no throw like the last: `nth` is how many there have been. */
export function thrown(n: number, nth: number): readonly Throw[] {
  const first = Math.floor(some(nth * 7.3) * HEART), lean = some(nth * 3.1) < 0.5 ? -1 : 1;
  return Array.from({ length: n }, (_, i) => {
    const a = some(nth * 31 + i * 5.7), b = some(nth * 17 + i * 9.1), c = some(nth * 13 + i * 3.3), wide = n === 1 ? lean * 0.35 : (2 * i) / (n - 1) - 1;
    return { kind: (first + i) % HEART, dx: wide * (70 + 26 * n) + (a - 0.5) * 44, dy: 46 + 52 * b + (i % 2) * 34, up: 150 + 95 * c, ms: 620 + 190 * c, after: i * 46 + a * 50, turns: TURNS * (2 + Math.floor(3 * b)) };
  });
}

/** How wide one is on the water, in `u`, and at least, in px; and in the purse. */
const WIDE = 58, WIDE_LEAST = 30, KEPT = 0.42;
/** One hop, how long after one another they leave, and the least time one lies on the water before it does. In ms at the plain speed. */
const HOP_MS = 560, NEXT_MS = 95, LIES_MS = 200;
/** How long nobody comes for them before they sink. */
const WAITS_MS = 6000;
const READ_MS = 900;

type Piece = { readonly el: HTMLElement; readonly lift: HTMLElement; readonly face: HTMLElement; readonly at: Spot; readonly size: number; readonly kind: number; readonly lands: number; /** What it does on the water. */ readonly bobs: Animation[] };
/** What lies on the water now, and what it is of. */
let adrift: { readonly paid: Pay; readonly home: HTMLElement; readonly u: number; readonly pieces: readonly Piece[]; readonly sinks: ReturnType<typeof setTimeout> } | null = null;
let throws = 0;
/** Where the light in Pip's hand is, in the window. */
let lamp: (() => Spot | null) | null = null;
export const lampSays = (at: (() => Spot | null) | null): void => { lamp = at; };

/** The sheet is asked for while a fight is on. */
let sheet: HTMLImageElement | null = null;
export function fetchSpoils(): void {
  if (sheet !== null || typeof Image === "undefined") return;
  sheet = new Image();
  sheet.src = SHEET;
}

const kOf = (el: HTMLElement): number => (el.offsetWidth === 0 ? 1 : el.getBoundingClientRect().width / el.offsetWidth);
/** A spot of the window in the px of `home`. */
const within = (home: HTMLElement, { x, y }: Spot): Spot => { const r = home.getBoundingClientRect(), k = kOf(home); return { x: (x - r.left) / k, y: (y - r.top) / k }; };
const unitOf = (home: HTMLElement): number => Math.max(0.42, Math.min(home.offsetWidth / 1728, home.offsetHeight / 934));
const go = ({ x, y }: Spot): string => `${x.toFixed(1)}px ${y.toFixed(1)}px`;

function made(home: HTMLElement, kind: number, size: number, at: Spot): Omit<Piece, "lands" | "bobs" | "at"> {
  const el = document.createElement("div"), lift = document.createElement("div"), face = document.createElement("i");
  el.className = "spoil";
  el.setAttribute("aria-hidden", "true");
  el.style.translate = go(at);
  Object.assign(face.style, { width: `${size}px`, height: `${size}px`, margin: `${-size / 2}px`, backgroundImage: `url("${SHEET}")`, backgroundSize: `${TURNS * size}px ${KINDS * size}px`, backgroundPositionY: `${-kind * size}px` });
  lift.append(face);
  el.append(lift);
  home.append(el);
  return { el, lift, face, size, kind };
}

/** Up and down again: `up` px over the higher end of its way. */
const arc = (up: number): Keyframe[] => [{ translate: "0 0", easing: "cubic-bezier(0.17, 0.6, 0.45, 1)" }, { translate: `0 ${-up}px`, offset: 0.44, easing: "cubic-bezier(0.55, 0, 0.83, 0.5)" }, { translate: "0 0" }];
/** It turns through `n` pictures, to the picture `last`. */
const tumbles = ({ face, size }: Pick<Piece, "face" | "size">, last: number, n: number, times: KeyframeAnimationOptions): Animation =>
  face.animate([{ backgroundPositionX: `${-(last - n) * size}px` }, { backgroundPositionX: `${-last * size}px` }], { ...times, easing: `steps(${n})`, fill: "both" });

/** What fell on the water: a ring goes out from it. */
function rings(home: HTMLElement, at: Spot, size: number, pace: number): void {
  for (const [after, far] of [[0, 2.1], [130, 3.1]] as const) {
    const ring = document.createElement("i");
    ring.className = "spoil-ring";
    ring.setAttribute("aria-hidden", "true");
    Object.assign(ring.style, { width: `${size}px`, height: `${size * 0.32}px`, translate: go({ x: at.x - size / 2, y: at.y - size * 0.1 }) });
    home.append(ring);
    void ring.animate([{ scale: 0.4, opacity: 0 }, { scale: 0.9, opacity: 0.85, offset: 0.14 }, { scale: far, opacity: 0 }], { duration: 900 * pace, delay: after * pace, easing: "cubic-bezier(0.2, 0.6, 0.4, 1)", fill: "both" }).finished.then(() => ring.remove(), () => ring.remove());
  }
}

/** Nobody came for them: they sink. */
function sink(all: readonly Piece[]): void {
  for (const { el, lift } of all) void lift.animate([{ translate: "0 0", opacity: 1 }, { translate: "0 14px", opacity: 0 }], { duration: 420, easing: "ease-in", fill: "forwards" }).finished.then(() => el.remove(), () => el.remove());
}
/** The water is as it was. */
export function clearSpoils(): void {
  if (adrift === null) return;
  clearTimeout(adrift.sinks);
  sink(adrift.pieces);
  adrift = null;
}

/** The last foe goes down at `from`, in the window, `after` ms from now: what it had is thrown up out of the water. */
export function throwSpoils(paid: Pay, from: Spot, page: Element | null, after: number, pace: number): void {
  clearSpoils();
  const home = page?.parentElement;
  if (pace === 0 || paid.gold <= 0 || home == null || typeof home.animate !== "function") return;
  const u = unitOf(home), start = within(home, from), now = performance.now(), size = Math.max(WIDE_LEAST, WIDE * u), w = home.offsetWidth, h = home.offsetHeight;
  const pieces = thrown(paid.gold, ++throws).map((t): Piece => {
    const at = { x: Math.min(w - size, Math.max(size, start.x + t.dx * u)), y: Math.min(h * 0.74, start.y + t.dy * u) }, times = { duration: t.ms * pace, delay: after + t.after * pace }, bobs: Animation[] = [];
    const one = made(home, t.kind, size, at);
    one.el.animate([{ translate: go(start), scale: 0.62, opacity: 0 }, { opacity: 1, offset: 0.05 }, { translate: go(at), scale: 1, opacity: 1 }], { ...times, fill: "backwards" });
    tumbles(one, LIES, t.turns, times);
    void one.lift.animate(arc(t.up * u), times).finished.then(() => {
      if (!one.el.isConnected) return;
      rings(home, at, size, pace);
      play("gold.lands", { rate: 0.9 + 0.09 * t.kind, gain: -1.5 });
      one.el.dataset["floats"] = "";
      // It goes under a little, comes up, and rides the water in its own time.
      bobs.push(one.lift.animate([{ translate: "0 0" }, { translate: `0 ${7 * u}px`, offset: 0.3 }, { translate: `0 ${-3 * u}px`, offset: 0.7 }, { translate: "0 0" }], { duration: 620 * pace, easing: "ease-in-out" }));
      bobs.push(one.lift.animate([{ translate: "0 0", rotate: "0deg" }, { translate: `0 ${3.5 * u}px`, rotate: `${t.dx < 0 ? 5 : -5}deg` }], { duration: (1150 + 60 * t.kind) * pace, delay: 620 * pace, direction: "alternate", iterations: Infinity, easing: "ease-in-out" }));
    }, () => {});
    return { ...one, at, lands: now + times.delay + times.duration, bobs };
  });
  const last = Math.max(...pieces.map((p) => p.lands)) - now;
  adrift = { paid, home, u, pieces, sinks: setTimeout(clearSpoils, last + WAITS_MS) };
}

/** Whether what the fight paid lies on the water, for the page that comes to gather. */
export const spoilsLie = (paid: Pay | null): boolean => paid !== null && adrift !== null && adrift.paid.gold === paid.gold && adrift.home.isConnected;

/** How much of `n` each of so many brings. */
export const shared = (n: number, among: number): readonly number[] => Array.from({ length: among }, (_, i) => Math.round((n * (i + 1)) / among) - Math.round((n * i) / among));

/** Its sum, over where it is kept, counted as they come. */
function says(home: HTMLElement, at: Spot, u: number, pace: number): { more(n: number): void; done(): void } {
  const el = document.createElement("b");
  let sum = 0;
  el.className = "spoil-sum";
  el.setAttribute("aria-hidden", "true");
  el.style.translate = go({ x: at.x, y: at.y - 40 * u });
  return {
    more(n) {
      sum += n;
      el.textContent = `+${sum}`;
      if (!el.isConnected) home.append(el);
      el.animate([{ scale: 1.35 }, { scale: 1 }], { duration: 220 * pace, easing: "ease-out" });
    },
    done() { void el.animate([{ opacity: 1 }, { opacity: 1, offset: 0.68 }, { opacity: 0, translate: go({ x: at.x, y: at.y - 58 * u }) }], { duration: READ_MS * 1.5 * pace, fill: "forwards" }).finished.then(() => el.remove(), () => el.remove()); },
  };
}

/** From where they are to what counts them, one after another. */
function hops(home: HTMLElement, of: Sum, was: number, each: readonly number[], pieces: readonly { readonly piece: Pick<Piece, "el" | "lift" | "face" | "size" | "kind">; readonly from: Spot; readonly sets: () => void; readonly after: number }[], to: Element, u: number, pace: number): void {
  const lands = holds(of, was), r = to.getBoundingClientRect(), end = within(home, { x: r.left + r.width / 2, y: r.top + r.height / 2 }), sum = says(home, end, u, pace);
  let left = pieces.length;
  pieces.forEach(({ piece, from, sets, after }, i) => {
    const heart = piece.kind === HEART, times = { duration: HOP_MS * pace * (0.94 + 0.12 * some(i + 3)), delay: after };
    setTimeout(sets, after);
    piece.el.animate([{ translate: go(from), scale: heart ? 0.3 : 1 }, { scale: heart ? 0.9 : 1.12, offset: 0.4 }, { translate: go(end), scale: KEPT }], { ...times, easing: "cubic-bezier(0.35, 0, 0.6, 1)", fill: "both" });
    piece.lift.animate(arc((90 + 50 * some(i * 2.9)) * u), times);
    tumbles(piece, heart ? TURNS : LIES + TURNS * 2, heart ? TURNS : TURNS * 2 - 4, times);
    setTimeout(() => {
      piece.el.remove();
      const n = each[i]!;
      left--;
      if (left === 0) lands(); else lands(n);
      sum.more(n);
      if (left === 0) sum.done();
      play(heart ? "heart.one" : "gold.one", { rate: 0.88 + 0.32 * some(i * 1.7 + piece.kind), gain: left === 0 ? 1 : -1.5 });
      bump(to, pace);
    }, after + times.duration);
  });
}

const HEARTS = 7;
/** The page after the fight has come: what lies on the water goes to the boat, and health with it. `had`: what the run had of each before. `line`: the health is from Pip's line of lights, not from his lantern. */
export function gatherSpoils(paid: Pay, had: Pay, health: string, line: boolean, pace: number): void {
  if (adrift === null) return;
  const { home, u, pieces, sinks } = adrift, now = performance.now(), soon = 260 * pace, wide = Math.max(WIDE_LEAST, WIDE * u) * 0.8;
  clearTimeout(sinks);
  adrift = null;
  const purse = document.querySelector('[data-value-of="gold"]'), heart = document.querySelector(`[data-value-of="${health}"]`), ready = Math.max(soon, ...pieces.map((p) => p.lands - now + LIES_MS * pace));
  if (purse === null) sink(pieces);
  else hops(home, "gold", had.gold, shared(paid.gold, pieces.length), pieces.map((piece, i) => ({ piece, from: piece.at, after: ready + i * NEXT_MS * pace, sets: () => { delete piece.el.dataset["floats"]; for (const b of piece.bobs) b.cancel(); rings(home, piece.at, piece.size * 0.8, pace); } })), purse, u, pace);
  if (paid.health <= 0 || heart === null) return;
  const string = line ? document.querySelector('[data-region="run-bar"] [data-region="relics"]')?.getBoundingClientRect() : undefined, many = Math.min(HEARTS, paid.health);
  const out = string !== undefined ? { x: string.left + string.width / 2, y: string.bottom } : lamp?.() ?? null;
  if (out === null) return;
  const from = within(home, out), begins = purse === null ? soon : soon + 80 * pace;
  hops(home, "health", had.health, shared(paid.health, many), Array.from({ length: many }, (_, i) => {
    const at = { x: from.x + (some(i * 4.1) - 0.5) * 30 * u, y: from.y }, piece = made(home, HEART, wide, at), after = begins + i * NEXT_MS * 1.2 * pace;
    piece.el.animate([{ opacity: 0 }, { opacity: 0 }], { duration: after });
    return { piece, from: at, after, sets: () => {} };
  }), heart, u, pace);
}
