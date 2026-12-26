// The Court asks for Claire: one white ship without a seam, its only door open, and a gangway as long as a street down to us. Nobody has come. She stands at our end of it with her mop, seen from behind (asked for so, 2026-12-26).
import { lies } from '../stand.ts';
import type { Call } from './call.ts';

/** In dots of the picture: how many it is wide, where she stands, the door, and the end of the gangway at us. */
const PICTURE = { w: 1536, her: [1058, 880], door: [720, 480], end: [1090, 970] } as const;
/** So many pixels of the page the picture is wide, and what stands over it. */
const DESK = { to: 800, bar: 54 } as const, PHONE = { to: 372, bar: 30 } as const;
const spot = ({ to, bar }: typeof DESK | typeof PHONE, [x, y]: readonly [number, number]): readonly [number, number] => [(x * to) / PICTURE.w, bar + (y * to) / PICTURE.w];
export const claireAsked: Call = {
  pictures: () => [],
  desk: { mid: spot(DESK, PICTURE.her), unit: DESK.to / PICTURE.w, who: { id: 'claireShip', to: DESK.to, over: true }, her: (box) => ({ ...lies(box), x: 464, y: box.size.h * 0.8, w: 760 }), words: 700, answers: { over: { at: [840, 236, 340] }, deny: { at: [1226, 236, 360] }, speak: { at: [840, 426, 380] } } },
  phone: { mid: spot(PHONE, PICTURE.her), unit: PHONE.to / PICTURE.w, who: { id: 'claireShip', to: PHONE.to, over: true }, /* clear of Undo, which lay on her engines */ her: (box) => ({ ...lies(box), x: 252, y: box.size.h * 0.84, w: 300 }), words: 440, answers: { over: { at: [388, 104, 214] }, deny: { at: [614, 104, 214] }, speak: { at: [388, 214, 300] } } },
  at({ mid, unit }) {
    const on = ([x, y]: readonly [number, number]) => ({ x: mid.x + (x - PICTURE.her[0]) * unit, y: mid.y + (y - PICTURE.her[1]) * unit }), her = on(PICTURE.her), end = on(PICTURE.end), door = on(PICTURE.door);
    return {
      hands: [],
      deeds: {
        // Down to the end of the gangway, where she goes; before her, where one says that she isn't here; and past her to the door, for what she has to say.
        over: { takes: 'hand', to: { x: end.x, y: end.y + 20 * unit }, ms: 620, rests: 560 },
        deny: { takes: 'hand', to: { x: her.x - 60 * unit, y: her.y }, ms: 620, rests: 560 },
        speak: { takes: 'hand', to: { x: (door.x + her.x) / 2, y: (door.y + her.y) / 2 }, ms: 620, rests: 520 },
      },
      draw() {},
    };
  },
};
