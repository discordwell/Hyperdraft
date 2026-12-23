/** The guards have won: from the office on one lamp after the other goes out, a door falls over every ladder, and there is red light over the water
 *  in which the crew goes under. What they have locked up stays lit. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { box, type Rect, type Site } from './plan';
import { HOUSE, shake } from './tempo';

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

export function Fallen({ s }: { s: Site }) {
  const own = useRef<HTMLDivElement>(null), { house, phone } = s, [W] = house.size;
  useLayoutEffect(() => {
    const calm = still();
    house.places.forEach((r, p) => {
      const pan = ((r[0] + r[2]) / 2 / W - 0.5) * 0.8;
      if (!calm || !p) say(p < 4 ? 'out' : 'end', { after: calm ? 0 : darkAt(p) / 1000, pan, gain: p < 4 ? 0 : 2 });
      if (!calm || p === 4) say(p < 4 ? 'door-set' : 'slam-door', { after: calm ? 0.1 : doorAt(p) / 1000, pan, gain: p < 4 ? -2 : -1 });
      shake(own.current, p < 4 ? 0.3 : 0.9, doorAt(p), HOUSE);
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
      {house.places.map((_, p) => <i key={p} className="scp-out" data-edge={p === 0 ? 'l' : p === 4 ? 'r' : undefined} style={{ ...box(over(p)), animationDelay: `${darkAt(p)}ms` }} />)}
      {house.places.map((_, p) => <span key={p} className="scp-shuts" style={{ ...box(door(p)), animationDelay: `${doorAt(p) - OUT.down}ms` } as CSSProperties} />)}
      <i className="scp-alarm" style={box([-300, phone ? 482 : 612, W + 300, house.size[1] + 200])} />
    </div>
  );
}
