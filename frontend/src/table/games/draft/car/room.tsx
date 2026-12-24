/**
 * The dining car: the window with its panes, the cloth, and the light the open panes throw down it. A pane is a land (or a
 * colour you drift to): its country is in it, a spent one has the blind down, one nobody has yet is shuttered.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Colour } from '../../../magic';
import { drawCountry, grainSheet, isPainted, paintedOr, vgrad } from './land';
import './car.css';

const quiet = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const mix = (a: string, b: string, t: number) => {
  const h = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
  const [A, B] = [h(a), h(b)];
  return `#${A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
};

/** Where an element stands in `room`, whatever flight it is on. */
function placeIn(el: HTMLElement, room: Element): { x: number; y: number; w: number; h: number } {
  let x = 0, y = 0;
  for (let e: HTMLElement | null = el; e && e !== room; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop; }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

// ---- the countries go by: one clock for every pane on the page
interface View { of: Colour; canvas: HTMLCanvasElement; pane: HTMLElement; x: number; u: number; row: Element }
const views = new Set<View>();
let ticking = 0;
function paint(v: View, t: number) {
  const { canvas } = v, k = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * k), h = Math.round(canvas.clientHeight * k);
  if (!w || !h) return;
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const g = canvas.getContext('2d', { alpha: false })!;
  drawCountry(g, v.of, v.x * k, w, h, t, [mix('#4fbccd', '#74b0d8', v.u), mix('#fff0c4', '#ffdcb0', v.u)]);
  const shine = g.createLinearGradient(0, 0, w, h);
  shine.addColorStop(0, 'rgba(255,255,255,.34)');
  shine.addColorStop(0.3, 'rgba(255,255,255,.06)');
  shine.addColorStop(0.31, 'rgba(255,255,255,0)');
  g.fillStyle = shine;
  g.fillRect(0, 0, w, h);
}
const START = 40;
/** The time of the journey, in seconds: it stands while the train does. */
let journey = START, drawnAt = 0, frames = 0, countedAt = 0, waits = 0, turn = 0;
/** One window at a time, so that never the whole page has to be put together anew. Where even that is too much for the
 *  machine, the train stands for a while: a hand on a card comes before a view. */
function tick(now: number) {
  ticking = views.size ? requestAnimationFrame(tick) : 0;
  frames++;
  if (now - countedAt > 1500) {
    const quick = countedAt && now - countedAt < 4000 ? frames * 1000 / (now - countedAt) : 60;
    waits = waits ? waits - 1 : quick < 24 ? 14 : 0;
    frames = 0;
    countedAt = now;
  }
  if (waits || now - drawnAt < 33) return;
  journey += Math.min(0.1, (now - drawnAt) / 1000);
  drawnAt = now;
  const rows = [...new Set([...views].map((v) => v.row))], row = rows[++turn % rows.length];
  views.forEach((v) => { if (v.row === row && v.pane.dataset.lit !== '0') paint(v, journey); });
}

/** `onStands`: it is painted, and in the window. */
function Country({ of, onStands }: { of: Colour; onStands: (of: Colour) => void }) {
  const own = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const canvas = own.current!, pane = canvas.closest<HTMLElement>('[data-pane]')!;
    const row = pane.closest<HTMLElement>('[data-panes]') ?? pane.parentElement!;
    const view: View = { of, canvas, pane, x: 0, u: 0.5, row: pane.closest('[data-window]') ?? row };
    let asked: ReturnType<typeof paintedOr> | null = null, stood = false;
    const draws = () => {
      view.x = placeIn(pane, document.body).x - placeIn(row, document.body).x;
      view.u = Math.max(0, Math.min(1, view.x / Math.max(1, row.clientWidth))); // one that stands in a text may begin a little before its row
      paint(view, journey);
    };
    const comes = () => {
      stood = true;
      draws();
      onStands(of);
      if (quiet()) return;
      views.add(view);
      ticking ||= requestAnimationFrame(tick);
    };
    const look = () => {
      if (!canvas.clientWidth) return; // nobody sees it
      if (stood) return draws();
      asked ??= paintedOr(of, comes);
      if (asked === true) comes();
    };
    look();
    const watch = new ResizeObserver(look);
    watch.observe(canvas);
    return () => {
      if (typeof asked === 'function') asked();
      watch.disconnect();
      views.delete(view);
    };
  }, [of, onStands]);
  return <canvas ref={own} />;
}

/** `of`: the country in it, null while it is shuttered. `blind`: down, or half down where it would come down. */
export function Pane({ of, blind = false, style, children }: { of: Colour | null; blind?: boolean | 'half'; style?: CSSProperties; children?: ReactNode }) {
  const [seen, setSeen] = useState(of), [stood, setStood] = useState(() => (of && isPainted(of) ? of : null)); // the shutter stays down until its country is painted
  useEffect(() => { // another country: the shutter falls, and opens on it
    if (of === null || of === seen) return;
    const timer = setTimeout(() => setSeen(of), seen ? 170 : 0);
    return () => clearTimeout(timer);
  }, [of, seen]);
  return (
    <span className="dr-pane" data-pane="" data-of={of ?? undefined} data-lit={!of || blind === true ? 0 : blind ? 0.45 : 1} data-blind={blind === true ? '' : blind || undefined} data-shut={of === null || of !== seen || stood !== seen ? '' : undefined} style={style}>
      <i className="dr-glass">{seen && <Country of={seen} onStands={setStood} />}<i className="dr-blind" /><i className="dr-shutter" /></i>
      {children}
    </span>
  );
}

// ---- the cloth, and the light on it
const ROUGH = 4; // the light is soft: one pixel for four by four
/** A window: its sill, and how far down (or up) the cloth its light falls. */
interface Sill { y: number; end: number; up: boolean }
interface Beam { x: number; w: number; lit: number; from: Sill }
function drawLight(g: CanvasRenderingContext2D, w: number, h: number, beams: Beam[]) {
  const middle = w * 0.53, soft = w < 700 ? 4 : 11;
  g.setTransform(1 / ROUGH, 0, 0, 1 / ROUGH, 0, 0);
  g.globalAlpha = 1;
  const shade = g.createLinearGradient(0, 0, w, 0);
  shade.addColorStop(0, '#a0b6e2');
  shade.addColorStop(0.5, '#aeb0dc');
  shade.addColorStop(1, '#c2a4ce');
  g.fillStyle = shade;
  g.fillRect(0, 0, w, h);
  for (const p of beams) {
    if (p.lit < 0.01) continue;
    const { y, end, up } = p.from;
    const sun = up ? y + 0.92 * h : y - 1.1 * h, far = (end - sun) / (y - sun);
    const cast = (x: number) => middle + (x - middle) * far;
    const near = mix('#fffceb', '#ffe6c8', Math.min(1, p.x / w));
    const fall = g.createLinearGradient(0, y, 0, end);
    fall.addColorStop(0, near);
    fall.addColorStop(0.6, near);
    fall.addColorStop(1, `${near}${Math.abs(end - y) < h * 0.6 ? '30' : '99'}`);
    g.fillStyle = fall;
    for (const [o, a] of [[1, 0.25], [0.4, 0.33], [-0.2, 0.5], [-0.8, 1]]) { // its edge grows softer the further it falls
      g.globalAlpha = p.lit * a;
      g.beginPath();
      g.moveTo(p.x - o, y);
      g.lineTo(p.x + p.w + o, y);
      g.lineTo(cast(p.x + p.w) + o * soft, end);
      g.lineTo(cast(p.x) - o * soft, end);
      g.closePath();
      g.fill();
    }
  }
}

/** The cloth between `sill` and `foot`; `runner`: where a woven band lies across it. */
function drawCloth(g: CanvasRenderingContext2D, w: number, sill: number, h: number, runner: number | null, k: number) {
  const phone = w < 700;
  g.setTransform(k, 0, 0, k, 0, 0);
  g.clearRect(0, 0, g.canvas.width, g.canvas.height);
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
  if (!phone && runner === null) crease(0, h * 0.75, w, 1);
  if (runner !== null) { // damask, white in white, between two woven lines
    const fan = (x: number, y: number, r: number) => {
      for (const [q, lw] of [[1, 2.2], [0.72, 1.6], [0.46, 1.6], [0.2, 3]]) {
        g.lineWidth = lw;
        for (const [c, o] of [['rgba(255,255,255,.55)', 0], ['rgba(66,52,120,.19)', 1.6]] as const) { g.strokeStyle = c; g.beginPath(); g.arc(x, y + o, r * q, Math.PI, 0); g.stroke(); }
      }
    };
    const r = phone ? 15 : 24, y = runner, half = phone ? 14 : 23;
    g.save();
    g.beginPath();
    g.rect(0, y - half, w, 2 * half);
    g.clip();
    for (let j = 0; j < 4; j++) for (let x = (j % 2) * r; x < w + r; x += 2 * r) fan(x, y - half + r * 0.5 + j * r * 0.8, r);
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

/** Lies behind everything in the place it is put into: one sheet with the light painted into it, so that the page has nothing to blend. `at` says when the light may have changed. `runner`: a woven band across the middle. */
export function Cloth({ at, runner = false }: { at: string; runner?: boolean }) {
  const own = useRef<HTMLCanvasElement>(null);
  const again = useRef<(jump: boolean) => void>(() => undefined);
  useLayoutEffect(() => {
    const room = own.current!.parentElement!, light = document.createElement('canvas'), cloth = document.createElement('canvas');
    let frame = 0, laid = '', lit: number[] = [];
    again.current = (jump) => {
      const w = room.clientWidth, h = room.clientHeight, k = Math.min(devicePixelRatio || 1, 2);
      if (!w || !h) return;
      const windows = [...room.querySelectorAll<HTMLElement>('[data-window]')].map((el) => ({ el, up: el.dataset.window === 'up', ...placeIn(el, room) }));
      const top = windows.find((o) => !o.up), low = windows.find((o) => o.up);
      const sill = top ? top.y + top.h : 0, foot = low ? low.y : h;
      const now = [w, h, k, sill, foot].join();
      if (now !== laid) {
        laid = now;
        Object.assign(light, { width: Math.ceil(w / ROUGH), height: Math.ceil(h / ROUGH) });
        for (const sheet of [cloth, own.current!]) Object.assign(sheet, { width: Math.round(w * k), height: Math.round(h * k) });
        drawCloth(cloth.getContext('2d')!, w, sill, foot, runner ? (sill + foot) / 2 : null, k);
        jump = true;
      }
      const goal: Beam[] = windows.flatMap(({ el, up }) => {
        const from: Sill = { up, y: up ? foot : sill, end: low && top ? (sill + foot) / 2 : up ? sill : h };
        return [...el.querySelectorAll<HTMLElement>('[data-pane]')].map((pane) => ({ ...placeIn(pane, room), from, lit: Number(pane.dataset.lit ?? 0) }));
      });
      cancelAnimationFrame(frame);
      const was = lit, start = performance.now(), g = light.getContext('2d')!, page = own.current!.getContext('2d', { alpha: false })!;
      const step = (time: number) => {
        const p = jump || quiet() ? 1 : Math.min(1, Math.max(0, time - start) / 420);
        lit = goal.map((one, i) => (was[i] ?? 0) + (one.lit - (was[i] ?? 0)) * p);
        drawLight(g, w, h, goal.map((one, i) => ({ ...one, lit: lit[i] })));
        page.drawImage(light, 0, 0, light.width * ROUGH * k, light.height * ROUGH * k);
        page.drawImage(cloth, 0, 0);
        if (p < 1) frame = requestAnimationFrame(step);
      };
      step(start);
    };
    const watch = new ResizeObserver(() => again.current(true));
    watch.observe(room);
    return () => { watch.disconnect(); cancelAnimationFrame(frame); };
  }, [runner]);
  useLayoutEffect(() => again.current(false), [at]);
  return <canvas ref={own} className="dr-cloth" aria-hidden />;
}
