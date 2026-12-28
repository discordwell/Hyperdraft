// An Arm for Hire: the crane of a dock is broken, and the dock master holds out his own hand. She gives him one of hers, and he shakes it; or she lifts what the crane has let fall.
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, rings, soft } from '../../client/signals/scene.ts';
import { standsOf } from '../stand.ts';
import { type Call, hung, onThem, placed } from './call.ts';

/** The crane, in its own dots: how many of them one of its picture is, and where that begins, for the crane and for its grab; that hangs on two cables from the wheel at the tip of the jib to its two eyes. The jib is broken in the middle, and both are of the same plum steel (asked for so, 2026-12-23). */
const CRANE = { k: 0.36, mid: [560, 200], jib: { x: 60, y: 0, more: 1.0405 }, cables: [[92, 78], [136, 84]], grab: { x: -104, y: 222, more: 0.8877 }, eyes: [[68, 256], [159, 246]], hand: [107, 303], thick: 45 } as const, AWAY = [430, -120] as const;
/** The dock master, and the middle of the hand he holds out, in dots of him. */
const HE = { desk: { cut: 'whole-dock-master', at: [576, 66, 426] }, phone: { cut: 'whole-dock-master', at: [322, 34, 178] } } as const, HIS = [272, 664] as const;
export const rentedArm: Call = {
  pictures: () => ['crane-arm', 'crane-grab'],
  desk: { mid: onThem(HE.desk, HIS), side: [1416, 236], unit: 1, who: HE.desk, her: standsOf, words: 480, answers: { hire: { at: [938, 118, 252], thing: [580, 70, 320, 420, 0] }, along: { at: [1352, 336, 270], thing: [1186, 224, 142, 142, 0] } } },
  phone: { mid: onThem(HE.phone, HIS), side: [728, 102], unit: 0.44, who: HE.phone, her: (box) => ({ ...standsOf(box), x: box.size.w * 0.53 }), words: 270, answers: { hire: { at: [480, 44, 146], thing: [326, 40, 128, 160, 0] }, along: { at: [700, 146, 138], thing: [624, 92, 70, 72, 0] } } },
  at({ mid, side, unit, now }, t, moved) {
    const lifts = moved?.id === 'along' ? moved : null, k = CRANE.k * unit, on = placed(side, 0, k, CRANE.mid);
    // Its joint gives, and the grab falls into its cables and swings.
    const falls = soft(AT.gives, AT.gives + 130, t), swings = 0.07 * rings(AT.hung, 1500, t, 2) + 0.012 * Math.sin(now * 1.2), up = -118 * (1 - falls), rest = on(CRANE.hand[0], CRANE.hand[1] + up), hangs = lifts?.at ?? rest, turn = lifts === null ? swings : 0;
    // He shakes the hand he is given.
    const shakes = moved?.id === 'hire' ? moved.done : 0, shaken = shakes === 0 ? 0 : 7 * Math.sin((shakes / 460) * 2 * Math.PI) * (1 - soft(420, 620, shakes)) * unit;
    return {
      hands: [],
      deeds: { hire: { takes: 'hand', to: { x: mid.x, y: mid.y + shaken }, ms: 620, rests: 620 }, along: { takes: 'thing', from: rest, r: CRANE.thick * k, to: { x: rest.x, y: rest.y - 112 * k }, ms: 700, rests: 320, heavy: 120, heard: 'iron' } },
      draw(g, art, _web, near) {
        const come = comes(0, 700, t), dark = mix(0.15, 1, soft(0, 620, t)), shines = (more: number): string => `brightness(${(dark * (1 + more)).toFixed(2)})`, held = placed(hangs, turn, k, CRANE.hand);
        g.save(); g.translate(AWAY[0] * (1 - come) * unit, AWAY[1] * (1 - come) * unit);
        g.strokeStyle = `rgba(150,104,106,${dark.toFixed(2)})`; g.lineWidth = Math.max(1.2, 6 * k); g.lineCap = 'butt';
        CRANE.cables.forEach(([x, y], i) => { const [ex, ey] = CRANE.eyes[i]!, a = on(x, y), b = held(ex, ey); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); });
        g.filter = shines(0.25 * near('along')); hung(g, hangs, turn, k, CRANE.hand, () => { const im = art('crane-grab'); g.drawImage(im, CRANE.grab.x, CRANE.grab.y, im.width * CRANE.grab.more, im.height * CRANE.grab.more); });
        g.filter = shines(0); hung(g, side, 0, k, CRANE.mid, () => { const im = art('crane-arm'); g.drawImage(im, CRANE.jib.x, CRANE.jib.y, im.width * CRANE.jib.more, im.height * CRANE.jib.more); });
        g.restore(); g.filter = 'none';
      },
    };
  },
};
