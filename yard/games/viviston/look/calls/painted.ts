// An event that is told by one painting (asked for so by the owner, 2026-12-27: more of them, and he likes that each is painted by another hand). It hangs whole, from the bar down, and nothing lies on it: one that is broad at the left, and she lies under it; a high one or a
// square one at the right, for at the left stands Undo. The words and the answers have the rest of the page. An answer is done with her hand, laid on that place of the painting which it is about.
import { EVENTS, type EventId } from '../event-shots.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { type Call, type Deed, LAID, type Lay } from './call.ts';

/** `bar`: where the page begins under it. `foot`: how high the painting is at most. `broad`: how wide a broad one is, and a very broad one. `gap`: from its edge to the words, and between two answers. `edge`: from the page's. `wide`: how wide an answer is at most. `rows`: where the first and the second row of them stand. */
const PLAN = {
  desk: { bar: 54, foot: 845, broad: [800, 880], gap: 40, edge: 54, wide: 370, rows: [250, 440], under: 0.8, beside: 0.735, she: [0.9, 760] },
  phone: { bar: 30, foot: 360, broad: [372, 400], gap: 14, edge: 14, wide: 216, rows: [106, 216], under: 0.84, beside: 0.7, she: [0.8, 330] },
} as const;
/** More than so much wider than high is broad, and very broad. */
const BROAD = 1.2, VERY = 1.6;

export function painted(id: EventId, answers: Readonly<Record<string, P>>): Call {
  const [w, h] = EVENTS[id].size, middle: P = [w / 2, h / 2], ids = Object.keys(answers);
  const lay = (form: 'desk' | 'phone'): Lay => {
    const { bar, foot, broad, gap, edge, wide, rows, under, beside, she } = PLAN[form], page = LAID[form].w, over = w / h > BROAD, to = over ? broad[w / h > VERY ? 1 : 0] : Math.round((foot * w) / h), from = over ? to + gap : edge, free = page - to - gap - edge;
    // Beside a slim one three stand in a row, else the third stands under the first.
    const row = free >= 3 * 0.8 * wide + 2 * gap ? 3 : 2, n = Math.min(row, ids.length), each = Math.min(wide, Math.floor((free - (n - 1) * gap * 0.6) / n)), unit = to / w;
    return {
      mid: [(over ? 0 : page - to) + middle[0] * unit, bar + middle[1] * unit], unit, who: over ? { id, to, over: true } : { id, from: page - to }, words: Math.min(760, free),
      her: (box) => ({ ...lies(box), x: over ? to * (form === 'phone' ? 0.64 : 0.58) : (page - to) / 2, y: box.size.h * (over ? under : beside), w: Math.min(she[1], she[0] * (over ? to : page - to)) }),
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
