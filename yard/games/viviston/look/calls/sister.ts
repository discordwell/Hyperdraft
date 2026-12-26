// An Arm Overdue: the surgeon of Maud has come for an arm that was hired, and her case has a hollow for it. That arm of hers wears the tag still, and is held out.
import { mix, soft } from '../../client/signals/scene.ts';
import { standsOf } from '../stand.ts';
import { bowed, type Call, hairline, hung, onThem } from './call.ts';

/** The surgeon, seen the other way round, 889 dots wide. In dots of her: the hollow in her case, all round, where something lies in it, and her own free hand. */
const HIGH = 432, SHE = { desk: { cut: 'whole-surgeon', at: [872, 62, HIGH], turned: 889 }, phone: { cut: 'whole-surgeon', at: [424, 32, 0.44 * HIGH], turned: 889 } } as const;
const HOLLOW = [[352, 692], [420, 688], [560, 684], [622, 668], [664, 628], [720, 616], [786, 618], [836, 640], [838, 684], [800, 716], [700, 722], [600, 734], [480, 762], [356, 782], [338, 760]] as const, IN = [590, 712] as const, HERS = [300, 640] as const;
/** The tag: where its wire goes round the wrist. */
const TAG = { hole: [42, 42], k: 0.36 } as const;
export const sister: Call = {
  pictures: () => ['hire-tag'],
  desk: { mid: onThem(SHE.desk, IN), side: onThem(SHE.desk, HERS), unit: 1, who: SHE.desk, her: standsOf, words: 460, answers: { look: { at: [1372, 190, 280], thing: [1060, 62, 210, 400, 0] }, wilf: { at: [54, 262, 372], thing: [560, 290, 230, 210, 0] }, own: { at: [556, 104, 294], thing: [866, 200, 190, 220, 0], right: true } } },
  phone: { mid: onThem(SHE.phone, IN), side: onThem(SHE.phone, HERS), unit: 0.44, who: SHE.phone, her: (box) => ({ ...standsOf(box), x: box.size.w * 0.53 }), words: 200, answers: { look: { at: [642, 110, 186], thing: [508, 34, 80, 160, 0] }, wilf: { at: [14, 141, 196], thing: [290, 130, 100, 80, 0] }, own: { at: [214, 44, 206], thing: [432, 90, 74, 80, 0], right: true } } },
  at({ mid, side, unit, now }, t, moved) {
    const gives = moved?.id === 'wilf' ? moved : null, k = (HIGH / 1000) * unit, held = { x: mid.x - 330 * unit, y: mid.y + 10 * unit };
    return {
      deeds: {
        own: { takes: 'box', to: { x: mid.x, y: mid.y + 12 * unit }, turn: 0.13, wide: 84 * unit, n: 2, bare: true, ms: 560, rests: 260 },
        look: { takes: 'hand', to: side, ms: 620, rests: 620 },
        wilf: { takes: 'thing', from: held, r: 0, by: 0, to: { x: mid.x - 30 * unit, y: mid.y - 6 * unit }, ms: 640, rests: 420 },
      },
      hands: [{ near: held.x - 40 * unit, does: (lies, rest) => {
        const go = soft(420, 1100, t), at = { x: held.x, y: held.y + 4 * Math.sin(now * 0.8) * unit };
        return { ...lies, size: lies.size * mix(1, 1.3, go), palm: gives?.at ?? bowed(rest.palm, at, go, 30 * unit), lit: go > 0.02 ? 1 : 0 };
      } }],
      draw(g, art, _web, near, wrist) {
        // The hollow is lit, and more where it is pointed at.
        const lit = soft(500, 1300, t) * (0.5 + 0.5 * Math.max(near('own'), 0.6 * near('wilf')));
        g.save(); g.translate(mid.x, mid.y); g.scale(-k, k); g.translate(-IN[0], -IN[1]); g.beginPath(); HOLLOW.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); g.closePath(); g.fillStyle = `rgba(255,206,164,${(0.4 * lit).toFixed(3)})`; g.fill(); hairline(g, [...HOLLOW, HOLLOW[0]], '255,226,196', lit); g.restore();
        // Nothing weighs anything out here: the tag floats.
        const at = wrist(0), out = soft(700, 1200, t); if (at !== null && out > 0.02) { g.globalAlpha = out; hung(g, at, at.turn - 2.2 + 0.12 * Math.sin(now * 0.7) - 0.5 * (gives?.go ?? 0), TAG.k * unit, TAG.hole, () => g.drawImage(art('hire-tag'), 0, 0)); g.globalAlpha = 1; }
      },
    };
  },
};
