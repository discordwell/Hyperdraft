// The Docks of Viviston: the city stands so near behind her that only its great gate and what grows round that is on the page. Half out of the gate hangs a gun that was a ship, on five ropes from five platforms with searchlights, and one after another they go taut. She pulls it out, and the searchlights go dark; or two containers are set down in the gate (asked for so, 2026-12-24).
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, rings, soft } from '../../client/signals/scene.ts';
import type { P } from '../ships.ts';
import { lies } from '../stand.ts';
import { inked } from '../dress.ts';
import { type Call, dyed, hung, placed, scrap, shines } from './call.ts';
import { SEARCHLIGHT, searchlight } from './searchlight.ts';

/** In dots of the city: the middle of the gate, and half as wide as that is; how large it is drawn. */
const CITY = inked ? ({ gate: [821, 688], r: 204, k: 0.67 } as const) : ({ gate: [827, 749], r: 226, k: 0.6 } as const);
/** In dots of the gun, that is seen the other way round, its teeth to the left: its size, its middle; and where each line holds it. */
type Gun = { readonly picture: string; readonly w: number; readonly h: number; readonly mid: P; readonly k: number; readonly held: readonly P[]; /** From where to where along it the dark of the gate takes it. */ readonly ends: readonly [number, number]; /** Whether its picture has its teeth to the right. */ readonly turned: boolean };
const GUN: Gun = inked
  ? { picture: 'raider-ink-bow', w: 660, h: 325, mid: [330, 170], k: 0.5, held: [[130, 92], [220, 64], [310, 40], [400, 26], [490, 22]], ends: [470, 640], turned: false }
  : { picture: 'loose-wreck-lance', w: 620, h: 201, mid: [300, 104], k: 0.56, held: [[84, 78], [150, 56], [214, 38], [282, 18], [334, 60]], ends: [330, 600], turned: true };
/** The five searchlights over the gate, from its middle, how wide each is, and how it is turned. */
const FIVE = [[-252, -46, 74, -0.5], [-166, -134, 80, -0.24], [0, -172, 86, 0.04], [166, -134, 80, 0.28], [252, -46, 74, 0.5]] as const;
export const eastSide: Call = {
  pictures: () => ['city-near', GUN.picture, ...SEARCHLIGHT],
  desk: { mid: [1186, 280], unit: 1, her: (box) => ({ ...lies(box), y: lies(box).y + 34 }), words: 610, answers: { take: { at: [96, 240, 380], thing: [970, 236, 250, 110, -8] }, send: { at: [96, 380, 380], thing: [1222, 270, 120, 100, 0] } } },
  phone: { mid: [606, 128], unit: 0.44, words: 370, answers: { take: { at: [16, 124, 200], thing: [500, 112, 110, 50, -8] }, send: { at: [16, 208, 200], thing: [616, 138, 54, 46, 0] } } },
  at({ mid, unit, now }, t, moved) {
    const off = moved?.id === 'take' ? moved : null, fed = moved?.id === 'send' ? soft(0, 500, moved.done) : 0, k = GUN.k * unit, comes_ = comes(0, 900, t), hangs = { x: mid.x + mix(30, -96, comes_) * unit, y: mid.y + (26 + 16 * (1 - soft(AT.five[0], AT.five[4], t)) + 7 * rings(AT.five[4], 600, t, 2)) * unit }, at = off?.at ?? hangs, turn = -0.13 + 0.012 * Math.sin(now * 0.5) - 0.12 * (off?.go ?? 0), on = placed(at, turn, k, GUN.mid);
    /** How much light each searchlight has. */
    const lights = FIVE.map((_, i) => (off !== null && off.done > 0 ? 1 - soft(110 * i, 110 * i + 170, off.done) : 1) * soft(AT.five[i]!, AT.five[i]! + 120, t)), all = lights.reduce((a, b) => a + b, 0) / 5;
    return {
      hands: [],
      deeds: {
        take: { takes: 'thing', from: hangs, r: 0.5 * GUN.h * k * 0.7, to: { x: hangs.x - 120 * unit, y: hangs.y + 120 * unit }, ms: 900, rests: 900, heavy: 200, heard: 'iron' },
        send: { takes: 'box', n: 2, to: { x: mid.x + 88 * unit, y: mid.y + 92 * unit }, turn: 0, wide: 104 * unit, ms: 640, rests: 700 },
      },
      behind(g, art, near) {
        const seen = soft(0, 700, t), city = art('city-near'), light = Math.min(1, 0.68 * all + 0.4 * fed); g.globalAlpha = seen;
        hung(g, mid, 0, CITY.k * unit, CITY.gate as P, () => {
          if (inked) return void g.drawImage(city, 0, 0);
          g.drawImage(dyed(city, 'brightness(.58)'), 0, 0); if (light > 0.01) { g.globalAlpha = seen * light; g.drawImage(city, 0, 0); g.globalAlpha = seen; }
          // Somebody is at work in there.
          const [x, y] = CITY.gate, r = CITY.r, much = 0.16 + 0.2 * all + 0.3 * Math.max(near('send'), fed), deep = g.createRadialGradient(x, y + 0.7 * r, 10, x, y + 0.5 * r, 1.3 * r); deep.addColorStop(0, `rgba(255,186,140,${much.toFixed(2)})`); deep.addColorStop(1, 'rgba(120,30,60,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = deep; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
        });
        g.globalAlpha = 1;
      },
      draw(g, art, _web, near) {
        const gun = art(GUN.picture);
        FIVE.forEach(([x, y, size, lean], i) => {
          const from = { x: mid.x + x * unit, y: mid.y + y * unit }, [hx, hy] = GUN.held[i]!, to = on(hx, hy), lit = lights[i]!, slack = (1 - soft(AT.five[i]!, AT.five[i]! + 90, t)) * 46 * unit;
          // In ink they are five ropes, each from the platform of a searchlight.
          if (inked) { if (lit > 0.02 || t < AT.five[i]!) for (const [wide, colour] of [[5, '#2b2630'], [2.6, '#c98f6a']] as const) { g.strokeStyle = colour; g.lineCap = 'round'; g.lineWidth = Math.max(1, wide * unit); g.beginPath(); g.moveTo(from.x, from.y); g.quadraticCurveTo((from.x + to.x) / 2, (from.y + to.y) / 2 + slack, to.x, to.y); g.stroke(); } }
          else if (lit > 0.02 || t < AT.five[i]!) { g.globalCompositeOperation = 'lighter'; for (const [wide, much] of [[9, 0.12], [2.2, 0.85]] as const) { g.strokeStyle = `rgba(255,240,206,${(much * mix(t < AT.five[i]! ? 0.25 : 0, 1, lit) * (0.86 + 0.14 * Math.sin(now * 3 + i))).toFixed(3)})`; g.lineWidth = wide * unit; g.beginPath(); g.moveTo(from.x, from.y); g.quadraticCurveTo((from.x + to.x) / 2, (from.y + to.y) / 2 + slack, to.x, to.y); g.stroke(); } g.globalCompositeOperation = 'source-over'; }
          searchlight(g, art, from, size * unit, lean + 0.03 * Math.sin(now * 0.4 + i), inked && t < AT.five[4] ? 1 : lit, 0.62 * lit, soft(0, 500, t));
        });
        if (gun.width === 0) return;
        // As far as it is still in the gate one does not see it.
        const [sheet, s] = scrap(GUN.w, GUN.h); s.save(); if (GUN.turned) { s.translate(GUN.w, 0); s.scale(-1, 1); } shines(s, 1 + 0.25 * near('take')); s.drawImage(gun, 0, 0); s.filter = 'none'; s.restore();
        const inside = 1 - (off?.go ?? 0); if (inside > 0.01) { s.globalCompositeOperation = 'destination-out'; const shade = s.createLinearGradient(GUN.ends[0], 0, GUN.ends[1], 0); shade.addColorStop(0, 'rgba(0,0,0,0)'); shade.addColorStop(1, `rgba(0,0,0,${inside.toFixed(2)})`); s.fillStyle = shade; s.fillRect(GUN.ends[0], 0, GUN.w - GUN.ends[0], GUN.h); s.globalCompositeOperation = 'source-over'; }
        hung(g, at, turn, k, GUN.mid, () => g.drawImage(sheet, 0, 0, GUN.w, GUN.h, 0, 0, GUN.w, GUN.h));
      },
    };
  },
};
