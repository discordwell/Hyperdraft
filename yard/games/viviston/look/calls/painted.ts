// An event that is told by one painting (asked for so by the owner, 2026-12-27: more of them, and he likes that each is painted by another hand). It hangs whole on the left, from the bar down, whatever its shape; the words and the answers stand beside it, and she lies
// under it where it is broad, and beside its foot where it is high. An answer is done with her hand, laid on that place of the painting which it is about.
import { EVENTS, type EventId } from '../event-shots.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { type Call, type Deed, LAID, type Lay } from './call.ts';

/** `bar`: where the page begins under it. `foot`: how high the painting is at most. `broad`: how wide a broad one is, and a very broad one. `gap`: from its edge to the words, and between two answers. `wide`: how wide an answer is at most. `rows`: where the first and the second row of them stand. */
const PLAN = {
  desk: { bar: 54, foot: 845, broad: [800, 880], gap: 40, wide: 370, rows: [250, 440], under: 0.8, beside: 0.735, she: [0.95, 760] },
  phone: { bar: 30, foot: 360, broad: [372, 400], gap: 14, wide: 216, rows: [106, 216], under: 0.84, beside: 0.8, she: [0.8, 330] },
} as const;
/** More than so much wider than high is broad, and very broad. */
const BROAD = 1.2, VERY = 1.6;

export function painted(id: EventId, answers: Readonly<Record<string, P>>): Call {
  const [w, h] = EVENTS[id].size, middle: P = [w / 2, h / 2], ids = Object.keys(answers);
  const lay = (form: 'desk' | 'phone'): Lay => {
    const { bar, foot, broad, gap, wide, rows, under, beside, she } = PLAN[form], page = LAID[form].w, over = w / h > BROAD, to = over ? broad[w / h > VERY ? 1 : 0] : Math.round((foot * w) / h), from = to + gap, free = page - from - gap;
    // Beside a slim one three stand in a row, else the third stands under the first.
    const row = free >= 3 * 0.8 * wide + 2 * gap ? 3 : 2, each = Math.min(wide, Math.floor((free - (Math.min(row, ids.length) - 1) * gap * 0.6) / Math.min(row, ids.length))), unit = to / w;
    return {
      mid: [middle[0] * unit, bar + middle[1] * unit], unit, who: { id, to, ...(over ? { over: true } : { whole: true }) }, words: Math.min(760, free),
      her: (box) => ({ ...lies(box), x: over ? to * (form === 'phone' ? 0.64 : 0.58) : (to + page) / 2, y: box.size.h * (over ? under : beside), w: Math.min(she[1], she[0] * (over ? to : page - to)) }),
      answers: Object.fromEntries(ids.map((one, i) => [one, { at: [Math.round(from + (i % row) * (each + gap * 0.6)), rows[Math.floor(i / row)]!, each] }])),
    };
  };
  return {
    pictures: () => [],
    desk: lay('desk'), phone: lay('phone'),
    at: ({ mid, unit }) => ({
      hands: [], draw() {},
      deeds: Object.fromEntries(Object.entries(answers).map(([one, [x, y]]): [string, Deed] => [one, { takes: 'hand', to: { x: mid.x + (x - middle[0]) * unit, y: mid.y + (y - middle[1]) * unit }, ms: 620, rests: 540 }])),
    }),
  };
}
