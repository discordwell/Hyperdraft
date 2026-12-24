/** What the next screen shows is fetched while this one is looked at, so that nothing is seen to arrive: the house's light and
 *  its people from the door, the paintings of the doors and of what is about to be turned up from the table. */
import { useEffect } from 'react';
import { pic, unpack } from '../../kit';
import type { Step } from '../../types';
import { bakedHall, bakedHouse } from './lamps';
import { PEOPLE_FILES } from './Face';
import { known, type Scp } from './types';

const asked = new Set<string>();
function fetchAhead(src: string) {
  if (asked.has(src)) return;
  asked.add(src);
  const img = new Image();
  img.src = src;
  img.decode?.().catch(() => undefined);
}

/** A painting as `Painting` will ask for it, at this width. */
export const paintingAhead = (art: string, width: number) => fetchAhead(pic(art, width * (window.devicePixelRatio >= 1.5 ? 2 : 1)));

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
      for (const { lamps, colour, shape } of [bakedHouse(phone), bakedHall(phone)]) [...lamps, colour, ...(shape ? [shape] : [])].forEach(fetchAhead);
      PEOPLE_FILES.forEach(fetchAhead);
      for (const [art, width] of FIRST) paintingAhead(art, width);
    }, 350); // after what this page needs itself
    return () => clearTimeout(timer);
  }, []);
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
    const board = steps[steps.length - 1]?.board;
    for (const card of Object.values(board?.cards ?? {})) if (known(card) && card.kind === 'door') paintingAhead(card.art, 700);
    for (const id of [...(board?.you.side === 'guards' ? board.you.hand : []), ...(board?.cells ?? []).map((c) => c.card)]) {
      const card = id === null ? undefined : board!.cards[id];
      if (known(card) && card.kind !== 'door') unpackAhead(card.art, laidWidth());
    }
  }, [steps]);
}
