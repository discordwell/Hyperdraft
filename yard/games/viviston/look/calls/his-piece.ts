// The Captain You Beat: he sits on a small open craft, alone, and points at the piece of his ship that has grown into her: the very one she took last. Sold or swapped, a hand of hers pulls it out of her and brings it to him (asked for so, 2026-12-24).
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import { lies } from '../stand.ts';
import { type Art, type Call, type G, hung, placed } from './call.ts';

/** In the dots of him, seen the other way round, for he points at the right: how large one is, his middle, his finger, and what lies before him on his craft. In an art of his own, so nothing is laid over him and no hand holds him. */
const HE = { w: 980, h: 658, k: 0.58, mid: [490, 329], finger: [976, 82], craft: [860, 500] } as const;
/** The piece, in the pixels of the widest page: at most so long and so broad, how much of it is in her, how it leans. */
const PIECE = { long: 372, broad: 236, sunk: 0.2, leans: 0.14, thick: 74 } as const;
/** It stands on end, however it is painted. */
function stands(g: G, art: Art, name: string, unit: number): void {
  const im = art(name), lying = im.width > 1.2 * im.height, [long, broad] = lying ? [im.width, im.height] : [im.height, im.width], k = Math.min(PIECE.long / long, PIECE.broad / broad) * unit;
  g.rotate(PIECE.leans); g.translate(0, -(0.5 - PIECE.sunk) * long * k); if (lying) g.rotate(-Math.PI / 2); g.scale(k, k); g.drawImage(im, -im.width / 2, -im.height / 2);
}
export const hisPiece: Call = {
  pictures: (_box, piece) => ['captain-beaten', piece],
  desk: { mid: [826, 246], side: [1386, 552], unit: 1, her: lies, words: 420, answers: { sell: { at: [1288, 92, 320], thing: [1296, 226, 240, 316, 0] }, swap: { at: [96, 238, 400] }, learn: { at: [96, 384, 400], thing: [544, 62, 568, 372, 0] } } },
  phone: { mid: [350, 152], side: [600, 258], unit: 0.42, answers: { sell: { at: [572, 46, 220], thing: [560, 120, 104, 134, 0] }, swap: { at: [16, 106, 200] }, learn: { at: [16, 188, 200], thing: [232, 74, 238, 156, 0] } } },
  at({ mid, side, unit, now, piece }, t, moved) {
    const q = comes(0, AT.there, t), at = { x: mid.x - 220 * (1 - q) * unit, y: mid.y + (5 * Math.sin(now * 0.7) + 24 * (1 - q)) * unit }, turn = 0.012 * Math.sin(now * 0.43), on = placed(at, turn, HE.k * unit, HE.mid), finger = on(...HE.finger), craft = on(...HE.craft);
    // Where a hand has it: the middle of what of it stands out of her.
    const top = { x: side.x + 24 * unit, y: side.y - 150 * unit }, pulled = moved !== null && moved.id !== 'learn' ? { x: moved.at.x - top.x, y: moved.at.y - top.y } : null, takes = { takes: 'thing', from: top, r: PIECE.thick * unit, ms: 820, rests: 420, heavy: 150, heard: 'flesh' } as const;
    const it = (g: G, art: Art, near: (id: string) => number): void => { g.save(); g.filter = `brightness(${(mix(0.3, 1, soft(0, 500, t)) * (1 + 0.25 * Math.max(near('sell'), near('swap'), 0.6 * near('learn')))).toFixed(2)})`; g.translate(side.x + (pulled?.x ?? 0), side.y + (pulled?.y ?? 0)); stands(g, art, piece, unit); g.restore(); };
    return {
      hands: [],
      deeds: { sell: { ...takes, to: { x: finger.x + 96 * unit, y: finger.y + 60 * unit } }, swap: { ...takes, to: { x: craft.x + 150 * unit, y: craft.y - 20 * unit } }, learn: { takes: 'hand', to: { x: top.x - 120 * unit, y: top.y + 30 * unit }, ms: 640, rests: 620 } },
      // As long as it is in her she is before it.
      behind(g, art, near) { if (pulled === null) it(g, art, near); },
      draw(g, art, _web, near) {
        g.save(); g.globalAlpha = soft(0, 420, t); hung(g, at, turn, HE.k * unit, HE.mid, () => { g.translate(HE.w, 0); g.scale(-1, 1); g.drawImage(art('captain-beaten'), 0, 0); }); g.restore();
        if (pulled !== null) it(g, art, near);
      },
    };
  },
};
