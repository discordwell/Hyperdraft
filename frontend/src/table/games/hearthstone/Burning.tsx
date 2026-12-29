/**
 * The door is the room of the match by night: its wall, cut for the two windows of those who will play and for the name over them,
 * with a fire behind the glass. The fire is seen through what stands behind the figure and not over it, and what comes through lies
 * on the stone round the window and on the table in the colours of that glass, so another deck is another light. Wall and light are
 * painted once for each size and each deck, and only fade up and down with the fire: nothing is blended while it burns.
 */
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Painting } from '../../kit';
import type { Deck } from '../../types';
import { isUnseen } from '../../../turning';
import { gamesHere } from '../../ahead';
import { lastPicked } from '../../memory';
import { ahead, say } from '../../audio';
import { still } from '../../kit/motion';
import { bake, useAllBaked, useBaked, warm, type Job } from './bake';
import { useFlicker } from './flicker';
import { TONGUES } from './Hearth';
import { Lit, Pane, Picture, SCREEN } from './Pane';
import type { Opening } from './paint/room';
import { sourceOf } from './paint/source';
import { leaveWindow } from './setIn';
import { PAINTED, makeAhead } from './stage';
import './door.css';

type Who = 'you' | 'foe';
interface Box { x: number; y: number; w: number; h: number }
/** Where the door's things stand on its page (`door.css` says it), px from its corner; the stone is cut after them. `fine`: less than 1 where all of it is shown small. `alone`: in the wiki, where nobody waits for it. */
interface Stands { fine: number; alone: boolean; W: number; H: number; you: Box; foe: Box; name: Box | null; niches: Box[]; table: number; /** Each button that begins. */ begins: { w: number; h: number }[]; upright: boolean; /** Nothing of the page is under the ways to begin. */ fits: boolean }
/** An arch is this much of its window's width high (`FORMS.hero` in paint/pane.ts). */
const RISE = 0.42;
/** How far the light goes round a window, in its width and height. */
const REACH = { side: 0.64, up: 0.24 };
const SMALL = 12; // pixels of the wall in one of the light
/** The wall by night: a little of the day by the two windows, and less the farther from them. */
const NIGHT = [[0, 'rgb(150 138 134)'], [0.55, 'rgb(118 108 110)'], [1, 'rgb(66 58 66)']] as const;

/** The paintings of the heroes, by their deck: what the door has shown, it can make ready for the table. */
const heroes = new Map<string, string>();
const served = () => gamesHere()?.find((g) => g.id === 'hearthstone');
const heroOf = (deck: string): string | undefined => heroes.get(deck) ?? served()?.decks.find((d) => d.id === deck)?.art ?? undefined;
/** While the page before it still stands: somebody to paint, and the paintings of the two it opens on. Where they go is known once it is there, so nobody waits for this. */
export async function doorAhead(): Promise<void> {
  warm();
  const at = lastPicked('hearthstone') ?? served()?.first;
  for (const art of at ? [heroOf(at.you), heroOf(at.foe)] : []) if (art) void fetch(sourceOf(art)).catch(() => undefined);
}
/** Both parts of a great window: its glass, and the figure that stands before the fire. */
const greatOf = (art: string, who: Who, { w, h }: { w: number; h: number }, fine = 1): [Job, Job] => {
  const k = Math.min(1.5, SCREEN) * fine, size = { art, shape: 'hero', w: Math.round(w * k), h: Math.round(h * k) } as const;
  return [{ what: 'pane', edge: who === 'you' ? 'warm' : 'cool', ...size }, { what: 'figure', ...size }];
};
const STEP = 16, HIGH = 283 / 190;
/** The little windows are painted as large as they stand there: the door has eighteen of them, and it is the two great ones that it
 *  opens on. A great one that is not painted yet has the little one of its deck in its place; whoever is pointed at is painted ahead. */
export function DeckWindow({ deck }: { deck: Deck }) {
  const own = useRef<HTMLSpanElement>(null), [wide, measured] = useState(0), { art } = deck;
  if (art) heroes.set(deck.id, art);
  useLayoutEffect(() => {
    const little = own.current?.closest('.t-seat')?.querySelector('.t-seat-deck');
    if (!little) return;
    const look = () => measured(Math.ceil(little.clientWidth / STEP) * STEP);
    look();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(look);
    watch.observe(little);
    return () => watch.disconnect();
  }, []);
  const near = () => {
    const seat = own.current?.closest('.t-seat'), great = seat?.querySelector('.t-seat-face')?.getBoundingClientRect();
    if (art && great?.width) for (const job of greatOf(art, seat!.matches('.t-seat ~ .t-seat') ? 'foe' : 'you', { w: Math.round(great.width), h: Math.round(great.height) })) void bake(job);
  };
  return <span ref={own} className="hs-deck-window" data-lit="" onPointerEnter={near}>{!art ? deck.name : wide ? <Pane art={art} shape="hero" size={[wide, wide * HIGH]} /> : <Painting art={art} width={320} />}</span>;
}

const sheetOf = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D | null] => {
  const sheet = document.createElement('canvas');
  sheet.width = Math.max(1, Math.ceil(w));
  sheet.height = Math.max(1, Math.ceil(h));
  return [sheet, sheet.getContext('2d')];
};
/** The wall as it lies there in the dark. `eye`: how far down the windows have their middle, of its height. */
function byNight(x: CanvasRenderingContext2D, stone: ImageBitmap, eye: number): void {
  const { width: w, height: h } = stone, wide = Math.max(w, h) * 0.66;
  Object.assign(x.canvas, { width: w, height: h });
  x.drawImage(stone, 0, 0);
  x.globalCompositeOperation = 'multiply';
  x.translate(w / 2, h * eye);
  x.scale(Math.max(0.62, w / wide / 1.52), Math.max(0.62, h / wide / 1.52));
  const goes = x.createRadialGradient(0, 0, 0, 0, 0, wide);
  for (const [to, much] of NIGHT) goes.addColorStop(to, much);
  x.fillStyle = goes;
  x.fillRect(-w * 2, -h * 2, w * 4, h * 4);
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

/** The part of the wall round a window with that window's light on it, faded out towards its edges, and on the table under it.
 *  `at`: the window, `floor`: where the table begins, in pixels of the wall. */
function lit(sheet: HTMLCanvasElement, wall: HTMLCanvasElement, glass: ImageBitmap, [sx, sy, w, h]: number[], at: Box, floor: number): void {
  const x = sheet.getContext('2d'), cx = at.x - sx + at.w / 2, cy = at.y - sy + at.h * 0.5, foot = floor - sy;
  sheet.width = w;
  sheet.height = h;
  const colours = coloursOf(glass), [light, l] = sheetOf(w / SMALL, h / SMALL), [falls, f] = sheetOf(w / SMALL, h / SMALL);
  if (!x || !l || !f || !colours) return;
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
  pool(cx, cy, at.w * (0.5 + REACH.side), at.h * (0.5 + REACH.up), [[0, 1], [0.44, 0.9], [0.6, 0.5], [0.79, 0.16], [1, 0]]);
  if (foot < h) { // long on the table, brightest where it begins
    f.clearRect(0, foot, w, h);
    pool(cx, foot + (h - foot) * 0.2, at.w * 0.95, Math.min(h - foot, at.w) * 1.05, [[0, 1], [0.42, 0.74], [0.72, 0.28], [1, 0]]);
  }
  l.scale(1 / SMALL, 1 / SMALL);
  l.imageSmoothingQuality = 'high';
  l.drawImage(colours, cx - at.w * 1.3, cy - at.h * 0.8, at.w * 2.6, at.h * 1.6);
  if (foot < h) { // the glass lies on it upside down
    l.save();
    l.translate(0, foot);
    l.scale(1, -1);
    l.drawImage(colours, cx - at.w * 0.95, -Math.min(h - foot, at.w * 1.1), at.w * 1.9, Math.min(h - foot, at.w * 1.1));
    l.restore();
  }
  // The stone gives back what falls on it, and shines where that is much.
  const [much, m] = sheetOf(light.width, light.height);
  if (!m) return;
  m.drawImage(light, 0, 0);
  m.globalCompositeOperation = 'destination-in';
  m.drawImage(falls, 0, 0);
  x.drawImage(wall, sx, sy, w, h, 0, 0, w, h);
  x.imageSmoothingQuality = 'high';
  x.globalCompositeOperation = 'soft-light';
  x.drawImage(much, 0, 0, w, h);
  x.globalCompositeOperation = 'color-dodge';
  x.globalAlpha = 0.5;
  x.drawImage(much, 0, 0, w, h);
  x.globalAlpha = 1;
  x.globalCompositeOperation = 'destination-in';
  x.drawImage(falls, 0, 0, w, h);
}

/** The glass with all the fire behind it that it can hold: more in the ground than in the figure, which stands before it. */
function hotIn(glass: ImageBitmap, figure: ImageBitmap | null): HTMLCanvasElement {
  const { width: w, height: h } = glass, [sheet, x] = sheetOf(w, h);
  if (!x) return sheet;
  x.drawImage(glass, 0, 0);
  const heat = x.createLinearGradient(0, h, 0, 0);
  for (const [to, a] of [[0, 0.86], [0.5, 0.6], [1, 0.3]]) heat.addColorStop(to, `rgb(255 222 176 / ${a})`);
  x.globalCompositeOperation = 'overlay'; // what is dark in it, its lead, stays dark
  x.fillStyle = heat;
  for (let i = 0; i < 2; i++) x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = 'color'; // brighter, and the colour it was
  x.globalAlpha = 0.42;
  x.drawImage(glass, 0, 0);
  x.globalAlpha = 1;
  if (figure) {
    x.globalCompositeOperation = 'destination-out';
    x.globalAlpha = 0.72;
    x.drawImage(figure, 0, 0, w, h);
    x.globalAlpha = 1;
  }
  x.globalCompositeOperation = 'destination-in'; // what fell beside the glass
  x.drawImage(glass, 0, 0);
  return sheet;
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

/** One window: its glass in the frame's face of the deck, the fire behind it, and its light on the wall. */
function Window({ who, deck, wall, stands, box, going }: { who: Who; deck: string; wall: HTMLCanvasElement | null; stands: Stands; box: RefObject<HTMLElement>; going: boolean }) {
  const glow = useRef<HTMLCanvasElement>(null), was = useRef<HTMLCanvasElement>(null), glass = useRef<HTMLCanvasElement>(null), at = stands[who];
  const art = heroOf(deck), [pane, before] = art ? greatOf(art, who, at, stands.fine) : [null, null], got = useBaked(pane), figure = useBaked(before);
  const face = faceOf(box.current, who), [fire] = useState(() => sheetOf(LOOKS[0], LOOKS[1])), hot = useRef<HTMLCanvasElement | null>(null);
  const caught = useRef(-Infinity), roars = useRef(0), last = useRef(0), turns = useRef(who === 'you' ? 0 : 2), first = useRef(deck);
  // Another deck: its fire catches, from below, with what that hero strikes with.
  useEffect(() => {
    if (first.current === deck) return;
    first.current = '';
    caught.current = performance.now() / 1000;
    roars.current = 1;
    const pan = who === 'you' ? -0.4 : 0.3;
    say('catches', { pan });
    say(deck, { after: 0.1, gain: -5, pan });
    if (face && !still()) face.animate?.([{ transform: 'scale(.96)' }, { transform: 'scale(1.022)', offset: 0.45 }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.3, .7, .3, 1)' });
  }, [deck, who, face]);
  useEffect(() => { hot.current = got && figure !== undefined ? hotIn(got.on, figure?.on ?? null) : null; }, [got, figure]);
  // Its light: painted when the glass is another, or stands elsewhere.
  useEffect(() => {
    const sheet = glow.current, old = was.current;
    if (!sheet || !old || !got?.small || !wall) return;
    if (sheet.dataset.of && sheet.dataset.of !== deck && old.animate && !still()) {
      old.width = sheet.width;
      old.height = sheet.height;
      old.style.cssText = sheet.style.cssText;
      old.getContext('2d')?.drawImage(sheet, 0, 0);
      old.animate([{ opacity: sheet.style.opacity || 1 }, { opacity: 0 }], { duration: 380, easing: 'ease-out', fill: 'forwards' }).onfinish = () => { old.width = 0; };
    }
    sheet.dataset.of = deck;
    const { width: W, height: H } = wall, z = W / stands.W, on = { x: at.x * z, y: at.y * z, w: at.w * z, h: at.h * z };
    const l = Math.max(0, Math.floor(on.x - on.w * REACH.side)), t = Math.max(0, Math.floor(on.y - on.h * REACH.up)), r = Math.min(W, Math.ceil(on.x + on.w * (1 + REACH.side)));
    lit(sheet, wall, got.small, [l, t, r - l, H - t], on, stands.table * z);
    Object.assign(sheet.style, { left: `${l / z}px`, top: `${t / z}px`, width: `${(r - l) / z}px`, height: `${(H - t) / z}px` });
  }, [got, wall, deck, stands, at]);
  // The match takes the window from where it stands as the door is left.
  useEffect(() => {
    const now = () => { if (face && !stands.alone) leaveWindow(who, face.getBoundingClientRect()); };
    now();
    window.addEventListener('scroll', now, { capture: true, passive: true });
    return () => window.removeEventListener('scroll', now, true);
  }, [face, who, stands]);
  useLayoutEffect(() => () => leaveWindow(), []);
  const burn = (s: number) => {
    const sheet = glow.current, pane = glass.current?.getContext('2d'), past = Math.min(0.2, s - last.current), [small, x] = fire;
    last.current = s;
    roars.current = going ? Math.min(1, roars.current + past * 5) : Math.max(0, roars.current - past * 1.5);
    const comes = Math.min(1, Math.max(0, (s - caught.current) / 0.4)), own = s + (who === 'you' ? 0 : 7.3), bright = flutter(own) * comes, more = roars.current;
    if (sheet && turns.current++ % 4 === 0) sheet.style.opacity = // by turns with the other's: each is a quarter of the page to lay down again, and most of what the door costs
      Math.min(1, bright * (0.9 + 0.3 * more)).toFixed(3);
    if (!pane || !x || !hot.current) return;
    burns(x, own * (1 + 0.25 * more), comes * (0.92 + 0.12 * bright + 0.5 * more));
    const { width: w, height: h } = pane.canvas;
    pane.globalCompositeOperation = 'copy';
    pane.drawImage(small, 0, 0, w, h);
    pane.globalCompositeOperation = 'source-in';
    pane.drawImage(hot.current, 0, 0, w, h);
  };
  useFlicker(burn);
  useEffect(() => { if (still()) burn(1); }); // it stands still there, and burns
  useEffect(() => {
    if (!face || !got) return;
    face.dataset.burns = '';
    return () => { delete face.dataset.burns; };
  }, [face, got]);
  return (
    <>
      <canvas ref={was} width={0} height={0} aria-hidden />
      <canvas ref={glow} data-arriving={!stands.alone && (got === undefined || figure === undefined) ? 'unseen' : undefined} aria-hidden />
      {face && got && createPortal(<span className="hs-door-glass"><Picture of={got.off} /><Picture of={got.on} className="hs-on" /><canvas ref={glass} width={got.on.width} height={got.on.height} aria-hidden /></span>, face)}
    </>
  );
}

const faceOf = (picture: HTMLElement | null, who: Who): HTMLElement | null => picture?.closest('.t-door')?.querySelectorAll<HTMLElement>('.t-seat-face')[who === 'you' ? 0 : 1] ?? null;

const beginsOf = (picture: HTMLElement | null): HTMLElement[] => [...picture?.closest('.t-door')?.querySelectorAll<HTMLElement>('.t-start') ?? []];
/** A button that begins, as the pane of the last page that is pressed there. */
const plateOf = ({ w, h }: { w: number; h: number }): Job => ({ what: 'plain', of: 'bar', mood: 'won', w, h, k: SCREEN });

/** Reads from the page where everything stands, and again when that is another. Undefined: not looked yet. Null: no seats stand round it
 *  (its small picture in the wiki), until the door has put its own there (`alone`). */
function useStands(own: RefObject<HTMLElement>, alone: boolean): Stands | null | undefined {
  const [stands, set] = useState<Stands | null>();
  useLayoutEffect(() => {
    const door = own.current, page = door?.closest<HTMLElement>('.t-door');
    if (!door || !page) return set(null);
    let known = '';
    const look = () => {
      const p = door.getBoundingClientRect(), z = door.offsetWidth ? p.width / door.offsetWidth : 1;
      const box = (e: Element | null | undefined): Box | null => {
        const r = e?.getBoundingClientRect();
        return r?.width ? { x: Math.round((r.left - p.left) / z), y: Math.round((r.top - p.top) / z), w: Math.round(r.width / z), h: Math.round(r.height / z) } : null;
      };
      const you = box(faceOf(door, 'you')), foe = box(faceOf(door, 'foe')), seats = [...page.querySelectorAll('.t-seat')], table = box(door.querySelector('.hs-door-table')), upright = innerWidth <= innerHeight;
      const slides = page.closest('.t-table'), foot = box(page.querySelector('.t-door-foot')), fits = !!slides && slides.scrollHeight <= slides.clientHeight + 1;
      if (!you || !foe) return set((had) => had ?? null);
      const now: Stands = {
        fine: Math.min(1, z * 2), alone, W: Math.round(p.width / z), H: Math.round(p.height / z), you, foe, name: box(door.querySelector('.hs-door-name')), table: upright && fits && foot ? foot.y : table?.y ?? p.height / z, upright, fits,
        begins: beginsOf(door).map((b) => ({ w: b.offsetWidth, h: b.offsetHeight })), // not the box: a mouse on it moves that
        niches: getComputedStyle(seats[0]).getPropertyValue('--niche').trim() ? seats.map(box).filter((b) => b !== null) : [],
      }, key = JSON.stringify(now);
      if (key !== known) { known = key; set(now); }
    };
    look();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(look), settles = setTimeout(look, 700); // letters that came late have moved it
    for (const e of [door, ...page.querySelectorAll('.t-seat, .t-seat-face, .t-door-foot, .t-start')]) watch.observe(e);
    return () => { watch.disconnect(); clearTimeout(settles); };
  }, [own, alone]);
  return stands;
}

/** Pixels of the page in a unit, as the match has them. */
const unitOf = ({ W, H, upright }: Stands): number => (upright ? W / 390 : H / 934);
/** The wall of the match, cut for what the door has in it. In units, so that its stones are as large. */
function wallOf(stands: Stands): Job {
  const { fine, W, H, you, foe, name, niches, table, upright } = stands, u = unitOf(stands), round = (v: number) => Math.round(v * 10) / 10;
  const cut = ({ x, y, w, h }: Box, more: Omit<Opening, keyof Box>): Opening => ({ x: round(x / u), y: round(y / u), w: round(w / u), h: round(h / u), ...more });
  return {
    what: 'room', ...PAINTED, w: Math.ceil(W / u), h: Math.ceil(H / u), k: Math.round(Math.min(1.25, u * (upright ? 1.4 : 1)) * fine * 100) / 100, table: Math.round(table / u), phone: upright,
    openings: [
      ...[you, foe].map((b) => cut(b, { frame: 'arch', rise: round((b.w * RISE) / u) })), ...(name ? [cut(name, { frame: 'arch', rise: round((name.h * 0.13) / u), lip: 0.8 })] : []),
      ...niches.map((b) => cut(b, { frame: 'rect', lip: 0.55 })),
    ],
  };
}

const NAME = 'Nine Fires', NAME_WIDE = 490; // drawn as for this width, whatever it has, so that its letters fill it
/** The name over the windows, in glass. */
const signOf = ({ fine, name }: Stands): Job | null => name && { what: 'words', text: NAME, mood: 'won', w: NAME_WIDE, h: Math.round((name.h / name.w) * NAME_WIDE), k: Math.round((name.w / NAME_WIDE) * SCREEN * fine * 100) / 100 };

/** The door before anybody sees it: it asks for all that will hang in it. */
function DoorAhead({ you, foe }: { you: string; foe: string }) {
  const own = useRef<HTMLSpanElement>(null), stands = useStands(own, false), sign = stands && signOf(stands);
  const greats = (['you', 'foe'] as const).flatMap((who) => { const art = heroOf(who === 'you' ? you : foe); return stands && art ? greatOf(art, who, stands[who], stands.fine) : []; });
  const painted = useAllBaked(stands ? [wallOf(stands), ...(sign ? [sign] : []), ...greats, ...stands.begins.map(plateOf)] : []);
  return <span ref={own} className="hs-door" data-paints={stands === undefined || !painted ? '' : undefined}><i className="hs-door-table" /><span className="hs-door-name" /></span>;
}

export function DoorWindow({ ahead: isAhead = false, ...door }: { you: string; foe: string; going?: boolean; ahead?: boolean }) {
  return isAhead ? <DoorAhead {...door} /> : <DoorStands {...door} />;
}

function DoorStands({ you, foe, going = false }: { you: string; foe: string; going?: boolean }) {
  const own = useRef<HTMLSpanElement>(null), shown = useRef<HTMLCanvasElement>(null), [wall, night] = useState<HTMLCanvasElement | null>(null), [alone, isAlone] = useState(false), stands = useStands(own, alone);
  useLayoutEffect(() => { if (stands === null) isAlone(true); }, [stands]);
  useEffect(() => {
    const table = own.current?.closest('.t-table');
    if (table && faceOf(own.current, 'you')) makeAhead(parseFloat(getComputedStyle(table).getPropertyValue('--t-strip')) || 40, { you: heroOf(you), foe: heroOf(foe) });
  }, [you, foe]);
  const [gone, leave] = useState(false), out = going || gone;
  useEffect(() => {
    if (going) leave(true);
    else if (own.current?.closest('.t-door')?.querySelector('[role=alert]')) leave(false); // no match came, and the door says so
  }, [going]);
  useEffect(() => { if (going) for (const voice of ['begin', 'set', 'setLight', 'deal']) ahead(voice); }, [going]); // on a slow page the first of them was not heard
  const got = useBaked(stands ? wallOf(stands) : null), stone = got?.on, cut = useRef(stands);
  cut.current = stands;
  useEffect(() => {
    const x = stone && shown.current?.getContext('2d'), at = cut.current;
    if (!x || !at) return;
    const [sheet, y] = sheetOf(1, 1); // the light on it is painted from this one, which is another when the wall is
    if (!y) return;
    byNight(y, stone, (at.you.y + at.you.h / 2) / at.H);
    Object.assign(x.canvas, { width: stone.width, height: stone.height });
    x.drawImage(sheet, 0, 0);
    night(sheet);
    own.current?.toggleAttribute('data-late', !isUnseen());
  }, [stone]);
  const sign = stands ? signOf(stands) : null, named = useBaked(sign), begins = stands ? beginsOf(own.current) : [];
  return (
    <span ref={own} className="hs-door" data-ready={got ? '' : undefined} data-arriving={!alone && (stands === undefined || got === undefined || named === undefined) ? 'unseen' : undefined} data-going={out ? '' : undefined} data-fits={stands?.fits ? '' : undefined}>
      <canvas ref={shown} className="hs-door-wall" aria-hidden />
      <i className="hs-door-table" />
      {alone && <span className="hs-door-alone">{['you', 'foe'].map((who) => <span key={who} className="t-seat"><span className="t-seat-face" /></span>)}</span>}
      {stands && <Window who="you" deck={you} wall={wall} stands={stands} box={own} going={out} />}
      {stands && <Window who="foe" deck={foe} wall={wall} stands={stands} box={own} going={out} />}
      {stands?.begins.map((size, i) => begins[i] && createPortal(<span className="hs-door-begins"><Lit job={plateOf(size)} /></span>, begins[i], String(i)))}
      <span className="hs-door-name">{sign && <Lit job={sign} />}</span>
    </span>
  );
}
