// The numbers of a fight in the title's blocks (2026-12-23, as asked: "The title's blocks as digits, over the wound: 28 px
// for 5, 50 for 18, 80 for 30. Down in 100 ms, stands 800; the next stands beside it"): a blow of 2 and one of 30 were
// equally small, at the feet, and gone after 400 ms. The shell says when one lands and how much (stage/fx/numbers.ts); this
// says how large it is, where it stands, and draws it. Beside the first the next stands while that is over the same body, else
// above it (2026-12-24, `standsOn`). A number never covers a plate, an intent or a card's words: where it
// would, it stands higher.

import { memo, useLayoutEffect, useRef } from "react";
import type { NumberDrawn, NumberLook, NumberOf, NumberSaid, NumberStands } from "../../../packages/shell/src/stage/fx/numbers.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { placeIn } from "../../../packages/shell/src/stage/fx/fx.ts";
import { usePace } from "./lively.ts";
import { HERO, HERO_OUT } from "./shape.tsx";
import { INK } from "./skin.tsx";
import { THROUGH } from "./skin/struck.ts";

/** How tall a wound's digits stand by what it takes, px in a window of 1728 by 934 (2026-12-23, as asked); as a share of Wren's height anywhere else. */
const TALL = [[1, 22], [5, 28], [18, 50], [30, 80], [80, 110]] as const;
/** Wren's height in that window, px. */
const WREN = 284;
/** No digit is smaller than this, in design px: on a phone the small ones come nearer to the large. */
const LEAST = 14;
/** What Guard or a heal gives is no blow: as tall as a small one at most. */
const GAINED = 34;

/** It comes down, stands, and goes, ms at Normal (2026-12-23, as asked: "Down in 100 ms, stands 800"). */
export const NUMBER_MS = { down: 100, stands: 800, goes: 120 } as const;
/** As the next blow's number comes down over it, one steps back: so much of its size, and no smaller than the smallest. Two of one size side by side read as one number, "-144-240" (seen on film, 2026-12-24). */
const BACK = { to: 0.7, ms: 90 } as const;
/** So much of the size of digits `tall` px tall. */
const steppedTo = (tall: number): number => Math.min(1, Math.max(BACK.to, LEAST / tall));

/** How tall the digits of `n` stand where Wren stands `wren` tall, in design px. */
export function digitsTall(of: NumberOf, n: number, wren: number): number {
  const i = Math.max(1, TALL.findIndex(([at]) => n <= at)), [[a, p], [b, q]] = n > TALL.at(-1)![0] ? [TALL.at(-1)!, TALL.at(-1)!] : [TALL[i - 1]!, TALL[i]!];
  const px = a === b ? p : p + ((q - p) * (Math.max(a, n) - a)) / (b - a), k = wren / WREN;
  const tall = (of === "guard" || of === "heal" ? Math.min(GAINED, px) : px) * k;
  return Math.max(tall, LEAST + 0.7 * (tall - TALL[0][1] * k));
}

// ---- its blocks ---------------------------------------------------------------------------------------------------

/** Each sign in blocks, five high. */
const SIGNS: Readonly<Record<string, readonly string[]>> = {
  "0": ["###", "#.#", "#.#", "#.#", "###"], "1": ["##.", ".#.", ".#.", ".#.", "###"], "2": ["###", "..#", "###", "#..", "###"],
  "3": ["###", "..#", ".##", "..#", "###"], "4": ["#.#", "#.#", "###", "..#", "..#"], "5": ["###", "#..", "###", "..#", "###"],
  "6": ["###", "#..", "###", "#.#", "###"], "7": ["###", "..#", "..#", "..#", "..#"], "8": ["###", "#.#", "###", "#.#", "###"],
  "9": ["###", "#.#", "###", "..#", "###"], "-": ["..", "..", "##", "..", ".."], "+": ["...", ".#.", "###", ".#.", "..."],
  // Guard's shield.
  s: ["#####", "#####", "#####", ".###.", "..#.."],
};
/** What stands round its blocks, in blocks: the dark edge, and the side under them. */
const EDGE = { x: 0.45, top: 0.45, under: 0.85 } as const;

/** What a number is written as: a blow's what it took, Guard's behind its shield, what is gained with its sign. */
export const signsOf = (of: NumberOf, n: number): string => (of === "hit" ? `-${n}` : of === "heal" ? `+${n}` : of === "blocked" ? `s-${n}` : `s+${n}`);

/** The blocks of a line of signs, a block's room between two. */
function blocksOf(signs: string): { readonly w: number; readonly at: readonly (readonly [number, number])[] } {
  const at: (readonly [number, number])[] = [];
  let x = 0;
  for (const s of signs) {
    const rows = SIGNS[s]!;
    rows.forEach((row, y) => [...row].forEach((c, i) => { if (c === "#") at.push([x + i, y]); }));
    x += rows[0]!.length + 1;
  }
  return { w: x - 1, at };
}

/** The box a number fills, its edge with it. */
export function numberSize(of: NumberOf, n: number, tall: number): { readonly w: number; readonly h: number } {
  const cell = tall / 5;
  return { w: (blocksOf(signsOf(of, n)).w + 2 * EDGE.x) * cell, h: (5 + EDGE.top + EDGE.under) * cell };
}

/** How tall the digits of a number are that fills a box `h` high; and where one stands once it has stepped back. */
const digitsIn = (h: number): number => h / (1 + (EDGE.top + EDGE.under) / 5);
const stepped = (r: Rect): Rect => { const k = steppedTo(digitsIn(r.h)); return { x: r.x + (r.w * (1 - k)) / 2, y: r.y + r.h * (1 - k), w: r.w * k, h: r.h * k }; };

/** Each kind's face, its lit top, the seam between two blocks and the side under them. */
const PAINT: Readonly<Record<"hit" | "guard" | "heal", readonly [face: string, top: string, seam: string, side: string]>> = {
  hit: [INK.paper, "#FFFFFF", "#B7CBD6", "#7F9AAE"], guard: [INK.guard, "#CFF3FF", "#58B2D3", "#2C7BA3"], heal: [INK.health, "#E0F7AC", "#83B63E", "#557F26"],
};
const DARK = "#0E2233";

const Blocks = memo(function Blocks(props: { readonly of: NumberOf; readonly n: number }) {
  const { w, at } = blocksOf(signsOf(props.of, props.n)), [face, top, seam, side] = PAINT[props.of === "blocked" ? "guard" : props.of];
  const has = new Set(at.map(([x, y]) => `${x},${y}`));
  const path = (of: readonly (readonly [number, number])[], tall = 1): string => of.map(([x, y]) => `M${x} ${y}h1v${tall}h-1z`).join("");
  const all = path(at);
  return (
    <svg viewBox={`${-EDGE.x} ${-EDGE.top} ${w + 2 * EDGE.x} ${5 + EDGE.top + EDGE.under}`} width="100%" height="100%" style={{ display: "block" }}>
      <g fill={DARK} stroke={DARK} strokeWidth={0.9} strokeLinejoin="round"><path d={all} /><path d={all} transform="translate(0 .4)" /></g>
      <path d={all} fill={side} transform="translate(0 .4)" />
      <path d={all} fill={face} stroke={seam} strokeWidth={0.1} />
      <path d={path(at.filter(([x, y]) => !has.has(`${x},${y - 1}`)), 0.24)} fill={top} />
    </svg>
  );
});

/** It comes down on the wound from over it, gives a little as it lands, stands, and goes. */
function Draw(props: NumberDrawn) {
  const { down, goes } = NUMBER_MS, f = Math.min(1, props.age / down), lands = props.age < down ? 0 : Math.max(0, 1 - (props.age - down) / 90), out = Math.min(1, Math.max(0, props.left / goes));
  const least = steppedTo(digitsIn(props.h)), back = props.next === undefined ? 1 : props.still ? least : 1 - (1 - least) * Math.min(1, props.next / BACK.ms);
  const drop = (1 - f * f) * props.h, wide = (1 + 0.7 * (1 - f) + 0.1 * lands) * back, high = (1 + 0.7 * (1 - f) - 0.16 * lands) * back;
  return (
    <div style={{ width: "100%", height: "100%", transformOrigin: "50% 100%", ...(props.still ? { transform: `scale(${back})` } : { opacity: out, transform: `translateY(${-drop * 0.6}px) scale(${wide}, ${high})` }) }}>
      <Blocks of={props.of} n={props.n} />
    </div>
  );
}

/** What a blow took of her on a page with no stage, as a fight says it and as large: `at` is its middle, in px of what it stands in. */
export function Wound(props: { readonly n: number; readonly at: { readonly x: number; readonly y: number }; readonly after: number }) {
  const pace = usePace(), ref = useRef<HTMLSpanElement>(null), { n, at, after } = props, size = numberSize("hit", n, digitsTall("hit", n, WREN));
  useLayoutEffect(() => {
    const el = ref.current, { down, stands, goes } = NUMBER_MS, all = down + stands + goes;
    if (el === null || typeof el.animate !== "function") return;
    const run = el.animate([{ opacity: 1, transform: `translateY(${-0.6 * size.h}px) scale(1.7)`, easing: "cubic-bezier(.4, 0, 1, 1)" }, { transform: "scale(1.1, .84)", offset: down / all }, { transform: "none", offset: (down + 90) / all }, { opacity: 1, transform: "none", offset: 1 - goes / all }, { opacity: 0, transform: "none" }], { duration: all * pace, delay: after * pace });
    return () => run.cancel();
  }, []);
  // Where nothing moves the bar says it.
  if (pace === 0) return null;
  return (
    <span ref={ref} aria-hidden="true" data-wound={n} style={{ position: "absolute", left: at.x - size.w / 2, top: at.y - size.h / 2, width: size.w, height: size.h, zIndex: 1, opacity: 0, transformOrigin: "50% 100%", pointerEvents: "none" }}>
      <Blocks of="hit" n={n} />
    </span>
  );
}

// ---- where it stands ----------------------------------------------------------------------------------------------

/** What a number keeps from another, and from what it must not cover, in design px. */
const GAP = { number: 12, page: 3 } as const;
const STEP = 6;
const meets = (a: Rect, b: Rect, gap: number): boolean => a.x < b.x + b.w + gap && b.x < a.x + a.w + gap && a.y < b.y + b.h + gap && b.y < a.y + a.h + gap;

/**
 * Where a number of `size` stands whose blow lands at `wound`, in `room`: over the wound, and higher where it would cover
 * something of the page (`keeps`); beside those that stand there (`taken`), no further to a side than `reach`.
 */
export function standsAt(size: { readonly w: number; readonly h: number }, wound: { readonly x: number; readonly y: number }, room: Rect, keeps: readonly Rect[], taken: readonly Rect[], reach: number): Rect {
  const left = (x: number): number => Math.max(room.x, Math.min(room.x + room.w - size.w, x)), x0 = left(wound.x - size.w / 2), y0 = Math.max(room.y, Math.min(room.y + room.h - size.h, wound.y - size.h / 2));
  const free = (r: Rect): boolean => !keeps.some((k) => meets(r, k, GAP.page)) && !taken.some((t) => meets(r, t, GAP.number));
  for (let y = y0; y >= room.y; y -= STEP) {
    const row = { x: x0, y, ...size };
    if (keeps.some((k) => meets(row, k, GAP.page))) continue;
    // Beside the ones in its way: the nearest place in this row, to the right where both are as near.
    const xs = [x0, ...taken.flatMap((t) => [t.x + t.w + GAP.number, t.x - GAP.number - size.w])].filter((x) => left(x) === x && Math.abs(x - x0) <= reach).sort((a, b) => Math.abs(a - x0) - Math.abs(b - x0) || b - a);
    const x = xs.find((x) => free({ ...row, x }));
    if (x !== undefined) return { ...row, x };
  }
  // Nowhere over it: the nearest free place in reach, or, with none, over the wound.
  let best: Rect | null = null, far = Infinity;
  for (let y = y0; y >= room.y; y -= STEP) for (let dx = -reach; dx <= reach; dx += STEP) {
    const r = { x: left(x0 + dx), y, ...size }, d = Math.hypot(r.x - x0, y0 - y);
    if (d < far && free(r)) [best, far] = [r, d];
  }
  return best ?? { x: x0, y: y0, ...size };
}

/** What no number covers: a plate and its marks, an intent, and a card's words. */
const KEEPS = "[data-plate-of], [data-marks-of], [data-intent-of], [data-peek], [data-card-uid]";
const seen = (what: string): readonly Rect[] => [...document.querySelectorAll(what)].flatMap((el) => placeIn(el) ?? []).filter((r) => r.w > 0 && r.h > 0);
const one = (what: string): Rect | null => seen(what)[0] ?? null;

/** Where a figure's body is: its own box, down to its plate (on a phone the box is a column with the plate in it). */
function bodyOf(who: string): Rect | null {
  const box = one(`[data-figure-tip="${CSS.escape(who)}"]`), plate = one(`[data-plate-of="${CSS.escape(who)}"]`);
  return box === null ? null : { ...box, h: Math.min(box.y + box.h, plate === null || plate.y <= box.y ? Infinity : plate.y) - box.y };
}

/**
 * Where a blow's number stands on a body whose wound is at `on`, `w` wide: over the wound, and the next one above it, or beside
 * it where that is over the body still (as asked, 2026-12-24). It went to the next free place: a -284 off the Gas Toad stood over Wren, and a -321 beside the King's house. With no room over
 * the first it takes its place (stage/fx/numbers.ts `NumberLook.place`). `taken` are the others' numbers, `own` those of the same body.
 */
export function standsOn(size: { readonly w: number; readonly h: number }, on: { readonly x: number; readonly y: number; readonly w: number }, room: Rect, keeps: readonly Rect[], taken: readonly Rect[], own: readonly Rect[]): Rect {
  const side = Math.max(0, (on.w - size.w) / 2), left = (x: number): number => Math.max(room.x, Math.min(room.x + room.w - size.w, x)), x0 = left(on.x - size.w / 2), y0 = Math.max(room.y, Math.min(room.y + room.h - size.h, on.y - size.h / 2));
  for (const others of [[...taken, ...own], taken]) for (let y = y0; y >= room.y; y -= STEP) {
    const xs = [x0, ...others.flatMap((t) => [t.x + t.w + GAP.number, t.x - GAP.number - size.w])].filter((x) => left(x) === x && Math.abs(x - x0) <= side).sort((a, b) => Math.abs(a - x0) - Math.abs(b - x0) || b - a);
    const x = xs.find((x) => !keeps.some((k) => meets({ x, y, ...size }, k, GAP.page)) && !others.some((t) => meets({ x, y, ...size }, t, GAP.number)));
    if (x !== undefined) return { x, y, ...size };
  }
  return { x: x0, y: y0, ...size };
}

/** How far down a body its wounds are, and how far to a side of one the next number of another kind may go, as shares of its height and of Wren's. */
const WOUND = 0.44, REACH = 0.9;
/** How far before the middle of a body its Guard holds, as a share of Wren's height. */
const BEFORE = 0.24;

function place(said: NumberSaid, taken: readonly NumberStands[]): Rect | null {
  // A blow that takes nothing shows no figure.
  if (said.n <= 0) return null;
  const wren = bodyOf(HERO), page = one('[data-region="app"]'), tall = wren?.h ?? WREN;
  // Out in her row she has no box there: her feet are where her number is born.
  const body = said.who === HERO_OUT ? null : said.who === HERO ? wren : bodyOf(said.who);
  const over = body === null ? { x: said.at.x, y: said.at.y - tall * (1 - WOUND) } : { x: body.x + body.w / 2, y: body.y + body.h * WOUND };
  // What Guard held is said before the body, where the blow met it.
  const size = numberSize(said.of, said.n, digitsTall(said.of, said.n, tall));
  // What Guard or a heal gives rises from the plate it is added to: she may be out in her row as it comes.
  const wound = said.of === "guard" || said.of === "heal" ? { x: said.at.x, y: said.at.y - size.h / 2 - GAP.page - 1 }
    : said.of === "blocked" ? { ...over, x: over.x + (said.who === HERO || said.who === HERO_OUT ? 1 : -1) * BEFORE * tall } : over;
  const room = page === null ? { x: 0, y: 0, w: 1440, h: 900 } : { x: 4, y: 40, w: page.w - 8, h: page.h - 44 };
  // As this one comes down, those of the blows before it on the same body step back, and so have those over another's. What Guard held keeps its size (stage/fx/FxLayer.tsx).
  const blow = said.of === "hit" || said.of === "blocked", mine = (t: NumberStands): boolean => blow && t.of === said.of && t.who === said.who;
  const stand = taken.map((t, i) => (t.of === "hit" && (mine(t) || taken.slice(i + 1).some((x) => x.of === "hit" && x.who === t.who)) ? { ...stepped(t), who: t.who, of: t.of } : t));
  if (blow) return standsOn(size, { ...wound, w: body?.w ?? wren?.w ?? tall / 2 }, room, seen(KEEPS), stand.filter((t) => !mine(t)), stand.filter(mine));
  return standsAt(size, wound, room, seen(KEEPS), stand, Math.max(tall * REACH, 2.2 * size.w));
}

export const numbers: NumberLook = { stands: NUMBER_MS.down + NUMBER_MS.stands + NUMBER_MS.goes, then: THROUGH, place, Draw };
