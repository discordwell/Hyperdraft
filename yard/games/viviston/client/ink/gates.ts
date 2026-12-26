// Absolute in the ink dress (asked for so by the owner, 2026-12-26): one white wall that has no end, and in it ninety lids of the same white. The five before us open: then each is a dark hole
// with bars. Built for nine hundred, there is one man left in it, and he runs behind the gap under the lids from one open hole to the next; where he stands there is light. As gates.ts it is told
// by the stage what there is, and does no more than show it.

import { picture, type Painting } from "../../look/art.ts";
import type { Pieces } from "../../fight/types.ts";
import type { Spot } from "../fight/arms-types.ts";
import type { Page } from "../fight/niches.ts";
import type { Fight, Foe } from "../fight/seam.ts";
import { drifts, ease, type P, path, share } from "../fight/stone.ts";
import type { Doing } from "../fight/strikes.ts";
import type { Shown } from "../fight/gates.ts";
import { INKS } from "./inks.ts";
import { edgeAt, FOOT, PICTURE, SEATS, slitAt } from "./walls.ts";

const KIND = { wall: "everythingInItsPlace", lid: "station" } as const, UP = 30;
/** Seconds: a lid goes up or down; a new one falls shut; the lids he runs past in one. */
const TURNS = 0.32, FALLS = 0.34, RUNS = 3.4, /** So far the next one to open stands open already. */ AJAR = 0.08;
/** Down to here the pieces of its hull go, of which one breaks at a time. */
const BAND = 100;
const DARK = "#2a313b", WARM = "#ecc873", WHITE = "#efece2", SIDE = "#c5c8c4", SHADE = "#a9aeac";
/** It comes apart along straight lines: from where to where each piece of it goes. */
const CUTS: readonly (readonly P[])[] = (() => {
  const up = [-908, -640, -430, -288, -96, 96, 288, 430, 640, 908], low = [-908, -600, -470, -288, -130, 62, 288, 470, 600, 908];
  return up.slice(1).flatMap((_, i): (readonly P[])[] => { const [a, b, c, d] = [up[i]!, up[i + 1]!, low[i + 1]!, low[i]!], half = 0.34 + 0.12 * (i % 3), x = a + (d - a) * half, z = b + (c - b) * half, y = FOOT * half; return i < 2 || i > 6 ? [[[a, -60], [b, -60], [c, FOOT + 20], [d, FOOT + 20]]] : [[[a, -60], [b, -60], [z, y], [x, y]], [[x, y], [z, y], [c, FOOT + 20], [d, FOOT + 20]]]; });
})();
type Lid = { open: number; /** Since when it is there, if it fell shut in the place of one that was broken. */ readonly born: number; out: boolean; strikes: boolean };
type Seat = (typeof SEATS)[number];
const line = (s: CanvasRenderingContext2D, all: readonly P[]): void => { s.beginPath(); path(s, all); s.closePath(); };

export class InkGates {
  private readonly art = new Map<string, Painting>(); private readonly lids = new Map<number, Lid>(); private readonly gaps = new Map<number, number>(); private readonly sheet = document.createElement("canvas");
  /** Where he is, in lids from the middle, and where he stands: behind an open one, or null as he runs. */
  private he = { at: 0.5, to: null as number | null, way: 1 };
  private falls: { readonly i: number; readonly t: number }[] = []; private had: { readonly many: number; readonly gone: number } | null = null; private shut = 0;
  private ended: { readonly t: number; readonly from: number } | null = null;
  constructor() { for (const name of ["absolute-ink", "absolute-ink-open"]) void picture(name).then((im) => this.art.set(name, im)).catch(() => undefined); }

  private seatOf(slot: number): Seat { return SEATS[Math.max(0, Math.min(4, slot - 1))]!; }
  /** What becomes of each lid since the last picture, and where he runs. */
  private looks(v: Fight, now: number, dt: number, calm: boolean, { caught, rams, there, out }: Shown): void {
    const slots = new Set<number>();
    for (const f of v.foes) if (f.kind === KIND.lid) {
      slots.add(f.slot); const strikes = f.acts.some((a) => a.t === "shot" && (a.in ?? 0) <= 0), soon = f.acts.some((a) => a.t === "load" || a.t === "shot"), to = !there ? 0 : rams(f) ? 1 : caught(f) ? 0 : strikes ? 1 : soon ? AJAR : 0;
      const had = this.lids.get(f.slot) ?? { open: 0, born: this.gaps.has(f.slot) ? now : -99, out: false, strikes: false }; this.gaps.delete(f.slot);
      had.out = out(f); had.strikes = to === 1; had.open = calm ? to : had.open + Math.max(-dt / TURNS, Math.min(dt / TURNS, to - had.open)); this.lids.set(f.slot, had);
    }
    for (const slot of [...this.lids.keys()]) if (!slots.has(slot)) this.lids.delete(slot);
    const open = [...this.lids].filter(([, q]) => q.strikes && !q.out).map(([slot]) => slot), { he } = this;
    if (he.to === null || !open.includes(he.to)) he.to = open.toSorted((a, b) => Math.abs(this.seatOf(a).lid - he.at) - Math.abs(this.seatOf(b).lid - he.at))[0] ?? null;
    const goal = he.to === null ? null : this.seatOf(he.to).lid; if (goal === null || goal === he.at) return; const step = (RUNS * dt) / 1; he.way = Math.sign(goal - he.at); he.at = calm || Math.abs(goal - he.at) <= step ? goal : he.at + he.way * step;
  }
  /** Somebody small, bent forward as he runs; `high` in units of the page. */
  private man(s: CanvasRenderingContext2D, x: number, y: number, high: number, way: number, step: number, colour: string): void {
    const u = high / 10, legs = Math.sin(step); s.save(); s.translate(x, y); s.scale(way * u, u); s.strokeStyle = s.fillStyle = colour; s.lineCap = "round"; s.lineJoin = "round";
    s.lineWidth = 1.5; for (const q of [1, -1]) { s.beginPath(); s.moveTo(0, -4.4); s.lineTo(1.1 * q * legs + 0.7, -2.3); s.lineTo(2.7 * q * legs - 0.4, 0); s.stroke(); }
    s.lineWidth = 2.4; s.beginPath(); s.moveTo(0, -4.6); s.lineTo(1.5, -7.2); s.stroke(); s.lineWidth = 1.1; s.beginPath(); s.moveTo(1.3, -6.9); s.lineTo(2.6 - legs, -5.2); s.stroke(); s.beginPath(); s.arc(2.5, -8.7, 1.25, 0, 7); s.fill(); s.restore();
  }
  private lays(s: CanvasRenderingContext2D, im: Painting): void { s.drawImage(im, PICTURE.from, 0, PICTURE.w, PICTURE.h); }
  /** One of the five as it stands open: a dark hole with bars; where he is there is light, and he stands in it. */
  private hole(s: CanvasRenderingContext2D, slot: number, seat: Seat, lid: Lid, now: number): void {
    const open = this.art.get("absolute-ink-open"), whole = this.art.get("absolute-ink"); if (open === undefined || whole === undefined || lid.open < 0.004) return;
    s.save(); line(s, seat.line); s.clip(); this.lays(s, open);
    if (this.he.to === slot && Math.abs(this.he.at - seat.lid) < 0.02) { s.globalCompositeOperation = "lighten"; s.fillStyle = WARM; s.fillRect(seat.x - seat.wide, seat.y - seat.high, 2 * seat.wide, 2 * seat.high); s.globalCompositeOperation = "source-over"; this.man(s, seat.x - 0.24 * seat.wide, seat.y + seat.high - 2, 33 * seat.k, 1, 0.5 + 0.12 * Math.sin(now * 2.1), DARK); }
    // The lid goes straight up into the wall, and what is left of it hangs over the hole.
    const up = 2 * seat.high * ease(lid.open); s.save(); s.beginPath(); s.rect(seat.x - seat.wide, seat.y - seat.high - 1, 2 * seat.wide, 2 * seat.high - up + 1); s.clip(); s.translate(0, -up); this.lays(s, whole); s.restore();
    if (lid.open < 0.98) { const y = seat.y + seat.high - up; s.strokeStyle = INKS.black; s.lineWidth = 1.6; s.beginPath(); s.moveTo(seat.x - seat.wide, y); s.lineTo(seat.x + seat.wide, y); s.stroke(); }
    s.restore();
  }
  /** There was a lid, and it is broken out: its two halves fall, and in there it is dark. */
  private gap(s: CanvasRenderingContext2D, seat: Seat, t: number): void {
    const whole = this.art.get("absolute-ink"); s.save(); line(s, seat.line); s.fillStyle = DARK; s.fill(); s.strokeStyle = INKS.black; s.lineWidth = 1.6; s.stroke(); s.clip(); s.fillStyle = SIDE; for (const [at, from, to] of [[-0.4, 0, 0.34], [0.12, 0.7, 1], [0.52, 0, 0.22]] as const) s.fillRect(seat.x + at * seat.wide, seat.y + seat.high * (2 * from - 1), 0.12 * seat.wide, 2 * seat.high * (to - from)); s.restore();
    if (whole === undefined || t > 1.5) return;
    for (const side of [-1, 1]) { const { x, y, wide, high } = seat; s.save(); s.globalAlpha = 1 - ease((t - 0.7) / 0.8); s.translate(x + side * (0.5 * wide + 34 * t), y - 46 * t + 220 * t * t); s.rotate(side * 0.7 * t); s.translate(-x - side * 0.5 * wide, -y); s.beginPath(); path(s, [[x, y - high], [x + side * wide, y - high], [x + side * wide, y + high], [x - side * 0.2 * wide, y + high]]); s.closePath(); s.clip(); this.lays(s, whole); s.lineWidth = 3; s.strokeStyle = INKS.black; s.stroke(); s.restore(); }
  }
  /** Its hull goes in so many pieces, all as wide: those that are gone, the joints between the others, and the one that is broken now. */
  private pieces(s: CanvasRenderingContext2D, half: number, { many, gone, left, of }: Pieces, now: number): void {
    const one = (2 * half) / many, at = (i: number): number => i * one - half, foot = (x: number): number => Math.max(BAND * 0.96, edgeAt(x) + 8);
    for (let i = 0; i < gone; i++) {
      const [a, b] = [at(i), at(i + 1)], end = i + 1 < many && i + 1 > gone - 1; s.clearRect(a - 1, -80, b - a + 1, 80 + BAND);
      // One sees how thick it is: its floor, and the side of the piece that still stands.
      s.fillStyle = SHADE; s.strokeStyle = INKS.black; s.lineWidth = 1.8; s.save(); s.globalCompositeOperation = "source-atop"; s.fillRect(a, BAND, b - a, 7); s.restore(); s.save(); s.globalCompositeOperation = "source-atop"; s.beginPath(); s.moveTo(a, BAND); s.lineTo(b, BAND); s.moveTo(a, BAND + 7); s.lineTo(b, BAND + 7); s.stroke(); s.restore();
      if (end) { const top = edgeAt(b); if (top < BAND) { s.beginPath(); path(s, [[b, top], [b, BAND], [b - 11, BAND], [b - 11, top + 8]]); s.closePath(); s.fillStyle = SHADE; s.fill(); s.stroke(); } }
    }
    s.save(); s.globalCompositeOperation = "source-atop"; s.strokeStyle = INKS.black; s.lineWidth = 1.3; for (let i = gone + 1; i < many; i++) { const x = at(i); s.beginPath(); s.moveTo(x, -4); s.lineTo(x, foot(x)); s.stroke(); }
    if (gone < many) { const a = at(gone) + 4, b = at(gone + 1) - 4, done = share(1 - left / Math.max(1, of)); s.lineWidth = 1.3; s.beginPath(); s.moveTo(a, BAND); s.lineTo(b, BAND); s.stroke(); s.strokeStyle = INKS.blue; s.lineWidth = 4.4; s.beginPath(); s.moveTo(a, BAND + 1); s.lineTo(a + (b - a) * done, BAND + 1); s.stroke(); } s.restore();
    const whole = this.art.get("absolute-ink"); if (whole === undefined) return;
    for (const { i, t } of this.falls) { const u = now - t, a = at(i), b = at(i + 1), mid = (a + b) / 2, h = BAND; s.save(); s.globalAlpha = 1 - ease((u - 0.8) / 0.8); s.translate(mid, h / 2 + 8 * Math.min(1, 6 * u) + 270 * u * u); s.rotate((mid < 0 ? -1 : 1) * 0.12 * u * u); s.translate(-mid, -h / 2); const over = Array.from({ length: 13 }, (_, n): P => { const x = a + ((b - a) * n) / 12; return [x, Math.min(h, Math.max(-4, edgeAt(x)))]; }); line(s, [...over, [b, h], [a, h]]); s.clip(); this.lays(s, whole); s.strokeStyle = INKS.black; s.lineWidth = 3.4; line(s, [...over, [b, h], [Math.max(a, over.find(([, y]) => y < h)?.[0] ?? a), h]]); s.stroke(); s.restore(); }
  }
  /** Behind all that is drawn on `g` already, and behind her. How hard the page is shaken by it in this picture, 0 to 1. */
  draw(g: CanvasRenderingContext2D, v: Fight, page: Page, now: number, dt: number, calm: boolean, how: Shown): number {
    const whole = this.art.get("absolute-ink"), wall = v.foes.find((f) => f.kind === KIND.wall), { k, w } = page, d = g.getTransform().a, half = w / 2 / k; if (whole === undefined || (!how.there && this.ended === null)) return 0;
    const c = this.sheet, wide = Math.ceil(w * d), tall = Math.ceil((page.bar + (FOOT + 290) * k) * d); if (c.width !== wide || c.height !== tall) { c.width = wide; c.height = tall; } const s = c.getContext("2d")!; s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, wide, tall); s.imageSmoothingQuality = "high";
    s.setTransform(d * k, 0, 0, d * k, (w / 2 + how.jolt.x) * d, (page.bar - UP * k + how.jolt.y) * d); let shakes = 0;
    const lids = (): void => { for (const [slot, t] of this.gaps) this.gap(s, this.seatOf(slot), calm ? 9 : now - t); for (const [slot, q] of this.lids) { const seat = this.seatOf(slot); if (q.out) { this.gap(s, seat, 9); continue; } const falls = calm ? 1 : share((now - q.born) / FALLS) ** 2; this.hole(s, slot, seat, falls < 1 ? { ...q, open: 1 - falls } : q, now); } };
    if (wall !== undefined) {
      this.ended = null; this.looks(v, now, dt, calm, how); this.lays(s, whole); lids();
      // He runs in the gap under the lids: one sees his back and his legs go by.
      const { he } = this; if (he.to === null || Math.abs(he.at - this.seatOf(he.to).lid) > 0.02) { const { low, high } = slitAt(he.at); this.man(s, low[0], low[1] + 0.5, 1.25 * (low[1] - high[1]), he.way, he.to === null ? 0.4 : now * 17, WHITE); }
      if (how.pieces !== null) {
        const { many, gone, left } = how.pieces; if (this.had?.many === many && gone > this.had.gone && !calm) for (let i = this.had.gone; i < gone; i++) this.falls.push({ i, t: now }); this.had = { many, gone }; this.falls = this.falls.filter(({ t }) => now - t < 1.6); this.pieces(s, half, how.pieces, now);
        // Once this turn has taken its piece nothing more hurts it until the next one.
        const to = left > 0 ? 0 : 1; this.shut = calm ? to : this.shut + Math.max(-dt / 0.35, Math.min(dt / 0.35, to - this.shut)); if (this.shut > 0.01) { s.save(); s.globalCompositeOperation = "source-atop"; s.fillStyle = `rgba(122,134,146,${0.34 * this.shut})`; s.fillRect(-half - 60, -80, 2 * half + 120, FOOT + 90); s.restore(); }
      }
      if (how.hangs !== null) { const x = (how.hangs.x - w / 2) / k, low = (how.hangs.y - page.bar) / k + UP; s.fillStyle = WHITE; s.strokeStyle = INKS.black; s.lineWidth = 2; s.beginPath(); s.rect(x - 58, FOOT - 22, 116, low - FOOT + 22); s.fill(); s.stroke(); s.fillStyle = SIDE; s.fillRect(x + 40, FOOT - 21, 17, low - FOOT + 20); }
    } else if (this.ended !== null) {
      const t = now - this.ended.t; if (t > 4.2 || calm) { this.ended = null; this.lids.clear(); this.gaps.clear(); return 0; }
      // Along ruled lines, from its ends towards the last light.
      const all = CUTS.map((cut) => ({ cut, mid: [cut.reduce((n, [x]) => n + x, 0) / 4, cut.reduce((n, [, y]) => n + Math.max(0, y), 0) / 4] as P })).toSorted((a, b) => Math.abs(b.mid[0] - this.ended!.from) - Math.abs(a.mid[0] - this.ended!.from));
      all.forEach(({ cut, mid }, i) => { const u = t - 0.35 - (1.7 * i) / all.length, gone = drifts(u, 0.3), seen = 1 - ease((u - 0.9) / 1.3); if (u >= 0 && u - dt < 0) shakes = 0.35; if (seen <= 0) return; s.save(); s.globalAlpha = seen; s.translate(mid[0] + Math.sign(mid[0] - this.ended!.from + 0.1) * 60 * gone, mid[1] + 34 * gone * gone); s.rotate(0.05 * Math.sin(mid[0] * 12.9 + mid[1]) * gone); s.translate(-mid[0], -mid[1]); line(s, cut); s.clip(); this.lays(s, whole); lids(); s.globalCompositeOperation = "source-atop"; s.strokeStyle = INKS.black; s.lineWidth = u > 0 ? 4 : 2.2; line(s, cut); if (t > 0.05) s.stroke(); s.restore(); });
    } else return 0;
    g.save(); if (how.her !== null) { const { path: her, x, y, k: one } = how.her, beside = new Path2D(); beside.rect(-60, -60, w + 120, tall / d + 120); beside.addPath(her, new DOMMatrix([one, 0, 0, one, x, y])); g.clip(beside, "evenodd"); }
    g.globalCompositeOperation = "destination-over"; g.globalAlpha = how.alpha; g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore(); return shakes;
  }
  /** What comes out of an open one: a square post of the same white, straight down on her. */
  rams(g: CanvasRenderingContext2D, page: Page, all: readonly (Doing & { readonly id: string })[], v?: Fight): void {
    const { k } = page; for (const { id, p, to } of all) {
      const f = v?.foes.find((q) => q.id === id); if (f === undefined || p.near <= 0.01) continue; const seat = this.seatOf(f.slot), from: Spot = { x: page.w / 2 + seat.x * k, y: page.bar + (seat.y - UP) * k }, way = Math.atan2(to.y - from.y, to.x - from.x), long = (Math.hypot(to.x - from.x, to.y - from.y) / k) * p.near, wide = 34 * seat.k, floor = from.y + seat.high * k;
      g.save(); g.beginPath(); g.rect(from.x - seat.wide * k, floor - 2 * seat.high * k, 2 * seat.wide * k, 2 * seat.high * k + 1); g.rect(0, floor, page.w, 4 * page.w); g.clip(); g.translate(from.x, from.y); g.rotate(way - Math.PI / 2); g.scale(k, k); g.lineJoin = "round";
      g.fillStyle = WHITE; g.fillRect(-wide / 2, -70, wide, long + 70); g.fillStyle = SHADE; g.fillRect(wide * 0.22, -70, wide * 0.28, long + 70); g.strokeStyle = INKS.black; g.lineWidth = 2.6; g.strokeRect(-wide / 2, -70, wide, long + 70); g.lineWidth = 1.4; g.beginPath(); g.moveTo(wide * 0.22, -70); g.lineTo(wide * 0.22, long); g.moveTo(-wide / 2, long - 9); g.lineTo(wide / 2, long - 9); g.stroke(); g.restore();
    }
  }
  /** A lid is broken out of it; or it breaks itself. */
  breaks(f: Foe, now: number): void { if (f.kind === KIND.lid) { this.gaps.set(f.slot, now); this.lids.delete(f.slot); return; } const last = [...this.lids].findLast(([, q]) => q.open > 0.5)?.[0] ?? 3; this.ended = { t: now, from: this.seatOf(last).x }; }
}
