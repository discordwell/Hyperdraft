/** Lightning is no flame (the critic, 2026-12-24: the last blow of a match was a small one): the light goes, a jagged stroke stands across the table from
 *  the card to whom it strikes, once and once more, and what it struck crackles. For the cards that are lightning, in both games of Magic. */
import type { Bit } from './bits';
import type { Card } from './shape';

const LIGHTNING = /\b(lightning|electrolyze|arc trail|shock)\b/i;
export const isLightning = (card: Card | undefined): boolean => !!card?.name && LIGHTNING.test(card.name) && !/Creature|Land/.test(card.line);

const CORE = '#fffbe9';
/** Its glow: that of a card that is blue too, else that of a red one. */
export const glowOf = (card: Card | undefined): string => (/U/.test(card?.cost ?? '') ? '#8fc4ff' : '#ffd23f');

/** In ms: the light goes before it; the stroke finds its way; it stands; it is gone for a moment; it stands again, another; and fades. */
export const BOLT = { dims: 150, finds: 45, stands: 85, gap: 35, again: 80, fades: 190 };
const LIVES = BOLT.finds + BOLT.stands + BOLT.gap + BOLT.again + BOLT.fades;

interface Point { x: number; y: number }
/** From one point to the other in corners, sharper in the middle than at its ends; `off`: how far aside, for its length. */
export function jagged(a: Point, b: Point, off = 0.13, dice: () => number = Math.random): Point[] {
  const dx = b.x - a.x, dy = b.y - a.y, far = Math.hypot(dx, dy) || 1, n = Math.max(4, Math.min(13, Math.round(far / 46)));
  let side = dice() < 0.5 ? 1 : -1;
  return Array.from({ length: n + 1 }, (_, i) => {
    if (i === 0 || i === n) return i ? b : a;
    side = dice() < 0.82 ? -side : side;
    const q = (i + (dice() - 0.5) * 0.55) / n, aside = side * far * off * (0.35 + 0.65 * dice()) * Math.sin(Math.PI * Math.min(1, q * 1.15 + 0.08)) ** 0.7;
    return { x: a.x + dx * q - (dy / far) * aside, y: a.y + dy * q + (dx / far) * aside };
  });
}

/** A stroke as a shape: broad at its beginning, a point at its end. */
function shape(c: CanvasRenderingContext2D, way: readonly Point[], wide: number): void {
  const last = way.length - 1, edge = (k: 1 | -1) => way.map((p, i) => {
    const a = way[Math.max(0, i - 1)], b = way[Math.min(last, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, w = (wide / 2) * (i === last ? 0.12 : 1 - 0.62 * (i / last)) * k;
    return [p.x - ((b.y - a.y) / l) * w, p.y + ((b.x - a.x) / l) * w] as const;
  });
  c.beginPath();
  for (const [x, y] of [...edge(1), ...edge(-1).reverse()]) c.lineTo(x, y);
  c.closePath();
}
interface Stroke { way: Point[]; twigs: Point[][] }
function strokeOf(a: Point, b: Point): Stroke {
  const way = jagged(a, b), far = Math.hypot(b.x - a.x, b.y - a.y);
  const twigs = [0.28, 0.5, 0.7].map((q, i) => {
    const at = way[Math.max(1, Math.round(q * (way.length - 1)))], turn = Math.atan2(b.y - a.y, b.x - a.x) + (i % 2 ? -1 : 1) * (0.55 + Math.random() * 0.5), long = Math.min(190, far * (0.16 + Math.random() * 0.13));
    return jagged(at, { x: at.x + Math.cos(turn) * long, y: at.y + Math.sin(turn) * long }, 0.16);
  });
  return { way, twigs };
}
function strikes(c: CanvasRenderingContext2D, { way, twigs }: Stroke, wide: number, glow: string, ink: string): void {
  for (const [colour, more, k] of [[ink, 7, 1], [glow, 0, 1], [CORE, 0, 0.52]] as const) {
    c.fillStyle = c.strokeStyle = colour;
    c.lineWidth = more;
    for (const [one, w] of [...twigs.map((t) => [t, 0.42] as const), [way, 1] as const]) {
      shape(c, one, wide * w * k);
      if (more) c.stroke();
      c.fill();
    }
  }
}

/** Lightning goes across the table: from its card, or, where that one was let go of right over whom it strikes, from the side of whoever cast it. */
export function springs(from: Point, to: Point, by: 'you' | 'foe', { width, height }: { width: number; height: number }): Point {
  return Math.hypot(to.x - from.x, to.y - from.y) > Math.max(240, height * 0.32) ? from : { x: to.x + (width / 2 - to.x) * 0.55, y: by === 'you' ? height * 0.82 : 0 };
}

export interface Bolt {
  /** From where, and whom it strikes, one after the other: it leaps on from the first to the second. */
  from: Point;
  to: readonly (Point & { w: number; h: number })[];
  /** ms from now until it strikes. */
  lands: number;
  /** What it does, in damage; and that somebody dies of it for good: the last of a match. */
  much: number;
  last: boolean;
  /** All but whom it strikes lies in the dark already (`stepsBack`): it only lights that up. */
  veiled?: boolean;
  glow: string;
  /** What it is outlined in, as all that is drawn on that table. */
  ink?: string;
}
export function bolt({ from, to, lands, much, last, veiled, glow, ink = '#14243c' }: Bolt): Bit[] {
  const wide = Math.min(30, 12 + much * 2.6) * (last ? 1.45 : 1) * Math.min(1, 0.62 + Math.hypot((to[0]?.x ?? 0) - from.x, (to[0]?.y ?? 0) - from.y) / 900);
  const { dims, finds, stands, gap, again, fades } = BOLT, begins = lands - finds, dark = veiled ? 0 : last ? 0.5 : Math.min(0.32, 0.06 + much * 0.05), on = begins - dims;
  const ways = to.map((t, i) => { const a = i ? to[i - 1] : from; return [strokeOf(a, t), strokeOf(a, t)] as const; });
  const white = last ? 0.66 : Math.max(0, Math.min(0.34, (much - 2) * 0.08)); // a Shock whitened the table like the blow that wins (a filmer, 2026-12-29)
  const sky: Bit = { // the light of the whole table
    after: on, lives: dims + LIVES,
    draw(c, t) {
      const s = t - dims, flash = (at: number, k: number) => (s >= at && s < at + 90 ? k * (1 - (s - at) / 90) : 0), light = Math.max(flash(finds, white), flash(finds + stands + gap, white * 0.5));
      const dim = dark * (s < 0 ? t / dims : Math.max(0, 1 - s / LIVES));
      const { clientWidth: w, clientHeight: h } = c.canvas;
      c.globalAlpha = light || dim;
      c.fillStyle = light ? CORE : ink;
      c.fillRect(0, 0, w, h);
    },
  };
  const stroke: Bit = {
    after: begins, lives: LIVES, over: true,
    draw(c, t) {
      const second = t >= finds + stands + gap, left = t < finds + stands + gap + again ? 1 : 1 - (t - finds - stands - gap - again) / fades;
      ways.forEach((two, i) => {
        const one = two[second ? 1 : 0], late = t - i * 26;
        if (late < 0) return;
        if (late < finds) { // it feels its way down
          c.strokeStyle = CORE;
          c.lineWidth = 2.6;
          c.beginPath();
          for (const p of one.way.slice(0, Math.max(2, Math.ceil((late / finds) * one.way.length)))) c.lineTo(p.x, p.y);
          c.stroke();
        } else {
          c.globalAlpha = !second && t >= finds + stands ? 0.25 : Math.min(1, left * 1.6);
          strikes(c, one, wide * (i ? 0.8 : 1) * (second ? 0.72 * (0.35 + 0.65 * left) : 1), glow, ink);
        }
      });
    },
  };
  // Where it struck: a star that is there at once, and small ones that run over whoever it struck.
  const struck = to.flatMap((at, nth): Bit[] => {
    const size = Math.min(1.5, 0.75 + much * 0.1) * (last ? 1.5 : 1) * (nth ? 0.8 : 1), turn = Math.random();
    return [{
      after: lands + nth * 26, lives: 190, over: true,
      draw(c, t, left) {
        c.translate(at.x, at.y);
        c.rotate(turn);
        for (const [colour, k] of [[ink, 1.12], [glow, 1], [CORE, 0.56]] as const) {
          c.beginPath();
          for (let i = 0; i < 18; i++) { const r = (i % 2 ? 20 : i % 4 ? 48 : 70) * size * k * (0.7 + 0.5 * Math.min(1, t / 60)) * Math.min(1, left * 1.8), a = (i * Math.PI) / 9; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
          c.closePath();
          c.fillStyle = colour;
          c.fill();
        }
      },
    }, ...Array.from({ length: 5 }, (_, i): Bit => {
      const x = at.x + (Math.random() - 0.5) * at.w * 0.9, y = at.y + (Math.random() - 0.5) * at.h * 0.9, a = Math.random() * 7, long = 26 + Math.random() * 30, way = jagged({ x, y }, { x: x + Math.cos(a) * long, y: y + Math.sin(a) * long }, 0.3);
      return { after: lands + 90 + i * 62 + nth * 26, lives: 95, over: true, draw(c) { for (const [colour, more] of [[ink, 5], [CORE, 0]] as const) { shape(c, way, 6.5); c.strokeStyle = c.fillStyle = colour; c.lineWidth = more; if (more) c.stroke(); c.fill(); } } };
    })];
  });
  // Before it, the card it comes from crackles.
  const charge = Array.from({ length: 4 }, (_, i): Bit => {
    const a = (i / 4) * 7 + Math.random(), r = 34 + Math.random() * 26, way = jagged({ x: from.x + Math.cos(a) * r * 0.4, y: from.y + Math.sin(a) * r * 0.4 }, { x: from.x + Math.cos(a) * r * 1.5, y: from.y + Math.sin(a) * r * 1.5 }, 0.3);
    return { after: Math.max(0, on + i * 34), lives: 70, over: true, draw(c) { for (const [colour, more] of [[ink, 5], [CORE, 0]] as const) { shape(c, way, 6); c.strokeStyle = c.fillStyle = colour; c.lineWidth = more; if (more) c.stroke(); c.fill(); } } };
  });
  return [sky, ...charge, stroke, ...struck];
}

/** Whoever is struck shakes under it. Added to how it stands. */
export const shakes = (el: HTMLElement | null | undefined, after: number): void => void el?.animate?.(
  Array.from({ length: 9 }, (_, i) => ({ transform: i % 8 ? `translate(${(i % 2 ? 1 : -1) * (6 - i * 0.6)}px, ${(i % 3) - 1}px) rotate(${(i % 2 ? 1 : -1) * (1.6 - i * 0.17)}deg)` : 'none' })), { duration: 300, delay: after, composite: 'add' });
