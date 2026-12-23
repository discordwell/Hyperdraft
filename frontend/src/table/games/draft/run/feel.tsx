/**
 * What is felt on the draft's own pages: cards that come down with a weight, scraps of paper and foil in the air, and the sound
 * of each at the moment it is seen. The pages say what happened; how it feels is said here, once.
 */
import { useEffect, useRef, useState } from 'react';
import { isTurning } from '../../../../turning';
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

const FOIL = ['#ffe89a', '#f4bb2f', '#d5402f', '#fff6d0', '#e59a1e'];
/** Foil comes off a packet, at a place on the page. */
export function foil(x: number, y: number, n: number, way = 0): void {
  if (!sheet) return;
  const home = sheet.el.getBoundingClientRect();
  sheet.bits.add(burst(scrap, { x: x - home.left, y: y - home.top, dx: way, dy: -1, wide: 1.1, n, speed: 460, colours: FOIL, size: 0.7, falls: 1500, lives: 540 }));
}

/** Whether the page still lies under the picture of the one before. What is laid down or stamped as it opens waits until it can be seen. */
export function useCovered(): boolean {
  const [covered, set] = useState(isTurning);
  useEffect(() => {
    if (!covered) return;
    const timer = setInterval(() => { if (!isTurning()) set(false); }, 25);
    return () => clearInterval(timer);
  }, [covered]);
  return covered;
}

/** The pictures of these cards, fetched and unpacked before they are turned up: at most `most` ms are waited for them. */
export function atHand(names: readonly string[], cards: Record<string, PackCard>, most: number): Promise<unknown> {
  // The card as it lies in the pack (`MagicFace`, large), and its painting as it lies on the pile.
  const all = names.flatMap((n) => ([[drawn(cards[n]?.face), 320], [drawn(cards[n]?.art), 160]] as const)).flatMap(([art, width]) => (art ? [unpack(art, width)] : []));
  return Promise.race([Promise.all(all), new Promise((done) => { setTimeout(done, most); })]);
}
