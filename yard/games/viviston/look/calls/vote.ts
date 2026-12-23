// A Worn-Out Crew: nobody has come. One arm pulls on over her brow, and one has let go. The one is laid down, or the other is let go for good; or she only presses on.
import { AT } from '../../client/signals/moments.ts';
import { comes, falls, mix, rings, soft } from '../../client/signals/scene.ts';
import { bowed, type Call } from './call.ts';

export const vote: Call = {
  pictures: () => [],
  desk: { mid: [832, 300], unit: 1, answers: { talk: { at: [1010, 214, 350], thing: [1120, 350, 230, 120, 0] }, leave: { at: [380, 300, 360], thing: [430, 560, 170, 210, 0] }, on: { at: [1392, 330, 256] } } },
  phone: { mid: [422, 120], unit: 0.42, answers: { talk: { at: [470, 104, 180], thing: [510, 176, 110, 50, 0] }, leave: { at: [246, 128, 176], thing: [226, 262, 80, 90, 0] }, on: { at: [674, 128, 160] } } },
  at({ unit, now, of }, t, moved) {
    const bow = of('rib:0') ?? { x: 0, y: 0 }, stern = of('rib:4') ?? bow, down = moved?.id === 'talk' ? moved : null, off = moved?.id === 'leave' ? moved : null;
    // Where the one strains to, and the other hangs: over her brow, and down over her side.
    const ahead = { x: bow.x + 128 * unit, y: bow.y - 196 * unit }, hangs = { x: stern.x + 66 * unit, y: stern.y + 34 * unit };
    return {
      deeds: { talk: { takes: 'thing', from: ahead, r: 0, by: 0, to: { x: bow.x + 30 * unit, y: bow.y - 86 * unit }, ms: 620, rests: 200 }, leave: { takes: 'thing', from: hangs, r: 0, by: 1, to: { x: hangs.x - 250 * unit, y: hangs.y - 330 * unit }, ms: 700, rests: 200 } },
      hands: [
        { near: bow.x - 190 * unit, does: (lies, rest) => {
          const go = comes(AT.pulls, AT.pulls + 420, t), strain = go * (7 * Math.sin(now * 1.7) + 3 * Math.sin(now * 4.1)) * unit * (1 - (down?.go ?? 0)), palm = bowed(rest.palm, { x: ahead.x + strain, y: ahead.y }, go, 30 * unit);
          return { ...lies, size: lies.size * mix(1, 1.3, go), palm: down?.at ?? palm, lit: go > 0.02 && (down?.go ?? 0) < 0.8 ? 1 : 0, tremble: 0.2 * go * (1 - (down?.go ?? 0)) };
        } },
        { near: stern.x + 40 * unit, does: (lies, rest) => {
          const lifts = soft(40, 300, t) * (1 - soft(AT.lets, AT.lets + 120, t)), go = falls(AT.lets, AT.lets + 380, t), swing = (26 * rings(AT.lets + 380, 900, t, 2) + 5 * Math.sin(now * 0.7)) * unit * go;
          const there = { x: hangs.x + swing, y: hangs.y }, own = { x: mix(rest.palm.x, there.x, go), y: mix(rest.palm.y, there.y, go) - 34 * lifts * unit };
          return { ...lies, size: lies.size * mix(1, 1.18, go), palm: off?.at ?? own, tired: 0.75 * go * (1 - (off?.go ?? 0)), limp: off === null ? go : 0, lit: off !== null ? 1 : go > 0 || lifts > 0 ? 0.42 : 0 };
        } },
      ],
      draw: () => undefined,
    };
  },
};
