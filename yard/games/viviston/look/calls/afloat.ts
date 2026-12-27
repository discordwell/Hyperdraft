// The Pilot Without a Ship: one hand of hers is very near to us, and from the tip of its long finger hangs a pilot in a white suit, small, by both his hands. Far behind him his ship drifts in two halves, and between them something still burns, now more, now less (asked for so, 2026-12-24).
import { AT } from '../../client/signals/moments.ts';
import { clamp, comes, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { TONES } from '../flank.ts';
import { inSkin } from '../hide.ts';
import { inked, styleA } from '../dress.ts';
import { type Call, dyed, type G, hung, placed, shines } from './call.ts';

/** In dots of the hand, that is seen the other way round: its size, the tip of its finger, from where on its arm goes on down as far as the page does; and how large it is. */
const HAND = styleA ? { w: 700, h: 700, tip: [36, 160], goes: 640, k: 0.645 } as const : { w: 480, h: 523, tip: [162, 121], goes: 440, k: 0.92 } as const;
/** In dots of his picture: where his gloves meet, and how large he is. */
const HE = { gloves: [134, 24], k: 0.274 } as const;
/** In dots of his ship: its size, where it is broken, and for each half how far it has drifted from there and how it lies. */
const SHIP = { w: 1185, h: inked ? 470 : 242, broken: 610, k: inked ? 0.38 : 0.42, halves: [{ from: 0, to: 640, x: -46, y: -14, turn: 0.2 }, { from: 580, to: 1185, x: 62, y: 34, turn: -0.3 }] } as const;
const LONG = styleA ? 1500 : 1180, made = new WeakMap<object, HTMLCanvasElement>();
/** That hand in her own skin, and its arm drawn out downwards, darker the farther it is from the hand, as they all are. */
function whole(im: HTMLImageElement | HTMLCanvasElement): HTMLCanvasElement {
  const had = made.get(im); if (had !== undefined) return had;
  const c = Object.assign(document.createElement('canvas'), { width: HAND.w, height: LONG }), g = c.getContext('2d') as G, skin = inked ? im : inSkin(im, TONES.pale); g.drawImage(skin, 0, HAND.goes, HAND.w, 8, 0, HAND.goes, HAND.w, LONG - HAND.goes); g.clearRect(0, 0, HAND.w, HAND.goes); g.drawImage(skin, 0, 0, HAND.w, HAND.goes, 0, 0, HAND.w, HAND.goes);
  if (inked) { if ('naturalWidth' in im) made.set(im, c); return c; }
  const shade = g.createLinearGradient(0, 330, 0, 900); shade.addColorStop(0, 'rgba(94,38,84,0)'); shade.addColorStop(1, 'rgba(94,38,84,.86)'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = shade; g.fillRect(0, 0, HAND.w, LONG); if ('naturalWidth' in im) made.set(im, c); return c;
}
export const afloat: Call = {
  pictures: () => ['fight-finger', 'pilot-holds', 'corvette-broken'],
  desk: { mid: [styleA ? 1296 : 1366, 176], side: [912, 214], unit: 1, her: lies, words: 540, answers: { keep: { at: [96, 252, 400], thing: [690, 140, 450, 150, 0] }, box: { at: [96, 376, 380], thing: [styleA ? 1060 : 1130, 246, 150, 80, 0] } } },
  phone: { mid: [styleA ? 668 : 712, 88], side: [492, 108], unit: 0.5, words: 330, answers: { keep: { at: [16, 130, 210], thing: [366, 66, 220, 80, 0] }, box: { at: [16, 206, 200], thing: [styleA ? 538 : 582, 122, 74, 40, 0] } } },
  at({ mid, side, unit, now }, t, moved) {
    const q = comes(0, AT.there + 200, t), k = HAND.k * unit, found = moved?.id === 'keep' ? soft(80, 620, moved.done) : 0, at = { x: mid.x + 380 * (1 - q) * unit, y: mid.y + (60 * (1 - q) + 3 * Math.sin(now * 0.6)) * unit }, turn = 0.05 * (1 - q) + 0.008 * Math.sin(now * 0.5), on = placed(at, turn, k, HAND.tip as P), tip = on(HAND.tip[0], HAND.tip[1]);
    // He swings on when the hand has stopped, and less and less.
    const swings = 0.62 * Math.sin((t - 250) / 210) * Math.exp(-Math.max(0, t - 250) / 620) * soft(0, 250, t) + 0.05 * Math.sin(now * 1.1), wreck = { x: side.x + 5 * Math.sin(now * 0.2) * unit, y: side.y + 4 * Math.sin(now * 0.31) * unit }, w = SHIP.k * unit;
    return {
      hands: [],
      deeds: {
        keep: { takes: 'hand', to: { x: wreck.x + 6 * unit, y: wreck.y + 34 * unit }, ms: 760, rests: 900 },
        box: { takes: 'box', to: { x: mid.x - 142 * unit, y: mid.y + 144 * unit }, turn: -0.06, wide: 130 * unit, ms: 600, rests: 420 },
      },
      behind(g, art, near) {
        const seen = soft(0, 700, t), fire = seen * (0.5 + 0.2 * Math.sin(now * 5.3) * Math.sin(now * 1.9) + 0.4 * near('keep') + 0.4 * found), ship = art('corvette-broken'), im = inked ? ship : dyed(ship, 'brightness(.5)'), more = Math.max(0.4 * near('keep'), 0.34 * found);
        g.globalAlpha = seen; if (!inked) { const glow = g.createRadialGradient(wreck.x, wreck.y, 0, wreck.x, wreck.y, 130 * unit); glow.addColorStop(0, `rgba(255,170,84,${clamp(0.75 * fire).toFixed(3)})`); glow.addColorStop(0.3, `rgba(226,96,48,${clamp(0.34 * fire).toFixed(3)})`); glow.addColorStop(1, 'rgba(120,30,40,0)'); g.fillStyle = glow; g.fillRect(wreck.x - 130 * unit, wreck.y - 130 * unit, 260 * unit, 260 * unit); }
        SHIP.halves.forEach(({ from, to, x, y, turn: lie }, i) => hung(g, { x: wreck.x + x * unit, y: wreck.y + y * unit }, lie + 0.02 * Math.sin(now * 0.23 + 2 * i), w, [SHIP.broken, SHIP.h / 2], () => { g.drawImage(im, from, 0, to - from, SHIP.h, from, 0, to - from, SHIP.h); if (more > 0.01) { g.globalAlpha = more; g.drawImage(ship, from, 0, to - from, SHIP.h, from, 0, to - from, SHIP.h); g.globalAlpha = seen; } }));
        // Small pieces of it have not gone far.
        g.fillStyle = '#6d675c'; for (let i = 0; i < 9; i++) { const a = i * 2.4 + now * 0.03, r = (70 + 17 * i) * unit; hung(g, { x: wreck.x + Math.cos(a) * r * 1.5, y: wreck.y + Math.sin(a) * r * 0.5 }, a * 3 + now * 0.2, unit * (0.7 + 0.12 * (i % 4)), [0, 0], () => { g.beginPath(); g.moveTo(-7, -2); g.lineTo(5, -4); g.lineTo(8, 2); g.lineTo(-4, 4); g.closePath(); g.fill(); }); }
        g.globalAlpha = 1;
        // Another of them is out of it, and holds up both arms.
        if (found > 0.01) hung(g, { x: wreck.x + 40 * unit, y: wreck.y - (30 + 34 * found) * unit }, 0.3 - 0.2 * found, 0.105 * unit, HE.gloves as P, () => { g.globalAlpha = found; g.drawImage(art('pilot-holds'), 0, 0); g.globalAlpha = 1; });
      },
      draw(g, art, _web, near) {
        const im = art('fight-finger');
        const him = (): void => hung(g, { x: tip.x, y: tip.y - 4 * unit }, swings, HE.k * unit, HE.gloves as P, () => { shines(g, 1 + 0.14 * near('box')); g.drawImage(art('pilot-holds'), 0, 0); g.filter = 'none'; });
        hung(g, at, turn, k, HAND.tip as P, () => { g.translate(HAND.w, 0); g.scale(-1, 1); if (im.width > 0) g.drawImage(whole(im), 0, 0); });
        him();
      },
    };
  },
};
