/**
 * The dining car: the window with its panes, the cloth, and the light the open panes throw down it. A pane is a land (or a
 * colour you drift to): its country is in it, a spent one has the blind down, one nobody has yet is shuttered.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Pip, type Colour } from '../../../magic';
import { Num } from './art';
import { drawCountry, grainSheet, vgrad } from './land';
import './car.css';

const quiet = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const mix = (a: string, b: string, t: number) => {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const [A, B] = [h(a), h(b)];
  return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};

// ---- the countries go by: one clock for every pane on the page
interface View { of: Colour; canvas: HTMLCanvasElement; x: number; u: number }
const views = new Set<View>();
let ticking = 0;
function paint(v: View, t: number) {
  const { canvas } = v, k = Math.min(devicePixelRatio || 1, 2), w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const [W, H] = [Math.round(w * k), Math.round(h * k)];
  if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
  const g = canvas.getContext('2d')!;
  g.setTransform(k, 0, 0, k, 0, 0);
  drawCountry(g, v.of, v.x, w, h, t, [mix('#4fbccd', '#74b0d8', v.u), mix('#fff0c4', '#ffdcb0', v.u)]);
  const shine = g.createLinearGradient(0, 0, w, h);
  shine.addColorStop(0, 'rgba(255,255,255,.34)');
  shine.addColorStop(0.3, 'rgba(255,255,255,.06)');
  shine.addColorStop(0.31, 'rgba(255,255,255,0)');
  g.fillStyle = shine;
  g.fillRect(0, 0, w, h);
}
const START = 40;
let drawnAt = 0;
function tick(now: number) {
  ticking = views.size ? requestAnimationFrame(tick) : 0;
  if (now - drawnAt < 45) return;
  drawnAt = now;
  views.forEach((v) => paint(v, START + now / 1000));
}

function Country({ of }: { of: Colour }) {
  const own = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = own.current!, pane = canvas.closest<HTMLElement>('[data-pane]')!;
    const view: View = { of, canvas, x: 0, u: 0.5 };
    const look = () => {
      const row = pane.parentElement?.closest<HTMLElement>('[data-panes]') ?? pane.parentElement!;
      view.x = pane.getBoundingClientRect().left - row.getBoundingClientRect().left;
      view.u = Math.min(1, view.x / Math.max(1, row.clientWidth));
      paint(view, START + (quiet() ? 0 : performance.now() / 1000));
    };
    look();
    const watch = new ResizeObserver(look);
    watch.observe(canvas);
    if (!quiet()) {
      views.add(view);
      ticking ||= requestAnimationFrame(tick);
    }
    return () => { watch.disconnect(); views.delete(view); };
  }, [of]);
  return <canvas ref={own} />;
}

/** `of`: the country in it, null while it is shuttered. `count` and `sign` are painted on the glass. */
export function Pane({ of, blind = false, count, sign = false, style, children }: { of: Colour | null; blind?: boolean; count?: number; sign?: boolean; style?: CSSProperties; children?: ReactNode }) {
  const [seen, setSeen] = useState(of);
  useEffect(() => { // another country: the shutter falls, and opens on it
    if (of === null || of === seen) return;
    const timer = setTimeout(() => setSeen(of), seen ? 170 : 0);
    return () => clearTimeout(timer);
  }, [of, seen]);
  return (
    <span className="dr-pane" data-pane="" data-of={of ?? undefined} data-lit={of && !blind ? '' : undefined} data-blind={blind ? '' : undefined} data-shut={of === null || of !== seen ? '' : undefined} style={style}>
      <i className="dr-glass">{seen && <Country of={seen} />}<i className="dr-blind" /><i className="dr-shutter" /></i>
      {of && count !== undefined && <b className="dr-count"><Num of={count} rim="#14243c" /></b>}
      {of && sign && <Pip of={of} />}
      {children}
    </span>
  );
}

// ---- the cloth, and the light on it
const ROUGH = 4; // the light is soft: one pixel for four by four
function drawLight(g: CanvasRenderingContext2D, w: number, h: number, sill: number, panes: { x: number; w: number; lit: number }[]) {
  const sun = -0.92 * h, far = (h - sun) / (sill - sun), middle = w * 0.53, soft = w < 700 ? 4 : 11;
  const cast = (x: number) => middle + (x - middle) * far;
  g.setTransform(1 / ROUGH, 0, 0, 1 / ROUGH, 0, 0);
  g.globalAlpha = 1;
  const shade = g.createLinearGradient(0, 0, w, 0);
  shade.addColorStop(0, '#a0b6e2');
  shade.addColorStop(0.5, '#aeb0dc');
  shade.addColorStop(1, '#c2a4ce');
  g.fillStyle = shade;
  g.fillRect(0, 0, w, h);
  for (const p of panes) {
    if (p.lit < 0.01) continue;
    const near = mix('#fffceb', '#ffe6c8', Math.min(1, p.x / w));
    const fall = g.createLinearGradient(0, sill, 0, h);
    fall.addColorStop(0, near);
    fall.addColorStop(0.6, near);
    fall.addColorStop(1, `${near}99`);
    g.fillStyle = fall;
    for (const [o, a] of [[1, 0.25], [0.4, 0.33], [-0.2, 0.5], [-0.8, 1]]) { // its edge grows softer the further it falls
      g.globalAlpha = p.lit * a;
      g.beginPath();
      g.moveTo(p.x - o, sill);
      g.lineTo(p.x + p.w + o, sill);
      g.lineTo(cast(p.x + p.w) + o * soft, h);
      g.lineTo(cast(p.x) - o * soft, h);
      g.closePath();
      g.fill();
    }
  }
}

function drawCloth(g: CanvasRenderingContext2D, w: number, h: number, sill: number, runner: boolean, k: number) {
  const phone = w < 700;
  g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, w, h);
  g.fillStyle = vgrad(g, sill, sill + 26, 'rgba(50,36,90,.42)', 'rgba(50,36,90,0)');
  g.fillRect(0, sill, w, 26);
  const crease = (x: number, y: number, cw: number, ch: number) => { // it was ironed and folded
    const down = cw < ch, q = down ? g.createLinearGradient(x - 13, 0, x + 13, 0) : g.createLinearGradient(0, y - 13, 0, y + 13);
    for (const [s, c] of [[0, 'rgba(60,46,110,0)'], [0.45, 'rgba(60,46,110,.13)'], [0.5, 'rgba(255,255,255,.65)'], [0.56, 'rgba(255,255,255,.18)'], [1, 'rgba(255,255,255,0)']] as const) q.addColorStop(s, c);
    g.fillStyle = q;
    if (down) g.fillRect(x - 13, y, 26, ch);
    else g.fillRect(x, y - 13, cw, 26);
  };
  for (const x of phone ? [0.333, 0.667] : [0.138, 0.32, 0.68, 0.862]) crease(w * x, sill, 1, h - sill);
  if (!phone) crease(0, h * 0.75, w, 1);
  if (runner) { // damask, white in white, between two woven lines
    const fan = (x: number, y: number, r: number) => {
      for (const [q, lw] of [[1, 2.2], [0.72, 1.6], [0.46, 1.6], [0.2, 3]]) {
        g.lineWidth = lw;
        for (const [c, o] of [['rgba(255,255,255,.55)', 0], ['rgba(66,52,120,.19)', 1.6]] as const) { g.strokeStyle = c; g.beginPath(); g.arc(x, y + o, r * q, Math.PI, 0); g.stroke(); }
      }
    };
    const r = phone ? 15 : 29, y = sill + (h - sill) * 0.42, half = phone ? 18 : 34;
    g.save();
    g.beginPath();
    g.rect(0, y - half, w, 2 * half);
    g.clip();
    for (let j = 0; j < 5; j++) for (let x = (j % 2) * r; x < w + r; x += 2 * r) fan(x, y - half + r * 0.5 + j * r * 0.8, r);
    g.restore();
    g.fillStyle = 'rgba(38,72,130,.7)';
    g.fillRect(0, y - half, w, 2);
    g.fillRect(0, y + half, w, 2);
  }
  if (!phone) {
    for (const m of [1, -1]) { // the ends of the seats, crimson velvet in rolls
      g.save();
      if (m < 0) { g.translate(w, 0); g.scale(-1, 1); }
      g.beginPath();
      g.moveTo(-5, sill);
      g.lineTo(20, sill);
      g.bezierCurveTo(36, sill + 160, 34, h - 160, 22, h);
      g.lineTo(-5, h);
      g.closePath();
      Object.assign(g, { shadowColor: 'rgba(50,30,90,.5)', shadowBlur: 16 * k, shadowOffsetX: 5 * m * k });
      const q = g.createLinearGradient(0, 0, 34, 0);
      for (const [s, c] of [[0, '#7c1535'], [0.45, '#c0283c'], [0.72, '#ee6a5c'], [1, '#8e1a38']] as const) q.addColorStop(s, c);
      g.fillStyle = q;
      g.fill();
      g.shadowColor = 'transparent';
      g.clip();
      for (let y = sill + 34; y < h; y += 46) {
        for (const [c, lw, o] of [['rgba(70,8,40,.5)', 3, 0], ['rgba(255,190,170,.35)', 2, 4]] as const) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(-5, y + o); g.quadraticCurveTo(18, y + 7 + o, 36, y + o); g.stroke(); }
      }
      g.restore();
    }
  }
  g.save();
  g.globalAlpha = 0.28;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = g.createPattern(grainSheet(), 'repeat')!;
  g.fillRect(0, sill * k, w * k, (h - sill) * k);
  g.restore();
}

/** Lies behind everything in the place it is put into. `at` says when the light may have changed. */
export function Cloth({ at, runner = false }: { at: string; runner?: boolean }) {
  const light = useRef<HTMLCanvasElement>(null);
  const cloth = useRef<HTMLCanvasElement>(null);
  const lit = useRef<number[]>([]);
  const again = useRef<(jump: boolean) => void>(() => undefined);
  useLayoutEffect(() => {
    const room = cloth.current!.parentElement!;
    let frame = 0;
    const panes = () => {
      const from = room.getBoundingClientRect();
      return [...room.querySelectorAll<HTMLElement>('[data-pane]')].map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.left - from.left, w: r.width, lit: el.dataset.lit === undefined ? 0 : 1 };
      });
    };
    const sill = () => {
      const w = room.querySelector('[data-window]');
      return w ? w.getBoundingClientRect().bottom - room.getBoundingClientRect().top : 0;
    };
    again.current = (jump) => {
      cancelAnimationFrame(frame);
      const goal = panes(), was = lit.current, start = performance.now(), s = sill();
      const g = light.current!.getContext('2d')!;
      const step = (now: number) => {
        const p = jump || quiet() ? 1 : Math.min(1, Math.max(0, now - start) / 420);
        lit.current = goal.map((one, i) => (was[i] ?? 0) + (one.lit - (was[i] ?? 0)) * p);
        drawLight(g, room.clientWidth, room.clientHeight, s, goal.map((one, i) => ({ ...one, lit: lit.current[i] })));
        if (p < 1) frame = requestAnimationFrame(step);
      };
      step(start);
    };
    const size = () => {
      const w = room.clientWidth, h = room.clientHeight, k = Math.min(devicePixelRatio || 1, 2);
      if (!w || !h) return;
      Object.assign(light.current!, { width: Math.ceil(w / ROUGH), height: Math.ceil(h / ROUGH) });
      Object.assign(cloth.current!, { width: Math.round(w * k), height: Math.round(h * k) });
      drawCloth(cloth.current!.getContext('2d')!, w, h, sill(), runner, k);
      again.current(true);
    };
    const watch = new ResizeObserver(size);
    watch.observe(room);
    return () => { watch.disconnect(); cancelAnimationFrame(frame); };
  }, [runner]);
  useLayoutEffect(() => again.current(false), [at]);
  return <><canvas ref={light} className="dr-light" aria-hidden /><canvas ref={cloth} className="dr-cloth" aria-hidden /></>;
}

