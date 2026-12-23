// An Arm Overdue: the surgeon of Maud, who stands in her hand, has come for an arm that was hired, and her case has a hollow for it. That arm of hers wears the tag still.
import { mix, soft } from '../../client/signals/scene.ts';
import { type Call, hairline, hung } from './call.ts';
import { standsOf } from '../stand.ts';
import { arm, finger, out, person } from './people.ts';

/** In dots of the surgeon: where she is held, the hollow in her case, all round, where something lies in it, and where her own hand feels a finger. */
const FEET = [312, 950] as const, HOLLOW = [[352, 692], [420, 688], [560, 684], [622, 668], [664, 628], [720, 616], [786, 618], [836, 640], [838, 684], [800, 716], [700, 722], [600, 734], [480, 762], [356, 782], [338, 760]] as const, IN = [590, 712] as const, HERS = [330, 672] as const;
/** The tag: where its wire goes round the wrist. */
const TAG = { hole: [42, 42], k: 0.42 } as const;
export const sister: Call = {
  pictures: () => ['whole-surgeon', 'hold-palm', 'hand-point', 'arm-long', 'hire-tag'],
  desk: { mid: [700, 435], unit: 1, her: standsOf, words: 460, answers: { look: { at: [54, 268, 340], thing: [600, 60, 160, 250, 0] }, wilf: { at: [950, 104, 320], thing: [960, 280, 330, 210, 0] }, own: { at: [1300, 104, 320], thing: [720, 270, 210, 120, 0] } } },
  phone: { mid: [380, 196], unit: 0.44, her: standsOf, words: 270, answers: { look: { at: [14, 100, 200], thing: [336, 40, 70, 110, 0] }, wilf: { at: [486, 44, 160], thing: [506, 130, 90, 50, 0] }, own: { at: [664, 44, 170], thing: [390, 122, 92, 56, 0] } } },
  at(room, t, moved) {
    const { unit, now } = room, she = person('whole-surgeon', FEET, room, t), hollow = she.on(...IN), hers = she.on(...HERS), gives = moved?.id === 'wilf' ? moved : null;
    // The arm is held out, not very far.
    const held = { x: she.at.x + 430 * unit, y: she.at.y - 36 * unit };
    return {
      hands: null,
      deeds: {
        own: { takes: 'box', to: { x: hollow.x, y: hollow.y + 12 * unit }, turn: -0.13, wide: 84 * unit, n: 2, bare: true, ms: 560, rests: 260 },
        look: { takes: 'hand', to: hers, drawn: true, ms: 620, rests: 620 },
        wilf: { takes: 'thing', from: held, r: 0, to: { x: she.at.x + 226 * unit, y: she.at.y - 78 * unit }, ms: 640, rests: 420, drawn: true },
      },
      behind(g, art, near) {
        // The hollow is lit, and more where it is pointed at.
        const lit = soft(500, 1300, t) * (0.3 + 0.7 * Math.max(near('own'), 0.6 * near('wilf'))), much = out(moved, 'look', near);
        she.draw(g, art, { between: () => {
          hung(g, she.at, 0, she.k, FEET, () => { g.beginPath(); HOLLOW.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); g.closePath(); g.fillStyle = `rgba(255,206,164,${(0.3 * lit).toFixed(3)})`; g.fill(); hairline(g, [...HOLLOW, HOLLOW[0]], '255,226,196', lit); });
          if (much > 0) finger(g, art, hers, unit, { out: much, k: 0.95, turn: 1.05, other: true });
        } });
        const go = gives?.go ?? 0, comes = soft(420, 1100, t), at = gives?.at ?? { x: held.x - 14 * near('wilf') * unit, y: held.y + 4 * Math.sin(now * 0.8) * unit }, wrist = arm(g, art, at, unit, { out: comes, k: 0.78, turn: mix(0.7, 0.45, go) });
        // Nothing weighs anything out here: the tag floats.
        if (comes > 0.02) hung(g, wrist, -0.75 + 0.12 * Math.sin(now * 0.7) + 0.5 * go, TAG.k * unit, TAG.hole, () => g.drawImage(art('hire-tag'), 0, 0));
      },
    };
  },
};
