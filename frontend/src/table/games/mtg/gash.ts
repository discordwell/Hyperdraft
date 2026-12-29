/** What a blow leaves on cloth: the weave opens, the bare warp shows in it, the ends of the wool stand out all round, and it is sewn shut again. (Two filmers, 2026-12-29: a blue wave, a yellow
 *  lightning sign, a row of teeth were "stickers from another box".) */
import { atRest } from '../../kit/Over';
import type { Bit } from '../../magic/bits';
import type { Mark } from './blows';

const GROUND = '#1c1220', WARP = '#bfae88', OPENS = 55, HOLDS = 330, SHUTS = 260;
/** One opening: round (`x`, `y`) in units of the wound, `long` along the blow and `wide` across it. */
interface Hole { x: number; y: number; long: number; wide: number; late?: number }
const row = (n: number, at: (i: number) => Hole): Hole[] => Array.from({ length: n }, (_, i) => at(i));
/** How each opens it; along x goes the blow. */
const WOUNDS: Record<'claws' | 'cut' | 'teeth' | 'prick' | 'burst' | 'burnt', Hole[]> = {
  claws: row(3, (i) => ({ x: (i - 1) * 7, y: (i - 1) * 25, long: 62 - Math.abs(i - 1) * 12, wide: 9.5, late: i * 14 })),
  cut: [{ x: 0, y: 0, long: 86, wide: 12 }],
  teeth: [...row(5, (i) => ({ x: -24 + Math.abs(i - 2) * 5, y: (i - 2) * 17, long: 13, wide: 7 })), ...row(5, (i) => ({ x: 24 - Math.abs(i - 2) * 5, y: (i - 2) * 17, long: 13, wide: 7 }))],
  prick: [{ x: 0, y: 0, long: 24, wide: 11 }],
  burst: [{ x: 0, y: 0, long: 36, wide: 26 }],
  burnt: [{ x: 0, y: 0, long: 38, wide: 28 }],
};
const OPENED: Partial<Record<Mark, keyof typeof WOUNDS>> = {
  claw: 'claws', slash: 'cut', lash: 'cut', bite: 'teeth', thorn: 'teeth', peck: 'prick', arrow: 'prick', sting: 'prick', crush: 'burst', fist: 'burst', stone: 'burst', fire: 'burnt', bolt: 'burnt', frost: 'burst',
};

/** The light where it lands. It is drawn by the same hand as the body that lands there: as a thing of the page's own it was seen a tenth of a second before the body on a busy machine. */
export const flash = (x: number, y: number, r: number, after: number): Bit => ({
  after, lives: 180, over: true,
  draw(c, t, left) {
    const wide = r * Math.min(1.15, 0.5 + t / 120), light = c.createRadialGradient(x, y, 0, x, y, wide);
    for (const [at, colour] of [[0, '#fffbe6'], [0.16, '#fffbe6'], [0.34, '#ffe9a9aa'], [0.7, '#ffdf8d00']] as const) light.addColorStop(at, colour);
    c.globalAlpha = Math.min(1, left * 1.6);
    c.fillStyle = light;
    c.fillRect(x - wide, y - wide, wide * 2, wide * 2);
  },
});

/** `on`: whom it is on; it goes with it wherever that one is driven. `x`, `y`: where it is struck, along (`dx`, `dy`), `after` ms from now; at `size` 1 a claw is some 130 px long. `wool`: what is woven there. */
export function gash({ on, x, y, dx, dy, size, mark, wool, after }: { on: Element | null | undefined; x: number; y: number; dx: number; dy: number; size: number; mark: Mark; wool: readonly string[]; after: number }): Bit[] {
  const kind = OPENED[mark], a = Math.atan2(dy, dx), burns = kind === 'burnt';
  // Where that one stands: it may have been pushed aside already when the first picture of it is drawn, and the hole was beside the banner then.
  const thing = on?.closest<HTMLElement>('.t-thing'), was = on && (thing ? atRest(thing, () => on.getBoundingClientRect()) : on.getBoundingClientRect());
  const goes = (c: CanvasRenderingContext2D) => {
    const r = on?.isConnected ? on.getBoundingClientRect() : undefined;
    if (r && was) c.translate(r.left + r.width / 2 - was.left - was.width / 2, r.top + r.height / 2 - was.top - was.height / 2);
  };
  // What only pulls at it (a wave, a web, a drain) draws loops of wool out of the weave.
  if (!kind) return Array.from({ length: Math.round(5 + size * 5) }, (_, i): Bit => {
    const off = (i / (4 + size * 5) - 0.5) * 120 * size + (Math.random() - 0.5) * 16, high = (34 + Math.random() * 40) * size, wide = (9 + Math.random() * 9) * size, foot = y + (Math.random() - 0.3) * 30 * size, colour = wool[i % wool.length];
    return {
      after: after + Math.random() * 60, lives: 560, over: true,
      draw(c, t) {
        const up = high * Math.min(1, t / 70) * (t < 300 ? 1 : Math.max(0, 1 - (t - 300) / 240)) * (1 + 0.1 * Math.sin(t * 0.03 + i));
        if (up < 2) return;
        goes(c);
        c.beginPath();
        c.moveTo(x + off - wide, foot);
        c.bezierCurveTo(x + off - wide * 1.9, foot - up * 1.25, x + off + wide * 1.9, foot - up * 1.25, x + off + wide, foot);
        thread(c, colour, 3.4 * Math.min(1.3, 0.7 + size * 0.4));
      },
    };
  });
  const holes = WOUNDS[kind].map((h) => ({
    ...h, late: h.late ?? 0, teeth: Array.from({ length: 15 }, () => 0.72 + Math.random() * 0.5),
    ends: Array.from({ length: Math.max(3, Math.round(((h.long + h.wide) / 9) * Math.min(1.4, size))) }, () => ({ q: Math.random() * 6.283, out: (8 + Math.random() * (kind === 'burst' ? 26 : 15)) * size, bends: (Math.random() - 0.5) * 1.6, colour: wool[Math.floor(Math.random() * wool.length)] })),
  }));
  return [{
    after, lives: OPENS + HOLDS + SHUTS + 40, over: true,
    draw(c, t) {
      goes(c);
      c.translate(x, y);
      c.rotate(a);
      for (const { x: hx, y: hy, long, wide, late, teeth, ends } of holes) {
        const s = t - late;
        if (s < 0) continue;
        const gapes = Math.min(1, s / OPENS) * (1 + 0.22 * Math.exp(-s / 60)), shuts = Math.max(0, (s - OPENS - HOLDS) / SHUTS), open = gapes * (1 - shuts), [cx, cy, l, w] = [hx * size, hy * size, long * size, wide * size * open];
        if (open <= 0.03) continue;
        const edge = (q: number, more = 1): [number, number] => [cx + Math.cos(q) * l * (0.55 + 0.45 * Math.min(1, gapes)) * more, cy + Math.sin(q) * w * more];
        c.save();
        c.beginPath();
        teeth.forEach((tooth, i) => c.lineTo(...edge((i / teeth.length) * 6.283, tooth)));
        c.closePath();
        c.strokeStyle = burns ? (s < 170 ? '#ffd873' : '#c8542f') : GROUND;
        c.lineWidth = burns ? 7 * Math.min(1.2, size) : 2.4;
        c.stroke();
        c.fillStyle = GROUND;
        c.fill();
        c.clip();
        c.rotate(-a);
        // The warp runs upright, as in all the cloth.
        c.beginPath();
        for (let i = -200; i <= 200; i += 6.8) { c.moveTo(i, -260); c.lineTo(i, 260); }
        c.strokeStyle = burns ? '#8a6a50' : WARP;
        c.lineWidth = 1.5;
        c.stroke();
        c.restore();
        for (const { q, out, bends, colour } of ends) {
          const [ex, ey] = edge(q), [px, py] = [ex + Math.cos(q + bends * 0.4) * out * gapes, ey + Math.sin(q + bends * 0.4) * out * gapes];
          c.beginPath();
          c.moveTo(ex, ey);
          c.quadraticCurveTo((ex + px) / 2 + bends * 6, (ey + py) / 2 - bends * 6, px, py);
          c.globalAlpha = 1 - shuts;
          thread(c, burns ? '#5a3a30' : colour, 2.8);
          c.globalAlpha = 1;
        }
        // It is sewn: a needle's cream stitches draw it together from one end to the other.
        const sewn = Math.min(1, Math.max(0, (s - OPENS - HOLDS * 0.75) / (SHUTS + HOLDS * 0.25)));
        if (sewn > 0 && long > 20) for (let i = 0; i < Math.floor(sewn * Math.max(3, l / 11)); i++) {
          const q = -1 + ((i + 0.5) / Math.max(3, l / 11)) * 2, high = w * Math.sqrt(1 - q * q) + 5;
          c.beginPath();
          c.moveTo(cx + q * l - 3, cy - high);
          c.lineTo(cx + q * l + 3, cy + high);
          thread(c, '#f3e8cc', 2.4);
        }
      }
    },
  }];
}

function thread(c: CanvasRenderingContext2D, colour: string, wide: number): void {
  c.strokeStyle = GROUND;
  c.lineWidth = wide + 1.8;
  c.stroke();
  c.strokeStyle = colour;
  c.lineWidth = wide;
  c.stroke();
}
