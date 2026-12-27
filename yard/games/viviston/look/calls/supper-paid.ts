// The Stowaway's Loot: the container that somebody lived in stands on its end over her. Its door falls open, and nobody is in there; a bowl comes out, licked clean, and after it, one by one, what lay under the floor: what they took along from the Court.
import type { Spot } from '../../client/fight/arms-types.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, rings, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { inked } from '../dress.ts';
import { lies } from '../stand.ts';
import { type Call, type G, hung, placed } from './call.ts';

/** In dots of the container, shut or open: how large one is, its middle, the end where its door is, how it is turned, and how half as thick it is where a hand has it. */
const BOX = { k: 0.47, mid: [450, 176], end: [950, 190], turn: 1.08, hold: [300, 352] } as const;
/** What comes out, by when: which part of which picture, how large one of its dots is, where it lies then from the end of the container, and how it is turned there. The first of them is within her reach. */
type Out = { readonly of: string; readonly at: readonly [number, number, number, number]; readonly k: number; readonly to: P; readonly turn: number; readonly waits: number };
/** In ink it is the very weapon one gets, and nothing else: scraps of ships told nobody what lay there (2026-12-27). */
const OUT: readonly [Out, ...Out[]] = inked ? [{ of: 'loose-rebuttal', at: [0, 0, 500, 560], k: 0.27, to: [150, 4], turn: 0.3, waits: 420 }] : [
  { of: 'splinters', at: [24, 200, 192, 44], k: 1.25, to: [118, -8], turn: 0.34, waits: 420 }, { of: 'splinters', at: [262, 163, 99, 70], k: 0.95, to: [262, -122], turn: -0.5, waits: 700 }, { of: 'torn', at: [3, 179, 272, 122], k: 0.62, to: [330, 44], turn: 0.22, waits: 960 },
  { of: 'splinters', at: [400, 40, 121, 82], k: 0.9, to: [430, -76], turn: 0.7, waits: 1180 },
], BOWL = { k: 0.62, to: [128, -148], turn: 0.5 } as const;
const BITE = OUT[0];
/** So wide these pictures were when the places above were taken; in ink they are finer. */
const WIDE: Readonly<Record<string, number>> = { splinters: 532, torn: 579 };
export const supperPaid: Call = {
  pictures: () => ['box-knocked', 'box-supper', 'supper-bowl', ...new Set(OUT.map(({ of }) => of))],
  desk: { mid: [864, 296], unit: 1, her: (box) => ({ ...lies(box), x: 540, y: box.size.h * 0.727, w: 900 }), words: 600, answers: { keep: { at: [62, 252, 400], thing: [762, 78, 220, 420, -28] }, under: { at: [1236, 92, 366], thing: [966, 428, 280, 90, 19] } } },
  phone: { mid: [412, 144], unit: 0.44, her: (box) => ({ ...lies(box), x: 234, y: box.size.h * 0.775, w: 330 }), words: 300, answers: { keep: { at: [14, 148, 220], thing: [366, 52, 92, 178, -28] }, under: { at: [606, 48, 224], thing: [456, 202, 124, 40, 19] } } },
  at({ mid, unit, now }, t, moved) {
    const keeps = moved?.id === 'keep' ? moved : null, takes = moved?.id === 'under' ? moved : null, k = BOX.k * unit, q = comes(0, 560, t), open = soft(AT.falls, AT.falls + 110, t);
    // It turns up out of the way it lies in her, and swings once as the door falls.
    const turn = BOX.turn * q + 0.035 * rings(AT.falls, 1100, t, 1.6) + 0.012 * Math.sin(now * 0.43) * (1 - (keeps?.go ?? 0)) - BOX.turn * 0.9 * (keeps?.go ?? 0), lay: Spot = { x: mid.x, y: mid.y + (60 * (1 - q) + 4 * Math.sin(now * 0.5)) * unit }, still = placed(lay, BOX.turn, k, BOX.mid)(...BOX.hold);
    const at = keeps === null ? lay : { x: lay.x + keeps.at.x - still.x, y: lay.y + keeps.at.y - still.y }, end = placed(lay, BOX.turn, k, BOX.mid)(...BOX.end);
    /** Where a thing is that has come out so far. */
    const drifts = (to: P, waits: number, i: number): Spot & { readonly out: number } => { const out = 1 - (1 - Math.min(1, Math.max(0, (t - AT.slips - waits) / 1100))) ** 3; return { out, x: end.x + (to[0] * out + 3 * Math.sin(now * 0.37 + 2 * i) * out) * unit, y: end.y + (to[1] * out - 26 * (1 - out) + 4 * Math.sin(now * 0.45 + i) * out) * unit }; };
    const bite = drifts(BITE.to, BITE.waits, 0), draws = (g: G, im: CanvasImageSource, [x, y, w, h]: readonly [number, number, number, number], one: Spot, way: number, size: number, more: number, fine = 1): void => { g.filter = `brightness(${(1 + more).toFixed(2)})`; hung(g, one, way, size * unit, [0, 0], () => g.drawImage(im, x * fine, y * fine, w * fine, h * fine, -w / 2, -h / 2, w, h)); g.filter = 'none'; };
    return {
      hands: [],
      deeds: {
        under: { takes: 'thing', from: bite, r: 0.42 * BITE.at[3] * BITE.k * unit, to: { x: bite.x - 60 * unit, y: bite.y + 86 * unit }, ms: 720, rests: 320, heavy: 90, heard: 'iron' },
        keep: { takes: 'thing', from: still, r: 6 * unit, to: { x: still.x + 40 * unit, y: still.y + 190 * unit }, ms: 900, rests: 360, heavy: 170, heard: 'iron' },
      },
      draw(g, art, _web, near) {
        const dark = mix(0.3, 1, soft(0, 420, t));
        // What has come out lies nearer to us than the container, and what is only coming still lies in it.
        hung(g, at, turn, k, BOX.mid, () => {
          g.filter = `brightness(${(dark * (1 + 0.16 * near('keep'))).toFixed(2)})`; if (open < 1) g.drawImage(art('box-knocked'), 0, 0); g.globalAlpha = open; g.drawImage(art('box-supper'), 0, 0); g.globalAlpha = 1; g.filter = 'none';
        });
        const bowl = drifts(BOWL.to, AT.falls + 40 - AT.slips, 7), im = art('supper-bowl'); if (bowl.out > 0) { g.globalAlpha = soft(0, 0.12, bowl.out); draws(g, im, [0, 0, im.width, im.height], bowl, BOWL.turn + 0.3 * now * 0.4, (BOWL.k * 84) / Math.max(1, im.width), 0); }
        OUT.forEach(({ of, at: from, k: size, to, turn: way, waits }, i) => {
          const one = drifts(to, waits, i); if (one.out <= 0) return; const held = i === 0 && takes !== null ? takes.at : one;
          g.globalAlpha = soft(0, 0.12, one.out); draws(g, art(of), from, held, way * mix(0.2, 1, one.out) + 0.04 * Math.sin(now * 0.3 + i) - 0.25 * (i === 0 ? (takes?.go ?? 0) : 0), size, i === 0 ? 0.35 * near('under') : 0.12 * near('under'), Math.max(1, art(of).width / (WIDE[of] ?? art(of).width)));
        });
        g.globalAlpha = 1;
      },
    };
  },
};
