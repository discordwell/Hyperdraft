/** The blows themselves, painted over the hall: what a gun, a saw or a charge does, and what is left of a hit flying on. */
import { useEffect, useRef } from 'react';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import type { Beat } from '../../types';
import { bodyOf, cutOf } from './art';
import { ARRIVES, GOES_ON, HITS, styleOf, type Blow, type Style } from './beat';
import { sizeOf, type Hall, type Spot } from './layout';
import type { Clankers, Robot } from './types';

const TAU = Math.PI * 2;
type Paint = (g: CanvasRenderingContext2D, t: number) => boolean;
interface At { x: number; y: number }

const ease = (t: number) => 1 - (1 - t) ** 3;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
function dice(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Rough strokes out of one point, as if laid on with a wide brush. */
function burst(at: At, size: number, seed: number, delay = 0): Paint {
  const R = dice(seed);
  const strokes = Array.from({ length: 46 }, (_, i) => {
    const kind = i < 12 ? 0 : i < 26 ? 1 : i < 38 ? 2 : 3;
    return {
      a: R() * TAU, wide: [0.16, 0.12, 0.11, 0.16][kind] * (0.7 + R() * 0.6), l: [1.25, 1.1, 0.8, 0.46][kind] * (0.6 + R() * 0.6),
      ink: [['#4d4149', '#6d5a5c', '#8f7469'], ['#b8361a', '#d9551f', '#a02c16'], ['#ee8527', '#f6a636'], ['#ffd766', '#fff0b4']][kind][Math.floor(R() * 2.99) % [3, 3, 2, 2][kind]], kind,
      notch: [R(), R(), R()],
    };
  });
  const sparks = Array.from({ length: 34 }, () => ({ a: R() * TAU, v: 0.8 + R() * 2.6, l: 0.4 + R() * 0.6, w: 1 + R() * 2.4 }));
  return (g, t0) => {
    const t = (t0 - delay) / 0.75;
    if (t < 0) return true;
    if (t >= 1) return false;
    const grown = ease(Math.min(1, t * 3.2)), fade = t < 0.45 ? 1 : 1 - (t - 0.45) / 0.55;
    g.save();
    g.translate(at.x, at.y);
    for (const s of strokes) {
      const l = s.l * size * grown, from = s.kind === 0 ? 0 : Math.max(0, (t - 0.35) * 1.3) * l;
      g.globalAlpha = Math.max(0, fade * (s.kind === 0 ? 0.85 : 1));
      g.fillStyle = s.ink;
      g.beginPath();
      g.moveTo(Math.cos(s.a) * from, Math.sin(s.a) * from * 0.82);
      s.notch.forEach((n, i) => {
        const a = s.a + s.wide * (i - 1), d = l * (0.78 + n * 0.3);
        g.lineTo(Math.cos(a) * d, Math.sin(a) * d * 0.82);
      });
      g.fill();
    }
    if (t < 0.3) {
      g.globalAlpha = 1 - t / 0.3;
      g.fillStyle = '#fffbe9';
      g.beginPath();
      g.ellipse(0, 0, size * 0.3, size * 0.26, 0, 0, TAU);
      g.fill();
    }
    g.lineCap = 'round';
    for (const s of sparks) {
      const u = t / s.l;
      if (u >= 1) continue;
      const d = size * s.v * u * 0.7, x = Math.cos(s.a) * d, y = Math.sin(s.a) * d * 0.8 + size * 1.1 * u * u - size * 0.3 * u;
      g.globalAlpha = 1;
      g.strokeStyle = u < 0.34 ? '#fffbe6' : u < 0.67 ? '#ffc04a' : '#e4571d';
      g.lineWidth = s.w * (1 - u) * (size / 130);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - Math.cos(s.a) * 0.09 * size, y - Math.sin(s.a) * 0.07 * size - 0.02 * size);
      g.stroke();
    }
    g.restore();
    return true;
  };
}

/** A shot between two points: straight, or high over and down. */
function shot(a: At, b: At, style: Style, u: number): Paint {
  return (g, t) => {
    const k = t / 0.17;
    if (k >= 1) return false;
    g.save();
    g.lineCap = 'round';
    if (style === 'lob') {
      const x = mix(a.x, b.x, k), y = mix(a.y, b.y, k) - Math.sin(k * Math.PI) * 190 * u;
      g.fillStyle = '#2a2326';
      g.beginPath();
      g.arc(x, y, 13 * u, 0, TAU);
      g.fill();
      g.strokeStyle = 'rgba(255,240,205,.8)';
      g.lineWidth = 3 * u;
      g.stroke();
    } else {
      const from = Math.max(0, k * 1.5 - 0.5), to = Math.min(1, k * 1.7);
      for (const [ink, w] of [['#d9551f', 24], ['#ffc04a', 14], ['#fffbe6', 6]] as const) {
        g.strokeStyle = ink;
        g.lineWidth = w * u * (1 - k * 0.4);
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

/** What is left of a hit: a smaller blade that flies on into the workshop. */
function onward(a: At, b: At, n: number, u: number, seed: number): Paint {
  const hit = burst(b, 95 * u, seed);
  return (g, t0) => {
    const t = t0 - GOES_ON;
    if (t < 0) return true;
    const flight = ARRIVES - GOES_ON, k = Math.min(1, t / flight);
    if (k >= 1) return hit(g, t - flight);
    const x = mix(a.x, b.x, k * k), y = mix(a.y, b.y, k * k) - Math.sin(k * Math.PI) * 40 * u, r = (13 + Math.min(14, n)) * u;
    g.save();
    g.translate(x, y);
    g.rotate(t * 30);
    g.fillStyle = '#cf3f1f';
    g.strokeStyle = '#5d1407';
    g.lineWidth = r * 0.08;
    g.beginPath();
    for (let i = 0; i < 26; i++) g.lineTo(Math.cos((i / 26) * TAU) * r * (i % 2 ? 0.84 : 1.13), Math.sin((i / 26) * TAU) * r * (i % 2 ? 0.84 : 1.13));
    g.closePath();
    g.fill();
    g.stroke();
    g.restore();
    return true;
  };
}

const pictures = new Map<string, HTMLImageElement>();
function picture(src: string): HTMLImageElement {
  let img = pictures.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    pictures.set(src, img);
  }
  return img;
}

/** A robot that breaks comes apart in four pieces, their edges still hot. */
function shards(robot: Robot, spot: Spot, way: 1 | -1, delay: number): Paint | null {
  const cut = cutOf(robot);
  if (!cut) return null;
  const { w, h } = sizeOf(robot, spot), img = picture(cut.src), flip = bodyOf(robot).looks !== way;
  const pieces: [number[][], number, number, number][] = [
    [[[0, 0], [0.56, 0], [0.42, 0.34], [0.5, 0.52], [0, 0.44]], -0.5, -0.7, -0.6],
    [[[0.56, 0], [1, 0], [1, 0.5], [0.5, 0.52], [0.42, 0.34]], 0.5, -0.65, 0.7],
    [[[0, 0.44], [0.5, 0.52], [0.4, 0.74], [0.52, 1], [0, 1]], -0.4, 0.05, 0.35],
    [[[0.5, 0.52], [1, 0.5], [1, 1], [0.52, 1], [0.4, 0.74]], 0.45, 0.1, -0.4],
  ];
  return (g, t0) => {
    const t = (t0 - delay) / 0.85;
    if (t < 0) t0 = 0;
    if (t >= 1) return false;
    const k = Math.max(0, t), out = ease(k);
    for (const [shape, dx, dy, turn] of pieces) {
      g.save();
      g.globalAlpha = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
      g.translate(spot.x + dx * w * 0.8 * out, spot.y - h / 2 + dy * h * 0.6 * out + k * k * h * 0.55);
      g.rotate(turn * out);
      if (flip) g.scale(-1, 1);
      g.beginPath();
      shape.forEach(([x, y]) => g.lineTo((x - 0.5) * w, (y - 0.5) * h));
      g.closePath();
      g.save();
      g.clip();
      if (img.complete && img.naturalWidth) g.drawImage(img, -w / 2, -h / 2, w, h);
      g.restore();
      g.restore();
    }
    return true;
  };
}

/** The light of a weld. */
function weld(at: At, r: number): Paint {
  const R = dice(Math.round(at.x));
  const sparks = Array.from({ length: 26 }, () => ({ a: R() * TAU, v: 0.6 + R() * 1.6, w: 1 + R() * 2 }));
  return (g, t) => {
    const k = t / 0.6;
    if (k >= 1) return false;
    g.save();
    g.translate(at.x, at.y);
    const q = g.createRadialGradient(0, 0, 0, 0, 0, r * (1 - k * 0.4));
    q.addColorStop(0, `rgba(255,255,255,${1 - k})`);
    q.addColorStop(0.16, `rgba(226,244,255,${0.9 * (1 - k)})`);
    q.addColorStop(0.45, `rgba(255,206,120,${0.45 * (1 - k)})`);
    q.addColorStop(1, 'rgba(255,190,110,0)');
    g.fillStyle = q;
    g.fillRect(-r, -r, r * 2, r * 2);
    g.lineCap = 'round';
    for (const s of sparks) {
      const d = r * s.v * k, x = Math.cos(s.a) * d, y = Math.sin(s.a) * d + r * 1.2 * k * k;
      g.strokeStyle = k < 0.4 ? '#fffbe6' : '#ffb53c';
      g.lineWidth = s.w * (1 - k) * (r / 70);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x - Math.cos(s.a) * r * 0.1, y - Math.sin(s.a) * r * 0.1);
      g.stroke();
    }
    g.restore();
    return true;
  };
}

/** A soft ring of light: something is mended or made stronger. */
function glow(at: At, r: number): Paint {
  return (g, t) => {
    const k = t / 0.6;
    if (k >= 1) return false;
    g.save();
    g.strokeStyle = `rgba(255,253,240,${1 - k})`;
    g.lineWidth = r * 0.1 * (1 - k * 0.6);
    g.beginPath();
    g.ellipse(at.x, at.y, r * (0.4 + k * 0.7), r * (0.4 + k * 0.7) * 0.8, 0, 0, TAU);
    g.stroke();
    g.restore();
    return true;
  };
}

/** How large a blow looks: a poke is small, a cannon fills the hall. */
const weight = (force: number) => Math.min(1.7, 0.62 + force * 0.055);

export interface CoreSpot { you: At; foe: At }

export function Smash({ board, hall, places, cores }: { board: Clankers; hall: Hall; places: Map<string, Spot>; cores: CoreSpot }) {
  const { table } = usePlay<Clankers>();
  const canvas = useRef<HTMLCanvasElement>(null);
  const running = useRef<{ paint: Paint; from: number }[]>([]);
  const loop = useRef(0);
  // Where everything stood before the beat: what breaks is no longer on the board.
  const before = useRef({ board, places });
  const { beat, step } = table;
  const n = step?.n;

  const begin = (...paints: (Paint | null)[]) => {
    const el = canvas.current;
    if (!el || still()) return;
    const from = performance.now();
    for (const paint of paints) if (paint) running.current.push({ paint, from });
    if (loop.current) return;
    const scale = Math.min(2, window.devicePixelRatio || 1) * (hall.phone ? 1 : 0.75);
    el.width = Math.ceil(hall.w * hall.s * scale);
    el.height = Math.ceil(hall.h * hall.s * scale);
    const g = el.getContext('2d')!;
    const tick = () => {
      const now = performance.now();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, el.width, el.height);
      g.setTransform(scale * hall.s, 0, 0, scale * hall.s, 0, 0);
      running.current = running.current.filter((r) => r.paint(g, Math.max(0, now - r.from) / 1000));
      loop.current = running.current.length ? requestAnimationFrame(tick) : 0;
      if (!loop.current) g.clearRect(-9, -9, hall.w + 18, hall.h + 18);
    };
    loop.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(loop.current), []);

  /** A great blow is felt in the whole hall. */
  const shake = (force: number) => {
    if (still()) return;
    const far = Math.min(16, 3 + force * 0.6) * hall.s * (hall.phone ? 0.6 : 1), at = (x: number, y: number) => ({ transform: `translate(${(x * far).toFixed(1)}px, ${(y * far).toFixed(1)}px) scale(1.02)` });
    canvas.current?.parentElement?.querySelector('.clk-floor')?.animate?.([{ transform: 'none' }, at(-1, 0.4), at(0.8, -0.5), at(-0.5, 0.3), at(0.2, 0), { transform: 'none' }], { duration: 300, delay: HITS * 1000 });
  };

  useEffect(() => {
    if (!beat) return;
    const b = beat as Beat & Blow, was = before.current, u = hall.phone ? 0.46 : 1;
    const point = (id: string | null | undefined, up = 0.5): At | null => {
      if (!id) return null;
      if (id === was.board.you.core) return cores.you;
      if (id === was.board.foe.core) return cores.foe;
      const spot = was.places.get(id);
      return spot ? { x: spot.x, y: spot.y - spot.h * up } : null;
    };
    const from = point(b.source, 0.6), at = point(b.targets?.[0]);
    const seed = Math.round((at?.x ?? 1) * 7 + (from?.y ?? 3));
    const gone = (b.broken ?? []).flatMap((id) => {
      const spot = was.places.get(id), robot = was.board.cards[id] as Robot | undefined;
      return spot && robot ? [shards(robot, spot, was.board.you.robots.includes(id) ? -1 : 1, 0.17)] : [];
    });
    const size = (spot: string | undefined) => (was.places.get(spot ?? '')?.h ?? (hall.phone ? 90 : 200)) * 0.62;
    if (b.kind === 'clash' && from && at) {
      const style = styleOf(was.board, b.source!), hit = { x: mix(from.x, at.x, 0.72), y: at.y };
      const force = Math.max(b.hit ?? 0, b.back ?? 0);
      if (force >= 10) shake(force);
      begin(style === 'gun' || style === 'lob' ? shot(from, at, style, u) : null, burst(style === 'gun' || style === 'lob' ? at : hit, size(b.targets?.[0]) * weight(force), seed, HITS), ...gone,
        b.through && b.side ? onward(at, cores[b.side], b.through, u, seed + 1) : null);
    } else if (b.kind === 'blow' && at) {
      const style = b.source ? styleOf(was.board, b.source) : 'ram';
      if ((b.through ?? 0) >= 8) shake(b.through!);
      begin(from && (style === 'gun' || style === 'lob') ? shot(from, at, style, u) : null, burst(at, (90 + 5 * Math.min(14, b.through ?? 0)) * u, seed, from ? HITS : 0));
    } else if (b.kind === 'shot' && at) begin(from ? shot(from, at, 'gun', u) : null, burst(at, size(b.targets?.[0]) * 0.9 * weight(b.hit ?? 0), seed, from ? HITS : 0), ...gone);
    else if (/^(off|break)$/.test(b.kind) && at) begin(burst(at, size(b.targets?.[0]) * 0.7, seed), ...gone);
    else if (b.kind === 'repair' && at) begin(glow(at, size(b.targets?.[0])));
    // A beat is played once, on the board as it was when it began.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);

  const shown = useRef(n);
  useEffect(() => {
    if (shown.current === n) return;
    const next = shown.current !== undefined && n === shown.current + 1;
    shown.current = n;
    if (!next || !step || step.undoes !== null) return;
    if (/^(weld|yard|climb)$/.test(step.kind) && step.targets[0]) {
      const spot = places.get(step.targets[0]);
      if (spot) begin(weld({ x: spot.x, y: spot.y - spot.h * 0.72 }, hall.phone ? 52 : 120));
    } else if (step.kind === 'run' && step.targets[0]) {
      const spot = places.get(step.targets[0]);
      if (spot && !step.beats.length) begin(glow({ x: spot.x, y: spot.y - spot.h / 2 }, spot.h * 0.7));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n]);

  useEffect(() => {
    before.current = { board, places };
  });
  return <canvas ref={canvas} className="clk-smash" aria-hidden />;
}
