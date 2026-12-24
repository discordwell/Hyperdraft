// Viviston in the small window of a fight: the same city as in the bar, with the same light going out at the same moment.
import type { Spot } from '../../client/fight/arms-types.ts';
import { burns } from './burns.ts';
import { CITY } from './draw.ts';
import { CityCanvas, OVER } from './picture.tsx';

/** Puts it on a board with its middle at `at`, `w` wide. `goes`: so many of its lights go out as this turn ends, and burn low. */
export type PutsCity = (t: CanvasRenderingContext2D, at: Spot, w: number, lights: number, goes: number) => void;
export function cityOnBoard(run: () => { readonly city: number; readonly lightsMax: number } | null): PutsCity {
  const city = new CityCanvas();
  return (t, at, w, lights, goes) => {
    const its = run(), px = w / 1000, lit = burns.said() ?? lights; if (its === null) return;
    city.draw({ near: 'far', px, fine: Math.min(2, devicePixelRatio), of: its.lightsMax, drawn: its.city, lit, to: Math.max(0, lit - goes) });
    t.drawImage(city.canvas, at.x - (500 + OVER) * px, at.y - (500 * CITY + OVER) * px, (1000 + 2 * OVER) * px, (1000 * CITY + 2 * OVER) * px);
  };
}
