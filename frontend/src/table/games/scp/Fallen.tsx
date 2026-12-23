/** How a match ends in the house. The guards have won: from the office on one lamp after the other goes out, a door falls over every ladder, and
 *  there is red light over the water in which the crew goes under. From their own chair it is the last round of the night: from the far cell home to
 *  the office, bars before each monster and a light on it, and the office stays lit. The thieves have won: what that is from the office (`Robbed`). */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { box, type Rect, type Site } from './plan';
import { HOUSE, shake } from './tempo';
import type { Step } from '../../types';
import { sideOf, type Scp } from './types';

/** ms until the office goes dark (what was locked up last has gone to its window by then), from one place to the next, and from its lamp to its door. */
const OUT = { first: 340, next: 130, falls: 70, down: 150 } as const;
const darkAt = (place: number) => OUT.first + place * OUT.next;
const doorAt = (place: number) => darkAt(place) + OUT.falls + OUT.down;
/** The last of the lamps is out. */
export const DARK_MS = darkAt(5);

/** Whether the house itself is dark by now: its walls go when the places have gone. */
export function useDark(fallen: boolean): boolean {
  const [dark, setDark] = useState(fallen);
  useEffect(() => {
    if (!fallen) return setDark(false);
    const timer = setTimeout(() => setDark(true), still() ? 0 : DARK_MS - 160);
    return () => clearTimeout(timer);
  }, [fallen]);
  return fallen && dark;
}

/** `kept`: the places behind whose curtain a monster still is, where the guards themselves look on; null for the thieves. */
export function Fallen({ s, kept }: { s: Site; kept: readonly boolean[] | null }) {
  const own = useRef<HTMLDivElement>(null), { house, phone } = s, [W] = house.size;
  const nth = (place: number) => (kept ? 4 - place : place);
  useLayoutEffect(() => {
    const calm = still();
    house.places.forEach((r, p) => {
      const pan = ((r[0] + r[2]) / 2 / W - 0.5) * 0.8, n = nth(p), last = n === 4, goes = kept ? (last ? null : kept[p] ? 'lamp' : 'out') : last ? 'end' : 'out';
      if (goes && (!calm || !n)) say(goes, { after: calm ? 0 : darkAt(n) / 1000, pan, gain: last ? 2 : 0 });
      if (!calm || last) say(last ? 'slam-door' : 'door-set', { after: calm ? 0.1 : doorAt(n) / 1000, pan, gain: last ? -1 : -2 });
      shake(own.current, last ? 0.9 : 0.3, doorAt(n), HOUSE);
    });
    // Once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  /** Each place with its shaft; a little over its neighbour's, where both are half dark. */
  const over = (p: number): Rect => {
    const [x0, y0, x1, y1] = house.places[p], next = house.places[p + 1], last = house.places[p - 1];
    if (phone) return [-60, last ? y0 - 14 : y0 - 6, W + 60, next ? y1 + 14 : y1 + 20];
    return [last ? (last[2] + x0) / 2 - 34 : -240, y0 - 26, next ? (x1 + next[0]) / 2 + 34 : W + 240, house.shafts[p][3] + 2];
  };
  const door = (p: number): Rect => (phone ? [house.shafts[0][0] - 1, house.halls[p][3] - 9, house.shafts[0][2] + 1, house.halls[p][3] + 5] : [house.shafts[p][0] - 2, 562, house.shafts[p][2] + 2, 616]);
  return (
    <div ref={own} className="scp-fallen" aria-hidden>
      {house.places.map((r, p) => (kept?.[p] || (kept && !p) ? null
        : <i key={p} className="scp-out" data-edge={kept ? undefined : p === 0 ? 'l' : p === 4 ? 'r' : undefined} style={{ ...box(kept ? r : over(p)), animationDelay: `${darkAt(nth(p))}ms` }} />))}
      {house.places.map((r, p) => kept?.[p] && <span key={p} className="scp-kept" style={box(r)}><i style={{ animationDelay: `${doorAt(nth(p)) - OUT.down}ms` }} /></span>)}
      {house.places.map((_, p) => <span key={p} className="scp-shuts" style={{ ...box(door(p)), animationDelay: `${doorAt(nth(p)) - OUT.down}ms` } as CSSProperties} />)}
      {!kept && <i className="scp-alarm" style={box([-300, phone ? 482 : 612, W + 300, house.size[1] + 200])} />}
    </div>
  );
}

/** Under the cells from the second on the light falls on the guards' own desk, and ends there (`Near`). */
const DESK_TOP = 642;
/** The thieves are off with it, as the office sees that: its alarm turns, the power goes, and the one light left is in the cell they have emptied. */
export function Robbed({ s, place }: { s: Site; place: number | null }) {
  const { house, phone } = s, [x0, y0, x1, y1] = house.places[0], way = place === null ? null : phone ? house.halls[place] : house.shafts[place];
  return (
    <div className="scp-fallen" aria-hidden>
      <span className="scp-turns" style={box([x0, y0, x1, y1])}><i /></span>
      {way && <i className="scp-open-way" style={box(phone ? [way[0], way[1], way[2], way[3]] : [way[0] - 46, way[1], way[2] + 46, place! > 1 ? DESK_TOP : house.water + 18])} />}
    </div>
  );
}

/** The cell the thieves have won with: it was emptied by the step that gave them their last points. */
export function robbedOf(steps: readonly Pick<Step<Scp>, 'board'>[]): number | null {
  const full = ({ board }: Pick<Step<Scp>, 'board'>) => { const { score, target } = board[sideOf(board, 'thieves')]; return score >= target; }, won = steps.findIndex(full);
  if (won < 1) return null;
  const [was, is] = [steps[won - 1].board.cells, steps[won].board.cells], i = was.findIndex((cell, c) => cell.card !== null && is[c].card === null);
  return i < 0 ? null : i + 1;
}
