// A Dummy: herself once more, over her, but blown up out of thin hide with not enough gas in it, cold and in folds. She pumps her own blood into that, and from the head to the tail it grows as tight and as warm as she is, one arm of it after the other; or she pulls a length of its hide off and lays it on her own.
import type { Spot } from '../../client/fight/arms-types.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { inked } from '../dress.ts';
import { type Art, type Call, type G, hung, placed, scrap, shines } from './call.ts';

/** In dots of both pictures, which lie on one another: how large one is, their middle, the hatch it is filled through, and the length of hide that comes off: its corners, and where a hand has that. */
const IT = { k: 0.62, mid: [640, 240], wide: 1280, high: 470, neck: [1048, 240], strip: (inked ? [[392, 384], [520, 392], [600, 382], [742, 392], [880, 384], [868, 446], [760, 434], [640, 448], [520, 436], [402, 448]] : [[430, 332], [880, 332], [880, 380], [430, 380]]) as readonly P[], hold: (inked ? [640, 390] : [655, 334]) as P } as const;
/** It is seen in slices so broad, each a little further on in the wave that goes through it: there is only gas in it. The blood comes in at the hatch and goes through it to its tail; so broad is the edge of that. */
const SLICE = 10, EDGE = 170;
function fills(g: G, cold: ReturnType<Art>, warm: ReturnType<Art>, now: number, full: number): void {
  const front = mix(IT.wide, -EDGE, full), { width: w, height: h } = cold; if (w < 2) return;
  for (let x = 0; x < w; x += SLICE) {
    const wide = Math.min(SLICE, w - x), there = Math.min(1, Math.max(0, (x - front) / EDGE)), sinks = (1 - there) * (6 * Math.sin(now * 0.9 + x * 0.008) + 3 * Math.sin(now * 1.7 - x * 0.017));
    if (there < 1) g.drawImage(cold, x, 0, wide, h, x, sinks, wide + 0.6, h - 0.4 * sinks); if (there > 0 && warm.width > 2) { g.globalAlpha = there; g.drawImage(warm, x, 0, wide, h, x, 0, wide + 0.6, h); g.globalAlpha = 1; }
  }
}
export const dummy: Call = {
  pictures: () => ['dummy', 'dummy-warm'],
  desk: { mid: [1120, 212], unit: 1, her: lies, words: 480, answers: { warm: { at: [96, 246, 400], thing: [1336, 172, 92, 96, 0] }, graft: { at: [96, 386, 400], thing: [984, 258, 291, 50, 0] } } },
  phone: { mid: [586, 112], unit: 0.44, words: 312, answers: { warm: { at: [16, 126, 204], thing: [680, 92, 44, 48, 0] }, graft: { at: [16, 212, 204], thing: [524, 130, 132, 28, 0] } } },
  at({ mid, unit, now, of }, t, moved) {
    const pumped = moved?.id === 'warm' ? moved.done : 0, off = moved?.id === 'graft' ? moved : null, q = comes(0, AT.there, t);
    // Three strokes of a heart, and it is full.
    const full = 0.34 * soft(60, 260, pumped) + 0.33 * soft(420, 620, pumped) + 0.33 * soft(780, 980, pumped), k = IT.k * unit, at = { x: mid.x + 160 * (1 - q) * unit, y: mid.y + (6 * Math.sin(now * 0.37) - 70 * (1 - q)) * unit }, turn = (0.05 * Math.sin(now * 0.23) - 0.04) * (1 - 0.7 * full), on = placed(at, turn, k, IT.mid as P);
    const neck = on(...IT.neck), hold = on(...IT.hold), rib = of('rib:2') ?? { x: mid.x - 180 * unit, y: mid.y + 420 * unit }, lain: Spot = { x: rib.x, y: rib.y - 60 * unit };
    const strip = (g: G): void => { g.beginPath(); IT.strip.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); g.closePath(); };
    return {
      hands: [],
      deeds: { warm: { takes: 'hand', to: { x: neck.x, y: neck.y + 20 * unit }, ms: 640, rests: 1350 }, graft: { takes: 'thing', from: hold, r: 6 * unit, hangs: true, to: lain, ms: 860, rests: 420, heavy: 130, heard: 'flesh' } },
      draw(g, art, _web, near) {
        shines(g, mix(0.16, 1, soft(0, AT.there, t)) * (1 + 0.14 * Math.max(near('warm'), near('graft'))));
        hung(g, at, turn, k * (1 + 0.012 * Math.sin((pumped / 360) * Math.PI) ** 2 * (pumped > 0 ? 1 : 0)), IT.mid as P, () => {
          if (full > 0.999) g.drawImage(art('dummy-warm'), 0, 0); else { const [sheet, laid] = scrap(IT.wide, IT.high); fills(laid, art('dummy'), art('dummy-warm'), now, full); g.drawImage(sheet, 0, 0, IT.wide, IT.high, 0, 0, IT.wide, IT.high); }
          // Where a length of it has come off one looks into it.
          if (off !== null) { g.filter = 'none'; g.save(); strip(g); g.fillStyle = `rgba(${inked ? '92,80,100' : '34,14,26'},${(0.9 * soft(0, 0.2, off.go)).toFixed(2)})`; g.fill(); g.restore(); }
        });
        if (off !== null) hung(g, off.at, turn * (1 - off.go), k, IT.hold, () => { g.filter = 'none'; g.save(); strip(g); g.clip(); g.drawImage(art('dummy'), 0, 0); g.restore(); });
        g.filter = 'none';
      },
    };
  },
};
