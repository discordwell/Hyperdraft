/**
 * What flies, burns and falls in the hall, painted on one canvas over it. A paint is asked for its picture at `t` seconds after
 * its beginning, in the hall's units, and says whether there is more to come. Every chance comes from a seed.
 */
export type Paint = (g: CanvasRenderingContext2D, t: number) => boolean;
export interface At { x: number; y: number }

const TAU = Math.PI * 2;
const ease = (t: number) => 1 - (1 - t) ** 3;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function dice(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** The same, later. */
export const after = (seconds: number, paint: Paint): Paint => (g, t) => t < seconds || paint(g, t - seconds);

const PULL = 2100; // how fast things fall here, units per second and second

/** The way of something thrown: it falls, comes up once more a little, and lies. */
function fallen(x: number, y: number, vx: number, vy: number, floor: number): (t: number) => At & { lies: boolean } {
  const down = Math.max(0, floor - y), t1 = (-vy + Math.sqrt(vy * vy + 2 * PULL * down)) / PULL, up = (vy + PULL * t1) * 0.3, t2 = t1 + (2 * up) / PULL;
  return (t) => {
    if (t <= t1) return { x: x + vx * t, y: y + vy * t + (PULL * t * t) / 2, lies: false };
    const u = Math.min(t, t2) - t1;
    return { x: x + vx * t1 + vx * 0.45 * u, y: floor - up * u + (PULL * u * u) / 2, lies: t >= t2 };
  };
}

const star = (g: CanvasRenderingContext2D, r: number, points: number, turn: number, deep: number) => {
  g.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const a = turn + (i / (points * 2)) * TAU, l = i % 2 ? r * deep : r * (0.74 + ((i * 7) % 5) * 0.065);
    g.lineTo(Math.cos(a) * l, Math.sin(a) * l * 0.84);
  }
  g.closePath();
  g.fill();
};

export interface Hit {
  size: number;
  /** 0 for a scratch to about 1.5. */
  hard: number;
  /** The way of the blow: 1 to the right, 0 for one that comes from nowhere. */
  way: 1 | -1 | 0;
  /** The paint of who is hit. */
  paint?: string;
  floor: number;
  /** So long the picture stands. */
  holds: number;
  seed: number;
}

/** How far the star of a hit reaches, in its sizes. */
export const reachOf = (hard: number): number => (0.62 + 0.3 * hard) * 1.16;

/** A hit: one hard star that stands still for a moment, then rough strokes, sparks, and bits of what was hit, the way the blow went. */
export function burst(at: At, { size, hard, way, paint = '#8f7469', floor, holds, seed }: Hit): Paint {
  const R = dice(seed), turn = R() * TAU;
  /** Most of it goes on the way of the blow, some of it back at who struck. */
  const heading = () => (way === 0 ? R() * TAU : (way > 0 ? 0 : Math.PI) + (R() + R() + R() - 1.5) * (R() < 0.72 ? 1.25 : 4));
  const strokes = Array.from({ length: 34 }, (_, i) => {
    const kind = i < 8 ? 0 : i < 18 ? 1 : i < 28 ? 2 : 3;
    return { a: heading(), wide: [0.13, 0.1, 0.085, 0.12][kind] * (0.7 + R() * 0.6), l: [1.15, 1.25, 0.95, 0.5][kind] * (0.55 + R() * 0.75), ink: [['#4d4149', '#6d5a5c'], ['#b8361a', '#d9551f'], ['#ee8527', '#f6a636'], ['#ffd766', '#fff0b4']][kind][R() < 0.5 ? 0 : 1], kind, notch: [R(), R(), R()] };
  });
  const sparks = Array.from({ length: Math.round(16 + 22 * hard) }, () => {
    const a = heading(), v = size * (2 + R() * 6.5);
    return { to: fallen(0, 0, Math.cos(a) * v, Math.sin(a) * v * 0.8 - size * 1.6 * R(), floor - at.y - R() * 12), life: 0.28 + R() * 0.5, w: 1.2 + R() * 2.6 };
  });
  const bits = Array.from({ length: Math.round(3 + 11 * hard) }, () => {
    const a = heading(), v = size * (1.2 + R() * 3.6);
    return { to: fallen(0, 0, Math.cos(a) * v, Math.sin(a) * v * 0.6 - size * (0.8 + R() * 2.4), floor - at.y - 4 + R() * 20), r: (4 + R() * 8) * (0.7 + 0.4 * hard) * (size / 130), spin: (R() - 0.5) * 26, shape: Math.floor(R() * 3), ink: R() < 0.45 ? paint : R() < 0.5 ? '#3c4346' : '#aab3ae' };
  });
  const puffs = Array.from({ length: Math.round(2 + 4 * hard) }, () => ({
    x: (R() - 0.5) * size * 0.8, y: -(0.3 + R() * 0.3) * size, r: size * (0.09 + R() * 0.07), up: size * (0.4 + R() * 0.6), // from over the spot that is hit: a workshop's number stands there
    out: way * size * (0.2 + R() * 0.45), rolls: (R() - 0.5) * 1.6,
    lobes: Array.from({ length: 7 }, (_, n) => ({ a: (n / 6) * TAU + R() * 0.5, far: n < 6 ? 0.74 : 0, r: n < 6 ? 0.48 + R() * 0.3 : 0.86, dries: 0.6 + R() * 0.4 })),
  }));
  const lasts = 0.95;
  return (g, t0) => {
    if (t0 >= holds + lasts) return false;
    g.save();
    g.translate(at.x, at.y);
    if (t0 < holds + 0.05) { // one picture, the brightest there is
      const k = t0 < holds ? 1 : 1.12, r = size * reachOf(hard) * k;
      g.globalAlpha = t0 < holds ? 1 : 0.55;
      g.fillStyle = '#3a1410'; star(g, r, 13, turn + 0.12, 0.4);
      g.fillStyle = '#d9471c'; star(g, r * 0.9, 13, turn, 0.42);
      g.fillStyle = '#ffb63c'; star(g, r * 0.655, 11, turn + 0.3, 0.46);
      g.fillStyle = '#fffdf0'; star(g, r * 0.483, 9, turn + 0.6, 0.56);
    }
    const t = t0 - holds;
    if (t >= 0) {
      const k = t / 0.85, out = ease(Math.min(1, k));
      g.globalAlpha = 0.95;
      for (const p of k < 1 ? puffs : []) { // a cloud as the dust is one, dark below and lit above, by the fire at first; its lobes dry up one after another. Two grey see-through discs hung over the hall for most of a second (2026-12-29)
        const x = p.x + p.out * out, y = p.y - p.up * out, r = p.r * Math.min(1, k * 16) * (0.75 + 0.85 * out);
        for (const [ink, dx, dy, much] of [['#463b42', 0.08, 0.2, 1.06], ['#75656a', 0, 0, 1], [k < 0.17 ? '#ee8527' : '#a8978f', -0.12, -0.26, 0.62]] as const) {
          g.fillStyle = ink;
          g.beginPath();
          for (const l of p.lobes) {
            const a = l.a + p.rolls * k, lr = l.r * r * much * Math.min(1, (l.dries - k) / 0.28), lx = x + (Math.cos(a) * l.far + dx) * r, ly = y + (Math.sin(a) * l.far * 0.78 + dy) * r;
            if (lr <= 0) continue;
            g.moveTo(lx + lr, ly);
            g.arc(lx, ly, lr, 0, TAU);
          }
          g.fill();
        }
      }
      const s = t / 0.36;
      if (s < 1) {
        const grown = 0.45 + 0.55 * ease(Math.min(1, s * 2.4));
        for (const q of strokes) {
          const l = q.l * size * grown * (0.75 + 0.35 * hard), from = q.kind === 0 ? 0.1 * l : Math.min(0.96, 0.12 + s * 1.05) * l;
          g.globalAlpha = q.kind === 0 ? 0.8 * (1 - s) : 1 - Math.max(0, s - 0.5) * 2;
          g.fillStyle = q.ink;
          g.beginPath();
          g.moveTo(Math.cos(q.a) * from, Math.sin(q.a) * from * 0.82);
          q.notch.forEach((n, i) => {
            const a = q.a + q.wide * (i - 1), d = l * (0.8 + n * 0.28);
            g.lineTo(Math.cos(a) * d, Math.sin(a) * d * 0.82);
          });
          g.fill();
        }
      }
      g.lineCap = 'round';
      for (const p of sparks) {
        const u = t / p.life;
        if (u >= 1) continue;
        const a = p.to(t), b = p.to(Math.max(0, t - 0.028));
        g.globalAlpha = 1;
        g.strokeStyle = u < 0.3 ? '#fffbe6' : u < 0.66 ? '#ffc04a' : '#e4571d';
        g.lineWidth = p.w * (1 - u) * (size / 110);
        g.beginPath();
        g.moveTo(b.x, b.y);
        g.lineTo(a.x, a.y);
        g.stroke();
      }
      for (const b of bits) bit(g, b, t, lasts);
    }
    g.restore();
    return true;
  };
}

/** A nut, a rod or a bent plate on its way down. */
function bit(g: CanvasRenderingContext2D, { to, r, spin, shape, ink }: { to: (t: number) => At & { lies: boolean }; r: number; spin: number; shape: number; ink: string }, t: number, lasts: number) {
  const p = to(t);
  g.save();
  g.globalAlpha = Math.min(1, Math.max(0, (lasts - t) / 0.25));
  g.translate(p.x, p.y);
  if (p.lies) g.scale(1, 0.55);
  g.rotate(spin * Math.min(t, 0.6));
  g.fillStyle = ink;
  g.strokeStyle = '#1f1a1c';
  g.lineWidth = Math.max(1, r * 0.2);
  g.beginPath();
  if (shape === 0) {
    for (let i = 0; i < 6; i++) g.lineTo(Math.cos((i * TAU) / 6) * r, Math.sin((i * TAU) / 6) * r);
    g.closePath();
    g.moveTo(r * 0.42, 0);
    g.arc(0, 0, r * 0.42, 0, TAU, true);
  } else if (shape === 1) g.rect(-r * 1.3, -r * 0.3, r * 2.6, r * 0.6);
  else {
    g.moveTo(-r, -r * 0.7);
    g.lineTo(r * 0.9, -r);
    g.lineTo(r * 0.5, r * 0.2);
    g.lineTo(-r * 0.4, r * 0.9);
    g.closePath();
  }
  g.fill();
  g.stroke();
  g.restore();
}

/** The fire at the mouth of a gun. */
export function muzzle(at: At, way: 1 | -1, size: number, seed: number): Paint {
  const R = dice(seed), turn = R();
  return (g, t) => {
    const k = t / 0.13;
    if (k >= 1) return false;
    g.save();
    g.translate(at.x + way * size * 0.3, at.y);
    g.scale(1.5, 0.8);
    g.globalAlpha = 1 - k * k;
    for (const [ink, r] of [['#d9471c', 1], ['#ffb63c', 0.74], ['#fffdf0', 0.48]] as const) {
      g.fillStyle = ink;
      star(g, size * r * (0.7 + 0.5 * ease(k)), 7, turn, 0.4);
    }
    g.restore();
    return true;
  };
}

/** A shot from one point to another in `takes` seconds: straight, or high over and down. */
export function shot(a: At, b: At, lob: boolean, takes: number, u: number): Paint {
  return (g, t) => {
    const k = t / takes;
    if (k >= 1) return false;
    g.save();
    g.lineCap = 'round';
    if (lob) {
      const high = 200 * u, at = (q: number): At => ({ x: mix(a.x, b.x, q), y: mix(a.y, b.y, q) - Math.sin(q * Math.PI) * high });
      for (let i = 7; i > 0; i--) {
        const p = at(Math.max(0, k - i * 0.035));
        g.globalAlpha = 0.34 * (1 - i / 8);
        g.fillStyle = '#6d5a5c';
        g.beginPath();
        g.arc(p.x, p.y, (8 + i * 1.6) * u, 0, TAU);
        g.fill();
      }
      const p = at(k);
      g.globalAlpha = 1;
      g.fillStyle = '#2a2326';
      g.strokeStyle = 'rgba(255,240,205,.85)';
      g.lineWidth = 3 * u;
      g.beginPath();
      g.arc(p.x, p.y, 14 * u, 0, TAU);
      g.fill();
      g.stroke();
    } else {
      const from = Math.max(0, k * 1.5 - 0.5), to = Math.min(1, k * 1.25);
      for (const [ink, w] of [['#d9471c', 26], ['#ffc04a', 15], ['#fffbe6', 7]] as const) {
        g.strokeStyle = ink;
        g.lineWidth = w * u;
        g.beginPath();
        g.moveTo(mix(a.x, b.x, from), mix(a.y, b.y, from));
        g.lineTo(mix(a.x, b.x, to), mix(a.y, b.y, to));
        g.stroke();
      }
    }
    g.restore();
    return true;
  };
}

/** Scrap thrown from one point to another in `takes` seconds: a handful that spreads on its way and comes together where it hits. Or water, out of a sprinkler. */
export function salvo(a: At, b: At, takes: number, u: number, seed: number, wet = false): Paint {
  const R = dice(seed), pieces = Array.from({ length: 7 }, (_, i) => ({
    r: (11 + R() * 11) * u, spin: (R() - 0.5) * 46, shape: i % 3, ink: ['#8d8a86', '#c98f3c', '#5f6b74'][i % 3], from: i * 0.045, high: (R() - 0.35) * 150 * u, x: (R() - 0.5) * 40 * u, y: (R() - 0.5) * 50 * u,
  }));
  return (g, t) => {
    const k = t / takes;
    if (k >= 1) return false;
    for (const p of pieces) {
      const q = (k - p.from) / (1 - p.from);
      if (q <= 0) continue;
      const at = (o: number) => ({ x: mix(a.x, b.x + p.x, o), y: mix(a.y, b.y + p.y, o) - Math.sin(o * Math.PI) * p.high }), way = q ** 1.35, tail = at(Math.max(0, way - 0.13)), now = at(way);
      g.save();
      g.globalAlpha = wet ? 0.85 : 0.55;
      g.lineCap = 'round';
      g.strokeStyle = wet ? '#8fd3ea' : '#ffd98a';
      g.lineWidth = p.r * 0.7;
      g.beginPath();
      g.moveTo(tail.x, tail.y);
      g.lineTo(now.x, now.y);
      g.stroke();
      g.restore();
      if (!wet) bit(g, { ...p, to: () => ({ ...now, lies: false }) }, t, 9);
    }
    return true;
  };
}

/** What is left of a hit: a smaller blade that flies on into the workshop, throwing sparks. */
export function onward(a: At, b: At, n: number, takes: number, u: number): Paint {
  return (g, t) => {
    const k = t / takes;
    if (k >= 1) return false;
    const at = (q: number): At => ({ x: mix(a.x, b.x, q * q), y: mix(a.y, b.y, q * q) - Math.sin(q * Math.PI) * 46 * u }), p = at(k), r = (15 + Math.min(16, n)) * u;
    g.save();
    g.lineCap = 'round';
    for (const [ink, w, l] of [['#e4571d', 1, 0.2], ['#ffc04a', 0.55, 0.13]] as const) {
      const q = at(Math.max(0, k - l));
      g.strokeStyle = ink;
      g.globalAlpha = 0.75;
      g.lineWidth = r * w;
      g.beginPath();
      g.moveTo(q.x, q.y);
      g.lineTo(p.x, p.y);
      g.stroke();
    }
    g.globalAlpha = 1;
    g.translate(p.x, p.y);
    g.rotate(t * 34);
    g.fillStyle = '#cf3f1f';
    g.strokeStyle = '#5d1407';
    g.lineWidth = r * 0.1;
    g.beginPath();
    for (let i = 0; i < 26; i++) g.lineTo(Math.cos((i / 26) * TAU) * r * (i % 2 ? 0.84 : 1.13), Math.sin((i / 26) * TAU) * r * (i % 2 ? 0.84 : 1.13));
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = '#ffe9c4';
    g.beginPath();
    g.arc(0, 0, r * 0.24, 0, TAU);
    g.fill();
    g.restore();
    return true;
  };
}

/** A painting that comes apart: nine pieces, thrown the way of the blow, that fall, come up once and lie there until they are swept away. */
export function shards(img: HTMLImageElement, box: { x: number; y: number; w: number; h: number; /** So far under its foot they come to lie. */ under?: number; /** So much of it flies off, for the rest still stands. */ part?: number }, flip: boolean, way: 1 | -1 | 0, hard: number, seed: number): Paint {
  const R = dice(seed), { w, h } = box, lasts = box.under ? 1.7 : 0.82; // the next fight begins on a clean floor
  const grid = Array.from({ length: 4 }, (_, j) => Array.from({ length: 4 }, (_, i): At => ({ x: i % 3 ? i / 3 + (R() - 0.5) * 0.17 : i / 3, y: j % 3 ? j / 3 + (R() - 0.5) * 0.17 : j / 3 })));
  const pieces = [0, 1, 2].flatMap((j) => [0, 1, 2].flatMap((i) => {
    if (box.part !== undefined && (i * 2 + j * 5) % 9 >= 9 * box.part) return [];
    const shape = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]], x = shape.reduce((n, p) => n + p.x, 0) / 4 - 0.5, y = shape.reduce((n, p) => n + p.y, 0) / 4 - 0.5, side = flip ? -x : x;
    const low = (0.12 + R() * 0.1) * h; // how far the middle of a piece that lies is over the floor
    return { shape, x, y, side, to: fallen(side * w, y * h, (side * 2.4 + way * (0.8 + R()) * (0.5 + hard)) * w * 1.3, -h * (0.5 + R() * 2.2 - y * 1.6), h / 2 - low + (box.under ?? 0)), turn: (side * 3 + way * 1.5 + (R() - 0.5) * 3) };
  }));
  return (g, t) => {
    if (t >= lasts) return false;
    if (!img.complete || !img.naturalWidth) return true;
    for (const p of pieces) {
      const at = p.to(t);
      g.save();
      g.globalAlpha = Math.min(1, (lasts - t) / 0.3);
      g.translate(box.x + at.x, box.y + at.y);
      g.rotate(p.turn * Math.min(t, 0.5) * 1.3);
      if (flip) g.scale(-1, 1);
      g.beginPath();
      p.shape.forEach((q) => g.lineTo((q.x - 0.5 - p.x) * w, (q.y - 0.5 - p.y) * h));
      g.closePath();
      if (t < 0.4) { // its edges are still hot
        g.strokeStyle = `rgba(255,${Math.round(190 - 260 * t)},70,${1 - t / 0.4})`;
        g.lineWidth = 7;
        g.stroke();
      }
      g.clip();
      g.drawImage(img, (-0.5 - p.x) * w, (-0.5 - p.y) * h, w, h);
      g.restore();
    }
    return true;
  };
}

/** Pieces of a workshop that goes up, flung right across the hall (`dir`) and at whoever looks: they grow as they come, dark against the fire, with a hot edge. */
export function flung(img: HTMLImageElement, box: { x: number; y: number; w: number; h: number }, dir: 1 | -1, room: { w: number; h: number }, seed: number): Paint {
  const R = dice(seed), lasts = 1.3;
  const pieces = Array.from({ length: 12 }, () => {
    const n = 4 + Math.floor(R() * 3), turn = R() * TAU, size = 0.11 + R() * 0.15;
    return { x: (R() - 0.5) * 0.7, y: (R() - 0.5) * 0.7, shape: Array.from({ length: n }, (_, i): At => { const a = turn + (i / n) * TAU, r = size * (0.7 + R() * 0.6); return { x: Math.cos(a) * r, y: Math.sin(a) * r }; }),
      vx: dir * (0.12 + R() * 0.86) * room.w * 0.78, vy: -(0.2 + R() * 0.75) * room.h * 1.05, near: 0.4 + R() * 2.4, spin: (R() - 0.5) * 13, waits: R() * 0.07 };
  }).sort((a, b) => a.near - b.near);
  return (g, t) => {
    if (t >= lasts) return false;
    if (!img.complete || !img.naturalWidth) return true;
    for (const p of pieces) {
      const at = Math.max(0, t - p.waits), k = 1 + p.near * at * (0.5 + 1.5 * at), hot = Math.max(0, 1 - at / 0.75);
      g.save();
      g.globalAlpha = Math.min(1, (lasts - t) / 0.25);
      g.translate(box.x + p.x * box.w + p.vx * at, box.y + p.y * box.h + p.vy * at + room.h * 1.25 * at * at);
      g.rotate(p.spin * at);
      g.scale(k, k);
      g.beginPath();
      p.shape.forEach((q) => g.lineTo(q.x * box.w, q.y * box.w));
      g.closePath();
      g.lineWidth = 6;
      g.strokeStyle = `rgba(255,${Math.round(120 + 90 * hot)},${Math.round(40 + 60 * hot)},${0.35 + 0.65 * hot})`;
      g.stroke();
      g.clip();
      g.drawImage(img, (-0.5 - p.x) * box.w, (-0.5 - p.y) * box.h, box.w, box.h);
      g.fillStyle = `rgba(26,14,18,${0.5 - 0.3 * hot})`;
      g.fillRect(-box.w, -box.h, 2 * box.w, 2 * box.h);
      g.restore();
    }
    return true;
  };
}

/** The light of a weld: blue and white, in stabs, while its sparks run down the robot and jump on the floor; then the seam cools. */
export function weld(at: At, r: number, floor: number): Paint {
  const R = dice(Math.round(at.x * 3 + at.y));
  const sparks = Array.from({ length: 40 }, () => {
    const a = R() * TAU, v = r * (1.5 + R() * 4.5);
    return { from: R() * 0.34, to: fallen(0, 0, Math.cos(a) * v, Math.sin(a) * v - r * 2, floor - at.y - R() * 14), life: 0.3 + R() * 0.45, w: 1 + R() * 2.2 };
  });
  const stabs = Array.from({ length: 24 }, () => 0.35 + R() * 0.65);
  return (g, t) => {
    if (t >= 1) return false;
    g.save();
    g.translate(at.x, at.y);
    if (t < 0.42) {
      const k = stabs[Math.floor(t / 0.028) % 24] * (1 - Math.max(0, t - 0.3) / 0.12), q = g.createRadialGradient(0, 0, 0, 0, 0, r * 1.25);
      q.addColorStop(0, `rgba(255,255,255,${k})`);
      q.addColorStop(0.13, `rgba(214,240,255,${0.95 * k})`);
      q.addColorStop(0.42, `rgba(122,190,255,${0.42 * k})`);
      q.addColorStop(1, 'rgba(110,170,255,0)');
      g.fillStyle = q;
      g.fillRect(-r * 1.25, -r * 1.25, r * 2.5, r * 2.5);
      g.fillStyle = `rgba(255,255,255,${k})`;
      star(g, r * 0.5 * k, 6, stabs[Math.floor(t / 0.028) % 24] * 9, 0.18);
    }
    const cools = Math.max(0, 1 - Math.abs(t - 0.45) / 0.5);
    const seam = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.3);
    seam.addColorStop(0, `rgba(255,190,80,${0.9 * cools})`);
    seam.addColorStop(1, 'rgba(240,80,20,0)');
    g.fillStyle = seam;
    g.fillRect(-r * 0.3, -r * 0.3, r * 0.6, r * 0.6);
    g.lineCap = 'round';
    for (const p of sparks) {
      const own = t - p.from, k = own / p.life;
      if (own < 0 || k >= 1) continue;
      const a = p.to(own), b = p.to(Math.max(0, own - 0.026));
      g.strokeStyle = k < 0.35 ? '#fffbe6' : k < 0.7 ? '#ffc04a' : '#ef6a22';
      g.lineWidth = p.w * (1 - k) * (r / 70);
      g.beginPath();
      g.moveTo(b.x, b.y);
      g.lineTo(a.x, a.y);
      g.stroke();
    }
    g.restore();
    return true;
  };
}

/** Dust that goes out to both sides from under something heavy: small clouds, lit from above, the farther out the smaller, that dry up as they go. */
export function dust(at: At, wide: number, heavy: number): Paint {
  const R = dice(Math.round(at.x + wide));
  const puffs = Array.from({ length: Math.round(8 + 10 * heavy) }, (_, i) => {
    const side = i % 2 ? 1 : -1, out = R(), r = wide * (0.05 - 0.028 * out + R() * 0.012) * (0.75 + 0.6 * heavy);
    return {
      x: side * wide * (0.2 + R() * 0.16), far: side * wide * (0.08 + out * 0.42) * (0.55 + 0.75 * heavy), y: (R() - 0.45) * wide * 0.045, up: r * (0.5 + R() * 1.6), r, wait: R() * 0.05,
      lobes: Array.from({ length: 4 }, (_, n) => ({ x: (n - 1.5) * 0.62 + (R() - 0.5) * 0.3, y: -R() * 0.5 - (n % 3 ? 0.35 : 0), r: 0.55 + R() * 0.35 })),
    };
  });
  return (g, t) => {
    if (t >= 0.5) return false;
    g.save();
    for (const [ink, dx, dy, much] of [['#a3937c', 0.1, 0.16, 1], ['#f0e7d2', -0.06, -0.1, 0.86]] as const) {
      g.fillStyle = ink;
      g.globalAlpha = 0.9;
      g.beginPath();
      for (const p of puffs) {
        const k = (t / 0.5 - p.wait) / (1 - p.wait);
        if (k <= 0) continue;
        const out = ease(k), r = p.r * Math.min(1, k * 14) * (0.8 + 0.7 * out) * Math.min(1, (1 - k) * 1.6), x = at.x + p.x + p.far * out, y = at.y + p.y - p.up * out;
        for (const l of p.lobes) {
          const lx = x + (l.x + dx) * r, ly = y + (l.y + dy) * r;
          g.moveTo(lx + l.r * r * much, ly);
          g.arc(lx, ly, l.r * r * much, 0, TAU);
        }
      }
      g.fill();
    }
    g.restore();
    return true;
  };
}

/** What a great blow shakes out of the roof. */
export function grit(from: number, to: number, top: number, floor: number, heavy: number, seed: number): Paint {
  const R = dice(seed);
  const all = Array.from({ length: Math.round(12 + 34 * heavy) }, () => ({ x: mix(from, to, R()), wait: R() * 0.22, v: 260 + R() * 420, l: 5 + R() * 15, w: 1 + R() * 2.4 }));
  return (g, t) => {
    if (t >= 1.1) return false;
    g.save();
    g.strokeStyle = '#6f6358';
    g.lineCap = 'round';
    for (const p of all) {
      const own = t - p.wait, y = top + p.v * own + 420 * own * own;
      if (own < 0 || y > floor) continue;
      g.globalAlpha = 0.75 * Math.max(0, 1 - t);
      g.lineWidth = p.w;
      g.beginPath();
      g.moveTo(p.x, y);
      g.lineTo(p.x, y - p.l);
      g.stroke();
    }
    g.restore();
    return true;
  };
}

/** The whole hall is lit for the picture that stands. */
/** The press of overtime: it comes down out of the roof onto the workshop at `at` (the upper edge of what stands there), stands on it, and goes up again. */
export const ram = (at: At, u: number, hits: number, holds: number): Paint => (g, t) => {
  const stays = hits + holds + 0.16, up = 0.7;
  if (t >= stays + up) return false;
  const down = t < hits ? 0.12 * Math.min(1, t / (hits * 0.5)) + 0.88 * Math.max(0, (t - hits * 0.4) / (hits * 0.6)) ** 2.4 : t < stays ? 1 : 1 - ((t - stays) / up) ** 2;
  const y = mix(-20 * u, at.y + 26 * u, down) + (t > hits && t < stays ? Math.sin(t * 190) * 1.6 * u : 0), half = 128 * u, thick = 58 * u;
  g.save();
  g.translate(at.x, y);
  g.lineWidth = 4 * u;
  g.strokeStyle = '#14191a';
  for (const [x, w, ink] of [[-70, 26, '#59666a'], [70, 26, '#59666a'], [0, 52, '#747f7e']] as const) { // its rods, up into the roof
    g.fillStyle = ink;
    g.fillRect((x - w / 2) * u, -y - 60 * u, w * u, y + 60 * u - thick);
    g.strokeRect((x - w / 2) * u, -y - 60 * u, w * u, y + 60 * u - thick);
    g.fillStyle = 'rgba(255,250,236,.45)';
    g.fillRect((x - w / 2 + 5) * u, -y - 60 * u, 5 * u, y + 60 * u - thick);
  }
  g.beginPath();
  g.rect(-half, -thick, half * 2, thick);
  g.fillStyle = '#394345';
  g.fill();
  g.stroke();
  g.fillStyle = 'rgba(255,250,236,.3)';
  g.fillRect(-half + 5 * u, -thick + 5 * u, half * 2 - 10 * u, 5 * u);
  g.beginPath();
  g.rect(-half + 2 * u, -24 * u, half * 2 - 4 * u, 20 * u);
  g.fillStyle = '#f1c13f';
  g.fill();
  g.clip();
  g.fillStyle = '#26201c';
  for (let x = -half - 30 * u; x < half + 30 * u; x += 42 * u) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x + 21 * u, 0);
    g.lineTo(x + 47 * u, -28 * u);
    g.lineTo(x + 26 * u, -28 * u);
    g.fill();
  }
  g.restore();
  return true;
};
/** A soft ring of light: something is mended or made stronger. */
export function glow(at: At, r: number): Paint {
  return (g, t) => {
    const k = t / 0.6;
    if (k >= 1) return false;
    g.save();
    g.strokeStyle = `rgba(255,253,240,${1 - k})`;
    for (const [far, w] of [[1, 0.1], [0.72, 0.05]] as const) {
      g.lineWidth = r * w * (1 - k * 0.6);
      g.beginPath();
      g.ellipse(at.x, at.y, r * (0.4 + ease(k) * 0.7) * far, r * (0.4 + ease(k) * 0.7) * 0.8 * far, 0, 0, TAU);
      g.stroke();
    }
    g.restore();
    return true;
  };
}
