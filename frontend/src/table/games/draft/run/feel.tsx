/**
 * What is felt on the draft's own pages: cards that come down with a weight, scraps of paper and foil in the air, and the sound
 * of each at the moment it is seen. The pages say what happened; how it feels is said here, once.
 */
import { useEffect, useRef } from 'react';
import { unpack } from '../../../kit';
import { drawn } from '../../../magic';
import { Bits, burst, ring, scrap } from '../../../magic/bits';
import { say } from '../../../audio';
import type { PackCard } from './api';

export const still = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** Where a sound stands that is seen at `x` on the page. */
export const pan = (x: number): number => (x / innerWidth) * 1.1 - 0.55;

let sheet: { bits: Bits; el: HTMLCanvasElement } | null = null;
/** What flies over a page of the draft. */
export function Air() {
  const own = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const here = { bits: new Bits(own.current!), el: own.current! };
    sheet = here;
    return () => { if (sheet === here) sheet = null; };
  }, []);
  return <canvas ref={own} className="dr-air" aria-hidden />;
}

const EDGE: Readonly<Record<string, string>> = { W: '#ecd9a0', U: '#3b96d6', B: '#574a74', R: '#dd4c38', G: '#37935a' };
export const edgeOf = (card: PackCard | undefined): string => (card?.colors?.length === 1 ? EDGE[card.colors[0]] : card?.colors?.length ? '#d9a530' : '#98a5b5');

/** A card has come down here: a ring over the cloth and a little paper dust in its colour, `after` ms from now. */
export function comesDown(at: DOMRect, colour: string, after: number): void {
  say('laid', { after: after / 1000, pan: pan(at.left + at.width / 2) });
  if (!sheet) return;
  const home = sheet.el.getBoundingClientRect(), x = at.left + at.width / 2 - home.left, y = at.bottom - home.top, wide = Math.max(34, at.width * 0.7);
  sheet.bits.add([
    ring(x, y - 4, wide, '#fffdf0', after, 320),
    ...burst(scrap, { x, y: y - at.height * 0.3, dx: 0, dy: -1, wide: 1.5, n: 9, speed: 300, colours: ['#fffaf0', colour], after, size: 0.55, falls: 900, lives: 480 }),
  ]);
}

/** It says no where it lies. */
export function shakes(el: HTMLElement): void {
  if (still()) return;
  el.animate?.([{ translate: '0 0' }, { translate: '-7px 0', offset: 0.18 }, { translate: '6px 0', offset: 0.42 }, { translate: '-3px 0', offset: 0.7 }, { translate: '0 0' }], { duration: 300, easing: 'ease-out' });
}

/** Cards are gathered into a heap in the middle of where they lie, and the heap goes to somebody, who looks down at it: `ms` in all. */
export function goesTo(cards: readonly HTMLElement[], at: DOMRect, to: DOMRect, ms: number, who?: Element | null): Animation[] {
  const middle = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 }), heap = middle(at), goal = middle(to), gathered = 0.42;
  say('gather', { pan: 0 });
  say('slide', { after: (ms * gathered) / 1000, pan: pan(goal.x) });
  if (still()) return [];
  who?.animate([{ transform: 'none' }, { transform: 'translateY(5px) rotate(-2.5deg)' }, { transform: 'none' }], { duration: 620, delay: ms - 90, easing: 'ease-in-out' });
  return cards.map((el, i) => {
    const r = el.getBoundingClientRect(), { x, y } = middle(r), askew = ((i * 37) % 13) - 6;
    return el.animate([
      { transform: 'none', easing: 'cubic-bezier(.5,0,.6,1)' },
      { transform: `translate(${heap.x - x + i * 0.6}px, ${heap.y - y - i * 0.6}px) rotate(${askew}deg) scale(.9)`, offset: gathered, easing: 'cubic-bezier(.5,0,.5,1)' },
      { transform: `translate(${goal.x - x}px, ${goal.y - y}px) rotate(${askew / 3}deg) scale(${to.width / r.width})` },
    ], { duration: ms, fill: 'forwards' });
  });
}

/** What one has won comes to the front, whole and large, and stands there until `ms` are over; what comes then takes it from there. */
export function comesForward(card: HTMLElement, colour: string, ms: number): Animation | null {
  const r = card.getBoundingClientRect(), page = card.closest('.dr')!.getBoundingClientRect(), wide = Math.min(320, page.height * 0.46), up = 300;
  const x = page.left + page.width / 2 - r.left - r.width / 2, y = page.top + page.height * 0.46 - r.top - r.height / 2, k = wide / card.offsetWidth;
  say('prize', { after: up / 1000 - 0.04 });
  if (still()) return null;
  const home = sheet?.el.getBoundingClientRect();
  if (sheet && home) {
    const [cx, cy] = [page.left + page.width / 2 - home.left, page.top + page.height * 0.46 - home.top];
    sheet.bits.add([ring(cx, cy, wide * 1.15, '#ffe89a', up, 520), ...burst(scrap, { x: cx, y: cy, dx: 0, dy: -1, wide: 6.3, n: 34, speed: 620, colours: ['#ffe89a', '#f4bb2f', '#fffaf0', colour], after: up, size: 0.8, falls: 900, lives: 720 })]);
  }
  const there = `translate(${x}px, ${y}px) rotate(-2deg)`;
  return card.animate([
    { transform: 'none', zIndex: 50, easing: 'cubic-bezier(.3,.6,.3,1)' }, { transform: `${there} scale(${k * 1.06})`, zIndex: 50, offset: up / ms, easing: 'ease-out' },
    { transform: `${there} scale(${k})`, zIndex: 50, offset: (up + 130) / ms }, { transform: `translate(${x}px, ${y - 5}px) rotate(-1.2deg) scale(${k})`, zIndex: 50 },
  ], { duration: ms, fill: 'forwards' });
}

/** A light goes over these, one after another: it is about them. */
export function glances(cards: readonly HTMLElement[]): void {
  if (still()) return;
  cards.forEach((el, i) => el.animate?.([{ translate: '0 0', filter: 'none' }, { translate: '0 -7px', filter: 'brightness(1.3)', offset: 0.4 }, { translate: '0 0', filter: 'none' }], { duration: 340, delay: 60 + i * 26, easing: 'ease-out' }));
}

/** Paper is thrown from both sides of the table, `after` ms from now. */
export function cheers(after: number): void {
  if (still()) return;
  setTimeout(() => {
    if (!sheet) return;
    const { width, height } = sheet.el.getBoundingClientRect(), colours = ['#ffe89a', '#f4bb2f', '#d5402f', '#fffaf0', '#0f8a55', '#3b96d6'];
    sheet.bits.add([-1, 1].flatMap((side) => [0, 260, 620].flatMap((late) => burst(scrap, { x: side < 0 ? 0 : width, y: height * 0.9, dx: -side * 0.75, dy: -1, wide: 0.7, n: 26, speed: Math.hypot(width, height) * 0.92, colours, size: 0.95, after: late, falls: 760, lives: 1700 }))));
  }, after);
}

const FOIL = ['#ffe89a', '#f4bb2f', '#d5402f', '#fff6d0', '#e59a1e'];
/** Foil comes off a packet, at a place on the page. */
export function foil(x: number, y: number, n: number, way = 0): void {
  if (!sheet) return;
  const home = sheet.el.getBoundingClientRect();
  sheet.bits.add(burst(scrap, { x: x - home.left, y: y - home.top, dx: way, dy: -1, wide: 1.1, n, speed: 460, colours: FOIL, size: 0.7, falls: 1500, lives: 540 }));
}

/** The second of two quick taps was meant for what has gone, and not for what has come under the finger since: so long after a card has
 *  gone, or a page or a pack has come, nothing that lies there now is taken. */
export const DEAF_MS = 500;
/** Whether what `at` names has stood here for that long. */
export function useStands(at: string): () => boolean {
  const since = useRef({ at, from: performance.now() });
  if (since.current.at !== at) since.current = { at, from: performance.now() };
  return () => performance.now() - since.current.from > DEAF_MS;
}

export { useCovered } from '../../../../turning';

/** A slice of the pile is so wide, for its painting. */
export const SLICE = 160;
/** And a tile of the pack on a phone. */
export const TILE = 250;
/** The pictures of these cards, fetched and unpacked before they are turned up: at most `most` ms are waited for them. Then, before
 *  one of them can be taken, their paintings as they lie on the pile. On a phone (`tiles`) the paintings are what lies in the pack, and the cards come after. */
export function atHand(names: readonly string[], cards: Record<string, PackCard>, most: number, tiles = false): Promise<unknown> {
  const all = (of: 'face' | 'art', width: number) => Promise.all(names.flatMap((n) => (cards[n]?.[of] ? [unpack(drawn(cards[n][of]!), width)] : [])));
  const first = tiles ? all('art', TILE) : all('face', 320);
  void first.then(() => (tiles ? all('face', 320) : all('art', SLICE)));
  return Promise.race([first, new Promise((done) => { setTimeout(done, most); })]);
}
