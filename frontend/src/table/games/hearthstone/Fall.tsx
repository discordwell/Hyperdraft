/**
 * The end of a match: the hero's window goes. It cracks from where the last blow struck (or a little more with each stone
 * that is thrown at it), the pieces come loose and the day shows between them, then they fly out into the room and the
 * light comes through the hole. What is left stands there for as long as the board does.
 *
 * All of it goes by the clock and not by the picture, so a slow machine sees fewer pictures of the same length; and the
 * broken window is what the board looks like now, not the last picture of a film.
 */
import { useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import type { Step } from '../../types';
import { useBaked } from './bake';
import type { Layout } from './layout';
import { jobOf, useScale } from './Pane';
import { archOf, fracture, type Net, type Point } from './paint/fracture';
import { painted, sceneOf } from './scenes';
import type { Hearthstone } from './types';

/** From the blow's landing: the cracks run, the pieces come loose, they fly; and the end may be told. */
const CRACKED = 360, BREAKS = 700, FLOWN = 2100, TOLD = 2800;
/** Then the eye gets used to the light, and through the hole lies the country he came from, without glass. */
const DAZZLED = 1250;
const ARRIVES = 300; // the last blow itself, at its slowest
const PLAIN = 1300; // the frame's own time for a last blow

/** How long the board shows the end before the last page comes over it. */
export function ends(steps: readonly Step<Hearthstone>[]): number {
  const last = steps[steps.length - 1]?.board;
  return last && !still() && (last.you.life <= 0 || last.foe.life <= 0) ? ARRIVES + TOLD : PLAIN;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const ease = (t: number) => 1 - (1 - t) ** 3;
const trace = (x: CanvasRenderingContext2D, path: readonly Point[]) => {
  x.beginPath();
  path.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.closePath();
};
function sheetOf(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] {
  const sheet = Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
  return [sheet, sheet.getContext('2d')];
}

interface Flying {
  sheet: HTMLCanvasElement;
  /** Its corner from its middle, and its size. */
  box: [number, number, number, number];
  mid: Point;
  far: number;
  speed: [number, number, number];
  turn: number;
  tumble: [number, number];
  late: number;
}
interface Speck { at: Point; speed: Point; size: number; fill: string; turn: number }

/** Everything the window breaks into, in units of the layout. */
class Broken {
  /** What lies behind it, and which part of that is seen through the frame. */
  country: { of: ImageBitmap; look: number } | null = null;
  private teeth: HTMLCanvasElement | null = null;
  readonly net: Net;
  readonly flying: Flying[];
  readonly specks: Speck[];

  constructor(readonly w: number, readonly h: number, readonly rise: number, readonly glass: ImageBitmap | null, readonly k: number, cool: boolean, phone: boolean) {
    this.net = fracture(w, h, rise, cool ? 5 : 8, phone ? 11 : 15);
    const [cx, cy] = this.net.struck, reach = phone ? 2.1 : 1; // a small window throws its glass as far
    this.flying = this.net.pieces.map(({ path, mid, far }) => {
      const xs = path.map((p) => p[0]), ys = path.map((p) => p[1]), pad = 3;
      const l = Math.min(...xs) - pad, t = Math.min(...ys) - pad, bw = Math.max(...xs) - l + pad, bh = Math.max(...ys) - t + pad;
      const [sheet, x] = sheetOf(bw * k, bh * k);
      if (x) {
        x.scale(k, k);
        x.translate(-l, -t);
        // Its thickness, then its face, then the light along the break.
        x.save();
        x.translate(1.2, 1.8);
        trace(x, path);
        x.fillStyle = cool ? '#16324f' : '#4b2a18';
        x.fill();
        x.restore();
        x.save();
        trace(x, path);
        x.clip();
        this.pane(x, cool);
        x.restore();
        trace(x, path);
        x.lineJoin = 'round';
        x.lineWidth = 1.3;
        x.strokeStyle = 'rgba(255,253,240,.85)';
        x.stroke();
      }
      const a = Math.atan2(mid[1] - cy, mid[0] - cx) + (Math.random() - 0.5) * 0.5, much = (250 + 420 * Math.random()) * (1.25 - 0.7 * far) * reach;
      return {
        sheet, box: [l - mid[0], t - mid[1], bw, bh], mid, far,
        speed: [Math.cos(a) * much, Math.sin(a) * much * 0.75 - (90 + 190 * Math.random()) * reach, (0.25 + 1.15 * Math.random() ** 2) * (1.15 - 0.6 * far)],
        turn: (Math.random() - 0.5) * 7, tumble: [Math.random() * Math.PI, 2 + Math.random() * 7],
        // It goes from the middle outwards, and a few at the rim hold on for a moment.
        late: far * 0.07 + Math.random() * 0.04 + (far === 1 && Math.random() < 0.3 ? 0.12 + Math.random() * 0.4 : 0),
      };
    });
    this.specks = Array.from({ length: phone ? 40 : 70 }, () => {
      const a = Math.random() * Math.PI * 2, r = Math.random() ** 0.5, much = (300 + 900 * Math.random()) * reach * 0.8;
      return {
        at: [cx + Math.cos(a) * r * w * 0.36, cy + Math.sin(a) * r * h * 0.36], speed: [Math.cos(a) * much, Math.sin(a) * much - 200 * reach], size: 1.4 + Math.random() * 3.2,
        fill: ['#fffdf0', '#ffe9a8', cool ? '#9fd0ff' : '#ffb58a'][Math.floor(Math.random() * 3)], turn: Math.random() * 6,
      };
    });
  }

  private pane(x: CanvasRenderingContext2D, cool = false) {
    if (this.glass) x.drawImage(this.glass, 0, 0, this.w, this.h);
    else {
      x.fillStyle = cool ? '#4f86c9' : '#e0a23c';
      x.fillRect(0, 0, this.w, this.h);
    }
  }

  private begin(sheet: HTMLCanvasElement): CanvasRenderingContext2D | null {
    const { w, h, k } = this, width = Math.round(w * k), height = Math.round(h * k), x = sheet.getContext('2d');
    if (sheet.width !== width) sheet.width = width;
    if (sheet.height !== height) sheet.height = height;
    x?.setTransform(1, 0, 0, 1, 0, 0);
    x?.clearRect(0, 0, width, height);
    x?.scale(k, k);
    return x;
  }

  /** The day behind the glass; `glare`, from 1 to 0: how much it blinds still. */
  private day(x: CanvasRenderingContext2D, glare = 1) {
    const { w, h, rise, country } = this;
    x.save();
    if (country) {
      const { of, look } = country, near = 1.06 + 0.12 * glare, tall = of.height / near, wide = Math.min(of.width, (tall * w) / h);
      x.clip(archOf(w, h, rise, 3));
      x.imageSmoothingQuality = 'high';
      x.drawImage(of, Math.min(of.width - wide, Math.max(0, of.width * look - wide / 2)), (of.height - tall) * 0.45, wide, tall, 0, 0, w, h);
      x.globalAlpha = glare;
    }
    const sun = x.createRadialGradient(w / 2, h * 0.34, 0, w / 2, h * 0.34, h * 0.76);
    for (const [at, c] of [[0, '#ffffff'], [0.28, '#fffef6'], [0.52, '#fff2bf'], [0.78, '#ffd27a'], [1, '#f7a948']] as const) sun.addColorStop(at, c);
    x.fillStyle = sun;
    x.fill(archOf(w, h, rise, 3));
    x.restore();
  }

  /** Cracks over the whole window, so far as they have run. */
  cracks(sheet: HTMLCanvasElement, upTo: number) {
    const x = this.begin(sheet);
    if (!x) return;
    x.clip(archOf(this.w, this.h, this.rise, 3));
    x.lineCap = 'round';
    const thick = Math.max(0.5, this.w / 290), lines = [new Path2D(), new Path2D(), new Path2D()];
    for (const { a, b, from, to, deep } of this.net.cracks) {
      if (from >= upTo) continue;
      const s = clamp((upTo - from) / (to - from)), l = lines[deep === 2 && from > 0.45 ? 1 : deep];
      l.moveTo(a[0], a[1]);
      l.lineTo(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s);
    }
    lines.forEach((l, deep) => {
      for (const [wide, stroke] of [[[0, 6, 12], 'rgba(255,214,110,.3)'], [[1.6, 3.2, 5], 'rgba(24,14,24,.78)'], [[0.7, 1.4, 2.7], '#fffdf0']] as const) {
        if (!wide[deep]) continue;
        x.lineWidth = wide[deep] * thick;
        x.strokeStyle = stroke;
        x.stroke(l);
      }
    });
  }

  /** The pieces have come loose, and the day shows between them: `much` from 0 to 1. */
  loose(sheet: HTMLCanvasElement, much: number) {
    const x = this.begin(sheet);
    if (!x) return;
    this.day(x);
    this.rim(x);
    const [cx, cy] = this.net.struck, size = this.w / 290;
    this.flying.forEach(({ sheet: piece, box: [l, t, w, h], mid, far }, i) => {
      const a = Math.atan2(mid[1] - cy, mid[0] - cx), off = much * (1.1 - 0.6 * far) * 4.4 * size, shake = Math.sin(much * 23 + i * 2.3) * 0.7 * much * size;
      x.save();
      x.translate(mid[0] + Math.cos(a) * off + shake, mid[1] + Math.sin(a) * off * 0.7 + much * 1.6 * size);
      x.rotate(Math.sin(i * 5.1) * 0.05 * much);
      x.scale(1 - 0.035 * much, 1 - 0.035 * much);
      x.drawImage(piece, l, t, w, h);
      x.restore();
    });
  }

  /** The teeth that stay in the frame. */
  private rim(x: CanvasRenderingContext2D) {
    const { w, h, k, net: { hole } } = this;
    if (!this.teeth) {
      const [left, y] = sheetOf(w * k, h * k);
      if (!y) return;
      y.scale(k, k);
      this.pane(y);
      y.globalCompositeOperation = 'destination-out';
      trace(y, hole);
      y.fill();
      this.teeth = left;
    }
    x.drawImage(this.teeth, 0, 0, w, h);
    const thick = Math.max(0.5, w / 290);
    trace(x, hole);
    x.lineJoin = 'round';
    x.lineWidth = 4.4 * thick;
    x.strokeStyle = 'rgba(70,34,20,.55)';
    x.stroke();
    x.lineWidth = 2 * thick;
    x.strokeStyle = '#fffbe6';
    x.stroke();
  }

  open(sheet: HTMLCanvasElement, glare = 0) {
    const x = this.begin(sheet);
    if (!x) return;
    this.day(x, glare);
    this.rim(x);
  }

  /** The pieces on their way, `s` seconds after the break, on a sheet as large as the page: the window's corner is at `left`, `top`. */
  fly(sheet: HTMLCanvasElement, s: number, left: number, top: number, u: number) {
    const k = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, x = sheet.getContext('2d');
    if (!x) return;
    if (sheet.width !== W * k) sheet.width = W * k;
    if (sheet.height !== H * k) sheet.height = H * k;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, sheet.width, sheet.height);
    const base = () => x.setTransform(k * u, 0, 0, k * u, left * k, top * k), [cx, cy] = this.net.struck, falls = 1500;
    for (const { at, speed, size, fill, turn } of this.specks) {
      const slow = (1 - Math.exp(-2.6 * s)) / 2.6, a = clamp(1.5 - s * 1.25);
      if (!a) continue;
      base();
      x.globalAlpha = a;
      x.translate(at[0] + speed[0] * slow, at[1] + speed[1] * slow + 380 * s * s);
      x.rotate(turn + s * 9);
      x.fillStyle = fill;
      x.fillRect(-size / 2, -size / 3, size, size * 0.66);
    }
    for (const { sheet: piece, box: [l, t, w, h], mid, speed: [vx, vy, vz], turn, tumble: [axis, fast], late } of this.flying) {
      const g = Math.max(0, s - late), near = 1 / (1 - Math.min(0.66, vz * g * 0.62));
      const px = mid[0] + vx * g, py = mid[1] + vy * g + falls * g * g * 0.5, X = cx + (px - cx) * near, Y = cy + (py - cy) * near;
      const alpha = clamp((FLOWN - BREAKS) / 150 - s * 6.67);
      if (!alpha || top + (Y - h * near) * u > H) continue;
      const lean = Math.cos(fast * g), flat = Math.abs(lean) < 0.08 ? 0.08 * Math.sign(lean || 1) : lean;
      base();
      x.globalAlpha = alpha;
      x.translate(X, Y);
      x.rotate(turn * g);
      x.rotate(axis);
      x.scale(near * flat, near);
      x.rotate(-axis);
      x.drawImage(piece, l, t, w, h);
      const glint = clamp(1 - Math.abs(Math.abs(lean) - 0.62) * 7) * 0.8; // the day catches it as it turns
      if (g > 0 && glint > 0.05) {
        x.globalAlpha = alpha * glint;
        x.globalCompositeOperation = 'lighter';
        x.drawImage(piece, l, t, w, h);
        x.globalCompositeOperation = 'source-over';
      }
    }
    x.globalAlpha = 1;
  }
}

const SMALL = 8; // units in one pixel of the light, which the page draws large and so soft
/** The room grows dim but for the window; and the light that falls through the hole into it. Each is painted once. */
function paintLight(l: Layout, who: 'you' | 'foe', hole: readonly Point[], dusk: HTMLCanvasElement, beam: HTMLCanvasElement, country: boolean) {
  const box = l.hero[who], W = Math.ceil(l.W / SMALL), H = Math.ceil(l.H / SMALL), mx = box.x + box.w / 2, my = box.y + box.h * 0.45;
  for (const sheet of [dusk, beam]) Object.assign(sheet, { width: W, height: H });
  const d = dusk.getContext('2d'), x = beam.getContext('2d');
  if (!d || !x) return;
  d.scale(1 / SMALL, 1 / SMALL);
  d.fillStyle = 'rgba(22,14,34,.62)';
  d.fillRect(0, 0, l.W, l.H);
  d.globalCompositeOperation = 'destination-out';
  d.save();
  d.translate(mx, my);
  d.scale(1, box.h / box.w);
  const clear = d.createRadialGradient(0, 0, box.w * 0.42, 0, 0, box.w * 1.05);
  clear.addColorStop(0, '#000');
  clear.addColorStop(1, 'rgba(0,0,0,0)');
  d.fillStyle = clear;
  d.fillRect(-box.w * 2, -box.w * 2, box.w * 4, box.w * 4);
  d.restore();

  // From a sun behind the wall, through the hole, towards the middle of the table.
  const aim: Point = l.phone ? [l.W * 0.86, who === 'foe' ? l.H * 0.8 : l.H * 0.3] : [l.W * (who === 'foe' ? 0.36 : 0.64), l.H * 1.02];
  const far = Math.hypot(aim[0] - mx, aim[1] - my), back = Math.max(box.w, box.h) * (l.phone ? 2.3 : 0.95);
  const sun: Point = [mx - ((aim[0] - mx) / far) * back, my - ((aim[1] - my) / far) * back], long = (far * 1.25) / back, steps = 72;
  x.scale(1 / SMALL, 1 / SMALL);
  x.globalCompositeOperation = 'lighter';
  for (let i = steps; i >= 0; i--) {
    const t = i / steps, s = 1 + long * t;
    x.save();
    x.translate(sun[0], sun[1]);
    x.scale(s, s);
    x.translate(box.x - sun[0], box.y - sun[1]);
    trace(x, hole);
    x.fillStyle = `rgba(255,${Math.round(244 - 36 * t)},${Math.round(208 - 88 * t)},${0.05 * (1 - t) ** 1.3 + 0.003})`;
    x.fill();
    x.restore();
  }
  // Shafts: the leads and the teeth keep some of it back.
  x.globalCompositeOperation = 'destination-out';
  const mid = Math.atan2(aim[1] - my, aim[0] - mx);
  for (let i = 0; i < 15; i++) {
    const a = mid + (i / 14 - 0.5) * 1.5 + Math.sin(i * 7.3) * 0.05, wide = 0.012 + 0.03 * Math.abs(Math.sin(i * 3.7));
    x.beginPath();
    x.moveTo(sun[0], sun[1]);
    for (const b of [a - wide, a + wide]) x.lineTo(sun[0] + Math.cos(b) * 4000, sun[1] + Math.sin(b) * 4000);
    x.fillStyle = `rgba(0,0,0,${0.16 + 0.26 * Math.abs(Math.sin(i * 5.9))})`;
    x.fill();
  }
  x.globalCompositeOperation = 'lighter';
  x.translate(mx, my);
  x.scale(1, box.h / box.w);
  const bloom = x.createRadialGradient(0, 0, 0, 0, 0, box.w * 1.15);
  for (const [at, a] of [[0, 0.1], [0.4, 0.2], [0.62, 0.24], [0.8, 0.1], [1, 0]]) bloom.addColorStop(at, `rgba(255,238,184,${a})`);
  x.fillStyle = bloom;
  x.fillRect(-box.w * 2, -box.w * 2, box.w * 4, box.w * 4);
  if (!country) return;
  // It falls into the room, and is no haze before what one sees through the hole.
  x.setTransform(1 / SMALL, 0, 0, 1 / SMALL, 0, 0);
  x.translate(box.x, box.y);
  x.globalCompositeOperation = 'destination-out';
  trace(x, hole);
  x.fillStyle = 'rgba(0,0,0,.8)';
  x.fill();
}

export interface FallProps {
  who: 'you' | 'foe';
  l: Layout;
  art: string;
  /** How far it is cracked, from 0 to 1. */
  cracked: number;
  /** The hero has fallen. */
  broken: boolean;
  /** Whether the window was whole on the board before this one: only then is its fall shown. */
  stood: RefObject<boolean>;
  /** How long the blow is still on its way, in ms. */
  late: number;
}

export function Fall({ who, l, art, cracked, broken, stood, late }: FallProps) {
  const { w, h, rise, x: left, y: top } = l.hero[who], k = useScale(), cool = who === 'foe';
  const glass = useBaked(jobOf(art, 'hero', cool ? 'cool' : 'warm', k, [w, h]))?.on ?? null;
  const made = useMemo(() => new Broken(w, h, rise, glass, k, cool, l.phone), [w, h, rise, glass, k, cool, l.phone]);
  const over = useRef<HTMLCanvasElement>(null), dusk = useRef<HTMLCanvasElement>(null), beam = useRef<HTMLCanvasElement>(null), air = useRef<HTMLCanvasElement>(null);
  // The country behind it is there in time: a window cracks before it goes, and the great window has had the picture already.
  const scene = sceneOf(art), draws = useRef(false);
  useLayoutEffect(() => {
    if (!scene) return;
    let live = true;
    void painted(scene).then((of) => {
      if (!live || !of) return;
      made.country = { of, look: scene.look };
      if (shown.current && over.current && !draws.current) made.open(over.current);
    });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scene?.at, made]);
  const [room, setRoom] = useState<HTMLElement | null>(null); // the whole board, which the light falls into
  const run = useRef(0); // how far the cracks have run
  useLayoutEffect(() => setRoom(over.current?.closest<HTMLElement>('.hs') ?? null), []);

  useLayoutEffect(() => {
    if (dusk.current && beam.current) paintLight(l, who, made.net.hole, dusk.current, beam.current, !!scene);
  }, [l, who, made, room, broken, !!scene]);

  // Its cracks, before it falls.
  useLayoutEffect(() => {
    const sheet = over.current;
    if (!sheet || broken) return;
    const from = run.current, t0 = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const t = still() ? 1 : clamp((now - t0) / 150);
      made.cracks(sheet, run.current = from + (cracked - from) * ease(t));
      if (t < 1) frame = requestAnimationFrame(draw);
    };
    draw(t0);
    return () => cancelAnimationFrame(frame);
  }, [cracked, broken, made]);

  const live = useRef(stood.current); // as it was when the first crack came
  const shown = useRef(false); // once it lies broken, a window measured anew does not fall again
  // When the blow that breaks it is there: as it was said first. The end of the match is told right after the blow, and its own step has none.
  const lands = useRef<number | null>(null);
  useLayoutEffect(() => {
    lands.current = broken ? lands.current ?? performance.now() + late : null;
  }, [broken, late]);
  useLayoutEffect(() => {
    const sheet = over.current;
    if (!broken || !sheet || !room) return;
    const lights = (...on: (HTMLCanvasElement | null)[]) => on.forEach((c) => c && (c.dataset.on = ''));
    const rests = () => [dusk.current, beam.current].forEach((c) => c && (c.dataset.rests = ''));
    const pan = cool ? 0.45 : -0.45, falls = live.current && !shown.current;
    const from = run.current, t0 = lands.current ?? performance.now(), waits = Math.max(0, t0 - performance.now());
    if (falls) say('cracks', { after: waits / 1000, pan });
    if (falls) say('bursts', { after: still() ? 0 : (waits + BREAKS) / 1000, pan });
    if (still() || !falls) {
      shown.current = true;
      made.open(sheet);
      lights(dusk.current, beam.current);
      rests();
      return;
    }
    const corner = room.getBoundingClientRect();
    let frame = 0, flown = false;
    draws.current = true;
    const draw = (now: number) => {
      const t = now - t0;
      frame = requestAnimationFrame(draw);
      if (t < CRACKED) {
        if (t >= 0) {
          lights(dusk.current);
          made.cracks(sheet, run.current = from + (1.1 - from) * ease(clamp(t / CRACKED)));
        }
        return;
      }
      if (t < BREAKS) return made.loose(sheet, ((t - CRACKED) / (BREAKS - CRACKED)) ** 1.6);
      if (!shown.current) {
        shown.current = true;
        lights(dusk.current, beam.current);
      }
      made.open(sheet, 1 - ease(clamp((t - BREAKS - 120) / DAZZLED)));
      if (air.current && !flown) made.fly(air.current, (Math.min(t, FLOWN) - BREAKS) / 1000, corner.left + left * l.u, corner.top + top * l.u, l.u);
      if (t >= FLOWN && !flown) {
        flown = true;
        rests();
        air.current?.getContext('2d')?.clearRect(0, 0, air.current.width, air.current.height);
      }
      if (t >= Math.max(FLOWN, BREAKS + 120 + DAZZLED)) {
        draws.current = false;
        cancelAnimationFrame(frame);
      }
    };
    frame = requestAnimationFrame(draw);
    return () => { draws.current = false; cancelAnimationFrame(frame); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [broken, made, room]);

  return (
    <>
      <canvas ref={over} className="hs-breaks" aria-hidden />
      {broken && room && createPortal(
        <>
          <canvas ref={dusk} className="hs-dusk" aria-hidden />
          <canvas ref={beam} className="hs-beam" aria-hidden />
          <canvas ref={air} className="hs-shards" aria-hidden />
        </>, room,
      )}
    </>
  );
}
