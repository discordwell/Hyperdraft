// A picture of a fight, as a camera would have it: she with her true wounds and her true cargo, the ships that were there, and
// the hands that were on them. It is put together from the pictures the fight itself is drawn with, so it is always in the
// hand of the game; what the board says about them (numbers, rings, signs) is not in it. All of it is data, and one SVG.
//
// A place is said in dots of her picture (1736 by 493, bow at the right, `look/body/comic.ts`), also where she is not seen.

import { boxPaint, paintNumber } from "../../racks.ts";
import { has, url } from "../../../look/art.ts";
import { FLANK } from "../../../look/flank.ts";
import { gripPicture } from "../../../look/grips.ts";
import { painted } from "../../art.ts";
import { INK as FLEET } from "../../../look/ink-ships.ts";
import { SKIES } from "../../ink/skies.ts";
import { CITY, cityOf } from "../chapter/city.ts";
import { type Art, INK, contoured, shaken } from "../draw.ts";
import type { Point } from "../page.ts";

/** `act1` to `act3` the painted sky of that act; the others one flat passage from one colour to another: `warm` it gets serious, `hot` it gets bad, `red` the worst of it, `pale` it is over, `night` nobody moves. */
export type Sky = "act1" | "act2" | "act3" | "warm" | "hot" | "red" | "pale" | "night" | "dawn" | "none" | /** Nothing at all: it is laid into a painting. */ "clear";
const FLAT: Partial<Readonly<Record<Sky, readonly [string, string]>>> = { warm: ["#f0a765", "#f8d08c"], hot: ["#cf5a3c", "#ee9258"], red: ["#4d1019", "#a92b27"], pale: ["#e9dfc8", "#f7efdd"], night: ["#3f4470", "#7a7ba6"], /* as the last page has it */ dawn: ["#c3a8d8", "#fbd0a6"], none: ["#f5efe1", "#f5efe1"] };

export type Hand = { readonly part: string; readonly from: Point; readonly bend?: Point; readonly to: Point; readonly turn: number; readonly size: number; readonly flip?: true };
export type Thing =
  /** She. `boxes`: the cubicles in which a container stands; `wounds`: how deep each bay is cut, 0 at her bow; `shut`: her roofs and doors; `lid`: how far her eye is open, 0 to 1; `looks`: which way. */
  | { readonly t: "her"; readonly at?: Point; readonly k?: number; readonly turn?: number; readonly boxes?: readonly number[]; readonly wounds?: readonly number[]; readonly shut?: true; readonly lid?: number; readonly looks?: Point; /** Hands whose arms come up out of her: the post of each is behind her, and the rest of it before her. */ readonly arms?: readonly Hand[] }
  /** A ship of theirs: its middle, how long it is. */
  | { readonly t: "ship"; readonly kind: string; readonly at: Point; readonly long: number; readonly turn?: number; readonly flip?: true; readonly as?: "strikes" | "bow" | "stern" | /** Absolute, its lids up. */ "open" | /** What is left and right of a crack down its middle, for one that has no pictures of its halves. */ "left" | "right"; readonly dark?: true }
  /** A volley of shells on its way, each with its lines behind it: from a strip so wide to another. */
  | { readonly t: "shells"; readonly from: Point; readonly wide: number; readonly to: Point; readonly narrow: number; readonly n: number; readonly size: number; readonly seed: number }
  /** Viviston with so many of its quarters lit: the middle of its foot, and how wide it is. */
  | { readonly t: "city"; readonly lights: number; readonly at: Point; readonly wide: number }
  /** One of her hands: where its arm comes from, over which place it is bent, where its wrist is, which way the hand points (0 to the right, 90 down), and how wide it is over its knuckles. */
  | (Hand & { readonly t: "hand" })
  /** Pieces that fly. `of`: whose. */
  | { readonly t: "bits"; readonly at: Point; readonly n: number; readonly far: number; readonly of: "hers" | "melk" | "bitaxi" | "court"; readonly size: number; readonly seed: number; readonly way?: Point }
  /** Her blood, that goes off in drops. */
  | { readonly t: "blood"; readonly at: Point; readonly n: number; readonly far: number; readonly size: number; readonly seed: number; readonly way?: Point }
  | { readonly t: "box"; readonly n: number; readonly at: Point; readonly size: number; readonly turn?: number }
  /** Somebody aboard, standing with their feet there, so many dots high. */
  | { readonly t: "person"; readonly id: string; readonly at: Point; readonly high: number; readonly flip?: true }
  /** A flat field of colour behind, or a band. */
  | { readonly t: "field"; readonly points: readonly Point[]; readonly fill: string; readonly line?: true }
  /** Something moved fast from here to there: a few thin lines. */
  /** One of the game's own cut-outs in the clear line, by the name of its file: its middle, and how wide it is. */
  | { readonly t: "piece"; readonly name: string; readonly at: Point; readonly wide: number; readonly turn?: number; readonly flip?: true }
  | { readonly t: "goes"; readonly from: Point; readonly to: Point; readonly wide: number; readonly n: number };

export type Shot = {
  readonly w: number; readonly h: number; readonly sky: Sky;
  /** The place that is in the middle of the panel, how many units of the page a dot takes there, and how far the camera leans. */
  readonly at: Point; readonly k: number; readonly turn?: number; /** Seen from her other side: her bow at the left. */ readonly mirror?: true;
  readonly things: readonly Thing[];
};
const MARK = "shot:";
export const nameOfShot = (s: Shot): string => MARK + JSON.stringify(s);
export const shotOf = (name: string): Shot | null => (name.startsWith(MARK) ? (JSON.parse(name.slice(MARK.length)) as Shot) : null);

const n = (x: number): string => String(Math.round(x * 100) / 100);
/** How thick a line is, in units of the page: that of a balloon is 2.7. */
const PEN = 2.6;
/** Her colours in the clear line, in the light and in shade, and those of the others. */
const HERS = { skin: "#8a94ac", shade: "#5c6576", rose: "#e3a297", cream: "#fff0d6", blood: "#c3202c", deep: "#7c0f1c" } as const;
const PIECES = { hers: ["#8a94ac", "#e3a297", "#fff0d6", "#5c6576", "#8a94ac"], melk: ["#8a7466", "#6c5a50", "#c8562f", "#f3cf9a", "#7d8a55", "#d9a23c"], bitaxi: ["#efe3c4", "#d9826a", "#93a86a", "#9db7c9", "#efe3c4"], court: ["#eef0ec", "#d8dfe2", "#c2ccd3", "#f8f8f4"] } as const;
/** Paint of her containers, by their number. */
/** The game's six colours of containers (`racks.ts`), by their number, as they are in `PAINT`. */
const OURS = [2, 0, 1, 4, 5, 3] as const;
const PAINT = ["#7e8a4a", "#c4474e", "#4a6db0", "#e0b13e", "#ea8a4a", "#5b9ccf"] as const;
/** Of a container as `log.ts` writes it down (`Stood`), or by its number alone (`numbered`); less than 100: of a run that an older build wrote down. */
const paintOf = (c: number): number => (c < 100 ? c % 6 : (OURS[paintNumber(boxPaint(Math.floor(c / 100) - 1))] ?? 0));
export const numbered = (no: number): number => 100 * (no + 1);
/** Her eye in her picture: the middle of its glass and how wide that is. */
const EYE = { at: [1360.5, 333], r: 30.5 } as const;

/** The three paintings of the city, as `art.ts` takes them. */
const CITIES = import.meta.glob<string>("../art/city-*.webp", { eager: true, query: "?url", import: "default" }), TOWN: readonly string[] = CITY.flatMap((x) => CITIES[`../art/${x}.a.webp`] ?? CITIES[`../art/${x}.webp`] ?? []);

type Size = (src: string) => { readonly w: number; readonly h: number } | null;
type Draws = { readonly size: Size; /** Units of the page to a dot, where this is drawn. */ readonly k: number; readonly uid: string };
const poly = (points: readonly Point[], fill: string, k: number, line = 1): string => `<path d="M${points.map((p) => `${n(p[0])} ${n(p[1])}`).join("L")}Z" fill="${fill}"${line === 0 ? "" : ` stroke="${INK}" stroke-width="${n((PEN * line) / k)}" stroke-linejoin="round"`}/>`;
const image = (src: string, x: number, y: number, w: number, h: number): string => `<image href="${src}" x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" preserveAspectRatio="none"/>`;

/** Those that are drawn by the board, and have one picture that stands for all of them; and their halves. */
const WHOLE: Readonly<Record<string, readonly [name: string, w: number, h: number, halves?: Readonly<Record<"bow" | "stern", readonly [string, number, number]>>]>> = { muster: ["muster-ink-great", 1400, 652, { bow: ["muster-ink-ram-bow", 420, 332], stern: ["muster-ink-ram-stern", 421, 261] }], sentence: ["sentence-page", 900, 267, { bow: ["sentence-block", 288, 266], stern: ["sentence-block", 288, 266] }] };
/** Where the picture of a ship has what it strikes with, from its middle, as a share of its length; and how high it is for its length. */
export function shapeOf(kind: string): { readonly bow: Point; readonly high: number } | null {
  const s = FLEET[kind], it = hullOf(kind, undefined); return it === null ? null : s === undefined ? { bow: [-0.42, 0.1], high: it.h / it.w } : { bow: [(Math.min(s.bow[0], s.w) - s.w / 2) / s.w, (Math.min(s.bow[1], it.h) - it.h / 2) / s.w], high: it.h / it.w };
}
/** The Court's rows say no height, and the width was taken for it: Absolute stood there five times as high as it is painted, the Auditor and Appeal more than four times, and their lines were steps (a player, 2026-12-28). These are the measures of their pictures. */
const PAGES: Readonly<Record<string, readonly [w: number, h: number]>> = { everythingInItsPlace: [1200, 233], appeal: [1200, 275], thankYouForWaiting: [1049, 222], wipeYourFeet: [1162, 247], duellist: [1020, 344], monitor: [964, 470], blockship: [964, 508], hospital: [997, 624], lightsOutAtNine: [907, 571], relief: [840, 626], oyster: [544, 633], weDontDoThatHere: [341, 765], station: [336, 440] };
/** The picture of a ship that is asked for: its name and its measure, and where its middle is in it. */
export function hullOf(kind: string, as: Extract<Thing, { t: "ship" }>["as"]): { readonly name: string; readonly w: number; readonly h: number; readonly mid: Point; readonly whole: number } | null {
  const one = WHOLE[kind]; if (one !== undefined) { const part = as === "bow" || as === "stern" ? one[3]?.[as] : undefined; return part === undefined ? { name: one[0], w: one[1], h: one[2], mid: [one[1] / 2, one[2] / 2], whole: one[1] } : { name: part[0], w: part[1], h: part[2], mid: [part[1] / 2, part[2] / 2], whole: 1.6 * part[1] }; }
  const s = FLEET[kind]; if (s === undefined) return null;
  if (as === "open" && kind === "everythingInItsPlace") return { name: "absolute-ink-open", w: 1200, h: 233, mid: [600, 116], whole: 1200 };
  const { made, left } = s, w = s.w, h = ((of) => (of === undefined ? (s.high ?? 2 * s.mid[1]) : (w * of[1]) / of[0]))(PAGES[kind]);
  if ((as === "bow" || as === "stern") && typeof left === "object") {
    const both = "painted" in left && typeof left.painted === "object" ? left.painted[as] : undefined;
    if (both !== undefined) return { name: both[0], w: both[3], h: both[4], mid: [both[3] / 2, both[4] / 2], whole: w };
    if ("bowAt" in left) { const name = as === "bow" ? left.bow : left.hull; const [bw, bh] = as === "bow" ? left.size : [w - left.hullAt[0], h - left.hullAt[1]]; return { name, w: bw, h: bh, mid: [bw / 2, bh / 2], whole: w }; }
  }
  // The Shieldwall is one frame, and its nine bows are another picture, that has the frame in it.
  const page = "page" in made && typeof made.page === "string" ? made.page : made.t === "panes" ? made.glass : null, rest = "rest" in made && typeof made.rest === "string" ? made.rest : page, strikes = "strikes" in made && typeof made.strikes === "string" ? made.strikes : null;
  const name = as === "strikes" && strikes !== null ? strikes : (page ?? rest);
  return name === null || !has(name) ? null : { name, w, h, mid: [w / 2, h / 2], whole: w };
}
/** Where something of a shot is on its panel, as some thirty points of it: a hand from the wrist to the tips, a ship over all its length. */
export function lies({ w, h, at, k, turn = 0, mirror }: Shot, q: Thing): readonly Point[] {
  const a = (turn * Math.PI) / 180, on = ([x, y]: Point): Point => { const u = (x - at[0]) * (mirror === true ? -k : k), v = (y - at[1]) * k; return [w / 2 + u * Math.cos(a) - v * Math.sin(a), h / 2 + u * Math.sin(a) + v * Math.cos(a)]; };
  const over = ([x, y]: Point, deg: number, [l, r]: Point, [t, b]: Point): readonly Point[] => { const c = (deg * Math.PI) / 180; return [0, 1, 2, 3, 4, 5].flatMap((i) => [0, 1, 2, 3, 4].map((j) => { const u = l + ((r - l) * i) / 5, v = t + ((b - t) * j) / 4; return on([x + u * Math.cos(c) - v * Math.sin(c), y + u * Math.sin(c) + v * Math.cos(c)]); })); };
  if (q.t === "hand") { const s = q.size / HAND.knuckles; return over(q.to, q.turn, [30 * s, 440 * s], [-125 * s, 125 * s]); }
  if (q.t === "ship") { const high = (shapeOf(q.kind)?.high ?? 0.6) * q.long; return over(q.at, q.turn ?? 0, [-0.46 * q.long, 0.46 * q.long], [-0.42 * high, 0.42 * high]); }
  return [];
}
/** The most units of the page that one dot of a ship is drawn, here. */
export const coarse = ({ k, things }: Shot): number => Math.max(0, ...things.map((q) => { const it = q.t === "ship" ? hullOf(q.kind, q.as) : null; return it === null || q.t !== "ship" ? 0 : (k * q.long) / it.whole / (q.as === "bow" || q.as === "stern" ? 1 : Math.max(1, (PAGES[q.kind]?.[0] ?? 0) / it.w)); }));
/** Everything a shot is made of that has to be fetched. */
export function filesOfShot({ sky, things }: Shot): readonly string[] {
  const act = { act1: SKIES[0], act2: SKIES[1], act3: SKIES[2] }[sky as "act1"];
  return [...new Set([...(act === undefined ? [] : [act]), ...things.flatMap((q): readonly string[] => {
    if (q.t === "her") return [...(q.arms ?? []).flatMap((a) => { const name = handPicture(a.part); return name === null ? [] : [url(name)]; }), ...(FLANK.inside === undefined ? [] : [url(FLANK.inside)]), url(FLANK.picture), url(FLANK.moments![q.shut === true ? 0 : 3]!)];
    if (q.t === "city") return TOWN;
    if (q.t === "ship") { const it = hullOf(q.kind, q.as); return it === null ? [] : [url(it.name)]; }
    if (q.t === "person") { const src = painted(`whole/${q.id}`); return src === null ? [] : [src]; }
    if (q.t === "hand") { const name = handPicture(q.part); return name === null ? [] : [url(name)]; }
    if (q.t === "piece") return [url(q.name)];
    return [];
  })])];
}
/** `plain`, or with a pose, `plain-fist`; else a part. */
const handPicture = (part: string): string | null => { const name = part.startsWith("plain") ? `grip-ink-${part}` : gripPicture(part); return name !== null && has(name) ? name : has("grip-ink-plain-hold") ? "grip-ink-plain-hold" : null; };

/** A tear in her: from top to foot down the post between two bays, the wider and the longer the deeper it is. Her plates stand up pale and bent along it, each its own way. */
function tear(x: number, y: number, deep: number, k: number, seed: string): string {
  const r = shaken(seed), long = Math.min(340, 74 + deep * 13), wide = Math.min(78, 8 + deep * 2.9), steps = 4 + Math.round(long / 52), left: Point[] = [], right: Point[] = [], lean = 0.09 * r();
  for (let i = 0; i <= steps; i++) {
    const t = i === 0 || i === steps ? i / steps : (i + 0.28 * r()) / steps, full = Math.sin(Math.PI * t) ** 0.6, yy = y + (t - 0.5) * long, mid = x + lean * (yy - y) + 7 * r();
    left.push([mid - (wide / 2) * full * (1 + 0.45 * r()), yy + 0.1 * long * r() * full]); right.push([mid + (wide / 2) * full * (1 + 0.45 * r()), yy + 0.1 * long * r() * full]);
  }
  const plates = (edge: readonly Point[], way: number): string => edge.slice(0, -1).map((p, i) => { const q = edge[i + 1]!, out = (7 + wide * 0.2) * (0.6 + 0.6 * Math.abs(r())); return poly([p, [p[0] + way * out * 0.55, p[1] + 3 * r()], [(p[0] + q[0]) / 2 + way * out, (p[1] + q[1]) / 2 + 8 * r()], [q[0] + way * out * 0.4, q[1] + 3 * r()], q], i % 3 === 1 ? HERS.rose : HERS.cream, k, 0.85); }).join("");
  const core = [...left.map((p, i): Point => { const q = right[i]!; return [p[0] + (q[0] - p[0]) * 0.34, p[1]]; }), ...right.toReversed().map((q, j): Point => { const p = left[right.length - 1 - j]!; return [q[0] - (q[0] - p[0]) * 0.2, q[1]]; })];
  return plates(left, -1) + plates(right, 1) + poly([...left, ...right.toReversed()], HERS.deep, k, 1) + poly(core.slice(1, -1), HERS.blood, k, 0);
}

function her({ at = [0, 0], k: s = 1, turn = 0, boxes = [], wounds = [], shut, lid, looks, arms = [] }: Extract<Thing, { t: "her" }>, d: Draws): string {
  const k = d.k * s, { w, h } = FLANK, all: string[] = arms.map((a) => hand(a, { ...d, k }, "post"));
  if (FLANK.inside !== undefined) all.push(image(url(FLANK.inside), 0, 0, w, h));
  // Each container has the colour that it has in the game, wherever it stands (`log.ts` Stood).
  for (const c of boxes) { const room = FLANK.bays!.cubicles[c % 100]; if (room !== undefined) all.push(crate(paintOf(c), room.x, room.y + 1, 70, 72, k)); }
  all.push(image(url(FLANK.picture), 0, 0, w, h), image(url(FLANK.moments![shut === true ? 0 : 3]!), 0, 0, w, h));
  FLANK.wounds.forEach(({ x, y }, i) => { const deep = wounds[i] ?? 0; if (deep > 0) all.push(tear(x, y, deep, k, `${d.uid}w${i}`)); });
  if (lid !== undefined) {
    const { at: [x, y], r } = EYE, id = `${d.uid}eye`, [lx, ly] = looks ?? [0, 0.2], l = Math.hypot(lx, ly) || 1, go = Math.min(1, l) * 11, px = x + (lx / l) * go, py = y + (ly / l) * go, edge = y - r + 2 * r * (1 - lid);
    all.push(`<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><g clip-path="url(#${id})"><rect x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" fill="${HERS.cream}"/><circle cx="${n(px)}" cy="${n(py)}" r="19" fill="#8c4a2f" stroke="${INK}" stroke-width="${n((PEN * 0.7) / k)}"/><circle cx="${n(px)}" cy="${n(py)}" r="11.5" fill="${INK}"/><circle cx="${n(px - 5)}" cy="${n(py - 6)}" r="3" fill="#fffdf6"/>${lid >= 1 ? "" : `<path d="M${x - r - 2} ${y - r - 2}H${x + r + 2}V${n(edge)}Q${x} ${n(edge + 7 * (1 - lid))} ${x - r - 2} ${n(edge)}Z" fill="${HERS.skin}" stroke="${INK}" stroke-width="${n(PEN / k)}"/>`}</g><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${INK}" stroke-width="${n(PEN / k)}"/>`);
  }
  all.push(...arms.map((a) => hand(a, { ...d, k }, "rest")));
  return `<g transform="translate(${n(at[0])} ${n(at[1])})${turn === 0 ? "" : ` rotate(${n(turn)} ${n((w / 2) * s)} ${n((h / 2) * s)})`} scale(${n(s)})">${all.join("")}</g>`;
}
/** A container from its side. */
function crate(paint: number, x: number, y: number, w: number, h: number, k: number): string {
  const fill = PAINT[paint % PAINT.length]!, l = x - w / 2, t = y - h / 2;
  return `<rect x="${n(l)}" y="${n(t)}" width="${n(w)}" height="${n(h)}" fill="${fill}" stroke="${INK}" stroke-width="${n(PEN / k)}"/>${[1, 2, 3, 4, 5].map((i) => `<path d="M${n(l + (w * i) / 6)} ${n(t + h * 0.09)}V${n(t + h * 0.91)}" stroke="${INK}" stroke-width="${n((PEN * 0.6) / k)}" opacity=".75"/>`).join("")}<path d="M${n(l)} ${n(t + h * 0.09)}H${n(l + w)}M${n(l)} ${n(t + h * 0.91)}H${n(l + w)}" stroke="${INK}" stroke-width="${n((PEN * 0.6) / k)}"/>`;
}

function ship({ kind, at: [x, y], long, turn = 0, flip, as, dark }: Extract<Thing, { t: "ship" }>, d: Draws): string {
  const own_ = hullOf(kind, as); if (own_ === null) return "";
  // Never in other proportions than it was painted in, whatever its row says.
  const real = d.size(url(own_.name)), high = real === null ? own_.h : (own_.w * real.h) / real.w, it = { ...own_, h: high, mid: [own_.mid[0], (own_.mid[1] * high) / own_.h] as Point };
  const s = long / it.whole;
  if (as === "left" || as === "right") {
    // A crack from top to foot, the same on both sides of it.
    const r = shaken(`crack${kind}`), x0 = -it.mid[0], y0 = -it.mid[1], steps = 9, edge = Array.from({ length: steps + 1 }, (_, i): Point => [0.035 * it.w * r() * (i % 2 === 0 ? 1 : -1) + 0.012 * it.w * (i - steps / 2), y0 + (it.h * i) / steps]), far = as === "left" ? x0 : x0 + it.w, id = `hf-crack-${kind}-${as}`, d = `M${n(far)} ${n(y0)}L${edge.map((p) => `${n(p[0])} ${n(p[1])}`).join("L")}L${n(far)} ${n(y0 + it.h)}Z`;
    return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)}) scale(${s})"><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${image(url(it.name), x0, y0, it.w, it.h)}</g><path d="M${edge.map((p) => `${n(p[0])} ${n(p[1])}`).join("L")}" fill="none" stroke="${INK}" stroke-width="${n(3.4 / s)}" stroke-linejoin="round"/></g>`;
  }
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)}) scale(${flip === true ? -s : s} ${s})"${dark === true ? ' filter="url(#hf-dark)"' : ""}>${image(url(it.name), -it.mid[0], -it.mid[1], it.w, it.h)}</g>`;
}

function piece({ name, at: [x, y], wide, turn = 0, flip }: Extract<Thing, { t: "piece" }>, d: Draws): string {
  const src = url(name), own = d.size(src); if (own === null) return ""; const high = (wide * own.h) / own.w;
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(turn)})${flip === true ? " scale(-1 1)" : ""}">${image(src, -wide / 2, -high / 2, wide, high)}</g>`;
}
function person({ id, at: [x, y], high, flip }: Extract<Thing, { t: "person" }>, d: Draws): string {
  const src = painted(`whole/${id}`), own = src === null ? null : d.size(src); if (src === null || own === null) return "";
  const s = high / own.h; return `<g transform="translate(${n(x)} ${n(y)}) scale(${flip === true ? -1 : 1} 1)">${contoured(image(src, (-own.w * s) / 2, -high, own.w * s, high), PEN / d.k)}</g>`;
}

/** A length of her arm: two edges, a flat shade along the one that is away from the light. */
function beam(a: Point, b: Point, wa: number, wb: number, k: number): string {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, [ux, uy] = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], side = (p: Point, w: number, q: number): Point => [p[0] - uy * w * q, p[1] + ux * w * q], low = -uy * 0.55 + ux * 0.835 > 0 ? 1 : -1;
  return poly([side(a, wa / 2, 1), side(b, wb / 2, 1), side(b, wb / 2, -1), side(a, wa / 2, -1)], HERS.skin, k) + poly([side(a, wa / 2, low * 0.94), side(b, wb / 2, low * 0.94), side(b, wb / 2, low * 0.3), side(a, wa / 2, low * 0.3)], HERS.shade, k, 0);
}
const joint = ([x, y]: Point, r: number, k: number): string => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${HERS.skin}" stroke="${INK}" stroke-width="${n(PEN / k)}"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.6)}" fill="${HERS.cream}" stroke="${INK}" stroke-width="${n((PEN * 0.8) / k)}"/><circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.24)}" fill="${INK}"/>`;
/** The pictures of her hands: 520 by 540 dots, the wrist at the left edge, 125 wide round 270; over its knuckles a plain one is 236 wide. */
const HAND = { w: 520, h: 540, mid: 270, wrist: 122, knuckles: 236 } as const;
/** `only`: its post, or all but that. */
function hand({ part, from, bend, to, turn, size, flip }: Hand, d: Draws, only?: "post" | "rest"): string {
  const name = handPicture(part), s = size / HAND.knuckles, w = HAND.wrist * s, elbow = bend ?? [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2] as const;
  const a = (turn * Math.PI) / 180, in_: Point = [to[0] + Math.cos(a) * 5 * s, to[1] + Math.sin(a) * 5 * s];
  if (only === "post") return beam(from, elbow, w * 1.55, w * 1.25, d.k);
  return `${only === "rest" ? "" : beam(from, elbow, w * 1.55, w * 1.25, d.k)}${beam(elbow, in_, w * 1.2, w, d.k)}${bend === undefined ? "" : joint(elbow, w * 0.68, d.k)}${name === null ? "" : `<g transform="translate(${n(to[0])} ${n(to[1])}) rotate(${n(turn)}) scale(${n(s)} ${n(flip === true ? -s : s)})">${image(url(name), 0, -HAND.mid, HAND.w, HAND.h)}</g>`}`;
}

/** A torn plate: long, bent, one end split. */
function bits({ at, n: many, far, of, size, seed, way = [0, 0] }: Extract<Thing, { t: "bits" }>, d: Draws): string {
  const r = shaken(`bits${seed}`), hues = PIECES[of];
  return Array.from({ length: many }, (_, i) => {
    const a = Math.PI * r(), l = far * (0.25 + 0.75 * Math.abs(r())), x = at[0] + Math.cos(a) * l + way[0] * l, y = at[1] + Math.sin(a) * l + way[1] * l, long = size * (0.7 + 0.9 * Math.abs(r())), high = long * (0.24 + 0.22 * Math.abs(r())), bow = 0.35 * long * r(), t = Math.PI * r(), c = Math.cos(t), s = Math.sin(t);
    const p = (u: number, v: number): string => `${n(x + u * c - v * s)} ${n(y + u * s + v * c)}`;
    return `<path d="M${p(-long / 2, -high / 2)}Q${p(0, -high / 2 + bow)} ${p(long * 0.48, -high * 0.62)}L${p(long * 0.34, -high * 0.1)}L${p(long * 0.56, high * 0.42)}Q${p(0, high / 2 + bow)} ${p(-long * 0.42, high / 2)}L${p(-long * 0.56, high * 0.06)}Z" fill="${hues[(i + seed) % hues.length]}" stroke="${INK}" stroke-width="${n((PEN * 0.85) / d.k)}" stroke-linejoin="round"/>`;
  }).join("");
}
function blood({ at, n: many, far, size, seed, way = [0, 0] }: Extract<Thing, { t: "blood" }>, d: Draws): string {
  const r = shaken(`blood${seed}`);
  return Array.from({ length: many }, (_, i) => { const t = (i + 1) / many, x = at[0] + way[0] * far * t + far * 0.3 * t * r(), y = at[1] + way[1] * far * t + far * 0.3 * t * r(), q = size * (1 - 0.6 * t) * (0.6 + 0.5 * Math.abs(r())); return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(q * (1 + 0.18 * r()))}" ry="${n(q)}" fill="${HERS.blood}" stroke="${INK}" stroke-width="${n((PEN * 0.85) / d.k)}"/><path d="M${n(x - q * 0.45)} ${n(y - q * 0.2)}a${n(q * 0.5)} ${n(q * 0.5)} 0 0 1 ${n(q * 0.4)} ${n(-q * 0.32)}" fill="none" stroke="#f0a79f" stroke-width="${n((PEN * 0.7) / d.k)}" stroke-linecap="round"/>`; }).join("");
}
/** Shells that go up: short, dark, blunt at the back, each somewhere on its way and none on another's. */
function shells({ from, wide, to, narrow, n: many, size, seed }: Extract<Thing, { t: "shells" }>, d: Draws): string {
  const r = shaken(`shells${seed}`);
  return Array.from({ length: many }, (_, i) => {
    const u = (i + 0.5) / many - 0.5, a: Point = [from[0] + u * wide, from[1]], b: Point = [to[0] + u * narrow + 0.03 * narrow * r(), to[1]], t = 0.16 + 0.72 * (((i * 5) % many) + 0.5) / many, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, deg = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, s = size, tail = Math.min(0.9 * t * l, s * 3.4);
    return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(deg)})">${[-0.2, 0.2].map((q) => `<path d="M${n(-s * 0.7)} ${n(q * s)}H${n(-s * 0.7 - tail)}" stroke="${INK}" stroke-width="${n((PEN * 0.6) / d.k)}" stroke-linecap="round"/>`).join("")}<path d="M${n(-s / 2)} ${n(-s * 0.21)}H${n(s * 0.16)}Q${n(s * 0.5)} ${n(-s * 0.16)} ${n(s * 0.6)} 0Q${n(s * 0.5)} ${n(s * 0.16)} ${n(s * 0.16)} ${n(s * 0.21)}H${n(-s / 2)}Z" fill="${i % 3 === 0 ? "#b5473a" : "#4a5163"}" stroke="${INK}" stroke-width="${n((PEN * 0.8) / d.k)}" stroke-linejoin="round"/></g>`;
  }).join("");
}
function goes({ from, to, wide, n: many }: Extract<Thing, { t: "goes" }>, d: Draws): string {
  const l = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1, [ux, uy] = [(to[0] - from[0]) / l, (to[1] - from[1]) / l], r = shaken(`goes${from[0]}${to[1]}`);
  return Array.from({ length: many }, (_, i) => { const q = ((i + 0.5) / many - 0.5) * wide, a = 0.2 * Math.abs(r()), b = 1 - 0.3 * Math.abs(r()); return `<path d="M${n(from[0] - uy * q + ux * l * a)} ${n(from[1] + ux * q + uy * l * a)}L${n(from[0] - uy * q + ux * l * b)} ${n(from[1] + ux * q + uy * l * b)}" stroke="${INK}" stroke-width="${n((PEN * 0.8) / d.k)}" stroke-linecap="round"/>`; }).join("");
}

/** All of it as it is drawn; null while a picture of it is not here. */
export function shotArt(shot: Shot, size: Size): Art | null {
  const { w, h, sky, at, k, turn = 0, mirror, things } = shot;
  if (filesOfShot(shot).some((src) => size(src) === null)) return null;
  const uid = `sh${[...JSON.stringify(shot)].reduce((a, c) => Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(36)}`, d: Draws = { size, k, uid }, flat = FLAT[sky], act = { act1: SKIES[0], act2: SKIES[1], act3: SKIES[2] }[sky as "act1"];
  // The painted sky fills the panel, and what lies below in it stays below.
  const wide = Math.max(w, (h * 1672) / 941), high = (wide * 941) / 1672, ground = flat !== undefined ? `<linearGradient id="${uid}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${flat[0]}"/><stop offset="1" stop-color="${flat[1]}"/></linearGradient><rect width="${w}" height="${h}" fill="url(#${uid}g)"/>` : act === undefined ? "" : `<image href="${act}" x="${n(w - wide)}" y="${n(h - high)}" width="${n(wide)}" height="${n(high)}" preserveAspectRatio="none"/>`;
  const all = things.map((q, i) => { const one = { ...d, uid: `${uid}${i}` }; switch (q.t) { case "her": return her(q, one); case "ship": return ship(q, one); case "piece": return piece(q, one); case "shells": return shells(q, one); case "city": { const it = cityOf(q.lights, TOWN), k_ = q.wide / it.w; return !("svg" in it) ? "" : `<g transform="translate(${n(q.at[0] - q.wide / 2)} ${n(q.at[1] - it.h * k_)}) scale(${k_})">${it.svg}</g>`; } case "hand": return hand(q, one); case "bits": return bits(q, one); case "blood": return blood(q, one); case "goes": return goes(q, one); case "person": return person(q, one); case "box": return `<g transform="translate(${n(q.at[0])} ${n(q.at[1])}) rotate(${n(q.turn ?? 0)})">${crate(paintOf(q.n), 0, 0, q.size, q.size, k)}</g>`; case "field": return poly(q.points, q.fill, k, q.line === true ? 1 : 0); } }).join("");
  return { w, h, svg: `${ground}<g transform="translate(${n(w / 2)} ${n(h / 2)}) rotate(${n(turn)}) scale(${n(mirror === true ? -k : k)} ${n(k)}) translate(${n(-at[0])} ${n(-at[1])})">${all}</g>` };
}
