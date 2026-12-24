/**
 * The door: the wall by night, and in it the windows of the two who will play, each with a fire behind it. The fire is seen through
 * the glass, and what comes through lies on the wall and the floor in the colours of that glass, so another deck is another
 * light. The wall is painted once for each light and only fades up and down with the fire: nothing is blended while it burns.
 */
import { useEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import type { Deck } from '../../types';
import { ahead, say } from '../../audio';
import { still } from '../../kit/motion';
import { bake, useBaked } from './bake';
import { useFlicker } from './flicker';
import { TONGUES } from './Hearth';
import { jobOf, Pane, SCREEN } from './Pane';
import { leaveWindow } from './setIn';
import { makeAhead } from './stage';

type Who = 'you' | 'foe';
/** The wall as it is painted, and where its table begins. */
const WALL = { w: 1728, h: 934, k: 0.6, table: 934 * 0.86 };
const SIZE: [number, number] = [190, 283];
/** How far the light goes round a window, in its width and height: to a side, up, down (on a phone; at a desk to the floor). */
const REACH = { side: 2.1, up: 0.85, down: 1 };
const SMALL = 12; // pixels of the wall in one of the light
const NIGHT = 'rgb(134 124 122)';

/** The paintings of the heroes, by their deck: what the door has shown, it can make ready for the table. */
const heroes = new Map<string, string>();
export function DeckWindow({ deck }: { deck: Deck }) {
  if (deck.art) heroes.set(deck.id, deck.art);
  return <span className="hs-deck-window" data-lit="">{deck.art ? <Pane art={deck.art} shape="hero" size={SIZE} /> : deck.name}</span>;
}

const sheetOf = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] => {
  const sheet = document.createElement('canvas');
  sheet.width = Math.max(1, Math.ceil(w));
  sheet.height = Math.max(1, Math.ceil(h));
  return [sheet, sheet.getContext('2d')];
};
/** A piece of the wall as it lies there in the dark. */
function dark(x: CanvasRenderingContext2D, stone: ImageBitmap, [sx, sy, w, h]: number[]): void {
  x.globalCompositeOperation = 'copy';
  x.drawImage(stone, sx, sy, w, h, 0, 0, w, h);
  x.globalCompositeOperation = 'multiply';
  x.fillStyle = NIGHT;
  x.fillRect(0, 0, w, h);
}

/** Fire is no white light. */
const BY_FIRE = [1, 0.88, 0.74];
/** The colours of a glass as light has them: what is bright and strong in it, and a little of where each stands. Its frame is not asked. */
function coloursOf(glass: ImageBitmap): HTMLCanvasElement | null {
  const [few, x] = sheetOf(4, 5), [look, y] = sheetOf(24, 32);
  if (!x || !y) return null;
  const { width: w, height: h } = glass, inner = [w * 0.13, h * 0.11, w * 0.74, h * 0.8] as const, sum = [0, 0, 0];
  y.drawImage(glass, ...inner, 0, 0, 24, 32);
  const { data } = y.getImageData(0, 0, 24, 32);
  for (let i = 0; i < data.length; i += 4) {
    const most = Math.max(data[i], data[i + 1], data[i + 2]), least = Math.min(data[i], data[i + 1], data[i + 2]), much = (most / 255) ** 1.5 * ((most - least) / 255);
    for (let j = 0; j < 3; j++) sum[j] += data[i + j] * much;
  }
  const top = Math.max(1, ...sum);
  x.imageSmoothingQuality = 'high';
  x.drawImage(look, 0, 0, 4, 5);
  const seen = x.getImageData(0, 0, 4, 5), d = seen.data, most = Math.max(1, ...d.filter((_, i) => i % 4 < 3));
  for (let i = 0; i < d.length; i += 4) {
    for (let j = 0; j < 3; j++) d[i + j] = ((sum[j] / top) * 0.68 + (d[i + j] / most) * 0.42) * BY_FIRE[j] * 255;
    d[i + 3] = 255;
  }
  x.putImageData(seen, 0, 0);
  return few;
}

/** The part of the wall round a window with that window's light on it, faded out towards its edges. `at`: the window, in pixels of the wall. */
function lit(sheet: HTMLCanvasElement, stone: ImageBitmap, glass: ImageBitmap, part: number[], at: { x: number; y: number; w: number; h: number }): void {
  const [sx, sy, w, h] = part, x = sheet.getContext('2d'), floor = WALL.table * WALL.k - sy, cx = at.x - sx + at.w / 2, cy = at.y - sy + at.h * 0.52;
  sheet.width = w;
  sheet.height = h;
  const colours = coloursOf(glass), [light, l] = sheetOf(w / SMALL, h / SMALL), [falls, f] = sheetOf(w / SMALL, h / SMALL);
  if (!x || !l || !f || !colours) return;
  // How far it goes: round the window, and long on the floor.
  f.scale(1 / SMALL, 1 / SMALL);
  const pool = (px: number, py: number, rx: number, ry: number, stops: [number, number][]) => {
    f.save();
    f.translate(px, py);
    f.scale(1, ry / rx);
    const goes = f.createRadialGradient(0, 0, 0, 0, 0, rx);
    for (const [to, a] of stops) goes.addColorStop(to, `rgb(0 0 0 / ${a})`);
    f.fillStyle = goes;
    f.fillRect(-rx, -rx, rx * 2, rx * 2);
    f.restore();
  };
  pool(cx, cy, at.w * (0.5 + REACH.side), at.h * (0.5 + REACH.up), [[0, 1], [0.24, 0.96], [0.38, 0.68], [0.58, 0.33], [0.8, 0.1], [1, 0]]);
  if (floor < h) {
    f.clearRect(0, floor, w, h);
    pool(cx, floor + (h - floor) * 0.36, at.w * 1.7, (h - floor) * 0.9, [[0, 1], [0.4, 0.75], [0.7, 0.28], [1, 0]]);
  }
  l.scale(1 / SMALL, 1 / SMALL);
  l.imageSmoothingQuality = 'high';
  l.drawImage(colours, cx - at.w * 2.6, cy - at.h * 1.4, at.w * 5.2, at.h * 2.8);
  if (floor < h) l.drawImage(colours, 0, 2, 4, 3, cx - at.w * 1.7, floor, at.w * 3.4, h - floor);
  // The stone gives back what falls on it, and shines where that is much.
  const [much, m] = sheetOf(light.width, light.height);
  if (!m) return;
  m.drawImage(light, 0, 0);
  m.globalCompositeOperation = 'destination-in';
  m.drawImage(falls, 0, 0);
  dark(x, stone, part);
  x.imageSmoothingQuality = 'high';
  x.globalCompositeOperation = 'soft-light';
  x.drawImage(much, 0, 0, w, h);
  x.globalCompositeOperation = 'color-dodge';
  x.globalAlpha = 0.46;
  x.drawImage(much, 0, 0, w, h);
  x.globalAlpha = 1;
  x.globalCompositeOperation = 'destination-in';
  f.globalCompositeOperation = 'source-over';
  x.drawImage(falls, 0, 0, w, h);
}

const LOOKS = [48, 72]; // the fire is drawn this small: the glass spreads it
const paths: { shape: Path2D; fill: string; x: number; from: number; long: number }[] = [];
/** The fire behind a window, from below. `high`: 1 as it burns. */
function burns(x: CanvasRenderingContext2D, s: number, high: number): void {
  if (!paths.length) for (const { d, ...t } of TONGUES) paths.push({ ...t, shape: new Path2D(d) });
  const [w, h] = LOOKS;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalCompositeOperation = 'copy';
  const glow = x.createLinearGradient(0, h, 0, 0), up = Math.min(1, high);
  for (const [to, a] of [[0, 0.9], [0.3, 0.42], [1, 0.16]]) glow.addColorStop(to, `rgb(255 168 60 / ${a * up})`);
  x.fillStyle = glow;
  x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'source-over';
  for (const { shape, fill, x: foot, from, long } of paths) {
    const t = 0.5 - 0.5 * Math.cos((Math.PI * (s + from)) / long);
    x.setTransform(w / 100, 0, 0, h / 100, 0, 0);
    x.translate(foot, 104);
    x.transform(1.12 - 0.08 * t, 0, Math.tan(((9 * t - 4) * Math.PI) / 180) * high, (0.66 + 0.34 * t) * high, 0, 0);
    x.translate(-foot, -100);
    x.globalAlpha = 0.9;
    x.fillStyle = fill;
    x.fill(shape);
  }
  x.globalAlpha = 1;
}

/** How bright a fire is, from moment to moment: about 1, and it ducks now and then. */
const flutter = (s: number): number => 0.84 + 0.07 * Math.sin(s * 5.3) + 0.05 * Math.sin(s * 11.9 + 1) + 0.04 * Math.sin(s * 2.1 + 2) - 0.16 * Math.max(0, Math.sin(s * 0.9 + 0.6 * Math.sin(s * 0.37))) ** 14;

/** One window: its fire in the frame's face of the deck, its light in the picture of the door. */
function Window({ who, deck, stone, box, going }: { who: Who; deck: string; stone: ImageBitmap; box: RefObject<HTMLElement>; going: boolean }) {
  const glow = useRef<HTMLCanvasElement>(null), was = useRef<HTMLCanvasElement>(null), glass = useRef<HTMLCanvasElement>(null);
  const [face, setFace] = useState<HTMLElement | null>(null), art = heroes.get(deck), got = useBaked(art ? jobOf(art, 'hero', 'warm', SCREEN, SIZE) : null);
  const [fire] = useState(() => sheetOf(LOOKS[0], LOOKS[1])), caught = useRef(-Infinity), roars = useRef(0), last = useRef(0), first = useRef(deck);
  useEffect(() => setFace(box.current?.closest('.t-door')?.querySelectorAll<HTMLElement>('.t-seat-face')[who === 'you' ? 0 : 1] ?? null), [box, who]);
  // Another deck: its fire catches, from below, with what that hero strikes with.
  useEffect(() => {
    if (first.current === deck) return;
    first.current = '';
    caught.current = performance.now() / 1000;
    roars.current = 1;
    const pan = who === 'you' ? -0.4 : 0.3;
    say('catches', { pan });
    say(deck, { after: 0.1, gain: -5, pan });
    if (face && !still()) face.animate?.([{ transform: 'scale(.93)' }, { transform: 'scale(1.045)', offset: 0.45 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3, .7, .3, 1)' });
  }, [deck, who, face]);
  // Its light on the wall: painted when the glass is another, or stands elsewhere (a page that slides, a window made smaller).
  useEffect(() => {
    const sheet = glow.current, old = was.current, page = box.current;
    if (!sheet || !old || !page || !face || !got?.small) return;
    const small = got.small;
    if (sheet.dataset.of && sheet.dataset.of !== deck && old.animate && !still()) {
      old.width = sheet.width;
      old.height = sheet.height;
      old.style.cssText = sheet.style.cssText;
      old.getContext('2d')?.drawImage(sheet, 0, 0);
      old.animate([{ opacity: sheet.style.opacity || 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' }).onfinish = () => { old.width = 0; };
    }
    sheet.dataset.of = deck;
    let stood = '', waits = 0;
    const paint = () => {
      waits = 0;
      const p = page.getBoundingClientRect(), r = face.getBoundingClientRect(), key = [r.left, r.top, r.width, p.width, p.height].map(Math.round).join();
      if (!r.width || !p.width || key === stood) return;
      stood = key;
      leaveWindow(who, r);
      const { width: W, height: H } = stone, z = Math.max(p.width / W, p.height / H), ox = p.left + (p.width - W * z) / 2, oy = p.top + (p.height - H * z) / 2;
      const at = { x: (r.left - ox) / z, y: (r.top - oy) / z, w: r.width / z, h: r.height / z };
      const l = Math.max(0, Math.floor(at.x - at.w * REACH.side)), t = Math.max(0, Math.floor(at.y - at.h * REACH.up)), rt = Math.min(W, Math.ceil(at.x + at.w * (1 + REACH.side)));
      const deep = innerWidth > 700 ? H : at.y + at.h * (1 + REACH.down), b = Math.min(H, Math.ceil(deep)), seen = rt > l && b > t;
      sheet.hidden = !seen;
      if (!seen) return;
      lit(sheet, stone, small, [l, t, rt - l, b - t], at);
      Object.assign(sheet.style, { left: `${ox - p.left + l * z}px`, top: `${oy - p.top + t * z}px`, width: `${(rt - l) * z}px`, height: `${(b - t) * z}px` });
    };
    const soon = () => { waits ||= requestAnimationFrame(paint); };
    paint();
    window.addEventListener('scroll', soon, { capture: true, passive: true });
    window.addEventListener('resize', soon);
    const settles = setTimeout(soon, 700); // letters that came late have moved it
    return () => {
      cancelAnimationFrame(waits);
      clearTimeout(settles);
      window.removeEventListener('scroll', soon, true);
      window.removeEventListener('resize', soon);
    };
  }, [got, face, stone, deck, who, box]);
  useEffect(() => () => leaveWindow(), []);
  useFlicker((s) => {
    const sheet = glow.current, pane = glass.current?.getContext('2d'), past = Math.min(0.2, s - last.current), [small, x] = fire;
    last.current = s;
    roars.current = going ? Math.min(1, roars.current + past * 5) : Math.max(0, roars.current - past * 1.5);
    const comes = Math.min(1, Math.max(0, (s - caught.current) / 0.4)), own = s + (who === 'you' ? 0 : 7.3), bright = flutter(own) * comes, more = roars.current;
    if (sheet) sheet.style.opacity = Math.min(1, bright * (0.86 + 0.3 * more)).toFixed(3);
    if (!pane || !x || !got) return;
    burns(x, own * (1 + 0.25 * more), comes * (0.92 + 0.12 * bright + 0.5 * more));
    const { width: w, height: h } = pane.canvas;
    pane.globalAlpha = 1;
    pane.globalCompositeOperation = 'copy';
    pane.drawImage(small, 0, 0, w, h);
    pane.globalCompositeOperation = 'source-in';
    pane.drawImage(got.on, 0, 0, w, h);
    pane.globalCompositeOperation = 'color-dodge';
    pane.globalAlpha = 0.5 + 0.2 * more;
    pane.drawImage(small, 0, 0, w, h);
    pane.globalAlpha = 1;
    pane.globalCompositeOperation = 'destination-in'; // what fell beside the glass
    pane.drawImage(got.on, 0, 0, w, h);
  });
  const burning = !!got && !still();
  useEffect(() => {
    if (!face || !burning) return;
    face.dataset.burns = '';
    return () => { delete face.dataset.burns; };
  }, [face, burning]);
  return (
    <>
      <canvas ref={was} width={0} height={0} aria-hidden />
      <canvas ref={glow} aria-hidden />
      {face && burning && createPortal(<canvas ref={glass} className="hs-behind-glass" width={got.on.width} height={got.on.height} aria-hidden />, face)}
    </>
  );
}

export function DoorWindow({ you, foe, going = false }: { you: string; foe: string; going?: boolean }) {
  const own = useRef<HTMLSpanElement>(null), wall = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const table = own.current?.closest('.t-table');
    if (table) makeAhead(parseFloat(getComputedStyle(table).getPropertyValue('--t-strip')) || 40, { you: heroes.get(you), foe: heroes.get(foe) });
  }, [you, foe]);
  useEffect(() => { if (going) for (const voice of ['begin', 'set', 'setLight', 'deal']) ahead(voice); }, [going]); // on a slow page the first of them was not heard
  const got = useBaked({ what: 'room', w: WALL.w, h: WALL.h, k: WALL.k, openings: [], table: WALL.table, phone: false }), stone = got?.on;
  useEffect(() => {
    const x = stone && wall.current?.getContext('2d');
    if (!x) return;
    x.canvas.width = stone.width;
    x.canvas.height = stone.height;
    dark(x, stone, [0, 0, stone.width, stone.height]);
  }, [stone]);
  useEffect(() => { for (const deck of [you, foe]) { const art = heroes.get(deck); if (art) void bake(jobOf(art, 'hero', 'warm', SCREEN, SIZE)); } }, [you, foe]);
  return (
    <span ref={own} className="hs-door" data-ready={got ? '' : undefined} data-arriving={got === undefined ? '' : undefined}>
      <canvas ref={wall} className="hs-door-wall" aria-hidden />
      {stone && <Window who="you" deck={you} stone={stone} box={own} going={going} />}
      {stone && <Window who="foe" deck={foe} stone={stone} box={own} going={going} />}
    </span>
  );
}
