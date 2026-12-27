// An arm of a kind of its own in ink, small and by itself: one of her cranes with its hand, and on it the one thing that this kind does, so that no two of the six look alike (asked for so, 2026-12-26). `content/arms.ts` says what that is.
import { useEffect, useRef } from 'react';
import type { Spot } from '../client/fight/arms-types.ts';
import { picture } from './art.ts';
import { TONES } from './flank.ts';
import { INKED } from './holds.ts';
import { inkJib } from './ink-jib.ts';
import { boom } from './jib.ts';
import type { Painting } from './softly.ts';

/** All of it is laid out on a page so large, and is fitted into the room it gets, with its foot on the lower edge. */
const PAGE = { w: 300, h: 197 } as const, /** so far everything is under the upper edge: the heel of its joint stands up there */ UNDER = 21, INK = '#231f2b', IRON = '#8d8580', IVORY = '#eadfc6';
type Made = Readonly<Record<string, Painting>>;
type Pen = CanvasRenderingContext2D;
/** Which of her hands each has, what else is in it, and how it is drawn. */
type Kind = { readonly pictures: readonly string[]; readonly draws: (g: Pen, d: number, made: Made) => void };
const HAND = { open: 'part-ink-plain-bare', grip: 'part-ink-plain-grip', fist: 'part-ink-plain-fist', tired: 'part-ink-plain-tired', hold: 'part-ink-plain-hold' } as const;

/** A hand from its wrist on; `turn` 0: it hangs straight down. `wide`: over its knuckles. */
function hand(g: Pen, im: Painting, { x, y }: Spot, wide: number, turn = 0): void { const s = wide / INKED.knuckles; g.save(); g.translate(x, y); g.rotate(Math.PI + turn); g.scale(s, s); g.drawImage(im, -INKED.wrist.x, -INKED.wrist.y); g.restore(); }
function thing(g: Pen, im: Painting, { x, y }: Spot, wide: number, turn = 0): void { const h = (wide * im.height) / im.width; g.save(); g.translate(x, y); g.rotate(turn); g.drawImage(im, -wide / 2, -h / 2, wide, h); g.restore(); }
/** One flat piece with a firm line round it. */
function piece(g: Pen, fill: string, goes: () => void, line = 2.6): void { g.lineJoin = g.lineCap = 'round'; g.beginPath(); goes(); g.fillStyle = fill; g.fill(); g.strokeStyle = INK; g.lineWidth = line; g.stroke(); }
const dot = (g: Pen, { x, y }: Spot, r: number, fill: string): void => piece(g, fill, () => g.arc(x, y, r, 0, 7), 2);
/** The arm: from its foot up to its joint, and from there down to the wrist. `thick`: 1 as the others. Gives where its joint is, and any place of its post, 0 at the foot and 1 at the joint, so far to the side of its middle, with the way it goes there. */
function arm(g: Pen, d: number, foot: number, wrist: Spot, high: number, thick = 1, { a, e, f } = g.getTransform()): { readonly joint: Spot; readonly on: (t: number, side?: number) => Spot; readonly way: number } {
  const k = a / d, unit = 1.12 * thick, it = boom({ x: foot, y: g.canvas.height / a - f / a + 14 }, { x: 0, y: -1 }, wrist, { x: 0, y: 1 }, Math.max(10, wrist.y - high), unit), all = it.line.map((p) => ({ x: p.x * k + e / d, y: p.y * k + f / d }));
  g.save(); inkJib(g, d, { line: all, bend: it.bend, from: 0, unit: unit * k, her: () => 0, tones: TONES, hand: null, light: 1, spent: 0 }); g.restore();
  const b = it.line[0]!, joint = it.line[Math.round(it.bend)]!, way = Math.atan2(joint.y - b.y, joint.x - b.x); return { joint, way, on: (t, side = 0) => ({ x: b.x + t * (joint.x - b.x) - side * Math.sin(way), y: b.y + t * (joint.y - b.y) + side * Math.cos(way) }) };
}
/** An iron plate with a bolt at each end, from one place to another. */
function strut(g: Pen, a: Spot, b: Spot, wide: number): void {
  const l = Math.hypot(b.x - a.x, b.y - a.y), x = ((b.y - a.y) / l) * wide, y = (-(b.x - a.x) / l) * wide, u = ((b.x - a.x) / l) * wide, v = ((b.y - a.y) / l) * wide;
  piece(g, IRON, () => { g.moveTo(a.x + x - u, a.y + y - v); g.lineTo(b.x + x + u, b.y + y + v); g.lineTo(b.x - x + u, b.y - y + v); g.lineTo(a.x - x - u, a.y - y - v); g.closePath(); }); for (const p of [a, b]) dot(g, p, wide * 0.45, IVORY);
}
const KINDS: Readonly<Record<string, Kind>> = {
  /* never tires, and lets go only by throwing: iron is bolted across its bend */
  davit: { pictures: [HAND.grip, 'box-0'], draws(g, d, m) { const w = { x: 188, y: 72 }; thing(g, m['box-0']!, { x: 188, y: 138 }, 122, 0.03); const { on, joint } = arm(g, d, 104, w, 22); strut(g, on(0.52), { x: w.x + 2, y: w.y - 11 }, 8.5); piece(g, IRON, () => g.roundRect(joint.x - 17, joint.y - 17, 34, 34, 5)); for (const [x, y] of [[-10, -10], [10, -10], [10, 10], [-10, 10]] as const) dot(g, { x: joint.x + x, y: joint.y + y }, 3, IVORY); hand(g, m[HAND.grip]!, w, 56); } },
  /* what it holds cannot be struck: plates are folded round it */
  shyOne: { pictures: [HAND.hold, 'box-5'], draws(g, d, m) {
    const w = { x: 186, y: 56 }, mid = { x: w.x, y: 116 }; arm(g, d, 92, w, 20); piece(g, '#5d6580', () => g.arc(mid.x, mid.y, 58, 0, 7)); thing(g, m['box-5']!, { x: mid.x, y: mid.y + 8 }, 82); hand(g, m[HAND.hold]!, w, 44);
    for (const side of [-1, 1] as const) { g.save(); g.translate(mid.x, mid.y); g.scale(side, 1); for (const [r, deep, fill] of [[63, 21, '#8d96b1'], [70, 13, '#a0a8c0']] as const) piece(g, fill, () => { g.arc(0, 0, r, -1.02, 1.36); g.arc(0, 0, r - deep, 1.36, -1.02, true); g.closePath(); }); for (const a of [-0.8, 0.15, 1.12]) dot(g, { x: 63 * Math.cos(a), y: 63 * Math.sin(a) }, 2.8, IVORY); g.restore(); }
  } },
  /* squeezes once more after the others: a fist on a container that has given way, and the strokes of the second time */
  nightWatch: { pictures: [HAND.fist, 'box-knocked'], draws(g, d, m) {
    const w = { x: 184, y: 62 }; arm(g, d, 96, w, 20); thing(g, m['box-knocked']!, { x: 184, y: 128 }, 150, -0.06); hand(g, m[HAND.fist]!, w, 64);
    g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 3.6; for (const side of [-1, 1]) for (const [far, high] of [[88, 15], [99, 23]] as const) { g.beginPath(); g.ellipse(w.x + side * far, 126 - side * 5, 7, high, 0, side > 0 ? -1.1 : Math.PI - 1.1, side > 0 ? 1.1 : Math.PI + 1.1); g.stroke(); }
  } },
  /* is filled with the hand that was spent last: a duct with a wide mouth, out of which that hand comes again */
  backDoor: { pictures: [HAND.tired], draws(g, d, m) {
    const w = { x: 188, y: 70 }, { on, way } = arm(g, d, 98, w, 22, 1.3);
    for (const t of [0.24, 0.47, 0.7]) { const p = on(t); g.save(); g.translate(p.x, p.y); g.rotate(way); piece(g, IVORY, () => g.roundRect(-4.5, -21, 9, 42, 3), 2.2); g.restore(); }
    piece(g, '#8d96b1', () => { g.moveTo(w.x - 19, w.y - 24); g.lineTo(w.x + 19, w.y - 24); g.lineTo(w.x + 38, w.y + 12); g.lineTo(w.x - 38, w.y + 12); g.closePath(); }); piece(g, IVORY, () => g.ellipse(w.x, w.y + 12, 40, 8.5, 0, 0, 7)); piece(g, '#2e2a3a', () => g.ellipse(w.x, w.y + 12, 32, 5.4, 0, 0, 7), 1.6);
    /* its wrist is in the dark of the mouth */ g.save(); g.beginPath(); g.ellipse(w.x, w.y + 12, 32, 5.4, 0, 0, 7); g.rect(0, w.y + 12, PAGE.w, PAGE.h); g.clip(); hand(g, m[HAND.tired]!, { x: w.x, y: w.y - 2 }, 54); g.restore();
  } },
  /* three places while a wound is open, and none without: red, with three hands */
  redArm: { pictures: [HAND.open], draws(g, d, m) {
    const w = { x: 184, y: 54 }; arm(g, d, 88, w, 20); for (const [x, turn] of [[-15, 0.95], [15, -0.95], [0, 0]] as const) hand(g, m[HAND.open]!, { x: w.x + x, y: w.y + (turn === 0 ? 14 : 8) }, 42, turn); piece(g, '#8d96b1', () => g.ellipse(w.x, w.y + 8, 26, 14, 0, 0, 7));
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(203,62,44,.5)'; g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore();
  } },
  /* acts twice, and takes what takes two places: twice as strong, with two rods along it, and two containers in its hand */
  crane: { pictures: [HAND.hold, 'box-3', 'box-1'], draws(g, d, m) {
    const w = { x: 192, y: 68 }; thing(g, m['box-3']!, { x: 192, y: 114 }, 124); thing(g, m['box-1']!, { x: 192, y: 154 }, 124); const { on, joint } = arm(g, d, 104, w, 34, 1.6);
    for (const side of [-15, 15]) { strut(g, on(0.1, side * 0.9), on(0.78, side * 0.72), 4.6); } dot(g, joint, 22, '#8d96b1'); dot(g, joint, 9, IVORY); hand(g, m[HAND.hold]!, w, 62);
  } },
};
/** Where its foot is and where its hand, across the page it is laid out on, in shares of that; and how high that page is for its breadth. */
export const STANDS = { foot: 100 / PAGE.w, hand: 188 / PAGE.w, high: PAGE.h / PAGE.w } as const;
/** Whether it is drawn here. */
export const isDrawn = (kind: string): boolean => KINDS[kind] !== undefined;
/** Draws it on this sheet, so wide and so high in pixels of the page, once its pictures are here. */
export async function drawn(c: HTMLCanvasElement, kind: string, w: number, h: number, still: () => boolean = () => true, /** so many pixels more of its post are seen under that */ post = 0): Promise<void> {
  const it = KINDS[kind]; if (it === undefined) return; const all = await Promise.all(it.pictures.map(async (name) => [name, await picture(name)] as const)), g = c.getContext('2d'); if (!still() || g === null) return;
  const d = Math.min(3, Math.max(2, devicePixelRatio)), /* in a room that is no broader than high its hand is in the middle, and its foot is cut */ narrow = w < 1.3 * h, s = narrow ? h / PAGE.h : Math.min(w / PAGE.w, h / PAGE.h); c.width = Math.round(w * d); c.height = Math.round((h + post) * d);
  g.imageSmoothingQuality = 'high'; g.setTransform(d * s, 0, 0, d * s, narrow ? d * (w / 2 - 184 * s) : (d * (w - PAGE.w * s)) / 2, d * (h - PAGE.h * s)); g.translate(0, UNDER); it.draws(g, d, Object.fromEntries(all));
}
export function ArmPic({ kind, w, h }: { readonly kind: string; readonly w: number; readonly h: number }) {
  const at = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = at.current; if (c === null) return undefined; let here = true; drawn(c, kind, w, h, () => here).catch((e: unknown) => console.warn('an arm was not drawn', e));
    return () => { here = false; };
  }, [kind, w, h]);
  return <canvas ref={at} aria-hidden="true" style={{ width: w, height: h, display: 'block' }} />;
}
