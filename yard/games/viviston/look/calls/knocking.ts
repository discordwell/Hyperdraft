// The Stowaway: one of her containers, held out before us, with the marks of a fist in its wall. Somebody is in there, and has a light.
import { AT } from '../../client/signals/moments.ts';
import { mix, rings, soft } from '../../client/signals/scene.ts';
import { lies } from '../stand.ts';
import { bowed, type Call, hung } from './call.ts';

/** In dots of the picture: its size, how large a dot is there, the seam of its door, and the marks. */
const BOX = { w: 900, h: 350, k: 0.56, seam: [853, 46, 312], marks: [735, 170] } as const;
export const knocking: Call = {
  pictures: () => ['box-knocked'], box: true,
  desk: { mid: [960, 228], unit: 1, her: lies, words: 480, answers: { open: { at: [1240, 138, 372], thing: [1140, 126, 90, 206, 0] }, supper: { at: [130, 256, 420], thing: [706, 126, 430, 206, 0], right: true } } },
  phone: { mid: [470, 92], unit: 0.42, answers: { open: { at: [598, 52, 214], thing: [548, 46, 48, 96, 0] }, supper: { at: [402, 142, 200], thing: [356, 46, 190, 96, 0] } } },
  at({ mid, unit, now, of, box }, t, moved) {
    const from = of(box.id), rack = from === null ? mid : { x: from.x, y: from.y - 0.8 * from.r }, small = from === null ? 130 * unit : (from.r / 0.6) * 2.33, large = BOX.w * BOX.k * unit, tall = (large * BOX.h) / BOX.w;
    const go = soft(AT.out, 520, t), hop = AT.knocks.reduce((a: number, at) => a + rings(at, 170, t, 1.5), 0), out = { x: mid.x, y: mid.y - tall / 2 }, hangs = bowed(rack, out, go, 50 * unit), w = mix(small, large, go), k = w / BOX.w;
    const spot = (x: number, y: number) => ({ x: out.x + (x - BOX.w / 2) * BOX.k * unit, y: out.y + y * BOX.k * unit }), door = spot(BOX.seam[0], 190), marks = spot(...BOX.marks);
    return {
      deeds: { open: { takes: 'hand', to: { x: door.x + 62 * unit, y: door.y + 34 * unit }, rests: 420 }, supper: { takes: 'hand', to: { x: marks.x - 24 * unit, y: marks.y + 34 * unit }, rests: 360 } },
      hands: [{ near: out.x - 240 * unit, does: (own) => {
        const size = own.size * mix(1.1, 1.5, go), at = { x: hangs.x, y: hangs.y - 5 * hop * unit };
        return { ...own, size, palm: { x: at.x - 0.67 * size, y: at.y - 0.86 * size }, on: { ...at, r: size, is: 'thing', hull: 'box' }, lit: 1 };
      } }],
      draw(g, art, web, near) {
        const at = web(0); if (at === null) return;
        const opens = moved?.id === 'open' ? soft(0, 380, moved.done) : 0, comesNear = Math.max(near('open'), near('supper'));
        hung(g, at, at.turn + 0.012 * Math.sin(now * 0.8) + 0.022 * hop, k, [BOX.w / 2, 0], () => {
          g.drawImage(art('box-knocked'), 0, 0);
          // The light in there flickers as her hand comes near, and falls out as the door gives.
          const [x, y0, y1] = BOX.seam, flickers = comesNear > 0.02 && comesNear < 0.97 ? 0.5 + 0.5 * Math.sin(comesNear * 19) : 1, lit = soft(AT.light, AT.light + 160, t) * (0.85 + 0.15 * Math.sin(now * 2.1)) * flickers;
          g.fillStyle = `rgba(120,34,30,${(0.92 * (1 - lit)).toFixed(3)})`; g.fillRect(x - 3, y0, 6, y1 - y0);
          for (const [wide, much] of [[44, 0.14], [15, 0.3], [4, 0.95]] as const) { const wider = wide + 60 * opens * (wide > 20 ? 2 : 1); g.fillStyle = `rgba(255,206,140,${(much * lit).toFixed(3)})`; g.fillRect(x - (wider * (1 - opens * 0.5)) / 2, y0, wider, y1 - y0); }
        });
      },
    };
  },
};
