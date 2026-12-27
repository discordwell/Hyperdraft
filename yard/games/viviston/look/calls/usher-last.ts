// The Officer Deserts: a camera for heat sees him from far off, small and burning in the open hatch of his boat, and the steam of him trails over all of the picture. Before him six searchlights of Viviston go out one after another, on to the city, which has the lights that are left. The boat is taken at its keel; or an arm goes to the nearest one and switches it on, and the others after it, and with each a light of the city comes on again (asked for so, 2026-12-24).
import { AT } from '../../client/signals/moments.ts';
import { comes, soft } from '../../client/signals/scene.ts';
import { sound } from '../../client/sound/mouth.ts';
import { CityCanvas, HIGH, WIDE } from '../city/canvas.ts';
import { lies } from '../stand.ts';
import type { Call, Room } from './call.ts';
import { SEARCHLIGHT, searchlight } from './searchlight.ts';

/** From the middle of them: where each searchlight is, how wide, and how it is turned, the nearest first; and the city behind the last, so wide. */
const LIGHTS = [[-245, -20, 270, -0.1], [-68, -88, 190, 0.14], [60, -120, 142, -0.12], [162, -112, 108, 0.16], [238, -78, 84, -0.08], [288, -30, 64, 0.2]] as const, CITY = { at: [120, 138], wide: 290 } as const;
/** When the first of them goes slack, and so long after it the next. */
const FAILS = { from: AT.there, next: 170, ms: 260 } as const;
/** When each of them is drawn taut again after the hand has the first, ms. */
const DRAWN = { from: 60, next: 130, ms: 180 } as const;
/** How many lights the city has, so long after the hand has the first searchlight: one more with each that is on, and never more than there are. */
const litBy = ({ lit, of }: Room['lights'], done: number): number => Math.min(of, lit + LIGHTS.filter((_, i) => done >= DRAWN.from + DRAWN.next * i + DRAWN.ms).length);
let city: CityCanvas | null = null;
export const usherLast: Call = {
  /* and that of the city, which stands in the bar of every page */ pictures: () => SEARCHLIGHT,
  hears: [{ at: FAILS.from, say: () => sound.winds({ gain: -9 }) }],
  desk: { mid: [562, 402], side: [1290, 556], unit: 1, who: { id: 'feverLast', to: 800, over: true }, her: (box) => ({ ...lies(box), x: 464, y: box.size.h * 0.79, w: 760 }), words: 700, answers: { door: { at: [840, 250, 310], thing: [486, 298, 152, 160, 0] }, row: { at: [1196, 250, 340], thing: [915, 456, 260, 160, 0] } } },
  phone: { mid: [246, 193], side: [556, 260], unit: 0.4, who: { id: 'feverLast', to: 350, over: true }, her: (box) => ({ ...lies(box), x: 180, y: box.size.h * 0.79, w: 326 }), words: 440, answers: { door: { at: [364, 118, 210], thing: [212, 148, 70, 74, 0] }, row: { at: [604, 118, 200], thing: [404, 218, 108, 68, 0] } } },
  at({ mid, side, unit, now, lights }, t, moved) {
    const goes = moved?.id === 'row' ? moved.done : 0, holds = moved?.id === 'door' ? moved.done : 0, [near0] = LIGHTS, strap = { x: side.x + (near0[0] - 0.44 * near0[2]) * unit, y: side.y + (near0[1] + 6) * unit }, lit = litBy(lights, goes);
    return {
      hands: [], ...(goes > 0 ? { lit } : {}),
      deeds: {
        door: { takes: 'hand', to: { x: mid.x, y: mid.y + (52 - 8 * soft(0, 300, holds)) * unit }, ms: 640, rests: 560 },
        row: { takes: 'hand', to: { x: strap.x - 6 * unit - 16 * unit * soft(0, 260, goes), y: strap.y + 30 * unit }, on: { x: strap.x - 16 * unit * soft(0, 260, goes), y: strap.y, r: 11 * unit, is: 'thing', hull: 'over' }, ms: 640, rests: 1240 },
      },
      draw(g, art, _web, near) {
        const seen = comes(0, 420, t), wants = near('row'), px = (CITY.wide * unit) / 1000;
        // While the answer is pointed at, those that would come on again burn at half their strength.
        city ??= new CityCanvas(); city.draw({ near: 'far', px, fine: Math.min(2, devicePixelRatio), of: lights.of, drawn: lights.drawn, lit, to: Math.max(lit, wants > 0.5 ? litBy(lights, Infinity) : 0) });
        g.globalAlpha = seen; g.drawImage(city.canvas, side.x + CITY.at[0] * unit - (WIDE * px) / 2, side.y + CITY.at[1] * unit - (HIGH * px) / 2, WIDE * px, HIGH * px); g.globalAlpha = 1;
        // The farthest first, for the nearer hang before them.
        for (let i = LIGHTS.length - 1; i >= 0; i--) {
          const [x, y, w, lean] = LIGHTS[i]!, from = FAILS.from + FAILS.next * i, slack = soft(from, from + FAILS.ms, t), drawn = goes === 0 ? 0 : soft(DRAWN.from + DRAWN.next * i, DRAWN.from + DRAWN.next * i + DRAWN.ms, goes), taut = Math.max(1 - slack, 0.3 * wants, drawn);
          searchlight(g, art, { x: side.x + x * unit, y: side.y + (y + 3 * Math.sin(now * 0.5 + i)) * unit }, w * unit, lean + 0.05 * Math.sin(now * 0.33 + 1.7 * i) * (1 - taut), taut, Math.max(0.25 * (1 - slack), drawn * (0.8 + 0.06 * Math.sin(now * 2 + i))), seen);
        }
      },
    };
  },
};
