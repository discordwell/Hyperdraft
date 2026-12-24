// A Hand on Trial: the wall of the Court with its door and its three niches, and in the middle one, in a light from above, stands her strongest hand, by itself. When it serves, the niche is shut over it.
import type { Spot } from '../../client/fight/arms-types.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import { lies } from '../stand.ts';
import { bowed, type Call, type Deed, type Doing, type Lay, placed } from './call.ts';

/** In dots of the wall: its door, and the opening of the niche in the middle: left, top, width, height. */
const WALL = { picture: 'appeal-page', k: 0.84, w: 1200, h: 266, door: [106, 48, 112, 172], niche: [570, 46, 216, 164] } as const, SHUT = { picture: 'appeal-shut', at: [0, 90, 552, 398] } as const;
const MID = { desk: { mid: [1090, 188], unit: 1 }, phone: { mid: [570, 92], unit: 0.44 } } as const, FIRST = { desk: [96, 236, 400], phone: [16, 104, 204] } as const, SECOND = { desk: [96, 356, 400], phone: [16, 166, 204] } as const;

/** `stands`: her hand is in the niche. `into` and `knocks`: the answer that shuts it in there, and the one that goes to the door. */
function court(stands: boolean, into: string | null, knocks: string | null): Call {
  const lay = (form: 'desk' | 'phone'): Lay => {
    const { mid: [mx, my], unit } = MID[form], k = WALL.k * unit, seat = ([x, y, w, h]: readonly [number, number, number, number]): readonly [number, number, number, number, number] => [mx + (x - WALL.w / 2) * k, my + (y - WALL.h / 2) * k, w * k, h * k, 0];
    return { ...MID[form], ...(form === 'desk' ? { her: lies } : {}), answers: { ...(into === null ? {} : { [into]: { at: FIRST[form], thing: seat(WALL.niche) } }), ...(knocks === null ? {} : { [knocks]: { at: into === null ? FIRST[form] : SECOND[form], thing: seat(WALL.door) } }) } };
  };
  return {
    pictures: () => [WALL.picture, SHUT.picture], desk: lay('desk'), phone: lay('phone'),
    at({ mid, unit }, t, moved) {
      const k = WALL.k * unit, q = comes(0, AT.there, t), at: Spot = { x: mid.x, y: mid.y - 90 * (1 - q) * unit }, on = placed(at, 0, k, [WALL.w / 2, WALL.h / 2]);
      const [nx, ny, nw, nh] = WALL.niche, [dx, dy, dw, dh] = WALL.door, there = on(nx + nw / 2, ny + nh * 0.74), door = on(dx + dw / 2, dy + dh * 0.7), shuts = moved !== null && moved.id === into && moved.done > 0 ? soft(0, 300, moved.done) : 0;
      const deeds: Record<string, Deed> = {}; if (into !== null) deeds[into] = { takes: 'hand', to: there, by: 0, ms: 260, rests: 620 }; if (knocks !== null) deeds[knocks] = { takes: 'hand', to: door, ms: 620, rests: 460 };
      const hands: readonly Doing[] = stands ? [{ near: there.x - 60 * unit, does: (own, rest) => { const go = soft(AT.there - 420, AT.there + 200, t); return { ...own, size: own.size * mix(1, 1.5, go), palm: bowed(rest.palm, there, go, 40 * unit), lit: go > 0.02 ? 1 : 0, tremble: 0.12 * go }; } }] : [];
      return {
        hands, deeds,
        behind(g, art, near) {
          const dark = mix(0.12, 0.9, soft(0, AT.there, t)), from = on(0, 0); g.filter = `brightness(${(dark * (1 + 0.18 * Math.max(...Object.keys(deeds).map(near)))).toFixed(2)})`; g.drawImage(art(WALL.picture), from.x, from.y, WALL.w * k, WALL.h * k); g.filter = 'none';
          // The light falls on whom they speak of: on the hand, or on the door where it has been let go.
          const [x, y, w, h] = stands ? WALL.niche : WALL.door, top = on(x + w * 0.38, y - 40), foot = on(x, y + h), lit = q * 0.5, tone = g.createLinearGradient(0, top.y, 0, foot.y); tone.addColorStop(0, `rgba(255,244,214,${(0.75 * lit).toFixed(3)})`); tone.addColorStop(1, `rgba(255,238,200,${(0.34 * lit).toFixed(3)})`);
          g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = tone; g.beginPath(); g.moveTo(top.x, top.y); g.lineTo(top.x + w * 0.24 * k, top.y); g.lineTo(foot.x + w * k, foot.y); g.lineTo(foot.x, foot.y); g.fill(); g.restore();
        },
        draw(g, art) {
          if (shuts <= 0) return; const a = on(nx, ny), [sx, sy, sw, sh] = SHUT.at, high = nh * k * 0.72 * shuts;
          g.save(); g.beginPath(); g.rect(a.x, a.y, nw * k, high); g.clip(); g.filter = 'brightness(0.95)'; g.drawImage(art(SHUT.picture), sx, sy, sw, sh, a.x, a.y - nh * k * (1 - shuts), nw * k, nh * k); g.restore();
        },
      };
    },
  };
}
export const trial = court(true, 'serve', 'appeal'), trialWon = court(false, null, 'take'), trialLost = court(true, 'hand', null);
