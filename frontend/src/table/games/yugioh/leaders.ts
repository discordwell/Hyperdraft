/** Whoever leads each deck of the door: his painting, his outline, and his relief for the floor of the court. The relief is made of the other two by
 *  the browser (carve.ts) while one stands at the door, or in the match when somebody comes by its own address, and is kept while the page is open. */
import { useEffect, useState } from 'react';
import type { Order } from './carve.worker';
import DOOR from './door.json';
import { unpacked } from './paintings';
import { pic } from '../../kit/face';
import burn from './reliefs/figure-burn.webp';
import dragon from './reliefs/figure-dragon.webp';
import goat from './reliefs/figure-goat.webp';
import monarch from './reliefs/figure-monarch.webp';
import warrior from './reliefs/figure-warrior.webp';

export type Five = [name: string, art: number, attribute?: string][];
/** The five cards that make a deck, whoever leads it first. */
export const fiveOf = (deck: string): Five => (DOOR as unknown as Record<string, Five>)[deck] ?? [];
/** All of a painting that there is. */
export const address = (art: number) => pic(`ygo/${art}.jpg`, 640);
export const FIGURES: Record<string, string> = { warrior, goat, monarch, burn, dragon }, SIZE = 512;

const asked = new Map<string, Promise<ImageData | null>>(), there = new Map<string, ImageData>();

async function hewn(deck: string): Promise<ImageData | null> {
  const [him] = fiveOf(deck), figure = FIGURES[deck];
  if (!him || !figure || typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return null;
  const painting = address(him[1]);
  await unpacked(painting); // the page shows it first; the worker has it out of the browser's own keeping then
  return new Promise((done) => {
    const hand = new Worker(new URL('./carve.worker.ts', import.meta.url), { type: 'module' });
    const end = (out: ImageData | null) => {
      hand.terminate();
      done(out);
    };
    hand.onmessage = (e: MessageEvent<Uint8ClampedArray<ArrayBuffer> | null>) => end(e.data && new ImageData(e.data, SIZE, SIZE));
    hand.onerror = () => end(null);
    hand.postMessage({ deck, painting, figure, size: SIZE } satisfies Order);
  });
}

/** Asked for once; null when it could not be made, and then it is tried again by whoever asks next. */
export function relief(deck: string): Promise<ImageData | null> {
  const had = asked.get(deck);
  if (had) return had;
  const made = hewn(deck).catch(() => null).then((out) => {
    if (out) there.set(deck, out);
    else asked.delete(deck);
    return out;
  });
  asked.set(deck, made);
  return made;
}

/** The relief as soon as it stands; until then null. */
export function useRelief(deck: string): ImageData | null {
  const [, seen] = useState(0);
  useEffect(() => {
    let live = true;
    if (!there.has(deck)) void relief(deck).then((out) => live && out && seen((n) => n + 1));
    return () => { live = false; };
  }, [deck]);
  return there.get(deck) ?? null;
}
