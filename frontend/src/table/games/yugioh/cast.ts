/** The card one has read does its work itself: it goes from where it was held up to what it takes, or to the water its light or its flood
 *  comes out of, and is thrown on the pile from there (Passing.tsx). */
import { say } from '../../audio';
import { still } from '../../kit/motion';
import type { Table } from '../../useTable';
import type { Beat } from '../../types';
import { chips, dust, jolt, type Way } from './grit';
import { weatherOf, type Weather } from './weather';
import type { DuelBoard } from './types';

export interface Cast {
  key: string;
  id: string;
  /** What it takes. */
  on: string[];
  kind: Weather | null;
  /** How long the beat is, in ms. */
  ms: number;
}

/** The parts of its beat after which a card is there. `water`: it goes to the canal and works from there. `sinks`: it goes into the floor. */
const WAYS: Record<Weather | 'plain', { there: number; water?: true; sinks?: true; spins?: true }> = {
  plain: { there: 0.72 }, quake: { there: 0.86 }, ring: { there: 0.5 }, moon: { there: 0.5 }, storm: { there: 0.42, spins: true }, hole: { there: 0.36, sinks: true },
  mirror: { there: 0.4, water: true }, bolts: { there: 0.4, water: true }, swords: { there: 0.4, water: true }, flood: { there: 0.36, water: true, sinks: true },
};
/** Those whose own drawing is timed by the whole beat, with the card in it (Blow.tsx). */
const WITHIN: ReadonlySet<Weather> = new Set<Weather>(['quake', 'ring']);

type Works = Beat & { what?: string; card?: string; hits?: { on: string[] } };

/** The card that strikes now. */
export function castOf(board: DuelBoard, { beat, beats, beatMs, coming, lookingBack }: Pick<Table<DuelBoard>, 'beat' | 'beats' | 'beatMs' | 'coming' | 'lookingBack'>): Cast | null {
  const b = beat as Works | null;
  if (b?.what !== 'works' || !b.card || !b.hits || lookingBack) return null;
  return { key: `${coming?.n}.${beats.length}`, id: b.card, on: b.hits.on, kind: weatherOf(board.cards[b.card]?.name), ms: beatMs };
}

/** Whether a card of the chain has struck, and lies where it did. */
export const hasStruck = (beats: readonly Beat[], id: string): boolean => (beats as readonly Works[]).some((b) => b.what === 'works' && b.card === id && !!b.hits);

/** How long after its beat begins the weather of a card does, in ms: when the card is there. */
export const comesAfter = (kind: Weather, cast: boolean, ms: number): number => (cast && !WITHIN.has(kind) ? ms * WAYS[kind].there : 0);

interface Spot { x: number; y: number; w: number; h: number }
const middle = (r: { left: number; top: number; width: number; height: number }) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

/** Sends the card on its way. `holder` is what the frame or the chain draws it in, `face` the card itself, `from` where it was seen last;
 *  all from the corner of the window. `takes`: what it falls on; none for one that goes to `water`. */
export function send(holder: HTMLElement, face: HTMLElement, from: DOMRect, { kind, ms }: Cast, takes: DOMRect[], water: Spot, court: DOMRect) {
  const { there, water: wet, sinks, spins } = WAYS[kind ?? 'plain'], one = takes.length === 1 && !wet;
  holder.style.animation = 'none';
  holder.style.transition = 'none';
  for (const drifts of holder.getAnimations()) drifts.pause(); // the way it had while it was read (kit/drift.ts) ends here, and the throw begins
  holder.dataset.struck = '';
  face.getAnimations({ subtree: true }).forEach((a) => a.cancel());
  const mean = (way: (r: DOMRect) => number) => takes.reduce((sum, r) => sum + way(r), 0) / Math.max(1, takes.length), at = one ? middle(takes[0])
    : kind || takes.length > 2 ? { x: water.x, y: water.y } : { x: mean((r) => middle(r).x), y: mean((r) => middle(r).y) };
  const wide = one ? Math.min(from.width, takes[0].width * 0.86) : Math.min(from.width, water.w);
  // Its holder is moved and made smaller about its own middle, whatever has moved it there.
  const own = new DOMMatrix(getComputedStyle(holder).transform), box = middle(holder.getBoundingClientRect()), rest = face.getBoundingClientRect(), p = middle(rest), o = { x: box.x - own.m41, y: box.y - own.m42 };
  const as = (x: number, y: number, w: number): Keyframe => {
    const k = w / rest.width;
    return { translate: `${(x - o.x - k * (p.x - o.x)).toFixed(1)}px ${(y - o.y - k * (p.y - o.y)).toFixed(1)}px`, scale: k.toFixed(4) };
  };
  const start = middle(from), far = Math.hypot(at.x - start.x, at.y - start.y) || 1, back = Math.min(46, 16 + far * 0.08), [dx, dy] = [(at.x - start.x) / far, (at.y - start.y) / far], lean = dx < 0 ? -1 : 1;
  const goes: Keyframe[] = [
    { ...as(start.x, start.y, from.width), easing: 'cubic-bezier(.2, .7, .4, 1)' }, { ...as(start.x - dx * back, start.y - dy * back, from.width * 1.05), offset: there * 0.38, easing: 'cubic-bezier(.6, 0, .9, .55)' },
    { ...as(at.x, at.y, wide), offset: there, easing: 'ease-out' },
  ];
  const time = { duration: ms, fill: 'forwards' } as const, base = getComputedStyle(holder).translate;
  // What the page's own style moves it by stays as it is: the way is added to it.
  for (const f of goes) if (base !== 'none') f.translate = `calc(${base.split(' ')[0]} + ${String(f.translate).split(' ')[0]}) calc(${base.split(' ')[1] ?? '0px'} + ${String(f.translate).split(' ')[1]})`;
  if (still()) { // it is there at once
    Object.assign(holder.style, { translate: goes[2].translate, scale: goes[2].scale });
    holder.querySelector<HTMLElement>('.t-announce-words')?.style.setProperty('visibility', 'hidden');
    return;
  }
  holder.animate([...goes, { ...goes[2], offset: 1 }], time);
  face.animate([
    { rotate: '0deg', scale: '1 1', opacity: 1 }, { rotate: `${-7 * lean}deg`, offset: there * 0.38, easing: 'cubic-bezier(.6, 0, .9, .55)' }, { rotate: `${(spins ? 360 : 0) + 5 * lean}deg`, scale: '1 1', opacity: 1, offset: there, easing: sinks ? 'cubic-bezier(.5, 0, .9, .5)' : 'ease-out' },
    ...(sinks ? [{ rotate: `${5 * lean}deg`, scale: '.7 .16', opacity: 0, offset: Math.min(0.96, there + 0.2) }, { rotate: '0deg', scale: '.7 .16', opacity: 0 }]
      : [{ rotate: `${(spins ? 360 : 0) + 5 * lean}deg`, scale: '.94 .9', opacity: 1, offset: there + (1 - there) * 0.35 }, { rotate: `${(spins ? 360 : 0) + 5 * lean}deg`, scale: '1 1', opacity: 1 }]),
  ], time);
  holder.querySelector('.t-announce-words')?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, fill: 'forwards' });
  if (wet && !sinks) face.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1)', offset: there * 0.8 }, { filter: 'brightness(2.4)', offset: there }, { filter: 'brightness(1)' }], { duration: ms });
  say('flung', { after: (ms * there) / 1000 - 0.17 });
  const lands = () => {
    const x = at.x - court.left, y = at.y - court.top, hit: Way = [0, dy < 0 ? -1 : 1];
    if (kind === 'ring' || kind === 'moon') return;
    if (one) dust({ x, y, w: takes[0].width, h: takes[0].height }, kind ? 0.3 : 0.5);
    if (!kind && one) chips(x, y, hit, 0.3, ['#7d3479', '#f6eedd', '#a0539b', '#259c97']);
    if (one || sinks) jolt(hit, kind === 'hole' ? 3 : 6);
  };
  if (!kind) say('hit', { after: (ms * there) / 1000, gain: -4 });
  setTimeout(lands, ms * there);
}
