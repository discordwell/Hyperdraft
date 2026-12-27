// The Officer Returns: a block of the Court has come down over her, larger than the page. One shutter goes up in it, and there he leans out, as a camera for heat sees him, and has to put up his hand. Her hand is laid on his sill, and stays; or a container is set down on that for his report.
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import { sound } from '../../client/sound/mouth.ts';
import { lies } from '../stand.ts';
import { inked } from '../dress.ts';
import type { P } from '../ships.ts';
import type { Art, Call, G } from './call.ts';

/** In dots of the picture of the block: how large one is, and on its under side, what of it is drawn as it is painted, its left edge and its under side, and what is stretched, for it goes on far beyond the page. */
const BLOCK = { k: 0.62, under: 0.5, front: 67, cols: [110, 900, 982], rows: [170, 745, 898] } as const;
/** From the middle of the opening, in pixels of the widest page: half as wide and as high as that is, the front's left edge and its foot, and the sill. */
const OPEN = { w: 169, h: 225 } as const, FRONT = { left: -455, foot: 251 } as const, SILL = { from: -352, to: 218, y: 225, high: 20 } as const, FAR = 3200;
const COLOURS = { front: '#fdf7ea', side: '#cbbcd8', under: '#b9a9ca', line: '#26212c', sill: '#efe9dc' } as const;
/** All of it in ink: the front of the block, its left side and its under side, the shutter that goes up in it, him, and the sill he leans on. Drawn out of a picture of a small block its lines were smeared over the page (2026-12-27). */
function wall(g: G, art: Art, near: (id: string) => number, { x, y, unit, lifts }: { readonly x: (at: number) => number; readonly y: (at: number) => number; readonly unit: number; readonly lifts: number }): void {
  const left = x(FRONT.left), foot = y(FRONT.foot), far = FAR * unit, deep = 46 * unit, drop = 62 * unit, wide = Math.max(1.6, 3.2 * unit), [ox, oy, ow, oh] = [x(-OPEN.w), y(-OPEN.h), 2 * OPEN.w * unit, 2 * OPEN.h * unit];
  const face = (points: readonly P[], fill: string): void => { g.beginPath(); points.forEach(([a, b], i) => (i === 0 ? g.moveTo(a, b) : g.lineTo(a, b))); g.closePath(); g.fillStyle = fill; g.fill(); g.stroke(); };
  g.save(); g.lineJoin = 'round'; g.strokeStyle = COLOURS.line; g.lineWidth = wide;
  face([[left, foot], [left - deep, foot + drop], [left - deep, -far], [left, -far]], COLOURS.side); face([[left, foot], [left - deep, foot + drop], [far, foot + drop], [far, foot]], COLOURS.under); face([[left, -far], [far, -far], [far, foot], [left, foot]], COLOURS.front);
  // The opening: his picture is all that is in it, and the shutter goes up before that.
  g.save(); g.beginPath(); g.rect(ox, oy, ow, oh); g.clip(); g.filter = near('stop') > 0.02 ? `brightness(${(1 + 0.12 * near('stop')).toFixed(2)})` : 'none'; g.drawImage(art('usher-shutter'), ox, oy, ow, oh); g.filter = 'none';
  if (lifts < 1) { const shut = oy - oh * lifts; g.fillStyle = COLOURS.sill; g.fillRect(ox, shut, ow, oh); for (const at of [0.2, 0.4, 0.6, 0.8, 1]) { g.beginPath(); g.moveTo(ox, shut + oh * at); g.lineTo(ox + ow, shut + oh * at); g.stroke(); } } g.restore();
  g.lineWidth = 1.5 * wide; g.strokeRect(ox, oy, ow, oh); g.lineWidth = wide;
  const [sx, sy, sw, sh, out] = [x(SILL.from), y(SILL.y), (SILL.to - SILL.from) * unit, SILL.high * unit, 12 * unit]; face([[sx, sy], [sx + sw, sy], [sx + sw - out, sy + out], [sx - out, sy + out]], near('seize') > 0.5 ? '#ffffff' : COLOURS.front); face([[sx - out, sy + out], [sx + sw - out, sy + out], [sx + sw - out, sy + out + sh], [sx - out, sy + out + sh]], COLOURS.side); face([[sx + sw, sy], [sx + sw - out, sy + out], [sx + sw - out, sy + out + sh], [sx + sw, sy + sh]], COLOURS.under);
  g.restore();
}
export const usherAgain: Call = {
  pictures: () => ['court-over', 'usher-shutter'],
  hears: [{ at: 0, say: () => sound.comes({ whose: 'court', gain: -5 }) }, { at: AT.opening + 260, say: () => sound.ajar() }],
  desk: { mid: [1304, 287], unit: 1, her: (box) => ({ ...lies(box), x: 880, y: box.size.h * 0.8, w: 690 }), words: 700, answers: { stop: { at: [62, 252, 340], thing: [1135, 62, 338, 450, 0] }, seize: { at: [440, 252, 350], thing: [976, 448, 146, 64, 0] } } },
  phone: { mid: [702, 138], unit: 0.4, her: (box) => ({ ...lies(box), x: 480, y: box.size.h * 0.795, w: 296 }), words: 470, answers: { stop: { at: [14, 112, 200], thing: [634, 48, 136, 180, 0] }, seize: { at: [240, 112, 220], thing: [570, 200, 60, 28, 0] } } },
  at({ mid, unit, now }, t, moved) {
    const q = comes(0, AT.there, t), down = -300 * (1 - q) + 1.6 * Math.sin(now * 0.4), y = (at: number): number => mid.y + (at + down) * unit, x = (at: number): number => mid.x + at * unit, k = BLOCK.k * unit, lifts = soft(AT.opening + 240, AT.opening + 760, t);
    return {
      hands: [],
      deeds: {
        stop: { takes: 'hand', to: { x: x(20), y: y(SILL.y + SILL.high) + 20 * unit }, on: { x: x(20), y: y(SILL.y + SILL.high * 0.5), r: 12 * unit, is: 'thing', hull: 'over' }, ms: 640, rests: 620 },
        seize: { takes: 'box', to: { x: x(-255), y: y(SILL.y + 2) }, turn: 0, wide: 138 * unit, ms: 560, rests: 440 },
      },
      // Behind her hands: an arm that goes to his sill is seen all the way.
      beside: true, behind(g, art, near) {
        if (inked) return void wall(g, art, near, { x, y, unit, lifts });
        const im = art('court-over'), [c1, c2, c3] = BLOCK.cols, [r1, r2, r3] = BLOCK.rows, left = x(FRONT.left) - BLOCK.front * k, foot = y(FRONT.foot), lit = inked ? 1 : mix(0.1, 0.84, soft(0, 760, t));
        g.save(); g.filter = `brightness(${lit.toFixed(2)})`;
        // Its edges as they are painted, and its stone drawn out over the edge of the page.
        for (const [sx, sw, dx, dw] of [[0, c1, left, c1 * k], [c1, c2 - c1, left + c1 * k - 0.5, FAR * unit]] as const) { if (im.width < c3) break; g.drawImage(im, sx, r1, sw, r2 - r1, dx, foot - FAR * 0.5 * unit, dw, FAR * 0.5 * unit); g.drawImage(im, sx, r2, sw, r3 - r2, dx, foot - 0.5, dw, (r3 - r2) * BLOCK.under * unit); }
        g.filter = 'none';
        // The light on it comes from her side and is lost higher up.
        if (!inked) { const lost = g.createLinearGradient(x(-420), y(240), x(560), y(-420)); lost.addColorStop(0, 'rgba(18,8,24,0)'); lost.addColorStop(0.45, 'rgba(18,8,24,.3)'); lost.addColorStop(1, 'rgba(18,8,24,.86)'); g.fillStyle = lost; g.fillRect(x(FRONT.left), foot - FAR * 0.5 * unit, FAR * unit, FAR * 0.5 * unit); }
        // The one line round it, as thin as a hair, that goes round the opening too.
        g.strokeStyle = 'rgba(22,14,26,.72)'; g.lineWidth = Math.max(1, 2 * unit); g.beginPath(); g.moveTo(x(FRONT.left), y(-56)); g.lineTo(x(-OPEN.w - 64), y(-56)); g.lineTo(x(-OPEN.w - 64), y(-OPEN.h + 60)); g.stroke(); g.beginPath(); g.moveTo(x(OPEN.w + 64), y(-OPEN.h + 60)); g.lineTo(x(OPEN.w + 64), y(-56)); g.lineTo(x(FAR), y(-56)); g.stroke();
        // The opening: his picture is all that is in it, and the shutter goes up before that.
        const [ox, oy, ow, oh] = [x(-OPEN.w), y(-OPEN.h), 2 * OPEN.w * unit, 2 * OPEN.h * unit]; g.fillStyle = inked ? '#2b2630' : '#0c0714'; g.fillRect(ox - 7 * unit, oy - 7 * unit, ow + 14 * unit, oh + 7 * unit);
        g.save(); g.beginPath(); g.rect(ox, oy, ow, oh); g.clip(); g.filter = near('stop') > 0.02 ? `brightness(${(1 + 0.12 * near('stop')).toFixed(2)})` : 'none'; g.drawImage(art('usher-shutter'), ox, oy, ow, oh); g.filter = `brightness(${(inked ? 0.94 : lit * 0.72).toFixed(2)})`;
        const shut = oy - oh * lifts; if (lifts < 1 && im.width >= c3) { g.drawImage(im, 300, 300, 400, 420, ox, shut, ow, oh); g.filter = 'none'; g.fillStyle = inked ? '#2b2630' : 'rgba(12,6,18,.7)'; for (const at of [0.2, 0.4, 0.6, 0.8]) g.fillRect(ox, shut + oh * at, ow, Math.max(1, 2 * unit)); g.fillStyle = '#0c0714'; g.fillRect(ox, shut + oh - 5 * unit, ow, 5 * unit); } g.restore();
        // The sill stands out of the wall, lit from above.
        const [sx, sy, sw, sh] = [x(SILL.from), y(SILL.y), (SILL.to - SILL.from) * unit, SILL.high * unit]; g.fillStyle = inked ? 'rgba(86,99,122,.5)' : 'rgba(10,5,16,.4)'; g.fillRect(sx + 8 * unit, sy + sh, sw, 14 * unit);
        const top = Math.round((inked ? 236 : 214 / 0.84) * lit * (1 + 0.1 * near('seize'))), side = Math.round((inked ? 190 : 142 / 0.84) * lit); g.fillStyle = `rgb(${top},${top},${top - 6})`; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + sw, sy); g.lineTo(sx + sw - 9 * unit, sy + 8 * unit); g.lineTo(sx - 9 * unit, sy + 8 * unit); g.closePath(); g.fill(); g.fillStyle = `rgb(${side},${side + 2},${side + 4})`; g.fillRect(sx - 9 * unit, sy + 8 * unit, sw, sh - 8 * unit);
        g.restore();
      },
    };
  },
};
