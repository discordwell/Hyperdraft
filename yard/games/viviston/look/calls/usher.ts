// One Degree Too Warm: an officer of the Court, put off his ship, in a blanket; over her his little boat with its one lit window, and the hammer of a Melk ship that it has in tow.
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, rings, soft } from '../../client/signals/scene.ts';
import { type Call, hung, placed } from './call.ts';
import { beside, person } from './people.ts';

/** Both as they are painted together, 1400 dots wide: where each lies and how large it is, where the cable goes from the one to the other, and where a hand has them, half as thick as they are there. */
const TOW = { k: 0.5, mid: [700, 460], boat: [21, 390, 271, 206], hammer: [514, 234, 867, 453], cable: [[286, 497], [532, 497]], holds: [140, 494], thick: 100, takes: [830, 460], wide: 226 } as const;
/** His own two hands. */
const HANDS = [330, 640] as const;
export const usher: Call = {
  pictures: () => ['whole-usher', 'usher-boat', 'usher-hammer'],
  desk: { mid: [352, 0], side: [1230, 196], unit: 1, her: beside, words: 540, answers: { tea: { at: [540, 330, 230], thing: [160, 520, 360, 300, 0] }, tow: { at: [800, 286, 340], thing: [884, 150, 150, 120, 0] }, gun: { at: [1186, 330, 420], thing: [1130, 76, 450, 240, 0] } } },
  phone: { mid: [112, 0], side: [640, 86], unit: 0.44, her: beside, words: 330, answers: { tea: { at: [228, 140, 130], thing: [30, 230, 160, 130, 0] }, tow: { at: [392, 126, 150], thing: [486, 60, 70, 60, 0] }, gun: { at: [566, 138, 250], thing: [596, 32, 200, 104, 0] } } },
  at(room, t, moved) {
    const { side, unit, now } = room, he = person('whole-usher', 776, room, t), his = he.on(...HANDS), k = TOW.k * unit, q = comes(0, AT.there + 100, t), at = { x: side.x + 460 * (1 - q) * unit, y: side.y + (4 * Math.sin(now * 0.5) - 40 * (1 - q)) * unit }, turn = 0.02 * Math.sin(now * 0.37), on = placed(at, turn, k, TOW.mid);
    const boat = on(...TOW.holds), hammer = on(...TOW.takes), tows = moved?.id === 'tow' ? moved : null, takes = moved?.id === 'gun' ? moved : null, pulls = tows === null ? { x: 0, y: 0 } : { x: tows.at.x - boat.x, y: tows.at.y - boat.y };
    // The cable goes taut, and what hangs on it swings a little; towed, it follows. Taken, it falls the last bit onto her hand.
    const swings = 0.03 * rings(AT.taut, 1200, t, 2), heavy = takes === null ? { x: 0.8 * pulls.x, y: 0.55 * pulls.y } : { x: takes.at.x - hammer.x, y: takes.at.y - hammer.y + (takes.done > 0 ? 16 * unit * (1 - Math.abs(rings(1, 360, takes.done, 1))) : 0) }, lies = { x: hammer.x + heavy.x, y: hammer.y + heavy.y };
    return {
      hands: [],
      deeds: {
        tow: { takes: 'thing', from: boat, r: TOW.thick * k, to: { x: boat.x + 96 * unit, y: boat.y + 104 * unit }, ms: 720, rests: 300, heavy: 100 },
        gun: { takes: 'thing', from: hammer, r: TOW.wide * k, to: { x: hammer.x - 40 * unit, y: hammer.y + 90 * unit }, ms: 760, rests: 420, heavy: 170 },
        tea: { takes: 'hand', to: { x: his.x + 88 * unit, y: his.y - 30 * unit }, on: { ...his, r: 44 * unit, is: 'thing', hull: 'over' }, ms: 560, rests: 420 },
      },
      draw(g, art, _web, near) {
        const dark = mix(0.12, 1, soft(0, AT.there * 0.7, t)), shines = (more: number): string => `brightness(${(dark * (1 + more)).toFixed(2)})`, part = (name: string, [x, y, w, h]: readonly [number, number, number, number]): void => g.drawImage(art(name), x, y, w, h);
        const from = on(...TOW.cable[0]), a = { x: from.x + pulls.x, y: from.y + pulls.y }, b = placed(lies, turn + swings, k, TOW.takes)(...TOW.cable[1]), slack = takes === null ? 0 : 60 * unit * takes.go;
        g.strokeStyle = `rgba(116,110,104,${dark.toFixed(2)})`; g.lineWidth = Math.max(1.4, 9 * k); g.lineCap = 'butt'; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + slack, b.x, b.y); g.stroke();
        g.filter = shines(0.2 * near('gun')); hung(g, lies, turn + swings - 0.1 * (takes?.go ?? 0), k, TOW.takes, () => part('usher-hammer', TOW.hammer));
        g.filter = shines(0.25 * near('tow')); hung(g, { x: boat.x + pulls.x, y: boat.y + pulls.y }, turn, k, TOW.holds, () => part('usher-boat', TOW.boat));
        g.filter = 'none'; he.draw(g, art);
      },
    };
  },
};
