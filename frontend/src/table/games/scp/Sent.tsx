/** The other side's turn: what `sent-ways.ts` found on its way is drawn here, from the office's window to where it is meant, and what comes out of the water in `Water.tsx`. */
import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { curtainOf } from './curtain';
import { Back } from './Face';
import { POWER } from './lamps';
import { box, slotOf, unit, type Rect, type Site } from './plan';
import { along, outOf, sentOf, until, type From, type Point, type Sent } from './sent-ways';
import { HOUSE, shake } from './tempo';
import type { Scp } from './types';
import { useRounds } from './useRounds';
import { Surfaces, surfacing } from './Water';

export interface Flight {
  key: number;
  from: From;
  sent: Sent[];
  /** How long until it is there; 0 for whoever wants no movement. */
  ms: number;
  at: number;
  before: Scp;
  /** The cell the heat runs out of, and how many before it did (`beat`); else it comes from the office. */
  out: number;
  nth: number;
  /** The card was held up over the others already (`Office`). */
  raised: boolean;
}
/** What of theirs is there at once, and does not wait for what is on its way (`late`): what they pay, a card that has left the office. */
export const lateFor = (flight: Flight | null, what: 'coin' | 'draw'): number | undefined => (flight?.sent.some((one) => one.what === what) ? undefined : 1);
/** So long a card has to be announced for it to be taken up first. */
export const RAISES_MS = 120;
/** What is set moving now is first seen to move in the next picture. */
const FRAME_MS = 16;

/** What the guards have just sent, and the house as it is until that is there. */
export function useSent(board: Scp): { seen: Scp; flight: Flight | null } {
  const { table: { step, beat, coming, standsMs, lookingBack }, lands } = usePlay<Scp>(), [, look] = useReducer((n: number) => n + 1, 0);
  const was = useRef({ board, step }), flight = useRef<Flight | null>(null), up = useRef(false), keys = useRef(0);
  if (was.current.board !== board) {
    const { board: before, step: last } = was.current, own = coming ?? step;
    const follows = !lookingBack && !!last && !!own && !!step && (step === last || step.n === last.n + 1);
    const out = Number(beat?.out ?? 0), from: From = out ? 'cell' : board.foe.side === 'guards' ? 'office' : 'water', sent = follows && (beat ? !!beat.sent : outOf(own) !== null) ? sentOf(before, board) : [];
    const ms = still() ? 0 : lands ?? 0;
    flight.current = sent.length ? { key: ++keys.current, from, sent, ms, at: performance.now(), before, out, nth: Number(beat?.nth ?? 0), raised: up.current } : null;
    was.current = { board, step };
  }
  up.current = !!coming && standsMs > RAISES_MS;
  const own = flight.current, left = own?.ms ? own.ms + FRAME_MS - (performance.now() - own.at) : 0, flies = left > 1;
  useEffect(() => {
    if (!own || !own.ms) return;
    const timer = setTimeout(look, own.ms + FRAME_MS - (performance.now() - own.at));
    return () => clearTimeout(timer);
  }, [own]);
  return { seen: useMemo(() => (own && flies ? until(own.before, board, own.sent) : board), [board, flies, own]), flight: own };
}

const LASTS_MS = 520;
/** What is on its way, and what it leaves as it comes to rest. */
export function Sends({ s, flight }: { s: Site; flight: Flight | null }) {
  const [all, setAll] = useState<Flight[]>([]);
  useLayoutEffect(() => {
    if (!flight) return;
    (flight.from === 'water' ? surfacing : sounds)(flight, s);
    if (!flight.ms) return;
    setAll((now) => [...now.slice(-2), flight]);
    setTimeout(() => setAll((now) => now.filter((f) => f !== flight)), flight.ms + LASTS_MS);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flight]);
  return <>{all.flatMap((f) => f.sent.map((sent, i) => (f.from === 'water' ? <Surfaces key={`${f.key} ${i}`} s={s} sent={sent} flight={f} /> : <Way key={`${f.key} ${i}`} s={s} sent={sent} flight={f} />)))}</>;
}

const middle = ([x0, , x1]: Rect) => (x0 + x1) / 2;
/** When each of them touches, in parts of the way. */
const FALLS = 0.7, DROPS = 0.56;

function sounds({ sent, ms, nth }: Flight, s: Site) {
  const pitch = nth * 2; // a tone higher each time
  for (const one of sent) {
    const pan = 'place' in one ? (middle(s.house.places[one.place]) / s.house.size[0] - 0.5) * 0.8 : -0.4, there = ms / 1000;
    if (one.what === 'card' || one.what === 'door') say('play', { pan: -0.4, gain: -2, picture: true });
    if (one.what === 'card') say('curtain', { after: there * FALLS, pan });
    if (one.what === 'door') say('door-set', { after: there, pan });
    if (one.what === 'heat' && ms) say('fuse', { pan: pan / 2 - 0.2, pitch, picture: true });
    if (one.what === 'heat') say('heat', { after: there, pan, pitch });
    if (one.what === 'draw') say('draw', { pan: -0.1 });
    if (one.what === 'coin') say('coin', { after: there * 0.8, pan: -0.5, gain: Math.min(4, one.n - 2) });
  }
}

/** Where the last card of the office's hand lies, or the one that is about to: the row is centred, and grows on both sides. */
function lastCard(house: HTMLElement, s: Site): [x: number, y: number] {
  const row = [...house.querySelectorAll<HTMLElement>('.scp-office-card')].map((el) => el.getBoundingClientRect()), at = house.getBoundingClientRect(), [x0, , x1, y1] = s.house.places[0];
  const last = row[row.length - 1], by = row.length > 1 ? last.left - row[row.length - 2].left : (last?.width ?? 0) * 0.7;
  return last ? [(last.left + last.width / 2 + by / 2 - at.left) / s.u, (last.top + last.height / 2 - at.top) / s.u] : [(x0 + x1) / 2, y1 - (s.phone ? 26 : 43)];
}

const CARD: Rect = [-25, -35, 25, 35];
/** Behind the card on its way: what the eye still sees of it. */
const TRAIL = [1, 0.4, 0.18];
const MONEY = { desk: [60, 60], phone: [17, 20] } as const;

function Way({ s, sent, flight: { ms, raised, out } }: { s: Site; sent: Sent; flight: Flight }) {
  const own = useRef<HTMLDivElement>(null), { house, phone } = s, office = house.places[0];
  const place = 'place' in sent ? house.places[sent.place] : office, slot = sent.what === 'door' ? slotOf(s, sent.place, sent.i) : place;
  // The heat runs along the floor, on a phone down or up past the floors: out of the office's side, or out of the middle of a cell.
  const starts = phone ? (out ? (house.places[out][1] + house.places[out][3]) / 2 : office[3]) : out ? middle(house.places[out]) : office[2], ends = phone ? (place[1] + place[3]) / 2 : middle(place), back = ends < starts;
  useLayoutEffect(() => {
    const all = own.current!, plan = all.closest<HTMLElement>('.scp-house');
    if (!plan || typeof all.animate !== 'function') return;
    const part = (name: string) => [...all.querySelectorAll<HTMLElement>(`[data-is=${name}]`)];
    const fly = (el: HTMLElement, way: Point[], options: KeyframeAnimationOptions) => el.animate(way.map(([x, y, size, turn]) => ({ transform: `translate(${(x * s.u).toFixed(1)}px, ${(y * s.u).toFixed(1)}px) rotate(${turn.toFixed(1)}deg) scale(${size.toFixed(3)})` })), { fill: 'both', ...options });
    const shown = (el: HTMLElement, i: number, duration: number) => el.animate([{ opacity: TRAIL[i] }, { opacity: TRAIL[i], offset: 0.999 }, { opacity: 0 }], { duration, fill: 'both' });
    const [fx, fy] = lastCard(plan, s), k = phone ? 0.64 : 1, up: Point = [fx, fy - 30 * k, 1.3 * k, -4], corridor = 156;
    const start: Point[] = raised ? [up] : [[fx, fy, k, 0], up];
    const x = middle(sent.what === 'door' ? slot : place), y = (place[1] + place[3]) / 2;
    if (sent.what === 'card' || sent.what === 'door') {
      const ends = ms * (sent.what === 'card' ? 0.8 : DROPS);
      const way: Point[] = sent.what === 'card'
        ? phone ? [...start, [x + 60, office[3] + 4, 0.95, 5], [x, y, 0.95, 0]] : [...start, [office[2] - 20, corridor + 14, 1.5, 6], [x - 70, corridor, 1.55, 3], [x, y, 2.1, 0]]
        : phone ? [...start, [office[0] + 10, y - (place[1] - office[1]) + 6, 0.9, -8], [x, office[1] + 20, 0.8, 0]] : [...start, [office[2] - 20, corridor + 14, 1.5, 6], [x, corridor, 1.5, 0]];
      const flown = along(way);
      part('card').forEach((el, i) => {
        fly(el, flown, { duration: ends, delay: i * 17 });
        shown(el, i, sent.what === 'card' && !i ? ms : ends);
      });
    }
    if (sent.what === 'card') {
      const [cloth] = part('cloth') as HTMLCanvasElement[], w = 270, h = Math.round((w * (place[3] - place[1])) / (place[2] - place[0]));
      Object.assign(cloth, { width: w, height: h });
      cloth.getContext('2d')?.drawImage(curtainOf(w, h, POWER[0], 9.35, sent.place), 0, 0); // the one the light hangs there (`houseLights`)
      cloth.animate([
        { transform: 'translateY(-101%)', easing: 'cubic-bezier(.5, 0, .85, .6)' }, { transform: 'none', offset: 0.5 }, { transform: 'scaleY(1.035)', offset: 0.68, easing: 'ease-in-out' }, { transform: 'none' },
      ], { duration: ms * (1 - FALLS) * 2, delay: ms * FALLS, fill: 'both' });
      cloth.animate({ opacity: [1, 0] }, { duration: 240, delay: ms + 220, fill: 'forwards' });
    }
    if (sent.what === 'door') {
      const [slab] = part('slab'), falls = ms * (1 - DROPS), from = (phone ? office[1] + 20 - 25 : corridor) - slot[1], at = (n: number) => `translateY(${(n * s.u).toFixed(1)}px)`;
      slab.animate([
        { transform: `${at(from)} scale(${phone ? '1, .3' : '.3, 1.5'})`, easing: 'cubic-bezier(.45, 0, .9, .55)' }, { transform: `${at(from + (slot[1] - office[1]) * 0.12)} scale(1, 1.04)`, offset: 0.3, easing: 'cubic-bezier(.55, .1, 1, .7)' }, { transform: 'none' },
      ], { duration: falls, delay: ms * DROPS, fill: 'backwards' });
      slab.animate([{ opacity: 0 }, { opacity: 1, offset: 0.01 }, { opacity: 1 }], { duration: falls, delay: ms * DROPS, fill: 'both' });
      for (const half of part('half')) half.animate([{ transform: 'none' }, { transform: phone ? 'scaleY(0)' : 'scaleX(0)' }], { duration: 190, delay: ms + 110, easing: 'cubic-bezier(.5, 0, .3, 1)', fill: 'both' });
      for (const dust of part('dust')) dust.animate([{ opacity: 0, transform: 'scale(.3)' }, { opacity: 0.9, transform: 'scale(.6)', offset: 0.02 }, { opacity: 0, transform: 'scale(1.5) translateY(-14%)' }], { duration: 400, delay: ms, easing: 'ease-out', fill: 'both' });
      shake(all, phone ? 0.35 : 0.6, ms, HOUSE);
    }
    if (sent.what === 'heat') {
      const [line] = part('line'), [head] = part('head'), runs = { duration: ms, easing: 'cubic-bezier(.45, .1, .75, .75)', fill: 'both' } as const;
      line.animate([{ transform: phone ? 'scaleY(0)' : 'scaleX(0)' }, { transform: 'none' }], runs);
      line.animate({ opacity: [1, 0] }, { duration: 260, delay: ms, fill: 'both', easing: 'ease-out' });
      const to = `translate${phone ? 'Y' : 'X'}(${(ends - starts) * s.u}px)`;
      head.animate([{ transform: 'none', opacity: 0 }, { opacity: 1, offset: 0.15 }, { transform: to, opacity: 1 }], runs);
      head.animate([{ opacity: 1, transform: to }, { opacity: 0, transform: `${to} scale(2.6)` }], { duration: 200, delay: ms, fill: 'forwards' });
    }
    if (sent.what === 'draw') {
      const from: Point[] = phone ? [[fx + 40, -40, 0.7, 14]] : [[middle(house.deck!), 78, 1.2, 0], [middle(house.deck!) - 60, corridor, 1.4, -8], [office[2] + 30, corridor + 6, 1.4, -6]];
      const flown = along([...from, [fx, fy, k, 0]]);
      part('card').forEach((el, i) => {
        fly(el, flown, { duration: ms, delay: i * 17 });
        shown(el, i, ms);
      });
    }
    if (sent.what === 'coin') {
      const [mx, my] = MONEY[phone ? 'phone' : 'desk'], out = middle(office) - (phone ? 60 : 40), window = office[1] + (phone ? 24 : 70);
      part('coin').forEach((el, i) => {
        const flown = along([[out + i * 14, window, 0.6, 0], [out - (phone ? 20 : 30) + i * 10, office[1] - (phone ? 26 : 40) - i * 8, 1.15, 120], [mx, my, 0.8, 300]]);
        const goes = { duration: ms * 0.76, delay: ms * 0.12 * i };
        fly(el, flown, goes);
        el.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.97 }, { opacity: 0 }], { ...goes, fill: 'both' });
      });
    }
    // Once, as it sets out.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div ref={own} className="scp-sent" data-what={sent.what} aria-hidden>
      {(sent.what === 'card' || sent.what === 'door' || sent.what === 'draw') && TRAIL.map((_, i) => <span key={i} data-is="card" className="scp-sent-card" style={{ ...box(CARD), zIndex: 3 - i }}><Back side="guards" /></span>)}
      {sent.what === 'card' && <span className="scp-sent-cell" style={box(place)}><canvas data-is="cloth" /></span>}
      {sent.what === 'door' && <>
        <span data-is="slab" className="scp-sent-slab" style={box(slot)}><i data-is="half" /><i data-is="half" /></span>
        {[[slot[0], slot[3]], [slot[2], slot[3]]].map(([dx, dy], i) => <i key={i} data-is="dust" className="scp-sent-dust" style={box(phone ? [dx - 30, dy - 26, dx + 30, dy + 18] : [dx - 74, dy - 56, dx + 74, dy + 34])} />)}
      </>}
      {sent.what === 'heat' && <>
        <i data-is="line" className="scp-sent-line" data-back={back ? '' : undefined} style={box(phone ? [office[0] - 6, Math.min(starts, ends), office[0] + 2, Math.max(starts, ends)] : [Math.min(starts, ends), office[3] - 5, Math.max(starts, ends), office[3] + 5])} />
        <i data-is="head" className="scp-sent-head" style={box(phone ? [office[0] - 16, starts - 14, office[0] + 12, starts + 14] : [starts - 30, office[3] - 30, starts + 30, office[3] + 30])} />
      </>}
      {sent.what === 'coin' && Array.from({ length: Math.min(3, sent.n) }, (_, i) => <i key={i} data-is="coin" className="scp-sent-coin" style={{ ...box(phone ? [-6, -6, 6, 6] : [-15, -15, 15, 15]), '--b': unit(phone ? 1.4 : 3) } as CSSProperties} />)}
    </div>
  );
}

/** The guards' cards are gone through, one after the other. */
export function useConfers(fan: RefObject<HTMLElement>, on: boolean) {
  useRounds(on, (nth, next, heard) => {
    const cards = [...fan.current?.children ?? []] as HTMLElement[], apart = Math.min(55, 260 / Math.max(1, cards.length));
    cards.forEach((el, i) => el.animate?.([{ translate: '0 0' }, { translate: '0 -22%', rotate: `${i % 2 ? 3 : -3}deg`, offset: 0.4 }, { translate: '0 0' }], { duration: Math.min(300, next * 0.5), delay: i * apart, easing: 'ease-in-out' }));
    fan.current?.parentElement?.animate?.([{ filter: 'none' }, { filter: 'brightness(1.3)', offset: 0.35 }, { filter: 'none' }], { duration: next * 0.95, easing: 'ease-in-out' });
    if (heard) say('confers', { pan: -0.4, gain: nth });
  });
}
