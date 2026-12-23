// One Degree Too Warm: an officer of the Court, put off his ship, in a blanket, stands in her hand; beside him his little boat with its one lit window, and the hammer of a Melk ship that it has in tow.
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, rings, soft } from '../../client/signals/scene.ts';
import { type Call, hung, placed } from './call.ts';
import { standsOf } from '../stand.ts';
import { open, out, person, pinch } from './people.ts';

/** Both as they are painted together, 1400 dots wide: where each lies and how large it is, where the cable goes from the one to the other, and where a hand has them, half as thick as they are there. */
const TOW = { k: 0.46, mid: [700, 460], boat: [21, 390, 271, 206], hammer: [514, 234, 867, 453], cable: [[286, 497], [532, 497]], holds: [140, 494], thick: 100, takes: [830, 460], wide: 226 } as const;
/** In dots of the officer: where he is held. */
const FEET = [388, 950] as const;
export const usher: Call = {
  pictures: () => ['whole-usher', 'hold-palm', 'hold-long', 'hold-up-front', 'usher-boat', 'usher-hammer'],
  desk: { mid: [740, 435], side: [1290, 190], unit: 1, her: standsOf, words: 520, answers: { tea: { at: [96, 262, 360], thing: [590, 70, 300, 370, 0], right: true }, tow: { at: [930, 286, 280], thing: [972, 150, 140, 110, 0] }, gun: { at: [1250, 322, 380], thing: [1200, 80, 410, 220, 0] } } },
  phone: { mid: [390, 196], side: [650, 84], unit: 0.44, her: standsOf, words: 280, answers: { tea: { at: [40, 122, 224], thing: [326, 40, 128, 160, 0], right: true }, tow: { at: [478, 116, 146], thing: [506, 60, 70, 60, 0] }, gun: { at: [636, 134, 200], thing: [606, 32, 190, 104, 0] } } },
  at(room, t, moved) {
    const { side, unit, now } = room, he = person('whole-usher', FEET, room, t), k = TOW.k * unit, q = comes(0, AT.there + 100, t), at = { x: side.x + 460 * (1 - q) * unit, y: side.y + (4 * Math.sin(now * 0.5) - 40 * (1 - q)) * unit }, turn = 0.02 * Math.sin(now * 0.37), on = placed(at, turn, k, TOW.mid);
    const boat = on(...TOW.holds), hammer = on(...TOW.takes), tows = moved?.id === 'tow' ? moved : null, takes = moved?.id === 'gun' ? moved : null, pulls = tows === null ? { x: 0, y: 0 } : { x: tows.at.x - boat.x, y: tows.at.y - boat.y };
    // The cable goes taut, and what hangs on it swings a little; towed, it follows. Taken, it falls the last bit onto her hand.
    const swings = 0.03 * rings(AT.taut, 1200, t, 2), heavy = takes === null ? { x: 0.8 * pulls.x, y: 0.55 * pulls.y } : { x: takes.at.x - hammer.x, y: takes.at.y - hammer.y + (takes.done > 0 ? 16 * unit * (1 - Math.abs(rings(1, 360, takes.done, 1))) : 0) }, lies = { x: hammer.x + heavy.x, y: hammer.y + heavy.y };
    return {
      hands: null,
      deeds: {
        tow: { takes: 'thing', from: boat, r: TOW.thick * k, to: { x: boat.x + 96 * unit, y: boat.y + 104 * unit }, ms: 720, rests: 300, heavy: 100, heard: 'line', drawn: true },
        gun: { takes: 'thing', from: hammer, r: TOW.wide * k, to: { x: hammer.x - 40 * unit, y: hammer.y + 90 * unit }, ms: 760, rests: 420, heavy: 170, heard: 'iron', drawn: true },
        tea: { takes: 'hand', to: he.at, drawn: true, ms: 760, rests: 1150 },
      },
      behind(g, art, near) {
        const dark = mix(0.12, 1, soft(0, AT.there * 0.7, t)), shines = (more: number): string => `brightness(${(dark * (1 + more)).toFixed(2)})`, part = (name: string, [x, y, w, h]: readonly [number, number, number, number]): void => g.drawImage(art(name), x, y, w, h);
        const from = on(...TOW.cable[0]), a = { x: from.x + pulls.x, y: from.y + pulls.y }, b = placed(lies, turn + swings, k, TOW.takes)(...TOW.cable[1]), slack = takes === null ? 0 : 60 * unit * takes.go;
        g.strokeStyle = `rgba(116,110,104,${dark.toFixed(2)})`; g.lineWidth = Math.max(1.4, 9 * k); g.lineCap = 'butt'; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + slack, b.x, b.y); g.stroke();
        open(g, art, { x: hammer.x + 30 * unit, y: hammer.y + (60 + 90 * (takes?.go ?? 0)) * unit }, unit, { out: out(moved, 'gun', near), k: 1.05, turn: 0.35, other: true }, () => { g.filter = shines(0.2 * near('gun')); hung(g, lies, turn + swings - 0.1 * (takes?.go ?? 0), k, TOW.takes, () => part('usher-hammer', TOW.hammer)); g.filter = 'none'; });
        const boats = { x: boat.x + pulls.x, y: boat.y + pulls.y }; pinch(g, art, boats, unit, { out: out(moved, 'tow', near), k: 0.78, turn: -0.34, other: true }, () => { g.filter = shines(0.25 * near('tow')); hung(g, boats, turn, k, TOW.holds, () => part('usher-boat', TOW.boat)); g.filter = 'none'; });
        // Her other hand comes, and the fingers of both close round him, slowly, and stay.
        const much = out(moved, 'tea', near), round = moved?.id === 'tea' ? soft(0, 900, moved.done) : 0, come = 1 - (1 - much) ** 2;
        he.draw(g, art, much === 0 ? {} : { closes: 0.5 * round, other: { x: -60 * (1 - come) * unit, y: 330 * (1 - come) * unit, turn: 0.5 * round } });
      },
    };
  },
};
