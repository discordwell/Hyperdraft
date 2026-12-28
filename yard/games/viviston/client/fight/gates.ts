// Absolute is a wall of pale stone, forty kilometres long: it goes on beyond the page on both sides, and the warships before it are specks
// (asked for so by the lead, 2026-12-24). It is the list of the sunk: each sign in its lines is a ship. In it runs one long course, and in that stand its shutters, each a block of the same stone
// with a low gate in it that four thick slabs shut. Open, the slabs stand edge-on, and a hard white light falls out between them on to
// the bay that is struck from there. A hand on it presses them shut. The one that is brought round comes along the course from beyond the page.
// It breaks as it is painted broken (stone.ts): one piece after another, and last the one with the last light in it. The stage says when, and where her back is.

import { inked } from "../../look/dress.ts";
import { InkGates } from "../ink/gates.ts";
import { SEATS } from "../ink/walls.ts";
import type { Painting } from "../../look/softly.ts";
import { type herBack, picture } from "../../look/art.ts";
import type { Spot } from "./arms-types.ts";
import type { Page } from "./niches.ts";
import type { Pieces } from "../../fight/types.ts";
import type { Fight, Foe } from "./seam.ts";
import { drifts, ease, type P, path, share, slabs, tears } from "./stone.ts";
import type { Doing } from "./strikes.ts";

export const HAS_GATES = "everythingInItsPlace", GATE = "station";
export const gated = (v: Fight): boolean => v.foes.some((f) => f.kind === HAS_GATES);

/** In pixels of a page 1728 wide, x from the middle of the page and y from the upper edge of its picture. Its cracks run over `w` from `from` on, and beyond that again, mirrored. `up`: so much of it is over the lower edge of the bar. */
export const WALL = { from: -508, w: 1200, h: 378, up: 30, /** The course its shutters stand in. */ course: [112, 287], /** Under this it is its underside. */ foot: 348 } as const;
/** Its picture, whole and broken (`look/draw/absolute-wall.mjs`): so long, and from there; beyond that it is laid again, mirrored. */
const PAINTED = { from: -960, w: 1920 } as const;
/** A shutter: a block so large, its middle at `y`; the opening in the middle of it, the slabs that shut that and how thick they are; how large the board takes it for; and where the first stands, how far the next is from it, and where one waits that is still to come. */
export const BLOCK = { w: 166, h: 96, y: 193, open: { w: 142, h: 64 }, slabs: 4, thick: 14, r: 62, first: -203, next: 199, waits: 930 } as const;
/** Where its own number stands and hands take hold of the wall itself. */
const HULL = { x: -545, y: 168, r: 104 } as const;
/** Around these it breaks, as shares of its picture, into few large blocks (asked for so by the lead, 2026-12-24): no line between two of them runs through a block. */
export const SEEDS: readonly P[] = ([
  [205, 196], [603, 204], [1001, 198],
  [229, 2], [627, 2], [979, 0],
  [177, 374], [623, 372], [1025, 374],
] as const).map(([x, y]) => [x / WALL.w, y / WALL.h]);

/** Seconds: slabs turn; one comes along the course. */
const TURNS = 0.38;
/** How far a slab has turned about its middle as it is wide open, and as it is painted half open, in radians: with other angles those pictures no longer fit. */
const TURNED = { open: 1.5, half: 1.05 } as const;
/** How far the slabs of the one that opens next are turned already. */
const AJAR = 0.2;
/** It breaks: the lines run through it, then a piece goes with every stave that is heard (`hull.court` in client/sound/them.ts), so many of them; and with the last tick the last light is out, and its piece goes too. */
const END = { cracks: 0.05, first: 0.42, next: 0.22, staves: 8, dark: 3.0, last: 3.12, seen: 2.6 } as const;
/** Half gone, one line runs down through it, in so many seconds. The crack runs through the list, through its lines of ships, and as it breaks so do all the others: that stays through every later change of this wall, and so does the one place in the list that is still blank, in her outline (asked for so, 2026-12-24). */
const SPLITS = 0.7;
/** On Hard its upper course is the pieces it breaks in, and its lit ledge goes with them: so many blocks across the page, from the one over its number on. The one at stake is lit all round; and once a turn has taken one all of the wall but its shutters is dark until that turn ends (asked for so, 2026-12-24). `side`: so much is seen of the left side of one beside a gap. */
const TOP = { foot: 112, side: 13, low: 30, gold: "255,214,138", shut: 0.5, shuts: 0.35, falls: 1.6 } as const;
/** The underside of a shutter that stands out of the wall is so high. */
const UNDER = 12;
/** Light comes out between the slabs of an open one, from here to there, as shares of its opening. */
const SLITS: readonly P[] = Array.from({ length: BLOCK.slabs + 1 }, (_, i) => { const half = BLOCK.thick / 2 / BLOCK.open.w; return [i === 0 ? 0 : (i - 0.5) / BLOCK.slabs + half, i === BLOCK.slabs ? 1 : (i + 0.5) / BLOCK.slabs - half] as const; });
const DARK = "#0a0410", LIGHT = "244,248,255";

/** In the ink dress each of the five has a place and a size of its own (client/ink/walls.ts). */
const seatX = (slot: number): number => (inked ? SEATS[Math.max(0, Math.min(4, slot - 1))]!.x : BLOCK.first + BLOCK.next * (slot - 1)), seatY = (slot: number): number => (inked ? SEATS[Math.max(0, Math.min(4, slot - 1))]!.y : BLOCK.y), large = (f: Foe): number => (inked ? SEATS[Math.max(0, Math.min(4, f.slot - 1))]!.k : 1), HALF_OF = inked ? { w: 1.1 * SEATS[2]!.wide, h: SEATS[2]!.high } : { w: BLOCK.w / 2, h: BLOCK.h / 2 }, OPEN = inked ? { w: 2.3 * SEATS[2]!.wide, h: 2 * SEATS[2]!.high } : BLOCK.open;
export const wallAt = ({ w, bar, k }: Page, x: number, y: number): Spot => ({ x: w / 2 + x * k, y: bar + (y - WALL.up) * k });
/** Down to here it is behind whatever is before it. */
export const footOf = (page: Page): number => wallAt(page, 0, WALL.h).y;
/** How large the board takes the wall itself for, and one of its shutters. */
export const gateSize = (f: Foe, k: number): number => (f.kind === GATE ? BLOCK.r * large(f) : HULL.r) * k;
/** How far a place of the page is from what is seen of it, its middle at `mid`; not above nought: on it. The wall goes on beyond the page on both sides (asked for so, 2026-12-24). */
export const offStone = (f: Foe, at: Spot, mid: Spot, page: Page): number => (f.kind === GATE ? Math.hypot(Math.max(0, Math.abs(at.x - mid.x) - HALF_OF.w * page.k), Math.max(0, Math.abs(at.y - mid.y) - HALF_OF.h * page.k)) : /* it goes on beyond the page, but nobody points at it there */ Math.max(at.y - footOf(page), -at.y, -at.x, at.x - page.w));
/** Where it has its place; null: it is no part of the wall. */
export const seatIn = (f: Foe, page: Page): Spot | null => (f.kind === HAS_GATES ? wallAt(page, HULL.x, HULL.y) : f.kind === GATE ? wallAt(page, seatX(f.slot), seatY(f.slot)) : null);
/** Over the opening, on the course above it: there its hull stands, clear of the light and of the hands; the wall has its own in its middle. */
export const numberOn = (f: Foe, at: Spot, k: number): Spot => (f.kind === GATE ? { x: at.x, y: at.y - 125 * large(f) * k } : at);
/** The number of the lit block has the colour of its edge: shutters have their numbers close to both sides of it. */
export const ON_BLOCK = `rgb(${TOP.gold})`;
/** So far to both sides of the middle of a shutter goes what is said of its hull, with what this turn leaves of it, and so wide is the great number of the wall; on a phone what is written is larger beside the stone. */
const SAID = { desk: { from: 46, to: 98, big: 82 }, phone: { from: 44, to: 106, big: 66 } } as const;
/** On Hard the number of the piece at stake stands on that block, at its left end; where the number of a shutter is over that, at the place of the block that has the most room (asked for so, 2026-12-24). `how`: how large it can be there, 1 as large as it is on Regular. Once the piece is gone it is where that was. */
export function numberOnPiece(v: Fight, { many, gone, left }: Pieces, page: Page, phone: boolean): Spot & { readonly how: number } {
  const half = page.w / 2 / page.k, [from, to] = lengthOf(left > 0 ? gone : gone - 1, many, half), said = SAID[phone ? "phone" : "desk"], over = v.foes.filter((f) => f.kind === GATE).map((f) => seatX(f.slot)).toSorted((p, q) => p - q), wide = ([at, end]: readonly [number, number]): number => Math.min(said.big, end - at);
  /* in ink there is only wall so far to both sides */ const ends = inked ? 650 : Infinity, free = [-Infinity, ...over].map((x, i) => [Math.max(from + 10, x + said.to, -ends), Math.min(to, (over[i] ?? Infinity) - said.from, ends)] as const), best = free.reduce((had, x) => (wide(x) > wide(had) ? x : had));
  return { ...wallAt(page, best[0] + wide(best) / 2, 64), how: wide(best) / said.big };
}
/** From where to where on the wall one of its `many` pieces goes, `half` the breadth of the page. */
const lengthOf = (col: number, many: number, half: number): readonly [number, number] => { const one = (2 * half) / many; return [col * one - half, (col + 1) * one - half]; };
/** The i-th of `n` hands that hold it, `size` half the breadth of a palm, `long` how far before its heel the part is that it works with: they come from below and lie flat on the slabs, or on the wall under its number, side by side (asked for so by the lead, 2026-12-24). From its middle, as `grasp.ts` says it. */
export function laidOn(f: Foe, i: number, n: number, size: number, k: number, long: number | null): { readonly at: Spot; readonly turn: number; readonly palm: number; readonly number: number; readonly thick: number; readonly under: boolean; readonly slim: boolean } {
  const wide = f.kind === GATE ? OPEN.w * k : 2 * HULL.r * k, step = n < 2 ? 0 : Math.min(3.4 * size, (wide - 1.6 * size) / (n - 1)), /* the tips of the longest fingers */ tips = f.kind === GATE ? (inked ? 10 - 0.3 * OPEN.h : 6 - BLOCK.open.h / 2) * k : 46 * k, far = 2.6 * size + (long === null ? 0 : Math.max(0, long - 1) * size);
  return { at: { x: (i - (n - 1) / 2) * step, y: tips + size }, turn: Math.PI / 2, palm: far, number: far + 1.3 * size, thick: 0.1 * size, under: false, slim: false };
}
/** From there one comes that is brought round. */
export const comesFrom = (page: Page, f: Foe): Spot => (inked ? seatIn(f, page)! : { x: page.w + BLOCK.w * page.k, y: wallAt(page, 0, BLOCK.y).y });
/** Whoever draws the wall: in ink another one (client/ink/gates.ts). */
export type Walls = Pick<Gates, "draw" | "breaks"> & { rams(g: CanvasRenderingContext2D, page: Page, all: readonly (Doing & { readonly id: string })[], v?: Fight): void };
export const gatesOf = (): Walls => (inked ? new InkGates() : new Gates());

const strikes = (f: Foe): boolean => f.acts.some((a) => a.t === "shot" && (a.in ?? 0) <= 0), soon = (f: Foe): boolean => f.acts.some((a) => a.t === "load" || a.t === "shot");
/** The light of an open one: where it falls, and how plainly it is seen. */
/** One of them as it is drawn: from the lower edge of its opening to `x` on her back, `wide` to each side. */
type Fall = { readonly top: Spot; readonly x: number; readonly wide: number; readonly low: (x: number) => number; readonly flat: boolean; /** All of it. */ readonly rim: Path2D; readonly light: number; /** Where in the opening its figure stands. */ readonly who: number; readonly behind: number };
export type Beam = { readonly id: string; readonly to: Spot; /** The bay it strikes, its middle and how wide it is. */ readonly bay: { readonly x: number; readonly wide: number }; readonly dim: number };
type Gate = { x: number; open: number; lit: boolean; seen: number; /** It has been taken out of the wall. */ out: boolean; /** How far it stands out of the wall as it is slid along it, 0 to 1. */ proud: number };

/** A piece of it as it breaks: its outlines, one in the picture and one in what is laid beside that; its middle on the page; and when it goes. */
type Piece = { readonly lines: readonly (readonly P[])[]; readonly mid: P };
const PIECES: readonly Piece[] = (() => {
  const all = slabs([0, WALL.w], WALL.h, SEEDS), /* mirrored it runs the same way round, or where two of them overlap there is a hole */ over = (line: readonly P[], tile: number): P[] => { const all = line.map(([x, y]): P => [WALL.from + (tile === 0 ? x : tile < 0 ? -x : 2 * WALL.w - x), y]); return tile === 0 ? all : all.reverse(); };
  return all.flatMap(({ line, mid }): Piece[] => {
    const xs = line.map(([x]) => x), ends = [Math.min(...xs) <= 0 ? -1 : 0, Math.max(...xs) >= WALL.w ? 1 : 0].filter((q) => q !== 0), at = (tile: number): P => over([mid], tile)[0]!;
    return [{ lines: [0, ...ends].map((q) => over(line, q)), mid: at(0) }, ...[-1, 1].filter((q) => !ends.includes(q)).map((q) => ({ lines: [over(line, q)], mid: at(q) }))];
  });
})();
/** The line that runs through it when it is half gone: from its upper edge to its lower one, the shortest way between its blocks. */
export const HALF: readonly P[] = (() => {
  const name = ([x, y]: P): string => `${Math.round(x)}:${Math.round(y)}`, beside = new Map<string, { readonly at: P; readonly to: Set<string> }>(), inside = ([x]: P): boolean => x > 0 && x < WALL.w;
  for (const { line } of slabs([0, WALL.w], WALL.h, SEEDS)) line.forEach((p, i) => { const q = line[(i + 1) % line.length]!; if (!inside(p) || !inside(q) || Math.max(p[1], q[1]) < 0 || Math.min(p[1], q[1]) > WALL.h) return; for (const [u, v] of [[p, q], [q, p]] as const) { const had = beside.get(name(u)) ?? { at: u, to: new Set<string>() }; had.to.add(name(v)); beside.set(name(u), had); } });
  let ways = [...beside.values()].filter(({ at }) => at[1] < 0).toSorted((p, q) => p.at[0] - q.at[0]).slice(0, 1).map(({ at }) => [name(at)]); const met = new Set(ways.flat());
  while (ways.length > 0) { const done = ways.find((way) => beside.get(way.at(-1)!)!.at[1] > WALL.h); if (done !== undefined) return done.map((key): P => { const [x, y] = beside.get(key)!.at; return [x + WALL.from, y]; }); ways = ways.flatMap((way) => [...beside.get(way.at(-1)!)!.to].filter((key) => !met.has(key)).map((key) => { met.add(key); return [...way, key]; })); }
  return [];
})();

/** What the board says of it for one picture. */
export type Shown = {
  /** It has come. */ readonly there: boolean; readonly alpha: number; readonly at: (id: string) => Spot; readonly caught: (f: Foe) => boolean; /** What it is built of on Hard; null: it goes as a whole. */ readonly pieces: Pieces | null; /** Its post is out between its slabs. */ readonly rams: (f: Foe) => boolean; /** One of its shutters has been taken out of it. */ readonly out: (f: Foe) => boolean; readonly beams: readonly Beam[];
  /** Shaken by a blow. */ readonly jolt: Spot; /** It blocks for her: one block of it hangs down as far as there. */ readonly hangs: Spot | null; /** The line of her back. */ readonly back: (x: number) => number | null; /** All of her: the wall is seen beside her, and under her flukes too. */ readonly her: ReturnType<typeof herBack.outline>;
};
/** Those the stone still has as it breaks: along a crack it is gone with what was in it. */
const spared = (() => { let had: typeof WINDOWS | null = null; return (): typeof WINDOWS => (had ??= WINDOWS.filter(({ x, y }) => PIECES.every(({ lines }) => lines.every((line) => line.every(([ax, ay], i) => { const [bx, by] = line[(i + 1) % line.length]!, dx = bx - ax, dy = by - ay, u = share(((x - ax) * dx + (y + 2 - ay) * dy) / (dx * dx + dy * dy || 1)); return Math.hypot(x - ax - u * dx, y + 2 - ay - u * dy) > 17; }))))); })();
/** Somebody stands behind each shutter and looks down at her, by where it stands: at which gap between its slabs, how tall, how the head is held. Never a face, and none of them ever moves (asked for so, 2026-12-24). */
const WHO = [{ x: 0.5, tall: 1, lean: -1.6 }, { x: -35.5, tall: 0.94, lean: 1.4 }, { x: 35.5, tall: 1.04, lean: -1 }, { x: -1, tall: 0.9, lean: 1.8 }, { x: 35, tall: 0.98, lean: 0.6 }] as const;
const whoAt = (x: number): (typeof WHO)[number] => WHO[Math.max(0, Math.min(4, Math.round((x - BLOCK.first) / BLOCK.next)))]!;
/** People live in it: small windows along its dark ledge, in groups, uneven, some of them dark. `till`: it is lit while so many quarters of the hull are left, or have been begun; 0, never (asked for so, 2026-12-24). */
const WINDOWS: readonly { readonly x: number; readonly y: number; readonly h: number; readonly bright: number; readonly till: number }[] = (() => {
  let seed = 11, run = 0, lit = 0; const next = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, all: { x: number; y: number; h: number; bright: number; till: number }[] = [];
  for (let at = 6 + PAINTED.from; at < PAINTED.from + PAINTED.w - 6; at += 5.2) {
    if (run-- <= 0) { run = 3 + Math.floor(16 * next()); lit = next() < 0.2 ? 0 : 0.5 + 0.5 * next(); } const x = at + 0.8 * (next() - 0.5);
    /* there the strength of a shutter stands */ if ([0, 1, 2, 3, 4].some((i) => Math.abs(x - BLOCK.first - BLOCK.next * i) < 30)) continue;
    for (const [y, h, share] of [[102.4, 3.8, 1], [108, 3.2, 0.5]] as const) all.push({ x, y, h, bright: 0.6 + 0.4 * next(), till: next() < lit * share ? 1 + Math.floor(4 * next() ** 1.3) : 0 });
  }
  return all;
})();
export class Gates {
  private readonly art = new Map<string, Painting>(); private readonly at = new Map<string, Gate>(); /** Where a shutter was broken out of it, by its slot, and when. */ private readonly gaps = new Map<number, number>(); private readonly kept = new Map<string, HTMLCanvasElement>(); private readonly sheet = document.createElement("canvas"); private size = "";
  /** So many quarters of its hull are left, or begun: so many of its windows are lit. */ private lit = 4;
  /** Of its pieces so many are gone, how dark it is since one went in this turn, and those that fall just now. */ private built = { many: 0, gone: 0 }; private shut = { how: 0, at: 0 }; private falls: { readonly i: number; readonly t: number }[] = [];
  /** When it was half gone, and when it broke, with the shutters as they stood then. */ private half: number | null = null; private ended: { readonly t: number; readonly gates: readonly Gate[]; readonly last: Gate } | null = null;
  constructor() { for (const name of ["absolute-wall", "absolute-gate", "absolute-gate-half", "absolute-gate-open", "absolute-gate-comes", "absolute-gate-gone", "absolute-wall-broken", "absolute-speck"]) void picture(name).then((im) => { this.art.set(name, im); this.kept.clear(); }).catch(() => undefined); }

  /** How dark the stone is there, x from the middle of the page: one light over all of it, warm from the left, and its right end is in the shade, behind the city. */
  private shade(x: number): number { return 0.05 + 0.13 * share((x + 864) / 1728) + 0.3 * ease((x - 740) / 260); }
  /** All of the stone that the page shows, whole or broken, with that light on it. */
  private stone(name: "absolute-wall" | "absolute-wall-broken", page: Page, d: number): HTMLCanvasElement | null {
    const im = this.art.get(name), had = this.kept.get(name); if (had !== undefined || im === undefined) return had ?? null;
    const c = document.createElement("canvas"), { w, k } = page; c.width = Math.ceil(w * d); c.height = Math.ceil(WALL.h * k * d); const s = c.getContext("2d")!; s.imageSmoothingQuality = "high"; s.setTransform(d * k, 0, 0, d * k, (w / 2) * d, 0);
    /* the mirrored ones reach a little under the middle one, or a fine line is seen where they meet */ for (const i of [-1, 1, 0]) { s.save(); if (i !== 0) { s.translate(2 * (PAINTED.from + (i > 0 ? PAINTED.w : 0)) - 1.5 * i, 0); s.scale(-1, 1); } s.drawImage(im, PAINTED.from, 0, PAINTED.w, WALL.h); s.restore(); }
    const half = w / 2 / k, light = s.createLinearGradient(-half, 0, half, 0); for (let i = 0; i <= 24; i++) { const x = -half + (2 * half * i) / 24; light.addColorStop(i / 24, `rgba(14,10,22,${this.shade(x)})`); }
    s.globalCompositeOperation = "source-atop"; s.fillStyle = light; s.fillRect(-half, 0, 2 * half, WALL.h);
    s.shadowColor = "rgba(255,170,84,.9)"; for (const q of name === "absolute-wall" ? WINDOWS : spared()) { const on = q.till > 0 && q.till <= this.lit; s.shadowBlur = on ? 5 * k * d : 0; s.fillStyle = on ? `rgb(${255 * q.bright},${206 * q.bright},${138 * q.bright})` : "rgba(9,10,18,.5)"; s.fillRect(q.x, q.y, 2, q.h); }
    s.shadowBlur = 0; this.jointed(s, half); this.kept.set(name, c); return c;
  }
  /** The gaps where pieces of it are gone, and the grooves between those that stand. */
  private jointed(s: CanvasRenderingContext2D, half: number): void {
    const { many, gone } = this.built; if (many === 0) return; const out = new Set(Array.from({ length: gone }, (_, i) => i)); s.save(); s.globalCompositeOperation = "source-over";
    for (const col of out) { const [from, to] = lengthOf(col, many, half); s.clearRect(from - (col === 0 ? 9 : 0), 0, to - from + (col === 0 ? 9 : 0) + (col === many - 1 ? 9 : 0), TOP.foot); }
    for (let col = 1; col < many; col++) {
      const [x] = lengthOf(col, many, half); if (out.has(col)) continue;
      if (out.has(col - 1)) { s.beginPath(); s.moveTo(x, 0); s.lineTo(x, TOP.foot); s.lineTo(x - TOP.side, TOP.foot); s.lineTo(x - TOP.side, TOP.low); s.lineTo(x, 0); const c = s.createLinearGradient(x - TOP.side, 0, x, 0); c.addColorStop(0, "#8d929b"); c.addColorStop(1, "#c3c5c8"); s.fillStyle = c; s.fill(); s.fillStyle = `rgba(14,10,22,${this.shade(x)})`; s.fill(); }
      else { s.fillStyle = "rgba(20,17,30,.72)"; s.fillRect(x - 1.2, 0, 2.4, TOP.foot); s.fillStyle = "rgba(255,255,255,.3)"; s.fillRect(x + 1.2, 0, 1.2, TOP.foot); }
    }
    s.restore();
  }
  /** The piece at stake, lit all round, and brighter as much of that as is done. */
  private stake(s: CanvasRenderingContext2D, half: number, { many, gone, left, of }: Pieces): void {
    const [from, to] = lengthOf(gone, many, half), inset = 2, x = from + inset, w = to - from - 2 * inset, y = WALL.up + 3, h = TOP.foot - y - 1, round = 2 * (w + h), done = 1 - left / of;
    s.save(); s.strokeStyle = `rgba(${TOP.gold},.95)`; s.lineWidth = 3; s.shadowColor = `rgba(${TOP.gold},.85)`; s.shadowBlur = 16; s.beginPath(); s.moveTo(x, y + h); s.lineTo(x, y); s.lineTo(x + w, y); s.lineTo(x + w, y + h); s.closePath(); s.globalAlpha = 0.6; s.stroke(); if (done > 0) { s.globalAlpha = 1; s.setLineDash([round * done, round]); s.stroke(); } s.restore();
  }
  /** One that has just gone: it drops out of its course, down behind her. */
  private drops(s: CanvasRenderingContext2D, half: number, i: number, t: number): void {
    const im = this.art.get("absolute-wall"); if (im === undefined || t > TOP.falls) return; const [from, to] = lengthOf(i, this.built.many, half), fine = im.width / PAINTED.w, mid = (from + to) / 2, w = to - from, a = Math.max(from, PAINTED.from), b = Math.min(to, PAINTED.from + PAINTED.w);
    s.save(); s.globalAlpha = 1 - ease((t - 0.8) / 0.8); s.translate(mid, TOP.foot / 2 + 7 * Math.min(1, 6 * t) + 260 * t * t); s.rotate((mid < 0 ? -1 : 1) * 0.1 * t * t); s.drawImage(im, (a - PAINTED.from) * fine, 0, (b - a) * fine, TOP.foot * fine, a - mid, -TOP.foot / 2, b - a, TOP.foot); s.fillStyle = `rgba(14,10,22,${this.shade(mid)})`; s.fillRect(-w / 2, -TOP.foot / 2, w, TOP.foot); s.fillStyle = "#2c3541"; s.fillRect(-w / 2, TOP.foot / 2, w, 12); s.restore();
  }
  /** Who stands behind it: the light comes round that figure, and is gone with it when a hand holds the shutter shut. */
  private somebody(s: CanvasRenderingContext2D, x: number, open: number): void {
    const { x: at, tall, lean } = whoAt(x), foot = BLOCK.open.h / 2; s.save(); s.translate(at, foot + 2); s.scale(tall, tall); s.globalAlpha *= share(2 * open - 0.6); s.fillStyle = "#1b1a2b"; s.shadowColor = "rgba(27,26,43,.75)"; s.shadowBlur = 2.2;
    s.beginPath(); s.ellipse(lean, -49.5, 4.7, 6, lean * 0.09, 0, 2 * Math.PI); s.fill();
    s.beginPath(); s.moveTo(-2.4 + lean * 0.5, -46); s.lineTo(2.4 + lean * 0.5, -46); s.lineTo(3, -41.5); s.bezierCurveTo(8, -40.5, 11, -39, 11.4, -34); s.lineTo(12.2, 0); s.lineTo(-12.2, 0); s.lineTo(-11.4, -34); s.bezierCurveTo(-11, -39, -8, -40.5, -3, -41.5); s.closePath(); s.fill(); s.restore();
  }
  /** A shutter, its middle at x, 0. */
  private block(s: CanvasRenderingContext2D, { x, open, lit, seen, out, proud }: Gate): void {
    if (out) return this.hole(s, x);
    const im = this.art.get("absolute-gate"); if (im === undefined) return; const fine = im.width / BLOCK.w, { w, h } = BLOCK.open, one = w / BLOCK.slabs, dark = this.shade(x); s.save(); s.globalAlpha *= seen; s.translate(x, BLOCK.y);
    const comes = this.art.get("absolute-gate-comes"); if (proud > 0) { s.fillStyle = `rgba(10,6,16,${0.42 * proud})`; s.fillRect(-BLOCK.w / 2 + 9 * proud, -BLOCK.h / 2 + 10 * proud, BLOCK.w, BLOCK.h + UNDER); }
    s.drawImage(im, -BLOCK.w / 2, -BLOCK.h / 2, BLOCK.w, BLOCK.h); if (proud > 0 && comes !== undefined) { s.save(); s.globalAlpha *= proud; s.drawImage(comes, -BLOCK.w / 2, -BLOCK.h / 2, BLOCK.w, BLOCK.h + UNDER); s.restore(); } s.fillStyle = `rgba(14,10,22,${dark})`; s.fillRect(-BLOCK.w / 2, -BLOCK.h / 2, BLOCK.w, BLOCK.h + (proud > 0 ? UNDER : 0));
    if (open > 0.005) {
      s.beginPath(); s.rect(-w / 2, -h / 2, w, h); s.clip(); s.fillStyle = DARK; s.fillRect(-w / 2, -h / 2, w, h);
      if (lit) { const c = s.createLinearGradient(0, -h / 2, 0, h / 2); c.addColorStop(0, `rgba(196,208,232,${share(3 * open)})`); c.addColorStop(0.45, `rgba(${LIGHT},${share(3 * open)})`); c.addColorStop(1, `rgba(255,255,255,${share(3 * open)})`); s.fillStyle = c; s.fillRect(-w / 2, -h / 2, w, h); this.somebody(s, x, open); }
      // Wide open they are painted so. On the way there each turns about its middle: its front is that of the shut one, and its side that of the one painted half open.
      const a = open * TURNED.open, face = one * Math.cos(a), side = BLOCK.thick * Math.sin(a), wide = open > 0.97 ? this.art.get("absolute-gate-open") : undefined, sides = this.art.get("absolute-gate-half"), top = (BLOCK.h / 2 - h / 2) * fine, from = one * Math.cos(TURNED.half), broad = BLOCK.thick * Math.sin(TURNED.half);
      if (wide !== undefined) s.drawImage(wide, -BLOCK.w / 2, -BLOCK.h / 2, BLOCK.w, BLOCK.h);
      for (let i = 0; i < BLOCK.slabs; i++) {
        const at = BLOCK.w / 2 - w / 2 + i * one, l = -w / 2 + (i + 0.5) * one - (face + side) / 2;
        if (wide === undefined && face > 0.4) { s.drawImage(im, at * fine, top, one * fine, h * fine, l, -h / 2, face, h); s.fillStyle = `rgba(14,10,22,${0.4 * Math.sin(a)})`; s.fillRect(l, -h / 2, face, h); }
        if (wide === undefined && side > 0.2 && sides !== undefined) s.drawImage(sides, (at + (one - from - broad) / 2 + from) * fine, top, broad * fine, h * fine, l + face, -h / 2, side, h);
        s.fillStyle = `rgba(14,10,22,${dark})`; s.fillRect(l, -h / 2, face + side, h);
        if (lit) { s.fillStyle = `rgba(233,239,250,${0.9 * open})`; for (const e of [l + face, l + face + side - 1.6]) s.fillRect(e, -h / 2, 1.6, h); }
      }
    }
    s.restore();
  }
  /** What becomes of each since the last picture: its slabs turn towards what the board says of it. */
  private looks(v: Fight, page: Page, dt: number, calm: boolean, { at, caught, rams, there, out }: Pick<Shown, "at" | "caught" | "rams" | "there" | "out">): readonly Gate[] {
    const ids = new Set<string>();
    for (const f of v.foes) if (f.kind === GATE) {
      ids.add(f.id); const held = caught(f), to = !there ? 0 : rams(f) ? 1 : held ? 0 : strikes(f) ? 1 : soon(f) ? AJAR : 0, had = this.at.get(f.id) ?? { x: 0, open: 0, lit: true, seen: 1, out: false, proud: 0 }; had.out = out(f); had.x = ((had.out ? seatIn(f, page)! : at(f.id)).x - page.w / 2) / page.k; had.proud = had.out ? 0 : share((Math.abs(had.x - (seatIn(f, page)!.x - page.w / 2) / page.k) - 1) / 30);
      had.open = calm ? to : had.open + Math.max(-dt / TURNS, Math.min(dt / TURNS, to - had.open)); this.at.set(f.id, had);
    }
    for (const f of v.foes) if (f.kind === GATE && Math.abs(this.at.get(f.id)!.x - (seatIn(f, page)!.x - page.w / 2) / page.k) < 40) this.gaps.delete(f.slot);
    for (const id of [...this.at.keys()]) if (!ids.has(id)) this.at.delete(id);
    // Whoever comes along the course passes behind those that stand there.
    return [...this.at.values()].toSorted((a, b) => b.x - a.x);
  }
  /** Behind all that is drawn on `g` already, and behind her. How hard the page is shaken by it in this picture, 0 to 1. */
  draw(g: CanvasRenderingContext2D, v: Fight, page: Page, now: number, dt: number, calm: boolean, how: Shown): number {
    const d = g.getTransform().a, { k, w } = page, key = `${w}:${page.bar}:${k}:${d}`; const wall = v.foes.find((f) => f.kind === HAS_GATES), lit = wall === undefined ? 0 : how.pieces !== null ? /* in pieces each takes its own light with it, and none is lit while it is shut */ (how.pieces.left > 0 ? 4 : 0) : Math.ceil((4 * wall.hull) / wall.max), was = this.built, { many, gone: less } = (this.built = wall === undefined ? was : { many: how.pieces?.many ?? 0, gone: how.pieces?.gone ?? 0 });
    if (many === was.many && less > was.gone && !calm) for (let i = was.gone; i < less; i++) this.falls.push({ i, t: now }); if (key !== this.size || lit !== this.lit || many !== was.many || less !== was.gone) { this.size = key; this.lit = lit; this.kept.clear(); }
    const whole = this.stone("absolute-wall", page, d); if (whole === null || (!how.there && this.ended === null)) return 0; const torn = this.stone("absolute-wall-broken", page, d) ?? whole;
    const c = this.sheet, high = Math.ceil((page.bar + (WALL.h + 260) * k) * d); if (c.width !== whole.width || c.height !== high) { c.width = whole.width; c.height = high; } const s = c.getContext("2d")!; s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, c.width, c.height); s.imageSmoothingQuality = "high";
    /** In the measure of the wall. */
    const own = (): void => s.setTransform(d * k, 0, 0, d * k, (w / 2 + how.jolt.x) * d, (page.bar - WALL.up * k + how.jolt.y) * d), lays = (im: HTMLCanvasElement): void => { s.drawImage(im, -w / 2 / k, 0, w / k, im.height / d / k); };
    let shakes = 0;
    if (wall !== undefined) {
      this.ended = null; const gates = this.looks(v, page, dt, calm, how), gone = wall.hull * 2 <= wall.max; if (!gone) this.half = null; else this.half ??= this.at.size === 0 || calm ? -99 : now;
      own(); lays(whole); if (this.half !== null) tears(s, HALF, share((now - this.half) / SPLITS), () => lays(torn)); this.specks(s, now, calm); if (how.hangs !== null) this.pier(s, (how.hangs.x - w / 2) / k, (how.hangs.y - page.bar) / k + WALL.up);
      if (how.pieces !== null) {
        const to = how.pieces.left > 0 ? 0 : 1, far = (now - this.shut.at) / TOP.shuts, dark = calm || many !== was.many ? to : Math.max(this.shut.how - far, Math.min(this.shut.how + far, to)), half = w / 2 / k; this.shut = { how: dark, at: now };
        if (dark > 0.01) { s.save(); s.globalCompositeOperation = "source-atop"; s.fillStyle = `rgba(15,9,24,${TOP.shut * dark})`; s.fillRect(-half - 60, 0, 2 * half + 120, WALL.h); s.restore(); }
        if (to === 0) this.stake(s, half, how.pieces); this.falls = this.falls.filter(({ t }) => now - t < TOP.falls); for (const { i, t } of this.falls) this.drops(s, half, i, now - t);
      }
      for (const [slot, t] of this.gaps) this.gap(s, BLOCK.first + BLOCK.next * (slot - 1), calm ? 9 : now - t);
      for (const q of gates) this.block(s, q);
      if (!inked) for (const q of gates) if (q.lit && q.open > AJAR) this.glows(s, q);
    } else if (this.ended !== null) { own(); shakes = this.breaking(s, lays, whole, torn, now, dt, calm); if (now - this.ended.t > END.last + END.seen || calm) { this.ended = null; this.at.clear(); this.gaps.clear(); return 0; } }
    else return 0;
    g.save(); if (how.her !== null) { const { path, x, y, k: one } = how.her, beside = new Path2D(); beside.rect(-60, -60, w + 120, c.height / d + 120); beside.addPath(path, new DOMMatrix([one, 0, 0, one, x, y])); g.clip(beside, "evenodd"); } g.globalCompositeOperation = "destination-over";
    const fall = wall === undefined ? [] : this.falling(page, how.beams, how.back); /* where each ends is seen whole, whatever crosses it */ for (const it of fall) if (it.flat) this.lands(g, it, k, true); fall.forEach((it, i) => { g.save(); /* the nearer one lies in front, and what crosses it goes on behind it */ for (const { rim } of fall.slice(0, i)) { const past = new Path2D(); past.rect(-60, -60, w + 120, c.height / d + 120); past.addPath(rim); g.clip(past, "evenodd"); } this.beam(g, it, k); g.restore(); });
    g.globalAlpha = how.alpha; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore();
    if (how.her !== null && fall.length > 0) { const { path, x, y, k: one } = how.her, on = new Path2D(); on.addPath(path, new DOMMatrix([one, 0, 0, one, x, y])); g.save(); g.clip(on, "evenodd"); g.globalCompositeOperation = "destination-over"; for (const it of fall) this.lands(g, it, k, false); g.restore(); }
    return shakes;
  }
  /** One block of it, let down before a bay of hers: it blocks there. */
  private pier(s: CanvasRenderingContext2D, x: number, low: number): void {
    const w = 132, top = WALL.course[1] + 5, dark = this.shade(x), c = s.createLinearGradient(0, top, 0, low); c.addColorStop(0, "#5f6069"); c.addColorStop(0.12, "#9c9b96"); c.addColorStop(1, "#858480");
    s.save(); s.fillStyle = c; s.fillRect(x - w / 2, top, w, low - top); s.fillStyle = "#c4c2bb"; s.fillRect(x - w / 2, top, 2, low - top); s.fillStyle = "#2c3541"; s.fillRect(x - w / 2, low, w, 16); s.fillStyle = `rgba(14,10,22,${dark})`; s.fillRect(x - w / 2, top, w, low + 16 - top); s.restore();
  }
  /** The place in it where a shutter was. */
  private hole(s: CanvasRenderingContext2D, x: number): void {
    const im = this.art.get("absolute-gate-gone"), { w, h, y } = BLOCK; s.save(); if (im === undefined) { s.fillStyle = DARK; s.fillRect(x - w / 2, y - h / 2, w, h); } else { s.drawImage(im, x - w / 2, y - h / 2, w, h); s.fillStyle = `rgba(14,10,22,${this.shade(x)})`; s.fillRect(x - w / 2, y - h / 2, w, h); } s.restore();
  }
  /** There was a shutter, and it is broken out: its slabs fall, and it is dark in there. */
  private gap(s: CanvasRenderingContext2D, x: number, t: number): void {
    this.hole(s, x);
    const im = this.art.get("absolute-gate"), one = BLOCK.open.w / BLOCK.slabs; if (im === undefined || t > 1.6) return; const fine = im.width / BLOCK.w;
    for (let i = 0; i < BLOCK.slabs; i++) { const side = i - (BLOCK.slabs - 1) / 2; s.save(); s.globalAlpha = 1 - ease((t - 0.7) / 0.9); s.translate(x + side * (one + 26 * t), BLOCK.y - 40 * t + 190 * t * t); s.rotate(side * 0.55 * t); s.drawImage(im, (BLOCK.w / 2 - BLOCK.open.w / 2 + i * one) * fine, (BLOCK.h / 2 - BLOCK.open.h / 2) * fine, one * fine, BLOCK.open.h * fine, -one / 2, -BLOCK.open.h / 2, one, BLOCK.open.h); s.restore(); }
  }
  /** Light on the stone round an open one. */
  private glows(s: CanvasRenderingContext2D, { x, open, seen }: Gate): void {
    const c = s.createRadialGradient(x, BLOCK.y + 14, 30, x, BLOCK.y + 14, 150); c.addColorStop(0, `rgba(${LIGHT},${0.34 * open * seen})`); c.addColorStop(1, `rgba(${LIGHT},0)`); s.save(); s.beginPath(); s.rect(x - 160, 0, 320, WALL.h); s.rect(x - BLOCK.open.w / 2, BLOCK.y - BLOCK.open.h / 2, BLOCK.open.w, BLOCK.open.h); s.clip("evenodd"); s.globalCompositeOperation = "source-atop"; s.fillStyle = c; s.fillRect(x - 160, 0, 320, WALL.h); s.restore();
  }
  /** The light that falls just now, what lies in front first. Each ends over the bay it strikes, as wide as that and brightest there, and lights her armour: beside the post it read as the neighbour's (asked for so by the lead, 2026-12-24). `flat`: her back stands before the wall, as on a phone. */
  private falling(page: Page, beams: readonly Beam[], back: (x: number) => number | null): readonly Fall[] {
    const { k } = page, { w, h } = BLOCK.open;
    return beams.flatMap(({ id, to, bay, dim }): Fall[] => {
      const q = this.at.get(id); if (q === undefined || q.open <= AJAR) return [];
      const top = wallAt(page, q.x, BLOCK.y + h / 2), low = (x: number): number => Math.min(to.y + 40 * k, back(x) ?? to.y), mid = bay.x, flat = low(mid) < footOf(page), wide = bay.wide / 2, half = (w / 2) * k, rim = new Path2D();
      rim.moveTo(top.x - half, top.y); rim.lineTo(top.x + half, top.y); rim.lineTo(mid + wide, low(mid + wide)); rim.lineTo(mid - wide, low(mid - wide)); rim.closePath();
      return [{ top, x: mid, wide, low, flat, rim, light: share((q.open - AJAR) / (1 - AJAR)) * dim, who: whoAt(q.x).x, behind: Math.abs(mid - top.x) + (/* one that does no harm hides none that does */ dim < 0.4 ? page.w : 0) }];
    }).toSorted((a, b) => a.behind - b.behind);
  }
  /** What falls out between its slabs, with hard edges, on the bay it strikes. */
  private beam(g: CanvasRenderingContext2D, { top, x: mid, wide, low, flat, light, who }: Fall, k: number): void {
    const { w } = BLOCK.open, at = (u: number): number => mid + wide * (2 * u - 1);
    const c = g.createLinearGradient(0, top.y, 0, low(mid)); c.addColorStop(0, `rgba(${LIGHT},${0.62 * light})`); c.addColorStop(0.6, `rgba(${LIGHT},${(flat ? 0.16 : 0.3) * light})`); c.addColorStop(1, `rgba(${LIGHT},${0.8 * light})`);
    // Brightest where it lands; under what is drawn already, so it comes first.
    g.strokeStyle = `rgba(${LIGHT},${light})`; g.lineWidth = 5 * k; g.beginPath(); for (let i = 0; i <= 8; i++) { const x = mid + wide * (i / 4 - 1); g[i === 0 ? "moveTo" : "lineTo"](x, low(x) - 2 * k); } g.stroke();
    const falls = (a: number, b: number): void => { g.beginPath(); g.moveTo(top.x + (a - 0.5) * w * k, top.y); g.lineTo(top.x + (b - 0.5) * w * k, top.y); g.lineTo(at(b), low(at(b))); g.lineTo(at(a), low(at(a))); g.fill(); };
    /* that shadow falls down it, onto her (asked for so, 2026-12-24) */ g.fillStyle = `rgba(12,8,24,${0.62 * light})`; falls((who - 9) / w + 0.5, (who + 9) / w + 0.5);
    g.fillStyle = c; for (const [a, b] of SLITS) falls(a, b);
  }
  /** The same light over the bay it strikes, as a window throws it: on her armour, or, `up`, on the air before it. */
  private lands(g: CanvasRenderingContext2D, { x: mid, wide, low, light, who }: Fall, k: number, up: boolean): void {
    const { w } = BLOCK.open, deep = (up ? -34 : 50) * k, at = (u: number): number => mid + wide * (2 * u - 1), fades = (tone: string, a: number): CanvasGradient => { const c = g.createLinearGradient(0, low(mid), 0, low(mid) + deep); c.addColorStop(0, `rgba(${tone},${a * light})`); c.addColorStop(1, `rgba(${tone},0)`); return c; };
    const lies = (a: number, b: number): void => { const l = at(a), r = at(b), from = up ? 0 : -2; g.beginPath(); g.moveTo(l, low(l) + from); g.lineTo(r, low(r) + from); g.lineTo(r, low(r) + deep); g.lineTo(l, low(l) + deep); g.fill(); };
    g.fillStyle = fades("12,8,24", 0.5); lies((who - 9) / w + 0.5, (who + 9) / w + 0.5); g.fillStyle = fades(LIGHT, up ? 0.7 : 0.62); for (const [a, b] of SLITS) lies(a, b);
  }
  /** Its rams: what comes out of an open one along its light, a post of the same stone. Over the wall and her armour. */
  rams(g: CanvasRenderingContext2D, page: Page, all: readonly (Doing & { readonly id: string })[]): void {
    if (this.art.get("absolute-gate") === undefined) return; const { k } = page, { w, h } = BLOCK.open, wide = 46;
    for (const { id, p, to } of all) {
      const q = this.at.get(id); if (q === undefined || p.near <= 0.01) continue; const from = wallAt(page, q.x, BLOCK.y - 6), way = Math.atan2(to.y - from.y, to.x - from.x), long = (Math.hypot(to.x - from.x, to.y - from.y) / k) * p.near, floor = from.y + (h / 2 + 6) * k;
      g.save(); g.beginPath(); g.rect(from.x - (w / 2) * k, floor - h * k, w * k, h * k + 1); g.rect(0, floor, page.w, 4 * page.w); g.clip(); g.translate(from.x, from.y); g.rotate(way - Math.PI / 2); g.scale(k, k);
      const tones = g.createLinearGradient(-wide / 2, 0, wide / 2, 0); for (const [at, tone] of [[0, "#d9d7cf"], [0.62, "#bdbbb4"], [0.63, "#6d7280"], [1, "#565c6a"]] as const) tones.addColorStop(at, tone); g.fillStyle = tones; g.fillRect(-wide / 2, -90, wide, long + 90);
      const back = g.createLinearGradient(0, 0, 0, long); back.addColorStop(0, "rgba(255,255,255,.55)"); back.addColorStop(0.4, "rgba(255,255,255,0)"); back.addColorStop(0.9, "rgba(10,6,16,0)"); back.addColorStop(1, "rgba(10,6,16,.34)"); g.fillStyle = back; g.fillRect(-wide / 2, -90, wide, long + 90); g.restore();
    }
  }
  /** Two warships before it, on their way along it: so large it is. */
  private specks(s: CanvasRenderingContext2D, now: number, calm: boolean): void {
    const im = this.art.get("absolute-speck"); if (im === undefined) return;
    for (const [from, y, long, fast] of [[-560, 353, 34, 1.1], [430, 357, 20, 0.7]] as const) { const x = from + (calm ? 0 : (now * fast) % 90), high = (long * im.height) / im.width; s.save(); s.globalAlpha = 0.35; s.fillStyle = "#1a1722"; s.fillRect(x + 5, y + 8, 0.86 * long, 0.5 * high); s.globalAlpha = 1; s.drawImage(im, x, y, long, high); s.restore(); }
  }
  /** A shutter is broken out of it; or it breaks itself, with its shutters as they stand. */
  breaks(f: Foe, now: number): void {
    if (f.kind === GATE) { this.gaps.set(f.slot, now); this.at.delete(f.id); return; }
    const gates = [...this.at.values()].map((q) => ({ ...q })), last = gates.findLast((q) => q.open > AJAR) ?? gates[Math.floor(gates.length / 2)] ?? { x: BLOCK.first, open: 1, lit: true, seen: 1, out: false, proud: 0 }; this.ended = { t: now, gates, last };
  }
  /** What of it goes, one after another from both ends towards the last light, and how far it is by then. */
  private breaking(s: CanvasRenderingContext2D, lays: (im: HTMLCanvasElement) => void, whole: HTMLCanvasElement, torn: HTMLCanvasElement, now: number, dt: number, calm: boolean): number {
    const { t: from, gates, last } = this.ended!, t = now - from; if (calm) return 0;
    for (const q of gates) { const to = q === last ? 1 : q.open > AJAR ? 1 : 0; q.open += Math.max(-dt / TURNS, Math.min(dt / TURNS, to - q.open)); }
    if (t < END.first) { lays(whole); for (const { lines } of PIECES) for (const line of lines) tears(s, line, share((t - END.cracks) / (END.first - END.cracks)), () => lays(torn)); for (const q of gates) { this.block(s, q); this.glows(s, q); } return t < dt ? 1 : 0; }
    const far = (q: Piece): number => Math.hypot(q.mid[0] - last.x, 0.4 * (q.mid[1] - BLOCK.y)), all = PIECES.toSorted((a, b) => far(b) - far(a)), own = all.at(-1)!; let shakes = 0;
    all.forEach((q, i) => {
      const at = q === own ? END.last : END.first + END.next * Math.floor((i * END.staves) / (all.length - 1)), u = t - at, x = q.mid[0] - last.x, y = q.mid[1] - BLOCK.y, long = Math.hypot(x, y) + 60, gone = drifts(u, 0.3), seen = 1 - ease((u - 0.9) / (END.seen - 0.9)); if (u >= 0 && u - dt < 0 && q !== own) shakes = 0.4; if (seen <= 0) return;
      const spin = Math.sin(q.mid[0] * 12.9 + q.mid[1] * 7.7); s.save(); s.globalAlpha = seen; s.translate(q.mid[0] + ((90 * x) / long) * gone, q.mid[1] + ((120 * y) / long) * gone + /* the last one drifts up, off her doors, which rise under it */ (q === own ? -34 : 46) * gone * gone); s.rotate(0.12 * spin * gone); s.scale(1 - 0.03 * gone, 1 - 0.03 * gone); s.translate(-q.mid[0], -q.mid[1]);
      s.beginPath(); for (const line of q.lines) { path(s, line); s.closePath(); } s.clip(); lays(torn);
      for (const it of gates) { if (Math.abs(it.x - q.mid[0]) > 320) continue; const lit = it === last ? t < END.dark : it.lit && u < 0; /* no stone under it, or that is seen through it as both fade */ if (seen < 1 && !it.out) { s.save(); s.globalCompositeOperation = "destination-out"; s.globalAlpha = 1; s.fillRect(it.x - BLOCK.w / 2, BLOCK.y - BLOCK.h / 2, BLOCK.w, BLOCK.h); s.restore(); } this.block(s, { ...it, lit }); if (lit && it.open > AJAR) this.glows(s, it); } s.restore();
    });
    return shakes;
  }
}
