// An Arm for Hire: the crane of a dock is broken, and the dock master holds his hand out to her. She takes it, or lifts what the crane has let fall.
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, rings, soft } from '../../client/signals/scene.ts';
import { type Call, hung, placed } from './call.ts';
import { beside, person } from './people.ts';

/** The crane, in its own dots: its arm is drawn 1.25 dots for one of its picture and begins at 100, the grab hangs on two cables from there to there. */
const CRANE = { k: 0.36, mid: [610, 320], more: 1.25, x: 100, cables: [[168, 104], [212, 106]], grab: [0, 229], eyes: [[166, 240], [213, 240]], hand: [187, 420], thick: 52 } as const, AWAY = [430, -120] as const;
/** The dock master's own hand. */
const HIS = [292, 700] as const;
export const rentedArm: Call = {
  pictures: () => ['whole-dock-master', 'crane-arm', 'crane-grab'],
  desk: { mid: [252, 0], side: [1416, 236], unit: 1, her: beside, words: 480, answers: { hire: { at: [520, 292, 372], thing: [130, 640, 160, 160, 0] }, along: { at: [900, 104, 330], thing: [1186, 180, 140, 240, 0] } } },
  phone: { mid: [112, 0], side: [728, 102], unit: 0.46, her: beside, words: 330, answers: { hire: { at: [228, 118, 176], thing: [60, 270, 80, 80, 0] }, along: { at: [424, 50, 190], thing: [626, 90, 70, 110, 0] } } },
  at(room, t, moved) {
    const { side, unit, now } = room, he = person('whole-dock-master', 763, room, t), his = he.on(...HIS), lifts = moved?.id === 'along' ? moved : null;
    const k = CRANE.k * unit, on = placed(side, 0, k, CRANE.mid);
    // Its joint gives, and the grab falls into its cables and swings.
    const falls = soft(AT.gives, AT.gives + 130, t), swings = 0.07 * rings(AT.hung, 1500, t, 2) + 0.012 * Math.sin(now * 1.2), up = -118 * (1 - falls), rest = on(CRANE.hand[0], CRANE.hand[1] + up), hangs = lifts?.at ?? rest, turn = lifts === null ? swings : 0;
    return {
      hands: [],
      deeds: { hire: { takes: 'hand', to: { x: his.x + 66 * unit, y: his.y - 34 * unit }, on: { ...his, r: 34 * unit, is: 'thing', hull: 'over' }, ms: 560, rests: 420 }, along: { takes: 'thing', from: rest, r: CRANE.thick * k, to: { x: rest.x, y: rest.y - 112 * k }, ms: 700, rests: 320, heavy: 120 } },
      draw(g, art, _web, near) {
        const come = comes(0, 700, t);
        g.save(); g.translate(AWAY[0] * (1 - come) * unit, AWAY[1] * (1 - come) * unit);
        const dark = mix(0.15, 1, soft(0, 620, t)), shines = (more: number): string => `brightness(${(dark * (1 + more)).toFixed(2)})`, held = placed(hangs, turn, k, CRANE.hand);
        g.strokeStyle = `rgba(122,116,106,${dark.toFixed(2)})`; g.lineWidth = Math.max(1.4, 9 * k); g.lineCap = 'butt';
        CRANE.cables.forEach(([x, y], i) => { const [ex, ey] = CRANE.eyes[i]!, a = on(x, y), b = held(ex, ey); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); });
        g.filter = shines(0.25 * near('along')); hung(g, hangs, turn, k, CRANE.hand, () => { const im = art('crane-grab'); g.drawImage(im, CRANE.grab[0], CRANE.grab[1], im.width * CRANE.more, im.height * CRANE.more); });
        g.filter = shines(0); hung(g, side, 0, k, CRANE.mid, () => { const im = art('crane-arm'); g.drawImage(im, CRANE.x, 0, im.width * CRANE.more, im.height * CRANE.more); });
        g.restore(); g.filter = 'none'; he.draw(g, art);
      },
    };
  },
};
