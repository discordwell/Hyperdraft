/** What the next screen shows is fetched while this one is looked at, so that nothing is seen to arrive: the house's light and
 *  its people from the door, the paintings of the doors and of what is about to be turned up from the table. */
import { useEffect } from 'react';
import { pic, unpack } from '../../kit';
import type { Step } from '../../types';
import { bakedHall, bakedHouse } from './lamps';
import { frontFiles, frontOf } from './DoorPainting';
import { LARGE, PEOPLE_FILES, SMALL } from './Face';
import decks from './decks.json';
import { known, type Scp } from './types';

const asked = new Set<string>(), fetched = new Map<string, Promise<unknown>>();
/** `later`: what else is on its way goes first. */
export function fetchAhead(src: string, later = false): Promise<unknown> {
  const img = fetched.has(src) ? null : new Image();
  if (img) {
    if (later) img.fetchPriority = 'low';
    img.src = src;
    fetched.set(src, img.decode?.().catch(() => undefined) ?? Promise.resolve());
  }
  return fetched.get(src)!;
}

/** A painting as `Painting` will ask for it, at this width. */
export const paintingAhead = (art: string, width: number) => void fetchAhead(pic(art, width * (window.devicePixelRatio >= 1.5 ? 2 : 1)));

/** How wide what lies in a cell is painted. */
export const laidWidth = () => (window.innerWidth < 700 ? 240 : 270);
const unpacked = new Set<string>();
function unpackAhead(art: string, width: number) {
  const own = pic(art, width);
  if (unpacked.has(own)) return;
  unpacked.add(own);
  void unpack(art, width);
}

export const FRONT_ROOM = 'scp/core/red-team-the-veil.png';
/** The paintings of the two first pages (`Screens.tsx`) and of the office. */
const FIRST: [string, number][] = [['scp/core/the-concrete-saint.png', 320], ['scp/szb/szb-answer-box-anomaly.png', 320], ['scp/core/containment-door-zero.png', 640], [FRONT_ROOM, 270], [FRONT_ROOM, 700]];

/** Everything a match begins with. */
export function useHouseAhead() {
  useEffect(() => {
    const timer = setTimeout(() => {
      const phone = window.innerWidth < 700;
      const house = bakedHouse(phone), hall = bakedHall(phone);
      void fetchAhead(house.colour); // the curtain opens on it
      PEOPLE_FILES.forEach((src) => void fetchAhead(src));
      for (const src of [...house.lamps, hall.colour, ...hall.lamps, house.shape]) if (src) void fetchAhead(src, true);
      for (const [art, width] of FIRST) paintingAhead(art, width);
    }, 350); // after what this page needs itself
    return () => clearTimeout(timer);
  }, []);
}

const wanted: [art: string, width: number][] = [], NEXT_TO = 6; // at once: on a line with a delay one after the other takes seconds
let going = 0;
function fetchNext() {
  while (going < NEXT_TO && wanted.length) {
    const next = wanted.sort((a, b) => a[1] - b[1]).shift()!;
    going += 1;
    void unpack(...next).then(() => { going -= 1; fetchNext(); });
  }
}
/** Every painting of a deck, small ones first: a card that was drawn, lifted or played for the first time was a blank sheet for half a second (critic-14a, 2026-12-24). */
export function deckAhead(id: string, widths: readonly number[] = [SMALL, LARGE]) {
  for (const width of widths) {
    if (asked.has(`${id} ${width}`)) continue;
    asked.add(`${id} ${width}`);
    for (const name of (decks as Record<string, string[]>)[id] ?? []) wanted.push([`scp/${name}.png`, width]);
  }
  fetchNext();
}

/** The doors that are known, the great paintings of what is about to be turned up, and what you may lay: no curtain opens on nothing. */
export function usePaintings(steps: readonly Step<Scp>[]) {
  useEffect(() => {
    for (const { beats, board } of steps.slice(-40)) {
      for (const raw of beats as unknown as { what: string; card?: string | null }[]) {
        const card = raw.card ? board.cards[raw.card] : undefined;
        if (known(card) && (raw.what === 'open' || raw.what === 'lock')) fetchAhead(pic(card.art, 1280));
      }
    }
    for (const { by, source, board: { cards } } of steps.slice(-12)) { // what they are about to hold up does not wait for the rest of its deck
      const card = by === 'foe' && source ? cards[source] : undefined;
      if (known(card)) for (const width of [SMALL, LARGE]) unpackAhead(card.art, width);
    }
    const board = steps[steps.length - 1]?.board;
    for (const card of Object.values(board?.cards ?? {})) if (known(card) && card.kind === 'door') { const front = frontOf(card); if (front) frontFiles(front).forEach((src) => void fetchAhead(src)); else paintingAhead(card.art, 700); }
    for (const id of [...(board?.you.side === 'guards' ? board.you.hand : []), ...(board?.cells ?? []).map((c) => c.card)]) {
      const card = id === null ? undefined : board!.cards[id];
      if (known(card) && card.kind !== 'door') unpackAhead(card.art, laidWidth());
    }
  }, [steps]);
}
