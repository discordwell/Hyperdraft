// One ship of the Melk as a painter would lay it down, in the dots of its own picture: quiet, as it strikes, bent over a hand, or what is left of it. Where it is, how large and how it leans is for whoever asks.
import { clamp } from './art.ts';
import type { P, Ship } from './ships.ts';

type G = CanvasRenderingContext2D;
export type Art = (name: string) => HTMLImageElement;
export type Stands = {
  /** How far its bow stands open, or how far on it is from the one picture to the other, 0 to 1. */ readonly open: number;
  /** How far bow and stern hang down on both sides of a hand, in radians. */ readonly buckled: number;
  /** How plainly its plates have burst there, 0 to 1. */ readonly burst: number;
  /** Its teeth run: how many have gone by, and how fast they are gone, 0 to 1. */ readonly runs?: { readonly teeth: number; readonly fast: number };
  /** What it sends out is away from it: where the part that meets the rib is, how it is turned against how it is painted, and how the line swings, in dots. */ readonly out?: { readonly at: P; readonly turn: number; readonly swings: number } | null;
};
export const QUIET: Stands = { open: 0, buckled: 0, burst: 0 };

/** How far each half of a bow opens, in radians. */
const WIDE = 0.17;
/** The torn plates were painted for a corvette's hull: so thick it is, and there their middle is in their picture. */
const TORN = { thick: 110, x: 655, y: 112, wide: 0.72, high: 0.86 } as const;
export const turnedBy = ([x, y]: P, a: number): P => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];

function whole(g: G, art: Art, { made }: Ship, { open, runs, out }: Stands): void {
  const part = (name: string, x = 0, y = 0): void => g.drawImage(art(name), x, y);
  switch (made.t) {
    case 'whole': {
      const on = made.strikes === null ? 0 : clamp((open - 0.35) / 0.3); if (on < 1) part(made.rest);
      if (made.strikes !== null && on > 0) { const was = g.globalAlpha; g.globalAlpha = was * on; part(made.strikes); g.globalAlpha = was; } return;
    }
    case 'row': {
      part(made.rest); if (runs === undefined || runs.fast < 0.02) return;
      const { from, to, y, high, one, again } = made, wide = one * again.teeth, im = art(made.rest), was = g.globalAlpha; g.save(); g.beginPath(); g.rect(from, y, to - from, high); g.clip();
      // Twice, half a tooth apart, so that what runs that fast is a blur.
      for (const [late, seen] of [[0, 1], [0.5 * runs.fast, 0.5]] as const) { g.globalAlpha = was * seen; for (let x = from - ((((runs.teeth + late) % again.teeth) + again.teeth) % again.teeth) * one; x < to; x += wide) g.drawImage(im, again.x, y, wide, high, x, y, wide, high); }
      g.restore(); return;
    }
    case 'tool': {
      const { eye, bite } = made, turn = out?.turn ?? 0, [bx, by] = turnedBy([bite[0] - eye[0], bite[1] - eye[1]], turn), at: P = out ? [out.at[0] - bx, out.at[1] - by] : made.rest;
      if (made.line !== null) {
        // Link after link from the tool back to the hull, which hides where it ends.
        const [fx, fy] = made.foot, im = art(made.line), dx = fx - at[0], dy = fy - at[1], long = Math.hypot(dx, dy), n = Math.ceil((long - 24) / im.width), swing = out?.swings ?? 0;
        const on = (u: number): P => { const s = swing * Math.sin(u * Math.PI * 2) * (1 - u) ; return [at[0] + dx * u - (dy / long) * s, at[1] + dy * u + (dx / long) * s]; };
        for (let i = n - 1; i >= 0; i--) { const [x0, y0] = on((24 + i * im.width) / Math.max(1, long)), [x1, y1] = on((24 + (i + 1) * im.width) / Math.max(1, long)); g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0)); g.drawImage(im, 0, -im.height / 2, im.width + 0.6, im.height); g.restore(); }
      }
      g.save(); g.translate(at[0], at[1]); g.rotate(turn); part(made.tool, -eye[0], -eye[1]); g.restore(); part(made.hull); return;
    }
    case 'jaws': {
      const [x, y] = made.hinge;
      // Dark between the jaws, and both of them open.
      if (open > 0.02) { const far = x - 60, c = Math.cos(WIDE * open), z = Math.sin(WIDE * open); g.fillStyle = '#17070f'; g.beginPath(); g.moveTo(x, y - 26); g.lineTo(x - far * 0.55 * c, y - far * 0.55 * z); g.lineTo(x - far * 0.30, y); g.lineTo(x - far * 0.55 * c, y + far * 0.55 * z); g.lineTo(x, y + 26); g.closePath(); g.fill(); }
      part(made.body); for (const [name, side] of [[made.beak, 1], [made.jaw, -1]] as const) { g.save(); g.translate(x, y); g.rotate(side * WIDE * open); g.translate(-x, -y); part(name); g.restore(); } return;
    }
    default: { const never: never = made; return never; }
  }
}

export function paintShip(g: G, art: Art, s: Ship, how: Stands): void {
  const [x, y] = s.mid, under = y + 0.55 * s.thick, was = g.globalAlpha, { buckled, burst } = how;
  // It breaks its back: bow and stern hang down on both sides of the hand.
  if (buckled < 0.01) whole(g, art, s, how); else for (const side of [-1, 1]) { g.save(); g.translate(x, under); g.rotate(side * buckled); g.translate(-x, -under); g.beginPath(); g.rect(side < 0 ? -s.w : x - 1, -s.w, side < 0 ? s.w + x + 2 : 2 * s.w, 3 * s.w); g.clip(); whole(g, art, s, how); g.restore(); }
  if (burst > 0.02) { const k = s.thick / TORN.thick; g.save(); g.globalAlpha = was * Math.min(1, burst); g.translate(x, y); g.scale(TORN.wide * Math.min(1.2, k), TORN.high * k); g.drawImage(art('burst'), -TORN.x, -TORN.y); g.restore(); }
}

/** What is left of it, its middle at 0,0 and `long` from end to end. */
export function paintWreck(g: G, art: Art, s: Ship, long: number): void {
  g.save();
  if (s.broken !== null) { const im = art(s.broken), k = long / im.width; g.scale(k, k); g.drawImage(im, -im.width / 2, -im.height / 2); } else { const k = long / s.w; g.scale(k, k); g.translate(-s.mid[0], -s.mid[1]); paintShip(g, art, s, { open: 0, buckled: 0.17, burst: 1 }); }
  g.restore();
}
