// An Officer Thrown Out: an officer of the Court, put off his ship, as a camera for heat sees him, in the hand he has crept into; beside him his little boat with its one lit window, and the hammer of a Melk ship that it has in tow.
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, rings, soft } from '../../client/signals/scene.ts';
import { lies } from '../stand.ts';
import { type Call, hung, placed } from './call.ts';

/** Both as they are painted together, 1400 dots wide: where each lies and how large it is, where the cable goes from the one to the other, and where a hand has them, half as thick as they are there. */
const TOW = { k: 0.42, mid: [700, 460], boat: [21, 390, 271, 206], hammer: [514, 234, 867, 453], cable: [[286, 497], [532, 497]], holds: [140, 494], thick: 100, takes: [830, 460], wide: 226 } as const;
export const usher: Call = {
  pictures: () => ['usher-boat', 'usher-hammer'],
  desk: { mid: [622, 604], side: [1345, 422], unit: 1, who: { id: 'usher', to: 632 }, her: (box) => ({ ...lies(box), x: box.size.w * 0.69, y: box.size.h * 0.685, w: box.size.w * 0.545 }), words: 366, answers: { tea: { at: [672, 322, 330], thing: [0, 56, 632, 843, 0] }, tow: { at: [1052, 152, 232], thing: [1052, 380, 130, 100, 0] }, gun: { at: [1330, 92, 318], thing: [1262, 320, 376, 200, 0] } } },
  phone: { mid: [266, 262], side: [664, 222], unit: 0.42, who: { id: 'usher', to: 270 }, her: (box) => ({ ...lies(box), x: box.size.w * 0.736, y: box.size.h * 0.755, w: box.size.w * 0.462 }), words: 190, answers: { tea: { at: [284, 164, 200], thing: [0, 30, 270, 360, 0] }, tow: { at: [519, 62, 140], thing: [532, 200, 60, 46, 0] }, gun: { at: [668, 36, 168], thing: [628, 176, 166, 90, 0] } } },
  at({ mid, side, unit, now }, t, moved) {
    const k = TOW.k * unit, q = comes(0, AT.there + 100, t), at = { x: side.x + 460 * (1 - q) * unit, y: side.y + (4 * Math.sin(now * 0.5) - 40 * (1 - q)) * unit }, turn = 0.02 * Math.sin(now * 0.37), on = placed(at, turn, k, TOW.mid);
    const boat = on(...TOW.holds), hammer = on(...TOW.takes), tows = moved?.id === 'tow' ? moved : null, takes = moved?.id === 'gun' ? moved : null, pulls = tows === null ? { x: 0, y: 0 } : { x: tows.at.x - boat.x, y: tows.at.y - boat.y };
    // The cable goes taut, and what hangs on it swings a little; towed, it follows. Taken, it falls the last bit onto her hand.
    const swings = 0.03 * rings(AT.taut, 1200, t, 2), heavy = takes === null ? { x: 0.8 * pulls.x, y: 0.55 * pulls.y } : { x: takes.at.x - hammer.x, y: takes.at.y - hammer.y + (takes.done > 0 ? 16 * unit * (1 - Math.abs(rings(1, 360, takes.done, 1))) : 0) }, there = { x: hammer.x + heavy.x, y: hammer.y + heavy.y };
    return {
      hands: [],
      deeds: {
        tow: { takes: 'thing', from: boat, r: 0.9 * TOW.thick * k, to: { x: boat.x - 84 * unit, y: boat.y + 26 * unit }, ms: 720, rests: 300, heavy: 100, heard: 'line' },
        gun: { takes: 'thing', from: hammer, r: 0.9 * TOW.wide * k, to: { x: hammer.x - 30 * unit, y: hammer.y + 70 * unit }, ms: 760, rests: 420, heavy: 170, heard: 'iron' },
        // Her own hand lies down on the edge of his painting, beside the one he sits in, and stays.
        tea: { takes: 'hand', to: mid, ms: 760, rests: 900 },
      },
      draw(g, art, _web, near) {
        const dark = mix(0.12, 1, soft(0, AT.there * 0.7, t)), shines = (more: number): string => `brightness(${(dark * (1 + more)).toFixed(2)})`, part = (name: string, [x, y, w, h]: readonly [number, number, number, number]): void => g.drawImage(art(name), x, y, w, h);
        const from = on(...TOW.cable[0]), a = { x: from.x + pulls.x, y: from.y + pulls.y }, b = placed(there, turn + swings, k, TOW.takes)(...TOW.cable[1]), slack = takes === null ? 0 : 60 * unit * takes.go;
        g.strokeStyle = `rgba(116,110,104,${dark.toFixed(2)})`; g.lineWidth = Math.max(1.4, 9 * k); g.lineCap = 'butt'; g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo((a.x + b.x) / 2, (a.y + b.y) / 2 + slack, b.x, b.y); g.stroke();
        g.filter = shines(0.2 * near('gun')); hung(g, there, turn + swings - 0.1 * (takes?.go ?? 0), k, TOW.takes, () => part('usher-hammer', TOW.hammer));
        g.filter = shines(0.25 * near('tow')); hung(g, { x: boat.x + pulls.x, y: boat.y + pulls.y }, turn, k, TOW.holds, () => part('usher-boat', TOW.boat)); g.filter = 'none';
      },
    };
  },
};
