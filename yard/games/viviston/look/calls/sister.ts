// An Arm Overdue: the surgeon of Maud, who stands in her hand, has come for an arm that was hired, and her case has a hollow for it. That arm of hers wears the tag still.
import { mix, soft } from '../../client/signals/scene.ts';
import { bowed, type Call, hairline, hung } from './call.ts';
import { standsOf } from '../stand.ts';
import { finger, person } from './people.ts';

/** In dots of the surgeon: where she is held, the hollow in her case, all round, where something lies in it, and where her own hand feels a finger. */
const FEET = [312, 950] as const, HOLLOW = [[352, 692], [420, 688], [560, 684], [622, 668], [664, 628], [720, 616], [786, 618], [836, 640], [838, 684], [800, 716], [700, 722], [600, 734], [480, 762], [356, 782], [338, 760]] as const, IN = [590, 712] as const, HERS = [330, 672] as const;
/** The tag: where its wire goes round the wrist. */
const TAG = { hole: [42, 42], k: 0.24 } as const;
export const sister: Call = {
  pictures: () => ['whole-surgeon', 'hold-palm', 'hand-point', 'hire-tag'],
  desk: { mid: [700, 435], unit: 1, her: standsOf, words: 460, answers: { look: { at: [54, 268, 340], thing: [600, 60, 160, 250, 0] }, wilf: { at: [950, 104, 320], thing: [990, 290, 200, 110, 0] }, own: { at: [1300, 104, 320], thing: [720, 270, 210, 120, 0] } } },
  phone: { mid: [380, 196], unit: 0.44, her: standsOf, words: 270, answers: { look: { at: [14, 100, 200], thing: [336, 40, 70, 110, 0] }, wilf: { at: [486, 44, 160], thing: [506, 130, 90, 50, 0] }, own: { at: [664, 44, 170], thing: [390, 122, 92, 56, 0] } } },
  at(room, t, moved) {
    const { unit, now } = room, she = person('whole-surgeon', FEET, room, t), hollow = she.on(...IN), hers = she.on(...HERS), feels = moved?.id === 'look' ? moved : null, gives = moved?.id === 'wilf' ? moved : null;
    // It is held out, not very far.
    const held = { x: she.at.x + 390 * unit, y: she.at.y - 92 * unit }; let wrist = held, out = 0;
    return {
      hands: [{ near: she.at.x + 300 * unit, does: () => null }, { near: she.at.x + 560 * unit, does: (lies, rest) => {
        const go = soft(420, 1000, t), size = lies.size * mix(1, 1.36, go), palm = gives?.at ?? bowed(rest.palm, { x: held.x, y: held.y + 4 * unit * Math.sin(now * 0.8) }, go, 40 * unit), far = Math.max(1, Math.hypot(rest.root.x - palm.x, rest.root.y - palm.y));
        out = go; wrist = { x: palm.x + ((rest.root.x - palm.x) / far) * 2.1 * size, y: palm.y + ((rest.root.y - palm.y) / far) * 2.1 * size - 0.3 * size };
        return { ...lies, size, palm, lit: go > 0.02 ? 1 : 0 };
      } }],
      deeds: {
        own: { takes: 'box', to: { x: hollow.x, y: hollow.y + 12 * unit }, turn: -0.13, wide: 84 * unit, n: 2, bare: true, ms: 560, rests: 260 },
        look: { takes: 'hand', to: hers, drawn: true, ms: 620, rests: 620 },
        wilf: { takes: 'thing', from: held, r: 0, by: 1, to: { x: hollow.x + 60 * unit, y: hollow.y - 4 * unit }, ms: 640, rests: 420 },
      },
      behind(g, art, near) {
        // The hollow is lit, and more where it is pointed at.
        const seen = soft(500, 1300, t), lit = seen * (0.3 + 0.7 * Math.max(near('own'), 0.6 * near('wilf')));
        she.draw(g, art, { before: () => {
          hung(g, she.at, 0, she.k, FEET, () => { g.save(); g.beginPath(); HOLLOW.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); g.closePath(); g.shadowColor = 'rgba(255,196,150,.9)'; g.shadowBlur = 26 * she.k * 2; g.fillStyle = `rgba(255,206,164,${(0.34 * lit).toFixed(3)})`; g.fill(); g.restore(); hairline(g, [...HOLLOW, HOLLOW[0]], '255,226,196', lit); });
          if (feels !== null) finger(g, art, feels.at, 0.95 * unit, 1.05, true);
        } });
      },
      draw(g, art) {
        if (out < 0.05) return;
        g.globalAlpha = Math.min(1, out * 1.6); hung(g, wrist, Math.PI / 2 + 0.06 * Math.sin(now * 1.1), TAG.k * unit * 1.25, TAG.hole, () => g.drawImage(art('hire-tag'), 0, 0)); g.globalAlpha = 1;
      },
    };
  },
};
