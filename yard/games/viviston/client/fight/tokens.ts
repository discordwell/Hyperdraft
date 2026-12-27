// An icon and its number on the board, and in a small word after it when that comes, unless it is as this turn ends: "next", "in 2". `look/icons.ts` has how each looks.

import { type Painting, picture } from "../../look/art.ts";
import { type Icon, ICONS, WIDE } from "../../look/icons.ts";
import { forPage, shipOf } from "../../look/ships.ts";
import type { Spot } from "./arms-types.ts";
import { C, font, stood, write } from "./ink.ts";

/** `face`: somebody aboard, in place of an icon. `icon`: none for a number that the ring it stands on explains. `n`: its number. `dots`: it comes in so many turns, 1 with the next; none: as this one ends. `of`: which kind of ship comes, for that is seen by its outline. */
export type Token = { readonly icon?: Icon | undefined; readonly face?: string | undefined; readonly n?: string | number | undefined; readonly dots?: number | undefined; /** Of a blow: on so many bays. */ readonly times?: number | undefined; readonly of?: string | undefined; readonly color?: string | undefined; /** How high it is, as a part of the others: what is to come is smaller. */ readonly size?: number | undefined };
/** Where it stands: its corner and its size. */
export type Stands = Spot & { readonly w: number; readonly h: number };

/** In heights of its number: how high an icon is, the gaps, and the word that says when. */
/** So high is a sign beside a number, in heights of that. */
export const HIGH = 1.28;
const GAP = 0.2, WHEN = { high: 0.68, least: 9.5, gap: 0.24 }, APART = 0.75, SHIP = 2.1, DARK = "rgba(4,6,10,.9)", EDGE = 2.2;
const paths = new Map<Icon, readonly { readonly path: Path2D; readonly line: number | undefined }[]>();
const layersOf = (icon: Icon): NonNullable<ReturnType<typeof paths.get>> => { let it = paths.get(icon); if (it === undefined) paths.set(icon, (it = ICONS[icon].map(([d, line]: readonly [string, number?]) => ({ path: new Path2D(d), line })))); return it; };

/** One icon so high, by its left edge and its middle. */
export function icon(g: CanvasRenderingContext2D, which: Icon, x: number, y: number, size: number, color: string): void {
  const k = size / 24; g.save(); g.translate(x, y - size / 2); g.scale(k, k); g.lineJoin = g.lineCap = "round";
  for (const { path, line } of layersOf(which)) { g.strokeStyle = DARK; g.lineWidth = (line ?? 0) + EDGE; g.stroke(path); if (line === undefined) { g.fillStyle = color; g.fill(path, "evenodd"); } else { g.strokeStyle = color; g.lineWidth = line; g.stroke(path); } }
  g.restore();
}

/** The outline of a ship of this kind, as it hangs in the sky, once its picture is there. */
const outlines = new Map<string, HTMLCanvasElement | null>();
export function outline(kind: string, wide: number, color: string): HTMLCanvasElement | null {
  const key = `${kind} ${Math.round(wide)} ${color}`, had = outlines.get(key), s = shipOf(kind, 0); if (had !== undefined || s === null) return had ?? null;
  outlines.set(key, null);
  void Promise.all(forPage(s).map(picture)).then((all) => {
    const w = Math.round(2 * wide), h = Math.round(w * 0.62), k = Math.min((0.94 * w) / s.w, s.level === true ? (0.94 * h) / (2 * s.mid[1]) : Infinity), laid = (paint: string): HTMLCanvasElement => { const c = Object.assign(document.createElement("canvas"), { width: w, height: h }), g = c.getContext("2d")!; g.translate(w / 2, h / 2); g.rotate(s.level === true ? 0 : -0.3); g.scale(k, k); for (const im of all) g.drawImage(im, -s.mid[0], -s.mid[1]); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = paint; g.fillRect(0, 0, w, h); return c; };
    const out = Object.assign(document.createElement("canvas"), { width: w, height: h }), g = out.getContext("2d")!, dark = laid("#04060a"), e = w / 44; for (let i = 0; i < 12; i++) g.drawImage(dark, Math.cos(i * 0.5236) * e, Math.sin(i * 0.5236) * e); g.drawImage(laid(color), 0, 0); outlines.set(key, out);
  }).catch(() => outlines.delete(key));
  return null;
}

/** Somebody's small round face, once its picture is there. */
const faces = new Map<string, Painting | null>();
/** Its picture is fetched, before it is needed. */
export function knowsFace(who: string): void { if (!faces.has(who)) { faces.set(who, null); picture(`face-${who}`).then((it) => { faces.set(who, it); }, () => faces.delete(who)); } }
function face(g: CanvasRenderingContext2D, who: string, at: Spot, r: number): void {
  knowsFace(who);
  const it = faces.get(who); g.save(); g.fillStyle = DARK; g.beginPath(); g.arc(at.x, at.y, r + EDGE / 2, 0, 7); g.fill();
  if (it != null) { g.beginPath(); g.arc(at.x, at.y, r, 0, 7); g.clip(); g.drawImage(it, at.x - r, at.y - r, 2 * r, 2 * r); }
  g.restore();
}

const STROKES = (times: number): number => (times > 1 ? 0.28 + 0.4 * times : 0);
const wide = (g: CanvasRenderingContext2D, { icon: which, face: who, n, dots = 0, times = 1, of, size = 1 }: Token, high: number): { readonly icon: number; readonly n: number; readonly all: number } => {
  const px = high * size; g.font = font(px); const own = who !== undefined ? HIGH * px : which === undefined ? 0 : which === "comes" && of !== undefined && shipOf(of, 0) !== null ? SHIP * HIGH * px : ((WIDE[which] ?? 24) / 24) * HIGH * px, text = n === undefined ? 0 : (which === undefined ? 0 : GAP * px) + g.measureText(String(n)).width + STROKES(times) * px;
  return { icon: own, n: text, all: own + text + waitWide(g, dots, px) };
};
/** How wide so many of them are, side by side. */
export const broad = (g: CanvasRenderingContext2D, all: readonly Token[], px: number, apart = APART): number => all.reduce((n, q) => n + wide(g, q, px).all, apart * px * Math.max(0, all.length - 1));
/** After a number that comes on so many bays: a small mark for each, a stroke for a cut, a block for a blunt one and a point that looks down for a missile. A turn is a round dot (asked for so, 2026-12-23). */
export function each(g: CanvasRenderingContext2D, times: number, as: "edge" | "block" | "missile", x: number, y: number, px: number, color: string): void {
  const wide = 0.26 * px, step = 0.4 * px; g.save(); g.shadowBlur = 0; g.lineCap = "butt"; g.setLineDash([]);
  for (const [more, tone] of [[0.11 * px, DARK], [0, color]] as const) for (let i = 0; i < times; i++) {
    const at = x + 0.28 * px + step * i; if (as === "missile") { const m = 1.7 * more; g.fillStyle = tone; g.beginPath(); g.moveTo(at - 0.03 * px - m, y - 0.2 * px - more); g.lineTo(at + wide + 0.03 * px + m, y - 0.2 * px - more); g.lineTo(at + wide / 2, y + 0.22 * px + 1.5 * m); g.closePath(); g.fill(); continue; }
    if (as === "block") { g.fillStyle = tone; g.fillRect(at - more, y - 0.5 * wide - more, wide + 2 * more, wide + 2 * more); continue; }
    g.strokeStyle = tone; g.lineWidth = 0.13 * px + 2 * more; g.beginPath(); g.moveTo(at + wide + 0.6 * more, y - 0.22 * px - more); g.lineTo(at - 0.6 * more, y + 0.22 * px + more); g.stroke();
  }
  g.restore();
}
/** When it comes, by the turns that it waits: the turn after this one is the next. It was a dot for each turn, and two of five could not tell whether one of them meant the end of this turn or of the next (2026-12-26). "In 2" was the next one or the one after it to three of three; which turn it is, if it is later than that, says the sentence (`inTurns`). */
export const wordOf = (waits: number): string => (waits === 1 ? "next" : waits === 2 ? "after next" : "later");
const small = (px: number): number => Math.max(WHEN.least, WHEN.high * px);
/** So much room that word takes after a number so high, with the gap before it; none for what comes as this turn ends. */
export function waitWide(g: CanvasRenderingContext2D, waits: number, px: number): number { if (waits <= 0) return 0; const was = g.font; g.font = font(small(px)); const w = g.measureText(wordOf(waits)).width; g.font = was; return WHEN.gap * px + w; }
/** That word, after a number that ends at `x`. */
export function turns(g: CanvasRenderingContext2D, waits: number, x: number, y: number, px: number, color: string): void { if (waits > 0) write(g, wordOf(waits), x + WHEN.gap * px, y + 0.04 * px, small(px), color, "left"); }
/** Lays them side by side, their numbers `px` high, and says where each of them stands. */
export function lay(g: CanvasRenderingContext2D, all: readonly Token[], at: Spot, px: number, align: "left" | "center" | "right" = "center", color: string = C.bone, /** The gap between two, in heights of the number. */ apart = APART): readonly Stands[] {
  const whole = broad(g, all, px, apart); let x = align === "left" ? at.x : align === "right" ? at.x - whole : at.x - whole / 2;
  return all.map((q) => {
    const w = wide(g, q, px), own = px * (q.size ?? 1), high = HIGH * own, paint = q.color ?? color, from = x, ship = q.icon === "comes" && q.of !== undefined ? outline(q.of, w.icon, paint) : null;
    if (q.face !== undefined) face(g, q.face, { x: from + w.icon / 2, y: at.y }, w.icon / 2);
    else if (ship !== null) { const h = (w.icon * ship.height) / ship.width; g.drawImage(ship, from, at.y - h / 2, w.icon, h); const r = 0.27 * high, c = { x: from + w.icon - r - 1, y: at.y + 0.3 * high }; g.lineCap = "round"; for (const [line, tone] of [[0.24 * high, DARK], [0.13 * high, paint]] as const) { g.lineWidth = line; g.strokeStyle = tone; g.beginPath(); g.moveTo(c.x - r, c.y); g.lineTo(c.x + r, c.y); g.moveTo(c.x, c.y - r); g.lineTo(c.x, c.y + r); g.stroke(); } }
    else if (q.icon !== undefined) icon(g, q.icon, from + (w.icon - ((WIDE[q.icon] ?? 24) / 24) * high) / 2, at.y, high, paint);
    if (q.icon !== undefined || q.face !== undefined) stood(g, { x: from + w.icon / 2, y: at.y, r: high / 2 });
    if (q.n !== undefined) write(g, q.n, from + w.icon + (q.icon === undefined ? 0 : GAP * own), at.y, own, paint, "left");
    if ((q.times ?? 1) > 1) each(g, q.times!, q.icon === "block" ? "block" : "edge", from + w.icon + w.n - STROKES(q.times!) * own, at.y, own, paint);
    turns(g, q.dots ?? 0, from + w.icon + w.n, at.y, own, paint);
    x += w.all + apart * px; return { x: from, y: at.y - high / 2, w: w.all, h: high };
  });
}
