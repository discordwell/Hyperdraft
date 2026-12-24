/** How a match ends in the house. The guards have won: from the office on one lamp after the other goes out, a door falls over every ladder, and
 *  there is red light over the water in which the crew goes under. From their own chair it is the last round of the night: from the far cell home to
 *  the office, bars before each monster and a light on it, and the office stays lit. The thieves have won: the alarm, and nothing left (`Robbed`). */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { box, type Rect, type Site } from './plan';
import { HOUSE, STOLEN, shake } from './tempo';
import type { Step } from '../../types';
import { sideOf, type Scp } from './types';

/** ms until the office goes dark (what was locked up last has gone to its window by then), from one place to the next, and from its lamp to its door. */
const OUT = { first: 340, next: 130, falls: 70, down: 150 } as const;
const darkAt = (place: number) => OUT.first + place * OUT.next;
const doorAt = (place: number) => darkAt(place) + OUT.falls + OUT.down;
/** The last of the lamps is out. */
export const DARK_MS = darkAt(5);

/** Whether this has been so for so many ms. */
function useSince(on: boolean, ms: number): boolean {
  const [since, setSince] = useState(on && !ms);
  useEffect(() => {
    if (!on) return setSince(false);
    if (still() || !ms) return setSince(true);
    const timer = setTimeout(() => setSince(true), ms);
    return () => clearTimeout(timer);
  }, [on, ms]);
  return on && (since || !ms);
}
/** Whether the house itself is dark by now: its walls go when the places have gone. `told`: the end has been seen before, and all of it is behind them. */
export const useDark = (fallen: boolean, told: boolean): boolean => useSince(fallen, told ? 0 : DARK_MS - 160);
/** The thieves have won: whether the box is shut by now, and whether they are off with it (the white lamp in the cell they emptied burns until the black has flickered over it). */
export const useStolen = (won: boolean, told: boolean): { shut: boolean; off: boolean } => ({ shut: useSince(won, told ? 0 : STOLEN.shuts), off: useSince(won, told ? 0 : STOLEN.runs + 120) });

/** What the lamp of each place lights: the place with its shaft, and a little of its neighbour's, where both are half dark. */
export function lampOf({ house, phone }: Site, p: number): Rect {
  const [x0, y0, x1, y1] = house.places[p], next = house.places[p + 1], last = house.places[p - 1], [W] = house.size;
  if (phone) return [-60, last ? y0 - 14 : y0 - 6, W + 60, next ? y1 + 14 : y1 + 20];
  return [last ? (last[2] + x0) / 2 - 34 : -240, y0 - 26, next ? (x1 + next[0]) / 2 + 34 : W + 240, house.shafts[p][3] + 2];
}

/** `kept`: the places behind whose curtain a monster still is, where the guards themselves look on; null for the thieves. */
export function Fallen({ s, kept, told }: { s: Site; kept: readonly boolean[] | null; told: boolean }) {
  const own = useRef<HTMLDivElement>(null), { house, phone } = s, [W] = house.size;
  const nth = (place: number) => (kept ? 4 - place : place);
  useLayoutEffect(() => {
    const calm = still();
    if (!told) house.places.forEach((r, p) => {
      const pan = ((r[0] + r[2]) / 2 / W - 0.5) * 0.8, n = nth(p), last = n === 4, goes = kept ? (last ? null : kept[p] ? 'lamp' : 'out') : last ? 'end' : 'out';
      if (goes && (!calm || !n)) say(goes, { after: calm ? 0 : darkAt(n) / 1000, pan, gain: last ? 2 : 0 });
      if (!calm || last) say(last ? 'slam-door' : 'door-set', { after: calm ? 0.1 : doorAt(n) / 1000, pan, gain: last ? -1 : -2 });
      shake(own.current, last ? 0.9 : 0.3, doorAt(n), HOUSE);
    });
    // Once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const door = (p: number): Rect => (phone ? [house.shafts[0][0] - 1, house.halls[p][3] - 9, house.shafts[0][2] + 1, house.halls[p][3] + 5] : [house.shafts[p][0] - 2, 562, house.shafts[p][2] + 2, 616]);
  return (
    <div ref={own} className="scp-fallen" aria-hidden>
      {house.places.map((r, p) => (kept?.[p] || (kept && !p) ? null
        : <i key={p} className="scp-out" data-edge={kept ? undefined : p === 0 ? 'l' : p === 4 ? 'r' : undefined} style={{ ...box(kept ? r : lampOf(s, p)), animationDelay: `${darkAt(nth(p))}ms` }} />))}
      {house.places.map((r, p) => kept?.[p] && <span key={p} className="scp-kept" style={box(r)}><i style={{ animationDelay: `${doorAt(nth(p)) - OUT.down}ms` }} /></span>)}
      {house.places.map((_, p) => <span key={p} className="scp-shuts" style={{ ...box(door(p)), animationDelay: `${doorAt(nth(p)) - OUT.down}ms` } as CSSProperties} />)}
      {!kept && <i className="scp-alarm" style={box([-300, phone ? 482 : 612, W + 300, house.size[1] + 200])} />}
    </div>
  );
}

/** When each place goes black behind them, ms: the one they robbed first, then its neighbours, then theirs. */
export const goneAt = (robbed: number | null): number[] => {
  const from = robbed ?? 0, order = [0, 1, 2, 3, 4].sort((a, b) => Math.abs(a - from) - Math.abs(b - from) || b - a);
  return order.map((_, place) => STOLEN.runs + order.indexOf(place) * STOLEN.next);
};

/** Under the cells from the second on the light falls on the guards' own desk, and ends there (`Near`). */
const DESK_TOP = 642;
/** The thieves are off with it. The lid is shut, and the house is red at once; the one white light is in the cell they have emptied. That goes out first, and then every
 *  place stands open and black, but for the alarm that turns in the office. `guards`: seen by those who are left with it. `shown`: the places where something hidden has
 *  just turned over (`at_end`): it can still be made out there. */
export function Robbed({ s, place, guards, shown }: { s: Site; place: number | null; guards: boolean; shown: readonly boolean[] }) {
  const { house, phone } = s, ways = phone ? house.halls : house.shafts, way = place === null ? null : ways[place], at = goneAt(place);
  return (
    <div className="scp-fallen" aria-hidden>
      <i className="scp-alert" style={box([-600, -600, house.size[0] + 600, house.size[1] + 600])} />
      {way && <i className="scp-open-way" style={box(phone ? way : [way[0] - 46, way[1], way[2] + 46, guards && place! > 1 ? DESK_TOP : house.water + 18])} />}
      {house.places.flatMap((r, p) => [r, ways[p]].map((of, i) => <i key={`${p} ${i}`} className="scp-black" data-shown={!i && shown[p] ? '' : undefined} style={{ ...box(of), animationDelay: `${at[p]}ms` }} />))}
      <span className="scp-turns" style={box(house.places[0])}><i /></span>
    </div>
  );
}

/** The place the thieves have won with: the cell that was emptied by the step that gave them their last points, or the office. */
export function robbedOf(steps: readonly Pick<Step<Scp>, 'board'>[]): number | null {
  const full = ({ board }: Pick<Step<Scp>, 'board'>) => { const { score, target } = board[sideOf(board, 'thieves')]; return score >= target; }, won = steps.findIndex(full);
  if (won < 1) return null;
  const [was, is] = [steps[won - 1].board.cells, steps[won].board.cells], i = was.findIndex((cell, c) => cell.card !== null && is[c].card === null);
  return i >= 0 ? i + 1 : steps[won - 1].board.run?.office ? 0 : null;
}
