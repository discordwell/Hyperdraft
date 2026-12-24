// A Dummy: herself once more, over her, but blown up out of thin hide with not enough gas in it, cold and in folds. She pumps her own blood into that, and it stands there as tight and as warm as she is; or she pulls a length of its hide off and lays it on her own.
import type { Spot } from '../../client/fight/arms-types.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { type Art, type Call, type G, hung, placed } from './call.ts';

/** In dots of both pictures, which lie on one another: how large one is, their middle, the neck it is filled at, and the length of hide that comes off: its corners, and where a hand has that. */
const IT = { k: 0.66, mid: [640, 250], neck: [560, 440], strip: [[420, 230], [760, 222], [770, 320], [600, 334], [430, 322]], hold: [600, 226] } as const;
/** It is seen in slices so broad, each a little further on in the wave that goes through it: there is only gas in it. */
const SLICE = 12;
function wobbles(g: G, im: ReturnType<Art>, now: number, much: number): void {
  const { width: w, height: h } = im; if (much < 0.02 || w < 2) { g.drawImage(im, 0, 0); return; }
  for (let x = 0; x < w; x += SLICE) { const wide = Math.min(SLICE, w - x), sinks = much * (6 * Math.sin(now * 0.9 + x * 0.008) + 3 * Math.sin(now * 1.7 - x * 0.017)); g.drawImage(im, x, 0, wide, h, x, sinks, wide + 0.6, h - 0.4 * sinks); }
}
export const dummy: Call = {
  pictures: () => ['dummy', 'dummy-warm'],
  desk: { mid: [1120, 200], unit: 1, her: lies, words: 480, answers: { warm: { at: [96, 246, 400], thing: [980, 250, 170, 110, 0] }, graft: { at: [96, 386, 400], thing: [960, 130, 250, 90, 0] } } },
  phone: { mid: [580, 96], unit: 0.44, words: 312, answers: { warm: { at: [16, 126, 204], thing: [518, 118, 76, 50, 0] }, graft: { at: [16, 226, 204], thing: [510, 66, 110, 40, 0] } } },
  at({ mid, unit, now, of }, t, moved) {
    const pumped = moved?.id === 'warm' ? moved.done : 0, off = moved?.id === 'graft' ? moved : null, q = comes(0, AT.there, t);
    // Three strokes of a heart, and it is full.
    const full = 0.34 * soft(60, 260, pumped) + 0.33 * soft(420, 620, pumped) + 0.33 * soft(780, 980, pumped), k = IT.k * unit, at = { x: mid.x + 160 * (1 - q) * unit, y: mid.y + (6 * Math.sin(now * 0.37) - 70 * (1 - q)) * unit }, turn = (0.05 * Math.sin(now * 0.23) - 0.04) * (1 - 0.7 * full), on = placed(at, turn, k, IT.mid as P);
    const neck = on(...IT.neck), hold = on(...IT.hold), rib = of('rib:2') ?? { x: mid.x - 180 * unit, y: mid.y + 420 * unit }, lain: Spot = { x: rib.x, y: rib.y - 60 * unit };
    const strip = (g: G): void => { g.beginPath(); IT.strip.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); g.closePath(); };
    return {
      hands: [],
      deeds: { warm: { takes: 'hand', to: { x: neck.x, y: neck.y + 26 * unit }, ms: 640, rests: 1350 }, graft: { takes: 'thing', from: hold, r: 6 * unit, hangs: true, to: lain, ms: 860, rests: 420, heavy: 130, heard: 'flesh' } },
      draw(g, art, _web, near) {
        g.filter = `brightness(${(mix(0.16, 1, soft(0, AT.there, t)) * (1 + 0.14 * Math.max(near('warm'), near('graft')))).toFixed(2)})`;
        hung(g, at, turn, k * (1 + 0.012 * Math.sin((pumped / 360) * Math.PI) ** 2 * (pumped > 0 ? 1 : 0)), IT.mid as P, () => {
          if (full < 1) wobbles(g, art('dummy'), now, 1 - full); if (full > 0) { g.globalAlpha = full; g.drawImage(art('dummy-warm'), 0, 0); g.globalAlpha = 1; }
          // Where a length of it has come off one looks into it.
          if (off !== null) { g.filter = 'none'; g.save(); strip(g); g.fillStyle = `rgba(34,14,26,${(0.9 * soft(0, 0.2, off.go)).toFixed(2)})`; g.fill(); g.restore(); }
        });
        if (off !== null) hung(g, off.at, turn * (1 - off.go), k, IT.hold as P, () => { g.filter = 'none'; g.save(); strip(g); g.clip(); g.drawImage(art('dummy'), 0, 0); g.restore(); });
        g.filter = 'none';
      },
    };
  },
};
