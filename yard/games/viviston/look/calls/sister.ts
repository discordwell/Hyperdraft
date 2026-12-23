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
  desk: { mid: [1080, 435], unit: 1, her: standsOf, words: 460, answers: { look: { at: [1372, 190, 280], thing: [1010, 60, 170, 290, 0] }, wilf: { at: [54, 262, 372], thing: [450, 290, 330, 210, 0] }, own: { at: [530, 104, 320], thing: [850, 250, 190, 140, 0], right: true } } },
  phone: { mid: [520, 196], unit: 0.44, her: standsOf, words: 200, answers: { look: { at: [642, 110, 186], thing: [492, 40, 70, 110, 0] }, wilf: { at: [14, 134, 196], thing: [270, 136, 130, 80, 0] }, own: { at: [214, 44, 206], thing: [418, 122, 92, 56, 0], right: true } } },
  at(room, t, moved) {
    const { unit, now } = room, she = person('whole-surgeon', FEET, room, t, true), hollow = she.on(...IN), hers = she.on(...HERS), gives = moved?.id === 'wilf' ? moved : null;
    // The arm is held out, not very far.
    const held = { x: she.at.x - 430 * unit, y: she.at.y - 14 * unit };
    return {
      hands: null,
      deeds: {
        own: { takes: 'box', to: { x: hollow.x, y: hollow.y + 12 * unit }, turn: 0.13, wide: 84 * unit, n: 2, bare: true, ms: 560, rests: 260 },
        look: { takes: 'hand', to: hers, drawn: true, ms: 620, rests: 620 },
        wilf: { takes: 'thing', from: held, r: 0, to: { x: she.at.x - 226 * unit, y: she.at.y - 78 * unit }, ms: 640, rests: 420, drawn: true },
      },
      behind(g, art, near) {
        // The hollow is lit, and more where it is pointed at.
        const lit = soft(500, 1300, t) * (0.5 + 0.5 * Math.max(near('own'), 0.6 * near('wilf'))), much = out(moved, 'look', near);
        she.draw(g, art, { between: () => {
          she.there(g, () => { g.beginPath(); HOLLOW.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); g.closePath(); g.fillStyle = `rgba(255,206,164,${(0.4 * lit).toFixed(3)})`; g.fill(); hairline(g, [...HOLLOW, HOLLOW[0]], '255,226,196', lit); });
          if (much > 0) finger(g, art, hers, unit, { out: much, k: 0.95, turn: 1.05 });
        } });
        const go = gives?.go ?? 0, comes = soft(420, 1100, t), at = gives?.at ?? { x: held.x + 14 * near('wilf') * unit, y: held.y + 4 * Math.sin(now * 0.8) * unit }, wrist = arm(g, art, at, unit, { out: comes, k: 0.78, turn: mix(0.9, 0.6, go), other: true });
        // Nothing weighs anything out here: the tag floats.
        if (comes > 0.02) hung(g, wrist, -2.2 + 0.12 * Math.sin(now * 0.7) - 0.5 * go, TAG.k * unit, TAG.hole, () => g.drawImage(art('hire-tag'), 0, 0));
      },
    };
  },
};
