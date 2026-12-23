// An Arm for Hire: the crane of a dock is broken, and the dock master stands in her hand and holds out his own. She gives him one finger of another, and he shakes it; or she lifts what the crane has let fall.
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, rings, soft } from '../../client/signals/scene.ts';
import { type Call, hung, placed } from './call.ts';
import { standsOf } from '../stand.ts';
import { finger, out, person, pinch } from './people.ts';

/** The crane, in its own dots: its arm is drawn 1.25 dots for one of its picture and begins at 100, the grab hangs on two cables from there to there. */
const CRANE = { k: 0.36, mid: [610, 320], more: 1.25, x: 100, cables: [[168, 104], [212, 106]], grab: [0, 229], eyes: [[166, 240], [213, 240]], hand: [187, 420], thick: 52 } as const, AWAY = [430, -120] as const;
/** In dots of the dock master: where he is held, his own hand, and what it closes round. */
const FEET = [360, 950] as const, HIS = [[150, 645], [205, 628], [250, 562], [290, 518], [318, 503], [343, 515], [340, 548], [312, 574], [291, 580], [287, 605], [291, 636], [330, 664], [378, 700], [390, 735], [392, 765], [378, 785], [370, 805], [340, 816], [300, 806], [230, 778], [150, 762]] as const, TIP = [262, 640] as const;
export const rentedArm: Call = {
  pictures: () => ['whole-dock-master', 'hold-palm', 'hand-point', 'hold-long', 'hold-up-front', 'crane-arm', 'crane-grab'],
  desk: { mid: [740, 435], side: [1416, 236], unit: 1, her: standsOf, words: 480, answers: { hire: { at: [938, 158, 252], thing: [590, 70, 290, 370, 0] }, along: { at: [1352, 372, 270], thing: [1186, 180, 140, 240, 0] } } },
  phone: { mid: [390, 196], side: [728, 102], unit: 0.44, her: standsOf, words: 270, answers: { hire: { at: [480, 44, 146], thing: [326, 40, 128, 160, 0] }, along: { at: [700, 160, 138], thing: [626, 90, 70, 110, 0] } } },
  at(room, t, moved) {
    const { side, unit, now } = room, he = person('whole-dock-master', FEET, room, t), his = he.on(...TIP), lifts = moved?.id === 'along' ? moved : null;
    const k = CRANE.k * unit, on = placed(side, 0, k, CRANE.mid);
    // Its joint gives, and the grab falls into its cables and swings.
    const falls = soft(AT.gives, AT.gives + 130, t), swings = 0.07 * rings(AT.hung, 1500, t, 2) + 0.012 * Math.sin(now * 1.2), up = -118 * (1 - falls), rest = on(CRANE.hand[0], CRANE.hand[1] + up), hangs = lifts?.at ?? rest, turn = lifts === null ? swings : 0;
    return {
      hands: null,
      deeds: { hire: { takes: 'hand', to: his, drawn: true, ms: 620, rests: 620 }, along: { takes: 'thing', from: rest, r: CRANE.thick * k, to: { x: rest.x, y: rest.y - 112 * k }, ms: 700, rests: 320, heavy: 120, heard: 'iron', drawn: true } },
      behind(g, art, near) {
        const come = comes(0, 700, t);
        g.save(); g.translate(AWAY[0] * (1 - come) * unit, AWAY[1] * (1 - come) * unit);
        const dark = mix(0.15, 1, soft(0, 620, t)), shines = (more: number): string => `brightness(${(dark * (1 + more)).toFixed(2)})`, held = placed(hangs, turn, k, CRANE.hand);
        pinch(g, art, hangs, unit, { out: out(moved, 'along', near), k: 0.86, turn: -0.12 }, () => {
          g.strokeStyle = `rgba(122,116,106,${dark.toFixed(2)})`; g.lineWidth = Math.max(1.4, 9 * k); g.lineCap = 'butt';
          CRANE.cables.forEach(([x, y], i) => { const [ex, ey] = CRANE.eyes[i]!, a = on(x, y), b = held(ex, ey); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); });
          g.filter = shines(0.25 * near('along')); hung(g, hangs, turn, k, CRANE.hand, () => { const im = art('crane-grab'); g.drawImage(im, CRANE.grab[0], CRANE.grab[1], im.width * CRANE.more, im.height * CRANE.more); }); g.filter = 'none';
        });
        g.filter = shines(0); hung(g, side, 0, k, CRANE.mid, () => { const im = art('crane-arm'); g.drawImage(im, CRANE.x, 0, im.width * CRANE.more, im.height * CRANE.more); });
        g.restore(); g.filter = 'none';
        // He takes the finger, and shakes it.
        const much = out(moved, 'hire', near), shakes = moved?.id === 'hire' ? moved.done : 0, shaken = shakes === 0 ? 0 : 7 * Math.sin((shakes / 460) * 2 * Math.PI) * (1 - soft(420, 620, shakes)) * unit;
        he.draw(g, art, much === 0 ? {} : { between: () => { finger(g, art, { x: his.x, y: his.y + shaken }, unit, { out: much, k: 1.15, turn: 0.5 }); if (much > 0.9) he.again(g, art, HIS); } });
      },
    };
  },
};
