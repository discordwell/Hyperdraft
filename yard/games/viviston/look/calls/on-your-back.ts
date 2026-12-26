// On Your Back: seen from above, a Melk in a hardsuit lies flat between two of her containers, a cargo strap across him with a tag on it, and one of her fingers has come down beside him. He has scratched a stroke into the blue one for each day since she left (asked for so, 2026-12-26).
import { soft } from '../../client/signals/scene.ts';
import { lies } from '../stand.ts';
import type { Call, G } from './call.ts';

/** In dots of the picture: how many it is wide, where he lies, his open hand, and where his strokes begin: along the edge of the blue container, each across it. */
const PICTURE = { w: 1536, him: [900, 300], hand: [1010, 420], strokes: [1004, 474], along: [0.777, -0.629], across: [0.629, 0.777], next: 15, long: 36 } as const;
/** So many pixels of the page the picture is wide, and what stands over it. */
const DESK = { to: 800, bar: 54 } as const, PHONE = { to: 372, bar: 30 } as const;
const spot = ({ to, bar }: typeof DESK | typeof PHONE, [x, y]: readonly [number, number]): readonly [number, number] => [(x * to) / PICTURE.w, bar + (y * to) / PICTURE.w];
function strokes(g: G, days: number, seen: number): void {
  const { along: [ax, ay], across: [cx, cy], next, long } = PICTURE; g.lineCap = 'round';
  for (const [wide, colour, off] of [[5, 'rgba(38,58,92,.8)', 1.6], [2.6, '#ece6d6', 0]] as const) for (let i = 0; i < days; i++) {
    const five = i % 5 === 4, at = i * next + 9 * Math.floor(i / 5), lean = 2.4 * Math.sin(i * 7.3); if (soft(i / days, (i + 1) / days, seen) <= 0) return;
    // Every fifth goes through the four before it.
    const [x0, y0, x1, y1] = five ? [(at - 4.6 * next) * ax + 0.78 * long * cx, (at - 4.6 * next) * ay + 0.78 * long * cy, (at - 0.4 * next) * ax + 0.2 * long * cx, (at - 0.4 * next) * ay + 0.2 * long * cy] : [at * ax, at * ay, (at + lean) * ax + long * cx, (at + lean) * ay + long * cy];
    g.strokeStyle = colour; g.lineWidth = wide; g.beginPath(); g.moveTo(x0 + off, y0 + off); g.lineTo(x1 + off, y1 + off); g.stroke();
  }
}
export const onYourBack: Call = {
  pictures: () => [],
  desk: { mid: spot(DESK, PICTURE.him), unit: DESK.to / PICTURE.w, who: { id: 'dhan', to: DESK.to, over: true }, her: (box) => ({ ...lies(box), x: 464, y: box.size.h * 0.8, w: 760 }), words: 700, answers: { food: { at: [840, 236, 340], thing: [300, 100, 280, 190, -33] }, cutters: { at: [1226, 236, 360] }, sell: { at: [840, 426, 380] } } },
  phone: { mid: spot(PHONE, PICTURE.him), unit: PHONE.to / PICTURE.w, who: { id: 'dhan', to: PHONE.to, over: true }, her: (box) => ({ ...lies(box), x: 190, y: box.size.h * 0.84, w: 300 }), words: 440, answers: { food: { at: [388, 104, 214], thing: [140, 50, 130, 88, -33] }, cutters: { at: [614, 104, 214] }, sell: { at: [388, 214, 300] } } },
  at({ mid, unit, day }, t) {
    const on = ([x, y]: readonly [number, number]) => ({ x: mid.x + (x - PICTURE.him[0]) * unit, y: mid.y + (y - PICTURE.him[1]) * unit }), hand = on(PICTURE.hand), him = on(PICTURE.him);
    return {
      hands: [],
      deeds: {
        food: { takes: 'box', to: { x: hand.x + 60 * unit, y: hand.y - 10 * unit }, turn: -0.58, wide: 250 * unit, ms: 620, rests: 520 },
        cutters: { takes: 'hand', to: { x: hand.x, y: hand.y + 60 * unit }, ms: 620, rests: 520 },
        sell: { takes: 'hand', to: { x: him.x, y: him.y + 90 * unit }, ms: 620, rests: 560 },
      },
      draw(g) { const at = on(PICTURE.strokes); g.save(); g.translate(at.x, at.y); g.scale(unit, unit); strokes(g, Math.min(15, day), soft(260, 260 + 90 * day, t)); g.restore(); },
    };
  },
};
