// Stuck Together: a Raider has run into the side of a Conclave up to its shoulders. Both have their engines on, and all it gets them is that they turn a little.
import type { Spot } from '../../client/fight/arms-types.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, rings, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { inked } from '../dress.ts';
import { RAIDER } from './raider.ts';
import { type Call, hung, placed } from './call.ts';

/** In the pixels of the widest page, from where the bow has gone in: the Conclave, a cube without a window and one line round it as thin as a hair (WORLD.md), out of the painted stone of the Court until it has a painting of its own; and the Raider, in its own dots, seen the other way round. */
const CUBE = inked ? ({ picture: 'conclave-ink-page', at: [-26, -148], size: [262, 305], line: null, fires: [[232, -82], [232, 88]] } as const) : ({ picture: 'sentence-block', at: [-22, -128], size: [276, 255], line: 0.47, fires: [[262, -66], [262, 58]] } as const), IT = { k: 0.56 * RAIDER.size, bow: (inked ? [90, 260] : [150, 120]) as P } as const;
/** A number between 0 and 1 that is always the same for these. */
const some = (a: number, b: number): number => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
export const stuck: Call = {
  pictures: () => [...RAIDER.parts, 'fire', CUBE.picture],
  desk: { mid: [1240, 206], unit: 1, her: lies, words: 460, answers: { pull: { at: [96, 242, 400], thing: [600, 160, 480, 90, -3] }, push: { at: [96, 350, 400], thing: [1218, 78, 276, 255, 0] } } },
  phone: { mid: [640, 100], unit: 0.44, answers: { pull: { at: [16, 126, 210], thing: [358, 80, 212, 40, -3] }, push: { at: [16, 190, 210], thing: [630, 44, 122, 112, 0] } } },
  at({ mid, unit, now }, t, moved) {
    // They have met before she comes: she sees them turn on the spot, first one way and then the other.
    const q = comes(0, AT.there, t), pulls = moved?.id === 'pull' ? moved.go : 0, turn = 0.05 + 0.05 * Math.sin(now * 0.45) * (1 - pulls) - 0.1 * (1 - q), at: Spot = { x: mid.x + (260 * (1 - q) + 1.4 * Math.sin(now * 29)) * unit, y: mid.y + (1.4 * Math.sin(now * 25 + 1) + 4 * rings(AT.there, 700, t, 1.4) - 40 * (1 - q)) * unit };
    const on = placed(at, turn, unit, [0, 0]), raider = placed(at, turn, IT.k * unit, [RAIDER.w - IT.bow[0], IT.bow[1]]), hull = raider(RAIDER.w - RAIDER.stern[0], RAIDER.stern[1]), r = RAIDER.thick * IT.k * unit, [cx, cy] = CUBE.at, [cw, ch] = CUBE.size, under = on(cx + cw * 0.42, cy + ch);
    return {
      hands: [],
      deeds: { pull: { takes: 'hand', to: { x: hull.x - 6 * unit, y: hull.y + r + 28 * unit }, on: { ...hull, r, is: 'ship', hull: 'over' }, ms: 620, rests: 520 }, push: { takes: 'hand', to: { x: under.x, y: under.y + 24 * unit }, ms: 620, rests: 520 } },
      draw(g, art, _web, near) {
        const dark = mix(0.14, 1, soft(0, AT.there * 0.8, t)), lit = (id: string, more = 1): string => `brightness(${(dark * more * (1 + 0.22 * near(id))).toFixed(2)})`, fire = art('fire');
        const burns = (x: number, y: number, long: number, high: number, i: number): void => { const l = long * q * (1 + 0.12 * Math.sin(now * 23 + 2 * i) + 0.08 * Math.sin(now * 41 + i)); g.drawImage(fire, x, y - high / 2, l, high); };
        hung(g, at, turn, IT.k * unit, [RAIDER.w - IT.bow[0], IT.bow[1]], () => {
          g.translate(RAIDER.w, 0); g.scale(-1, 1); g.filter = 'none'; RAIDER.fires.forEach(([x, y], i) => burns(x - 6, y, 0.84 * RAIDER.fire[0], RAIDER.fire[1], i));
          g.filter = lit('pull'); for (const name of RAIDER.parts) g.drawImage(art(name), 0, 0);
        });
        hung(g, at, turn, unit, [0, 0] satisfies P, () => {
          g.filter = 'none'; CUBE.fires.forEach(([x, y], i) => burns(x - 8, y, 120, 44, i + 2));
          g.filter = lit('push', inked ? 1 : 0.86); g.drawImage(art(CUBE.picture), cx, cy, cw, ch); g.filter = 'none';
          if (CUBE.line !== null) { g.strokeStyle = 'rgba(14,10,18,0.85)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + 2, cy + ch * CUBE.line + 8); g.lineTo(cx + 20, cy + ch * CUBE.line); g.lineTo(cx + cw - 3, cy + ch * CUBE.line); g.stroke(); }
          // Its side has cracked round the bow, and it grinds there.
          g.strokeStyle = 'rgba(20,14,24,0.9)'; g.lineJoin = 'round';
          for (let i = 0; i < 9; i++) { const way = -1.35 + 0.34 * i, far = 34 + 60 * some(i, 3), a = way + 0.35 * (some(i, 5) - 0.5); g.lineWidth = 3.4 - 2 * some(i, 7); g.beginPath(); g.moveTo(-4 + 14 * Math.cos(way), 22 * Math.sin(way)); g.lineTo(-4 + 0.55 * far * Math.cos(a), 0.62 * far * Math.sin(a)); g.lineTo(-4 + far * Math.cos(way), far * Math.sin(way)); g.stroke(); }
          const beat = Math.floor(now * 14), part = now * 14 - beat; g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
          for (let i = 0; i < 8; i++) { const way = Math.PI * (0.62 + 0.76 * some(beat, i)), far = 14 + 70 * some(i, beat + 3) * (0.4 + part), long = 7 + 15 * some(beat + 5, i); g.strokeStyle = `rgba(255,${200 + Math.round(50 * some(i, beat))},170,${(0.85 * q * (1 - 0.6 * part)).toFixed(3)})`; g.lineWidth = 1.7; g.beginPath(); g.moveTo(-16 + Math.cos(way) * far, Math.sin(way) * far); g.lineTo(-16 + Math.cos(way) * (far + long), Math.sin(way) * (far + long)); g.stroke(); }
        });
      },
    };
  },
};
