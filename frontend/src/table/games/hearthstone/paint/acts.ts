/**
 * What is seen for a moment: splinters, embers, light that runs along the leads, a stone out of the fire, a pane that
 * breaks and one that is put together. Each is an `Act` for the sheet over the board, in pixels of the page.
 */
import type { Act } from '../sheet';
import { fracture, type Net, type Point } from './fracture';

export interface Spot { x: number; y: number }
export interface Rect extends Spot { w: number; h: number } // `x`, `y`: its corner
type X = CanvasRenderingContext2D;
type Picture = HTMLCanvasElement | ImageBitmap;

const TAU = Math.PI * 2;
const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const out = (t: number) => 1 - (1 - t) ** 3;
const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];

/** Light that spreads from a point and is gone. */
export function glow(at: Spot, r: number, colour: string, t0: number, ms: number, much = 1): Act {
  return {
    t0, ms, draw(x, t) {
      const g = x.createRadialGradient(at.x, at.y, 0, at.x, at.y, r);
      g.addColorStop(0, colour);
      g.addColorStop(0.35, `${colour}88`);
      g.addColorStop(1, `${colour}00`);
      x.globalCompositeOperation = 'lighter';
      x.globalAlpha = much * (1 - t) ** 2;
      x.fillStyle = g;
      x.fillRect(at.x - r, at.y - r, 2 * r, 2 * r);
    },
  };
}

/** The light that something in flight leaves behind it: `way` says where it is at each part of its time. */
export function trails(way: (t: number) => Spot, wide: number, colour: string, t0: number, ms: number): Act {
  return {
    t0, ms, draw(x, t) {
      x.globalCompositeOperation = 'lighter';
      x.fillStyle = colour;
      for (let i = 12; i > 0; i--) {
        const p = way(t - i * 0.03 * Math.min(1, t * 3));
        x.globalAlpha = 0.34 * (1 - i / 13);
        x.beginPath();
        x.arc(p.x, p.y, wide * (1 - i / 15), 0, TAU);
        x.fill();
      }
    },
  };
}

export interface Throw {
  n: number;
  colours: readonly string[];
  /** Pixels in a unit. */
  u: number;
  /** Which way most of them go, and how far they spread from it, in radians. */
  way?: number;
  spread?: number;
  /** Units a second, and the size of one in units. */
  speed: number;
  size: number;
  /** Units a second for every second: what falls, falls. */
  falls?: number;
}

/** Molten gold runs up the leads round a pane, from its foot on both sides, closes at the top, and cools. `closes`: when, in ms. */
export function gilds(r: Rect, u: number, t0: number, closes: number, much = 1): Act {
  const ms = closes + 420, half = r.w / 2 + r.h * 1.02 + r.w / 2, rise = r.h * 0.085;
  const sides = [-1, 1].map((side) => {
    const p = new Path2D(), x = (k: number) => r.x + r.w / 2 + side * (r.w / 2) * k;
    p.moveTo(x(0), r.y + r.h);
    p.lineTo(x(1), r.y + r.h);
    p.lineTo(x(1), r.y + rise);
    p.quadraticCurveTo(x(0.94), r.y, x(0), r.y);
    return p;
  });
  return {
    t0, ms, draw(x, t) {
      const now = t * ms, runs = clamp(now / closes) ** 1.5, cools = clamp((now - closes) / (ms - closes)), long = half * (0.35 + 0.65 * runs);
      x.lineJoin = 'round';
      x.setLineDash([long, half * 3]);
      x.lineDashOffset = long - half * runs;
      for (const [wide, colour, alpha] of [[9, '#c2560c', 0.7], [13, '#ff9a2e', 0.4], [6, '#ffc95a', 0.75], [2.4, '#fff6d2', 1]] as const) {
        x.globalCompositeOperation = wide === 9 ? 'source-over' : 'lighter'; // dark round it, or it is lost on yellow glass
        x.lineWidth = wide * u * (0.75 + 0.35 * much) * (1 + 0.5 * (1 - cools) * Number(cools > 0));
        x.strokeStyle = colour;
        x.globalAlpha = alpha * (1 - cools) ** 1.6;
        for (const side of sides) x.stroke(side);
      }
      x.setLineDash([]);
    },
  };
}

/** Splinters of glass: each turns as it flies, catches the light, and falls. */
export function splinters(at: Spot, { n, colours, u, way = 0, spread = TAU, speed, size, falls = 1300 }: Throw, t0: number, ms = 620): Act {
  const all = Array.from({ length: n }, () => {
    const a = way + (Math.random() - 0.5) * spread, v = speed * rnd(0.35, 1.15) * u, r = size * rnd(0.5, 1.4) * u;
    return { vx: Math.cos(a) * v, vy: Math.sin(a) * v, r, fill: pick(colours), turn: rnd(0, TAU), fast: rnd(-14, 14), flat: rnd(5, 15), thin: rnd(0.35, 0.8) };
  });
  return {
    t0, ms, draw(x, t, s) {
      const slow = (1 - Math.exp(-3.2 * s)) / 3.2;
      x.globalAlpha = clamp((1 - t) * 2.4);
      for (const { vx, vy, r, fill, turn, fast, flat, thin } of all) {
        const lean = Math.cos(flat * s + turn), a = turn + fast * s, c = Math.cos(a), d = Math.sin(a);
        x.save();
        x.transform(c, d, -d, c, at.x + vx * slow, at.y + vy * slow + 0.5 * falls * u * s * s);
        x.scale(1, Math.abs(lean) * thin + 0.1);
        x.beginPath();
        x.moveTo(r, 0);
        x.lineTo(-r * 0.7, r * 0.8);
        x.lineTo(-r * 0.4, -r * 0.7);
        x.closePath();
        x.fillStyle = Math.abs(lean) > 0.93 ? '#fffef2' : fill;
        x.fill();
        x.restore();
      }
    },
  };
}

const HOT = ['#fffbe0', '#ffe08a', '#ffb040', '#ff7a26', '#e0401c'] as const;
const COLD = ['#ffffff', '#d8f0ff', '#9fd4ff', '#5fa4f4', '#3a6fe0'] as const;
const BLUE = ['#e8f6ff', '#8fcbff', '#4a9cf0', '#2466d0', '#1c3c9c'] as const;
/** Sparks out of a fire: they shoot up, hang, drift and go out. `cool`: theirs burns blue. */
export function embers(at: Spot, n: number, u: number, t0: number, { ms = 900, up = 420, wide = 1, cool = false, from = 0 } = {}): Act {
  const tone = cool ? COLD : HOT, all = Array.from({ length: n }, () => {
    const a = -Math.PI / 2 + rnd(-1, 1) * wide, v = up * rnd(0.3, 1.1) * u;
    return { x: at.x + rnd(-1, 1) * from * u, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(1.3, 3.6) * u, lives: rnd(0.45, 1), sway: rnd(0, TAU), far: rnd(4, 16) * u };
  });
  return {
    t0, ms, draw(x, t, s) {
      const slow = (1 - Math.exp(-3.6 * s)) / 3.6;
      x.globalCompositeOperation = 'lighter';
      for (const e of all) {
        const age = t / e.lives;
        if (age >= 1) continue;
        x.globalAlpha = 1 - age ** 3;
        x.fillStyle = tone[Math.min(4, Math.floor(age * 5))];
        const px = e.x + e.vx * slow + Math.sin(s * 7 + e.sway) * e.far * s, py = at.y + e.vy * slow + 60 * u * s * s, r = e.r * (1 - 0.6 * age);
        x.beginPath();
        x.ellipse(px, py, r, r * (1 + 1.6 * (1 - age)), 0, 0, TAU);
        x.fill();
      }
    },
  };
}

/** The window's leads, lit in a ring that runs out from where something was set or struck. `lead`: how wide and high its panes are. */
export function ripple(at: Spot, window: Rect, [w, h]: readonly [number, number], colour: string, t0: number, far: number, ms = 520, much = 1): Act {
  return {
    t0, ms, draw(x, t) {
      const r = far * out(t), band = Math.max(w, far * 0.2), fade = much * (1 - t) ** 1.4;
      x.beginPath();
      x.rect(window.x, window.y, window.w, window.h);
      x.clip();
      x.globalCompositeOperation = 'lighter';
      x.strokeStyle = colour;
      x.lineCap = 'round';
      // The panes are diamonds: their leads cross where x / w + y / h and x / w - y / h are whole numbers.
      const X = at.x - window.x, Y = at.y - window.y, c0 = Math.floor((X - r - band) / w * 2), c1 = Math.ceil((X + r + band) / w * 2);
      const r0 = Math.floor((Y - r - band) / h * 2), r1 = Math.ceil((Y + r + band) / h * 2);
      const strong = [new Path2D(), new Path2D(), new Path2D()];
      for (let row = r0; row <= r1; row++) {
        for (let col = c0; col <= c1; col++) {
          if ((row + col) & 1) continue;
          const px = col * w / 2, py = row * h / 2;
          for (const way of [1, -1]) {
            const mx = px + way * w / 4, my = py + h / 4, near = 1 - Math.abs(Math.hypot(mx - X, (my - Y)) - r) / band;
            if (near <= 0) continue;
            const l = strong[Math.min(2, Math.floor(near * 3))];
            l.moveTo(window.x + px, window.y + py);
            l.lineTo(window.x + px + way * w / 2, window.y + py + h / 2);
          }
        }
      }
      strong.forEach((l, i) => {
        x.globalAlpha = fade * (i + 1) / 3;
        x.lineWidth = Math.max(1, w * 0.03 * (i + 1));
        x.stroke(l);
      });
    },
  };
}

/** The day comes over a half of the window: a slanting light that goes across it, and the leads it passes shine. `way`: 1 to the right. */
export function sweeps(half: Rect, [w, h]: readonly [number, number], colour: string, way: 1 | -1, t0: number, ms = 620): Act {
  const lean = half.h * 0.5, band = half.w * 0.22, lines = Array.from({ length: Math.ceil((half.w + half.h * w / h) / w) + 1 }, (_, i) => i * w);
  return {
    t0, ms, draw(x, t) {
      const far = -band - lean + (half.w + 2 * band + 2 * lean) * (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2), at = half.x + (way > 0 ? far : half.w - far);
      const slant = (r: number) => { x.beginPath(); x.moveTo(at - r + lean, half.y); x.lineTo(at + r + lean, half.y); x.lineTo(at + r - lean, half.y + half.h); x.lineTo(at - r - lean, half.y + half.h); x.closePath(); };
      x.beginPath();
      x.rect(half.x, half.y, half.w, half.h);
      x.clip();
      x.globalCompositeOperation = 'lighter';
      x.fillStyle = colour;
      for (const [r, a] of [[1, 0.13], [0.62, 0.16], [0.3, 0.2]] as const) { x.globalAlpha = a; slant(band * r); x.fill(); }
      slant(band * 0.8);
      x.clip();
      x.globalAlpha = 0.75;
      x.strokeStyle = colour;
      x.lineWidth = Math.max(1, w * 0.045);
      x.beginPath();
      const falls = half.h * w / h;
      for (const l of lines) {
        x.moveTo(half.x + l, half.y); x.lineTo(half.x + l - falls, half.y + half.h);
        x.moveTo(half.x + l - falls, half.y); x.lineTo(half.x + l, half.y + half.h);
      }
      x.stroke();
    },
  };
}

/** From one place to another over a bow that rises `high` pixels over the straight way. */
const bow = (a: Spot, b: Spot, high: number, t: number): Spot => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t - high * 4 * t * (1 - t) });

/** A picture that is white with heat, `hot` from 1 to 0. */
function heated(x: X, picture: Picture | null, w: number, h: number, hot: number, cool: boolean) {
  if (picture) x.drawImage(picture, -w / 2, -h / 2, w, h);
  x.save();
  x.beginPath();
  x.moveTo(0, -h * 0.48);
  x.lineTo(w * 0.48, 0);
  x.lineTo(0, h * 0.48);
  x.lineTo(-w * 0.48, 0);
  x.closePath();
  x.globalCompositeOperation = 'lighter';
  x.globalAlpha *= hot;
  x.fillStyle = cool ? '#a8d4ff' : '#ffb560';
  x.fill();
  x.globalAlpha *= hot;
  x.fillStyle = '#fff4d0';
  x.fill();
  x.restore();
}
const halo = (x: X, r: number, cool: boolean, much: number) => {
  const g = x.createRadialGradient(0, 0, 0, 0, 0, r), c = cool ? '130,190,255' : '255,160,60';
  g.addColorStop(0, `rgba(${c},.95)`);
  g.addColorStop(0.4, `rgba(${c},.4)`);
  g.addColorStop(1, `rgba(${c},0)`);
  x.save();
  x.globalCompositeOperation = 'lighter';
  x.globalAlpha = much;
  x.fillStyle = g;
  x.fillRect(-r, -r, 2 * r, 2 * r);
  x.restore();
};

/** The card, molten together, goes into the mouth of the fire. */
export function swallowed(from: Spot, mouth: Spot, picture: Picture | null, size: readonly [number, number], t0: number, ms: number): Act {
  return {
    t0, ms, draw(x, t) {
      const s = t ** 1.8, p = bow(from, mouth, 16, s), k = 1 - 0.62 * s;
      x.translate(p.x, p.y);
      x.globalAlpha = 1 - 0.75 * clamp((t - 0.7) / 0.3);
      halo(x, size[0] * (0.8 + 0.5 * t), false, 0.4 + 0.6 * t);
      x.scale(k, k);
      heated(x, picture, size[0], size[1], 0.25 + 0.75 * s, false);
    },
  };
}

/** Out of the fire and into its bed: a stone, white hot, over a bow, with sparks behind it. */
export function molten(from: Spot, bed: Spot, picture: Picture | null, size: readonly [number, number], t0: number, ms: number, cool = false): Act {
  const far = Math.hypot(bed.x - from.x, bed.y - from.y), high = cool ? size[1] * 0.4 : Math.min(size[1] * 2.4, 30 + far * 0.24), trail = Array.from({ length: 34 }, () => ({ at: Math.random(), x: rnd(-1, 1), y: rnd(-1, 1), r: rnd(0.02, 0.055) }));
  const tone = cool ? COLD : HOT;
  return {
    t0, ms, draw(x, t) {
      const way = (v: number) => v * (0.75 + 0.25 * v);
      x.save();
      x.globalCompositeOperation = 'lighter';
      for (const e of trail) {
        const age = (t - e.at) / 0.34;
        if (age < 0 || age > 1) continue;
        const p = bow(from, bed, high, way(e.at));
        x.globalAlpha = 0.9 * (1 - age);
        x.fillStyle = tone[Math.min(4, Math.floor(age * 5))];
        x.beginPath();
        x.arc(p.x + e.x * size[0] * (0.16 + 0.34 * age), p.y + e.y * size[1] * 0.16 + size[1] * 0.7 * age * age, size[0] * e.r * (1.4 - age), 0, TAU);
        x.fill();
      }
      x.restore();
      const p = bow(from, bed, high, way(t)), k = 0.55 + 0.45 * out(clamp(t * 1.7)) + 0.3 * Math.sin(Math.PI * t);
      x.translate(p.x, p.y);
      halo(x, size[0] * 1.35, cool, 0.85);
      x.rotate((1 - t) * (bed.x < from.x ? 1 : -1) * 2.2);
      x.scale(k, k);
      heated(x, picture, size[0], size[1], 1 - 0.35 * t, cool);
    },
  };
}

/** A pane that was held up to be read, or one of the window that dies into its hearth, burns where it is, runs together into a stone and drops into its bed: one thing all the way. */
export function melts(from: Rect, bed: Spot, pane: Picture | null, stone: Picture | null, size: readonly [number, number], t0: number, ms: number, warm = false): Act {
  const [glow, foot, flame] = warm ? ['214,84,20', '#fff0c0', '#ff8a2a'] : ['36,102,208', '#d5ecff', '#3f8ef0'];
  const start = { x: from.x + from.w / 2, y: from.y + from.h / 2 }, high = Math.max(size[1], from.h * 0.12);
  const trail = Array.from({ length: 40 }, () => ({ at: rnd(0.16, 0.96), x: rnd(-1, 1), y: rnd(-1, 1), r: rnd(0.03, 0.07) }));
  const way = (t: number) => clamp((t - 0.12) / 0.88) ** 2.1, wide = (t: number) => { const s = out(clamp(t / 0.66)), big = 1.9 - 0.9 * clamp((t - 0.55) / 0.45) ** 2; return [from.w + (size[0] * big - from.w) * s, from.h + (size[1] * big - from.h) * s] as const; };
  return {
    t0, ms, draw(x, t) {
      x.save(); // blue, or it is lost before the bright window
      for (const e of trail) {
        const age = (t - e.at) / 0.3;
        if (age < 0 || age > 1) continue;
        const p = bow(start, bed, high, way(e.at)), [w, h] = wide(e.at);
        x.globalAlpha = 0.9 * (1 - age);
        x.fillStyle = (warm ? HOT : BLUE)[Math.min(4, Math.floor(age * 5))];
        x.beginPath();
        x.arc(p.x + e.x * w * 0.4, p.y + e.y * h * 0.3 + size[1] * 0.8 * age * age, size[0] * e.r * (1.5 - age), 0, TAU);
        x.fill();
      }
      x.restore();
      const p = bow(start, bed, high, way(t)), [w, h] = wide(t), cut = 0.5 - 0.25 * clamp(t / 0.45), turns = clamp((t - 0.3) / 0.35), hot = clamp(t / 0.16) * (1 - 0.8 * clamp((t - 0.3) / 0.35));
      x.translate(p.x, p.y);
      const deep = x.createRadialGradient(0, 0, 0, 0, 0, Math.max(w, h) * 0.95);
      deep.addColorStop(0, `rgba(${glow},${0.85 * hot})`);
      deep.addColorStop(0.5, `rgba(${glow},${0.5 * hot})`);
      deep.addColorStop(1, `rgba(${glow},0)`);
      x.fillStyle = deep;
      x.fillRect(-w, -h, 2 * w, 2 * h);
      x.beginPath(); // its corners run in to the edges of the stone
      for (const [a, b] of [[0, -0.5], [cut, -cut], [0.5, 0], [cut, cut], [0, 0.5], [-cut, cut], [-0.5, 0], [-cut, -cut]]) x.lineTo(a * w, b * h);
      x.closePath();
      x.lineWidth = Math.max(2, w * 0.05); // its lead
      x.strokeStyle = warm ? '#33201a' : '#1d2747';
      x.globalAlpha = turns;
      x.stroke();
      x.globalAlpha = 1;
      x.clip();
      if (pane) { x.globalAlpha = stone ? 1 - turns : 1; x.drawImage(pane, -w / 2, -h / 2, w, h); }
      if (stone) { x.globalAlpha = turns; x.drawImage(stone, -w / 2, -h / 2, w, h); }
      x.globalCompositeOperation = 'lighter';
      x.globalAlpha = 0.85 * hot;
      const g = x.createLinearGradient(0, h / 2, 0, h / 2 - h * (0.5 + 1.2 * t)); // from its foot up
      g.addColorStop(0, foot);
      g.addColorStop(0.5, flame);
      g.addColorStop(1, `${flame}00`);
      x.fillStyle = g;
      x.fillRect(-w / 2, -h / 2, w, h);
    },
  };
}

/** It lies in its bed and cools: the glow over it goes. */
export function cools(at: Spot, size: readonly [number, number], t0: number, ms = 900, cool = false): Act {
  return {
    t0, ms, draw(x, t) {
      x.translate(at.x, at.y);
      halo(x, size[0] * (1.1 + 0.5 * out(t)), cool, 0.8 * (1 - t) ** 2);
      heated(x, null, size[0], size[1], 0.65 * (1 - t) ** 1.6, cool);
    },
  };
}

/** What a stone gives when its mana is spent: a mote of its light goes to what it pays for. */
export function motes(from: readonly Spot[], to: Spot, u: number, t0: number, cool: boolean, ms = 300): Act {
  const all = from.map((p, i) => ({ p, late: i * 0.08, bend: rnd(-0.35, 0.35) })), long = 1 + from.length * 0.08;
  return {
    t0, ms: ms * long, draw(x, t) {
      x.globalCompositeOperation = 'lighter';
      for (const { p, late, bend } of all) {
        const s = t * long - late;
        if (s < 0 || s > 1) continue;
        const dx = to.x - p.x, dy = to.y - p.y;
        for (let i = 0; i < 6; i++) {
          const v = Math.max(0, s ** 1.6 - i * 0.035), off = Math.sin(Math.PI * v) * bend, r = (7 - i) * u * (1 - 0.4 * v);
          x.globalAlpha = (0.85 - i * 0.13) * (1 - 0.5 * v);
          x.fillStyle = i ? (cool ? '#7fbcff' : '#ffbf4a') : '#fffbe6';
          x.beginPath();
          x.arc(p.x + dx * v - dy * off, p.y + dy * v + dx * off, r, 0, TAU);
          x.fill();
        }
      }
    },
  };
}

/** A round of glass held up to the sun: it blazes, and its colours fly out as rays. */
export function cast(at: Spot, picture: Picture | null, size: number, colours: readonly [string, string, string], t0: number, ms = 420): Act {
  const rays = Array.from({ length: 14 }, (_, i) => ({ a: (i / 14) * TAU + rnd(-0.12, 0.12), far: rnd(0.8, 1.5), w: rnd(0.05, 0.13), c: colours[i % 3] }));
  return {
    t0, ms, draw(x, t) {
      const up = clamp(t / 0.3), go = clamp((t - 0.22) / 0.78), k = 1 + 0.16 * out(up) + 0.25 * go;
      x.translate(at.x, at.y);
      x.save();
      x.globalCompositeOperation = 'lighter';
      for (const { a, far, w, c } of rays) {
        const r0 = size * (0.2 + 0.5 * out(go)), r1 = size * (0.45 + far * out(go));
        x.globalAlpha = up * (1 - go) ** 1.3;
        x.fillStyle = c;
        x.beginPath();
        x.moveTo(Math.cos(a - w) * r0, Math.sin(a - w) * r0);
        x.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        x.lineTo(Math.cos(a + w) * r0, Math.sin(a + w) * r0);
        x.fill();
      }
      x.restore();
      if (picture) {
        x.globalAlpha = 1 - clamp((go - 0.1) / 0.5);
        const h = size, w = (h * picture.width) / picture.height;
        x.drawImage(picture, (-w * k) / 2, (-h * k) / 2, w * k, h * k);
        x.globalCompositeOperation = 'lighter';
        x.globalAlpha *= 0.9 * up;
        x.drawImage(picture, (-w * k) / 2, (-h * k) / 2, w * k, h * k);
      }
    },
  };
}

const path = (points: readonly Point[]): Path2D => {
  const d = new Path2D();
  points.forEach(([a, b], i) => (i ? d.lineTo(a, b) : d.moveTo(a, b)));
  d.closePath();
  return d;
};
const nets = new Map<string, { net: Net; cuts: Path2D[]; rim: Path2D }>();
/** How a pane of this size falls apart: one of five ways. */
function cutsOf(w: number, h: number, seed: number) {
  const key = `${Math.round(w)} ${Math.round(h)} ${seed % 5}`;
  let there = nets.get(key);
  if (!there) {
    const net = fracture(w, h, w * 0.11, (seed % 5) * 3 + 2, 9), rim = path(net.hole);
    rim.rect(-w * 0.1, -h * 0.1, w * 1.2, h * 1.2);
    nets.set(key, there = { net, cuts: net.pieces.map((p) => path(p.path)), rim });
  }
  return there;
}

/** How long a pane that is struck dead still stands, cracked, before it goes. */
export const STANDS_MS = 70;

/** A pane that is struck dead: for a moment it stands, cracked through and full of light; then it goes, the way the blow went. */
export function breaks(at: Rect, picture: Picture, way: Spot, power: number, seed: number, t0: number): Act {
  const { net, cuts, rim } = cutsOf(at.w, at.h, seed), k = at.w / 160, [cx, cy] = net.struck, lines = net.cracks.map((c) => { const d = new Path2D(); d.moveTo(...c.a); d.lineTo(...c.b); return { d, deep: c.deep }; });
  const pieces = net.pieces.map(({ mid, far }, i) => {
    const a = Math.atan2(mid[1] - cy, mid[0] - cx) + rnd(-0.3, 0.3), much = rnd(60, 250) * (1.2 - 0.6 * far) * k, push = rnd(0.35, 1.15) * power * k;
    return {
      d: cuts[i], mid, vx: Math.cos(a) * much + way.x * push, vy: Math.sin(a) * much * 0.7 + way.y * push - rnd(30, 170) * k,
      turn: rnd(-5, 5), axis: rnd(0, Math.PI), fast: rnd(3, 11), late: far * 0.05 + (far === 1 && Math.random() < 0.3 ? rnd(0.04, 0.2) : 0), near: rnd(0, 0.55) * (1.2 - far),
    };
  });
  const ms = 1050;
  return {
    t0, ms, draw(x, _t, s) {
      const flown = s - STANDS_MS / 1000;
      if (flown < 0) {
        x.translate(at.x + way.x * 5 * k, at.y + way.y * 5 * k);
        x.drawImage(picture, 0, 0, at.w, at.h);
        x.globalCompositeOperation = 'lighter';
        x.globalAlpha = 0.75;
        x.drawImage(picture, 0, 0, at.w, at.h);
        x.globalCompositeOperation = 'source-over';
        x.globalAlpha = 1;
        x.strokeStyle = '#fffef0';
        x.lineCap = 'round';
        for (const { d, deep } of lines) {
          x.lineWidth = (0.8 + deep) * k;
          x.stroke(d);
        }
        return;
      }
      const falls = 1750 * k;
      const drawn = (d: Path2D, [mx, my]: Point, dx: number, dy: number, turn: number, axis: number, lean: number, near: number, alpha: number, even = false) => {
        x.save();
        x.translate(at.x + mx + dx, at.y + my + dy);
        x.rotate(turn);
        x.rotate(axis);
        x.scale((1 + near) * lean, 1 + near);
        x.rotate(-axis);
        x.translate(-mx, -my);
        x.globalAlpha = alpha;
        x.clip(d, even ? 'evenodd' : 'nonzero');
        x.drawImage(picture, 0, 0, at.w, at.h);
        const glint = clamp(1 - Math.abs(Math.abs(lean) - 0.6) * 6) * 0.85; // the day catches it as it turns
        if (glint > 0.05 && !even) {
          x.globalCompositeOperation = 'lighter';
          x.globalAlpha = alpha * glint;
          x.drawImage(picture, 0, 0, at.w, at.h);
        }
        x.restore();
      };
      const alpha = clamp((ms / 1000 - s) * 3.4);
      // The lead that held it comes down in one piece, behind the glass.
      const g = Math.max(0, flown - 0.09);
      drawn(rim, [at.w / 2, at.h / 2], way.x * power * 0.16 * k * g, way.y * power * 0.1 * k * g + 0.5 * falls * 0.8 * g * g, g * (way.x < 0 ? -1.3 : 1.3), 0, 1, 0, alpha, true);
      for (const p of pieces) {
        const v = Math.max(0, flown - p.late), slow = (1 - Math.exp(-1.6 * v)) / 1.6, lean = Math.cos(p.fast * v), flat = Math.abs(lean) < 0.1 ? 0.1 * Math.sign(lean || 1) : lean;
        drawn(p.d, p.mid, p.vx * slow, p.vy * slow + 0.5 * falls * v * v, p.turn * v, p.axis, flat, p.near * v * 1.6, alpha);
      }
    },
  };
}

/** A pane that is called and not played: its glass comes flying from where it is called, and is set piece by piece. */
export function comes(at: Rect, picture: Picture, from: Spot, seed: number, t0: number, ms: number): Act {
  const { net, cuts, rim } = cutsOf(at.w, at.h, seed), cx = from.x - at.x, cy = from.y - at.y;
  const pieces = net.pieces.map(({ mid, far }, i) => ({ d: cuts[i], mid, late: 0.34 * (1 - far) + rnd(0, 0.16), turn: rnd(-4, 4), bend: rnd(-0.3, 0.3), x: cx + rnd(-30, 30), y: cy + rnd(-30, 30) }));
  return {
    t0, ms, draw(x, t) {
      const last = clamp((t - 0.86) / 0.14);
      for (const p of pieces) {
        const v = clamp((t - p.late) / 0.5), s = v < 0.5 ? 2 * v * v : 1 - 2 * (1 - v) ** 2, dx = p.x - p.mid[0], dy = p.y - p.mid[1], off = Math.sin(Math.PI * s) * p.bend;
        if (!v) continue;
        x.save();
        x.translate(at.x + p.mid[0] + dx * (1 - s) - dy * off, at.y + p.mid[1] + dy * (1 - s) + dx * off);
        x.rotate(p.turn * (1 - s));
        x.scale(0.5 + 0.5 * s, 0.5 + 0.5 * s);
        x.translate(-p.mid[0], -p.mid[1]);
        x.globalAlpha = clamp(v * 5);
        x.clip(p.d);
        x.drawImage(picture, 0, 0, at.w, at.h);
        x.globalCompositeOperation = 'lighter';
        x.globalAlpha = 0.8 * (1 - s) + 0.5 * last;
        x.drawImage(picture, 0, 0, at.w, at.h);
        x.restore();
      }
      if (t < 0.55) return;
      x.save(); // the lead closes round it
      x.translate(at.x, at.y);
      x.globalAlpha = clamp((t - 0.55) / 0.3);
      x.clip(rim, 'evenodd');
      x.drawImage(picture, 0, 0, at.w, at.h);
      x.restore();
    },
  };
}

/** Cracks that flash over a window from where it was struck, and are gone. */
export function flashes(at: Spot, way: number, long: number, t0: number, ms = 420): Act {
  const rays = Array.from({ length: 7 }, (_, i) => {
    let a = way + (i / 6 - 0.5) * 3.6 + rnd(-0.15, 0.15), px = at.x, py = at.y;
    const far = long * rnd(0.4, 1), d = new Path2D();
    d.moveTo(px, py);
    for (let k = 0; k < 4; k++) {
      a += rnd(-0.32, 0.32);
      px += (Math.cos(a) * far) / 4;
      py += (Math.sin(a) * far) / 4;
      d.lineTo(px, py);
    }
    return d;
  });
  return {
    t0, ms, draw(x, t) {
      x.globalAlpha = 1 - t ** 2;
      x.lineCap = x.lineJoin = 'round';
      for (const [w, c] of [[0.018, 'rgba(24,14,24,.7)'], [0.008, '#fffdf0']] as const) {
        x.lineWidth = Math.max(1, long * w * (1 - 0.5 * t));
        x.strokeStyle = c;
        for (const d of rays) x.stroke(d);
      }
    },
  };
}

/** Dust off the stone over the window: a heavy thing was set, or a heavy blow fell. */
export function dust(x0: number, x1: number, y: number, n: number, u: number, t0: number, ms = 1300): Act {
  const all = Array.from({ length: n }, () => ({ x: rnd(x0, x1), v: rnd(30, 130) * u, r: rnd(0.8, 2.4) * u, sway: rnd(0, TAU), late: rnd(0, 0.25) }));
  return {
    t0, ms, draw(x, t, s) {
      x.fillStyle = '#efe3cc';
      for (const e of all) {
        const v = s - e.late;
        if (v < 0) continue;
        x.globalAlpha = 0.7 * (1 - t);
        x.beginPath();
        x.arc(e.x + Math.sin(v * 3 + e.sway) * 7 * u, y + e.v * v + 90 * u * v * v, e.r, 0, TAU);
        x.fill();
      }
    },
  };
}

/** Smoke that a thing is lost in: it billows up from its foot, stands before it, and thins out. */
export function smoke(r: Rect, n: number, u: number, t0: number, ms: number): Act {
  const all = Array.from({ length: n }, (_, i) => {
    const low = i / n; // the first come from the foot, the last hide its head
    return { x: r.x + r.w * rnd(0.08, 0.92), y: r.y + r.h * (1 - 0.85 * low) + rnd(-8, 8) * u, r: r.w * rnd(0.34, 0.56), late: 0.1 * low + rnd(0, 0.02), up: rnd(20, 80) * u, way: rnd(-46, 46) * u, tone: pick(['208 203 216', '158 151 172', '112 105 128', '84 78 100']) };
  });
  return {
    t0, ms, draw(x, t) {
      for (const p of all) {
        const v = clamp((t - p.late) / (1 - p.late)), s = p.r * (0.45 + 0.75 * out(v));
        if (!v) continue;
        const X = p.x + p.way * v, Y = p.y - p.up * out(v), g = x.createRadialGradient(X, Y, 0, X, Y, s);
        g.addColorStop(0, `rgb(${p.tone} / .95)`);
        g.addColorStop(0.6, `rgb(${p.tone} / .7)`);
        g.addColorStop(1, `rgb(${p.tone} / 0)`);
        x.globalAlpha = clamp(v * 14) * (1 - v) ** 1.5;
        x.fillStyle = g;
        x.fillRect(X - s, Y - s, 2 * s, 2 * s);
      }
    },
  };
}

/** What flies up in a country when something great comes down before its window. */
export type Answer = 'sparks' | 'embers' | 'crows' | 'doves' | 'stars' | 'petals' | 'leaves' | 'green' | 'spray' | 'dust';
interface Flight { n: number; fill: readonly string[]; r: number; up: number; falls: number; shape: 'leaf' | 'spark' | 'drop' }
/** By day the windows are bright: what flies before them has colour, and no light of its own. */
const FLIES: Readonly<Record<Exclude<Answer, 'crows' | 'doves' | 'stars'>, Flight>> = {
  petals: { n: 40, fill: ['#ff8fb8', '#ffb6d0', '#fff1f5', '#e8608f'], r: 9, up: 500, falls: 170, shape: 'leaf' },
  leaves: { n: 36, fill: ['#e8871e', '#c94d14', '#f2b632', '#8c2f12'], r: 11, up: 540, falls: 210, shape: 'leaf' },
  green: { n: 36, fill: ['#5fae2c', '#2f7a22', '#a8d84a', '#1d5a24'], r: 12, up: 540, falls: 200, shape: 'leaf' },
  sparks: { n: 54, fill: ['#ff8a1e', '#ffc13a', '#e2480f', '#fff0b0'], r: 3.6, up: 800, falls: 760, shape: 'spark' },
  embers: { n: 50, fill: ['#ff7a2b', '#e02a1a', '#ffb347', '#7a1420'], r: 4.4, up: 520, falls: 40, shape: 'spark' },
  spray: { n: 80, fill: ['#ffffff', '#d3f3f8', '#7fcbd8', '#3e9fb8'], r: 5, up: 860, falls: 1500, shape: 'drop' },
  dust: { n: 30, fill: ['#efe3cc', '#d9c9a8'], r: 4, up: 240, falls: 120, shape: 'drop' },
};
/** It is seen behind whoever stands there (`stand`: their panes), nearest to where it came down (`at`) first and highest. Sizes are those of a window 190 px high. */
export function answers(what: Answer, window: Rect, stand: readonly Rect[], at: Spot, t0: number, ms = 1500): Act {
  const u = window.h / 190, birds = what === 'crows' || what === 'doves', stars = what === 'stars', f = birds || stars ? null : FLIES[what as keyof typeof FLIES];
  const all = Array.from({ length: f?.n ?? (stars ? 10 : 13) }, () => {
    const x = window.x + window.w * rnd(0.02, 0.98), way = x < at.x ? -1 : 1, off = Math.abs(x - at.x) / window.w;
    return { x, way, late: rnd(0, 0.08) + off * 0.3, vx: way * rnd(20, 110) * u, vy: -(f?.up ?? 0) * u * rnd(0.5, 1.05) * (1.1 - Math.min(0.6, off)), r: rnd(0.65, 1.3), fill: f ? pick(f.fill) : '#fff', turn: rnd(0, TAU), fast: rnd(-5, 5), high: rnd(0, 1) };
  });
  return {
    t0, ms, draw(x, t, s) {
      const behind = new Path2D();
      behind.rect(window.x, window.y, window.w, window.h);
      for (const r of stand) if (r.y < window.y + window.h && r.y + r.h > window.y) behind.rect(r.x, r.y, r.w, r.h);
      x.clip(behind, 'evenodd');
      if (what === 'spray') for (const [far, colour, edge] of [[1, '#2f86a6', '#9fdbe6'], [0.62, '#57b4c9', '#ffffff']] as const) { // the sea comes up against the glass, highest where it came down
        const up = Math.sin(Math.PI * clamp(s / 0.85)) * far, y = (X: number) => window.y + window.h * (1.03 - up * (0.2 + 0.5 * Math.exp(-(((X - at.x) / (window.w * 0.3)) ** 2)))) + Math.sin((X - window.x) / (26 * u) + s * 7 * far + far * 5) * 5 * u * up;
        x.beginPath();
        x.moveTo(window.x, window.y + window.h);
        for (let i = 0; i <= 60; i++) x.lineTo(window.x + (window.w * i) / 60, y(window.x + (window.w * i) / 60));
        x.lineTo(window.x + window.w, window.y + window.h);
        x.globalAlpha = 0.9 * clamp(up * 5);
        x.fillStyle = colour;
        x.fill();
        x.strokeStyle = edge;
        x.lineWidth = 5 * u * far;
        x.stroke();
      }
      for (const p of all) {
        const v = s - p.late;
        if (v <= 0) continue;
        const fade = clamp(v * 9) * clamp((1 - t) * 3.2);
        x.save();
        x.globalAlpha = fade;
        x.lineCap = x.lineJoin = 'round';
        if (birds) { // off the roofs, and away over them
          const span = (15 + 11 * p.r) * u, flap = Math.sin(v * 19 + p.turn) * 0.8, dark = what === 'crows';
          x.translate(p.x + p.way * (50 + 190 * p.r) * v * u, window.y + window.h * (1.02 - p.high * 0.25) - (190 + 110 * p.high) * v * u + 40 * v * v * u);
          x.beginPath();
          x.moveTo(-span, -span * flap);
          x.quadraticCurveTo(-span * 0.45, -span * (0.42 + flap * 0.4), 0, -span * 0.08);
          x.quadraticCurveTo(span * 0.45, -span * (0.42 + flap * 0.4), span, -span * flap);
          x.quadraticCurveTo(span * 0.4, -span * (0.05 + flap * 0.2), 0, span * 0.26);
          x.quadraticCurveTo(-span * 0.4, -span * (0.05 + flap * 0.2), -span, -span * flap);
          x.fillStyle = dark ? '#141a33' : '#ffffff';
          x.fill();
          if (!dark) {
            x.strokeStyle = '#7d8cae';
            x.lineWidth = 1.3 * u;
            x.stroke();
          }
        } else if (stars) { // they fall out of the evening
          const run = Math.min(1, v * 1.7), X = p.x - 210 * run * u, Y = window.y + window.h * (p.high * 0.55 - 0.1) + 110 * run * u, long = 120 * u * Math.min(1, v * 6), tail = x.createLinearGradient(X, Y, X + long, Y - long * 0.53);
          tail.addColorStop(0, '#fffdf0');
          tail.addColorStop(1, 'rgba(255,236,170,0)');
          x.globalAlpha = fade * clamp((1 - run) * 5);
          x.strokeStyle = tail;
          x.lineWidth = 4.4 * u * p.r;
          x.beginPath();
          x.moveTo(X, Y);
          x.lineTo(X + long, Y - long * 0.53);
          x.stroke();
          x.fillStyle = '#ffffff';
          x.beginPath();
          x.arc(X, Y, 4 * u * p.r, 0, TAU);
          x.fill();
        } else if (f) {
          const slow = (1 - Math.exp(-1.9 * v)) / 1.9, X = p.x + p.vx * slow * 1.6 + (f.shape === 'leaf' ? Math.sin(v * 4 + p.turn) * 16 * u : 0), Y = window.y + window.h * 1.02 + p.vy * slow + 0.5 * f.falls * u * v * v, r = f.r * p.r * u;
          x.translate(X, Y);
          x.fillStyle = x.strokeStyle = p.fill;
          x.beginPath();
          if (f.shape === 'spark') { // each draws its own way after it
            const vy = p.vy * Math.exp(-1.9 * v) + f.falls * u * v, vx = p.vx * 1.6 * Math.exp(-1.9 * v);
            x.lineWidth = 2 * r;
            x.moveTo(0, 0);
            x.lineTo(-vx * 0.05, -vy * 0.05);
            x.stroke();
          } else {
            x.rotate(p.turn + p.fast * v);
            if (f.shape === 'leaf') x.ellipse(0, 0, r, r * (0.22 + 0.4 * Math.abs(Math.cos(v * 5 + p.turn))), 0, 0, TAU);
            else x.arc(0, 0, r, 0, TAU);
            x.fill();
          }
        }
        x.restore();
      }
    },
  };
}
