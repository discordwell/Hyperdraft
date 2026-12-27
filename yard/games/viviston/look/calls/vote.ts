// A Worn-Out Crew: nobody has come, and the crew sit about in her passage. One arm pulls on over her brow, and one has let go. The one is laid down, or the other is let go for good; or she only presses on.
import { AT } from '../../client/signals/moments.ts';
import { comes, falls, mix, rings, soft } from '../../client/signals/scene.ts';
import { lies } from '../stand.ts';
import { styleA } from '../dress.ts';
import { bowed, type Call, type Lay } from './call.ts';

/** Who it is about is seen beside her: half of them asleep where they sat down, and half with their jackets on. With only her two hands to look at nobody was tired there (2026-12-27). */
const DESK: Lay = { mid: [832, 300], unit: 0.8, who: { id: 'crewWorn', to: 760, over: true }, her: (box) => ({ ...lies(box), x: 1130, y: box.size.h * 0.715, w: 980 }), words: 700, answers: { talk: { at: [1340, 236, 290], thing: [1360, 400, 190, 110, 0] }, leave: { at: [800, 236, 250], thing: [760, 640, 150, 200, 0] }, on: { at: [1070, 236, 250] } } };
const PHONE: Lay = { mid: [422, 120], unit: 0.36, who: { id: 'crewWorn', to: 344, over: true }, her: (box) => ({ ...lies(box), x: 566, y: box.size.h * 0.74, w: 430 }), words: 470, answers: { talk: { at: [690, 94, 146], thing: [664, 200, 100, 60, 0] }, leave: { at: [360, 94, 164], thing: [360, 264, 70, 90, 0] }, on: { at: [534, 94, 146] } } };
export const vote: Call = {
  pictures: () => [],
  desk: styleA ? DESK : { mid: [832, 300], unit: 1, her: lies, answers: { talk: { at: [1370, 236, 282], thing: [1270, 392, 240, 130, 0] }, leave: { at: [250, 254, 360], thing: [340, 548, 150, 240, 0] }, on: { at: [1010, 196, 320] } } },
  phone: styleA ? PHONE : { mid: [422, 120], unit: 0.42, answers: { talk: { at: [470, 104, 180], thing: [510, 176, 110, 50, 0] }, leave: { at: [246, 128, 176], thing: [200, 242, 80, 90, 0] }, on: { at: [674, 128, 160] } } },
  at({ unit, now, of }, t, moved) {
    const bow = of('rib:0') ?? { x: 0, y: 0 }, stern = of('rib:4') ?? bow, down = moved?.id === 'talk' ? moved : null, off = moved?.id === 'leave' ? moved : null;
    // Where the one strains to, and the other hangs: over her brow, and down over her side.
    const ahead = { x: bow.x + 200 * unit, y: bow.y - 235 * unit }, hangs = { x: stern.x - 62 * unit, y: stern.y + 36 * unit };
    return {
      deeds: { talk: { takes: 'thing', from: ahead, r: 0, by: 0, to: { x: bow.x + 185 * unit, y: bow.y - 146 * unit }, ms: 620, rests: 200 }, leave: { takes: 'thing', from: hangs, r: 0, by: 1, to: { x: hangs.x - 250 * unit, y: hangs.y - 330 * unit }, ms: 700, rests: 200, heard: 'skin' } },
      hands: [
        { near: bow.x + 30 * unit, does: (mine, rest) => {
          const go = comes(AT.pulls, AT.pulls + 420, t), strain = go * (7 * Math.sin(now * 1.7) + 3 * Math.sin(now * 4.1)) * unit * (1 - (down?.go ?? 0)), palm = bowed(rest.palm, { x: ahead.x + strain, y: ahead.y }, go, 30 * unit);
          return { ...mine, size: mine.size * mix(1, 1.3, go), palm: down?.at ?? palm, lit: go > 0.02 && (down?.go ?? 0) < 0.8 ? 1 : 0, tremble: 0.2 * go * (1 - (down?.go ?? 0)) };
        } },
        { near: stern.x - 160 * unit, does: (mine, rest) => {
          const lifts = soft(40, 300, t) * (1 - soft(AT.lets, AT.lets + 120, t)), go = falls(AT.lets, AT.lets + 380, t), swing = (26 * rings(AT.lets + 380, 900, t, 2) + 5 * Math.sin(now * 0.7)) * unit * go;
          const there = { x: hangs.x + swing, y: hangs.y }, own = { x: mix(rest.palm.x, there.x, go), y: mix(rest.palm.y, there.y, go) - 34 * lifts * unit };
          return { ...mine, palm: off?.at ?? own, tired: 0.12 * go * (1 - (off?.go ?? 0)), limp: off === null ? go : 0, lit: off !== null ? 1 : go > 0 || lifts > 0 ? 0.42 : 0 };
        } },
      ],
      draw: () => undefined,
    };
  },
};
