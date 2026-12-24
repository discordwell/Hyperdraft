/** The card one has read does its work itself: it goes from where it was held up to what it takes, or to the water its light or its flood
 *  comes out of, sinks into that, and is thrown on the pile out of it (Passing.tsx). */
import { say } from '../../audio';
import { still } from '../../kit/motion';
import type { Table } from '../../useTable';
import type { Beat } from '../../types';
import { lightOf } from './element';
import { chips, dust, jolt, streak, type Way } from './grit';
import { isHeld } from './held';
import { weatherOf, type Weather } from './weather';
import { great } from './towers';
import type { DuelBoard } from './types';

export interface Cast {
  key: string;
  id: string;
  /** What it takes. */
  on: string[];
  kind: Weather | null;
  /** It is held up, and goes from there; else it lies on the court, and works from there. */
  held: boolean;
  /** How long the beat is, in ms; and how long what it takes turns over after that, before it goes. */
  ms: number;
  shown: number;
  /** Of what light it is, where that is told: one that costs a tribute strikes in its own. */
  light?: string;
}

/** The parts of its beat after which a card is there. `water`: it goes to the canal and works from there. `falls`: it goes into the floor as it comes, and does not lie there first. */
const WAYS: Record<Weather | 'plain', { there: number; water?: true; falls?: true; spins?: true }> = {
  plain: { there: 0.72 }, quake: { there: 0.86 }, ring: { there: 0.5 }, moon: { there: 0.5 }, storm: { there: 0.42, spins: true }, hole: { there: 0.36, falls: true },
  mirror: { there: 0.4, water: true }, bolts: { there: 0.4, water: true }, swords: { there: 0.4, water: true }, flood: { there: 0.36, water: true, falls: true },
};
/** How long it lies on what it has struck, and how long it takes to be gone in it, in ms: its weather is what one looks at then. */
const LIES = 60, SINKS = 190, SINK = 'cubic-bezier(.5, 0, .9, .5)';
/** Those whose own drawing is timed by the whole beat, with the card in it (Blow.tsx). */
const WITHIN: ReadonlySet<Weather> = new Set<Weather>(['quake', 'ring']);

type Works = Beat & { what?: string; card?: string; hits?: { on: string[]; shown: number } };

/** The card that strikes now. */
export function castOf(board: DuelBoard, { beat, beats, beatMs, coming, lookingBack }: Pick<Table<DuelBoard>, 'beat' | 'beats' | 'beatMs' | 'coming' | 'lookingBack'>): Cast | null {
  const b = beat as Works | null;
  if (b?.what !== 'works' || !b.card || !b.hits || lookingBack) return null;
  const card = board.cards[b.card], link = board.chain.find((l) => l.card === b.card);
  return { key: `${coming?.n}.${beats.length}`, id: b.card, on: b.hits.on, kind: weatherOf(card?.name), held: !!link && isHeld(card, link.by, board), ms: beatMs, shown: b.hits.shown * beatMs, light: great(card) ? lightOf(card) : undefined };
}

/** Whether a card of the chain has struck, and lies where it did. */
export const hasStruck = (beats: readonly Beat[], id: string): boolean => (beats as readonly Works[]).some((b) => b.what === 'works' && b.card === id && !!b.hits);

/** How long after its beat begins the weather of a card does, in ms: when the card is there. */
export const comesAfter = (kind: Weather, cast: boolean, ms: number): number => (cast && !WITHIN.has(kind) ? ms * WAYS[kind].there : 0);

/** The same for any card, with a weather of its own or without. */
export const strikesAfter = ({ kind, ms }: Cast): number => ms * (kind && WITHIN.has(kind) ? 0.86 : WAYS[kind ?? 'plain'].there);

interface Spot { x: number; y: number; w: number; h: number }
const middle = (r: { left: number; top: number; width: number; height: number }) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

const LIT = '#ffe9a8';
/** One that lies on the court gathers itself, comes up out of its hollow and strikes down there; what it takes is reached by its light, unless its weather does that. */
export function worksHere(block: HTMLElement | null, { kind, ms, light: own = LIT }: Cast, takes: DOMRect[], court: DOMRect) {
  const { there, water } = WAYS[kind ?? 'plain'], body = block?.querySelector<HTMLElement>('.yg-body'), top = block?.querySelector<HTMLElement>('.yg-top'), at = body?.getBoundingClientRect(), strikes = ms * there;
  if (!body || !top || !at?.width) return;
  const aimed = !water && takes.length > 0 && kind !== 'hole';
  if (!kind) say('hit', { after: strikes / 1000, gain: -4 });
  if (still() || typeof body.animate !== 'function') return;
  const light = document.createElement('i');
  light.className = 'yg-white yg-light';
  light.style.opacity = '0'; // as a copy has it that is made while it works
  top.append(light);
  body.animate([
    { translate: '0 0', scale: '1', easing: 'cubic-bezier(.3, 0, .3, 1)' }, { translate: `0 ${-at.height * 0.22}px`, scale: '1.16', offset: there * 0.7, easing: 'cubic-bezier(.6, 0, .9, .5)' },
    { translate: `0 ${at.height * 0.03}px`, scale: '.96', offset: there, easing: 'ease-out' }, { translate: '0 0', scale: '1' },
  ], { duration: ms });
  const goes = light.animate([{ opacity: 0 }, { opacity: 0.35, offset: there * 0.7 }, { opacity: 0.95, offset: there }, { opacity: 0 }], { duration: ms });
  goes.onfinish = goes.oncancel = () => light.remove();
  if (!aimed) return;
  say('flung', { after: Math.max(0, strikes / 1000 - 0.17) });
  const spot = (r: DOMRect) => ({ x: r.left + r.width / 2 - court.left, y: r.top + r.height / 2 - court.top }), from = spot(at), leaves = strikes * 0.45;
  setTimeout(() => takes.forEach((r) => streak(from, spot(r), own, strikes - leaves, own === LIT ? 0.7 : 1)), leaves);
  setTimeout(() => {
    for (const r of takes) {
      const { x, y } = spot(r);
      if (kind === 'ring' || kind === 'moon') continue;
      dust({ x, y, w: r.width, h: r.height }, kind ? 0.3 : 0.5);
      if (!kind) chips(x, y, [0, y < from.y ? -1 : 1], 0.3, ['#fffdf2', '#ffdc76', '#ffc24a']);
    }
    jolt([0, spot(takes[0]).y < from.y ? -1 : 1], 6);
  }, strikes);
}

/** Sends the card on its way. `holder` is what the frame or the chain draws it in, `face` the card itself, `from` where it was seen last;
 *  all from the corner of the window. `takes`: what it falls on; none for one that goes to `water`. */
export function send(holder: HTMLElement, face: HTMLElement, from: DOMRect, { kind, ms }: Cast, takes: DOMRect[], water: Spot, court: DOMRect) {
  const { there, water: wet, falls, spins } = WAYS[kind ?? 'plain'], one = takes.length === 1 && !wet;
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
  const left = 1 - there, rests = falls ? there : there + Math.min(left * 0.3, LIES / ms), gone = falls ? Math.min(0.96, there + 0.2) : Math.min(1 - left * 0.1, rests + SINKS / ms);
  const small = () => as(at.x, at.y, wide * (one ? 0.5 : 0.7)), flat = one ? '1 .88' : '1 .23'; // into who stands there, or into the floor
  const goes: Keyframe[] = [
    { ...as(start.x, start.y, from.width), easing: 'cubic-bezier(.2, .7, .4, 1)' }, { ...as(start.x - dx * back, start.y - dy * back, from.width * 1.05), offset: there * 0.38, easing: 'cubic-bezier(.6, 0, .9, .55)' },
    { ...as(at.x, at.y, wide), offset: there }, { ...as(at.x, at.y, wide), offset: rests, easing: SINK }, { ...small(), offset: gone }, small(),
  ];
  const time = { duration: ms, fill: 'forwards' } as const, base = getComputedStyle(holder).translate;
  // What the page's own style moves it by stays as it is: the way is added to it.
  for (const f of goes) if (base !== 'none') f.translate = `calc(${base.split(' ')[0]} + ${String(f.translate).split(' ')[0]}) calc(${base.split(' ')[1] ?? '0px'} + ${String(f.translate).split(' ')[1]})`;
  if (still()) { // it is there at once
    Object.assign(holder.style, { translate: goes[2].translate, scale: goes[2].scale });
    holder.querySelector<HTMLElement>('.t-announce-words')?.style.setProperty('visibility', 'hidden');
    return;
  }
  holder.animate(goes, time);
  const lies = `${(spins ? 360 : 0) + 5 * lean}deg`;
  face.animate([
    { rotate: '0deg', scale: '1 1', opacity: 1 }, { rotate: `${-7 * lean}deg`, offset: there * 0.38, easing: 'cubic-bezier(.6, 0, .9, .55)' }, { rotate: lies, scale: '1 1', opacity: 1, offset: there, easing: 'ease-out' },
    { rotate: lies, scale: falls ? '1 1' : '.94 .9', opacity: 1, offset: rests, easing: SINK }, { rotate: lies, scale: flat, opacity: 0, offset: gone }, { rotate: '0deg', scale: flat, opacity: 0 },
  ], time);
  holder.querySelector('.t-announce-words')?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 90, fill: 'forwards' });
  if (wet && !falls) face.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1)', offset: there * 0.8 }, { filter: 'brightness(2.4)', offset: there }, { filter: 'brightness(1)' }], { duration: ms });
  say('flung', { after: (ms * there) / 1000 - 0.17 });
  const lands = () => {
    const x = at.x - court.left, y = at.y - court.top, hit: Way = [0, dy < 0 ? -1 : 1];
    if (kind === 'ring' || kind === 'moon') return;
    if (one) dust({ x, y, w: takes[0].width, h: takes[0].height }, kind ? 0.3 : 0.5);
    if (!kind && one) chips(x, y, hit, 0.3, ['#7d3479', '#f6eedd', '#a0539b', '#259c97']);
    if (one || falls) jolt(hit, kind === 'hole' ? 3 : 6);
  };
  if (!kind) say('hit', { after: (ms * there) / 1000, gain: -4 });
  setTimeout(lands, ms * there);
}
