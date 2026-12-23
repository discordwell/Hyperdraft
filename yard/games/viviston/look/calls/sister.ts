// An Arm Overdue: the surgeon of Maud has come for an arm that was hired, and her case has a hollow for it. That arm of hers wears the tag still.
import { mix, soft } from '../../client/signals/scene.ts';
import { bowed, type Call, hung } from './call.ts';
import { beside, person } from './people.ts';

/** In dots of the surgeon: the hollow in her case, and her own hand. */
const HOLLOW = [596, 706] as const, HERS = [404, 640] as const;
/** The tag: where its wire goes round the wrist. */
const TAG = { hole: [42, 42], k: 0.34 } as const;
export const sister: Call = {
  pictures: () => ['whole-surgeon', 'hire-tag'],
  desk: { mid: [276, 0], unit: 1, her: beside, words: 480, answers: { look: { at: [590, 104, 330], thing: [150, 610, 170, 130, 0] }, wilf: { at: [590, 284, 330], thing: [600, 470, 200, 110, 0] }, own: { at: [1010, 300, 360], thing: [330, 560, 220, 220, 0] } } },
  phone: { mid: [124, 0], unit: 0.46, her: beside, words: 300, answers: { look: { at: [326, 46, 176], thing: [66, 256, 84, 60, 0] }, wilf: { at: [270, 118, 176], thing: [276, 200, 90, 50, 0] }, own: { at: [520, 96, 200], thing: [150, 236, 100, 100, 0] } } },
  at(room, t, moved) {
    const { unit, now, of } = room, she = person('whole-surgeon', 889, room, t), hollow = she.on(...HOLLOW), hers = she.on(...HERS), stern = of('rib:4') ?? hollow, gives = moved?.id === 'wilf' ? moved : null;
    // It is held out, not very far.
    const held = { x: stern.x - 160 * unit, y: stern.y - 176 * unit }; let wrist = held, out = 0;
    return {
      hands: [{ near: stern.x - 60 * unit, does: (lies, rest) => {
        const go = soft(420, 1000, t), size = lies.size * mix(1, 1.36, go), palm = gives?.at ?? bowed(rest.palm, { x: held.x, y: held.y + 4 * unit * Math.sin(now * 0.8) }, go, 40 * unit), far = Math.max(1, Math.hypot(rest.root.x - palm.x, rest.root.y - palm.y));
        out = go; wrist = { x: palm.x + ((rest.root.x - palm.x) / far) * 2.1 * size, y: palm.y + ((rest.root.y - palm.y) / far) * 2.1 * size - 0.3 * size };
        return { ...lies, size, palm, lit: go > 0.02 ? 1 : 0 };
      } }],
      deeds: {
        own: { takes: 'box', to: { x: hollow.x + 26 * unit, y: hollow.y + 40 * unit }, turn: -0.27, wide: 118 * unit, n: 2, ms: 560, rests: 260 },
        look: { takes: 'hand', to: { x: hers.x + 64 * unit, y: hers.y - 60 * unit }, on: { ...hers, r: 26 * unit, is: 'thing', hull: 'over' }, ms: 560, rests: 420 },
        wilf: { takes: 'thing', from: held, r: 0, by: 0, to: hollow, ms: 640, rests: 420 },
      },
      draw(g, art) {
        she.draw(g, art); if (out < 0.05) return;
        g.globalAlpha = Math.min(1, out * 1.6); hung(g, wrist, Math.PI / 2 + 0.06 * Math.sin(now * 1.1), TAG.k * unit * 1.25, TAG.hole, () => g.drawImage(art('hire-tag'), 0, 0)); g.globalAlpha = 1;
      },
    };
  },
};
