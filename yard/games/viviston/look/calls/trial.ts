// A Hand on Trial: the wall of the Court with its door and its three cells, and in the middle one, in a light from above, stands her strongest hand, by itself. When it serves, the cell is shut on it. On the page after the appeal it is let out, and all three cells are shut with a light in them: one of three is hers; or its cell is half shut already, as the two beside it are.
import type { Spot } from '../../client/fight/arms-types.ts';
import { AT } from '../../client/signals/moments.ts';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import { lies } from '../stand.ts';
import { inked } from '../dress.ts';
import { type Art, bowed, type Call, type Deed, type Doing, type G, type Lay, placed } from './call.ts';

type Hole = readonly [left: number, top: number, wide: number, high: number];
/** In dots of the wall: its door and its cells, whose upper corners are cut off so far. */
const WALL = { picture: 'appeal-page', k: 0.84, w: 1200, h: 266, door: [106, 50, 111, 169], cells: [[282, 54, 219, 158], [570, 35, 218, 175], [857, 14, 219, 194]], corner: 38 } as const, LEAVES = { picture: 'appeal-shut', w: 552, h: 488 } as const;
const MID = { desk: { mid: [1090, 188], unit: 1, words: 470 }, phone: { mid: [570, 92], unit: 0.44, words: 318 } } as const, FIRST = { desk: [96, 246, 400], phone: [16, 127, 204] } as const, SECOND = { desk: [96, 366, 400], phone: [16, 190, 204] } as const;

/** Its two leaves, `shut` so far from both sides, over `inside`. */
function leaves(g: G, [x, y, w, h]: Hole, shut: number, leaf: (side: 0 | 1, left: number) => void, inside?: () => void): void {
  const c = (WALL.corner * w) / 219, go = (1 - shut) * (w / 2);
  g.save(); g.beginPath(); for (const [px, py] of [[x, y + h], [x, y + c], [x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h]] as const) g.lineTo(px, py); g.clip(); inside?.(); leaf(0, x - go); leaf(1, x + w / 2 + go); g.restore();
}
const cellShut = (g: G, art: Art, cell: Hole, shut: number, inside?: () => void): void => { const half = LEAVES.w / 2, [, y, w, h] = cell; leaves(g, cell, shut, (side, left) => g.drawImage(art(LEAVES.picture), side * half, 0, half, LEAVES.h, left, y, w / 2 + 0.5, h), inside); };
/** How far the leaves are shut over what the Court gives: the light in there is seen between them. */
const GAP = 0.92, LIT = inked ? '#f3d488' : '#ffe9bd';

/** `hand`: where hers is as the page opens, and whether it is let out then. `into` and `knocks`: the answer that shuts it in there, and the one that goes to the door, or opens the cells once it is out. `most`: how far its cell is shut before she answers. */
function court({ out = false, into = null, knocks = null, most = 0 }: { readonly out?: boolean; readonly into?: string | null; readonly knocks?: string | null; readonly most?: number }): Call {
  const [first, cell, third] = WALL.cells, all: Hole = [first[0], third[1], third[0] + third[2] - first[0], third[3]];
  const lay = (form: 'desk' | 'phone'): Lay => {
    const { mid: [mx, my], unit } = MID[form], k = WALL.k * unit, seat = ([x, y, w, h]: Hole): readonly [number, number, number, number, number] => [mx + (x - WALL.w / 2) * k, my + (y - WALL.h / 2) * k, w * k, h * k, 0];
    return { ...MID[form], ...(form === 'desk' ? { her: lies } : {}), answers: { ...(into === null ? {} : { [into]: { at: FIRST[form], thing: seat(cell) } }), ...(knocks === null ? {} : { [knocks]: { at: into === null ? FIRST[form] : SECOND[form], thing: seat(out ? all : WALL.door) } }) } };
  };
  return {
    pictures: () => [WALL.picture, LEAVES.picture], desk: lay('desk'), phone: lay('phone'),
    at({ mid, unit }, t, moved) {
      const k = WALL.k * unit, q = comes(0, AT.there, t), at: Spot = { x: mid.x, y: mid.y - 90 * (1 - q) * unit }, on = placed(at, 0, k, [WALL.w / 2, WALL.h / 2]), done = moved?.done ?? 0;
      const [nx, ny, nw, nh] = cell, [dx, dy, dw, dh] = WALL.door, there = on(nx + nw / 2, ny + nh * 0.74), door = on(dx + dw / 2, dy + dh * 0.7);
      const free = out ? soft(AT.there + 100, 1160, t) : 0, shut = moved?.id === into && done > 0 ? mix(most, 1, soft(0, 300, done)) : most * soft(AT.there, 1100, t), open = moved?.id === knocks && done > 0 ? soft(0, 260, done) : 0;
      const deeds: Record<string, Deed> = {}; if (into !== null) deeds[into] = { takes: 'hand', to: there, by: 0, ms: 260, rests: 620 }; if (knocks !== null) deeds[knocks] = { takes: 'hand', to: out ? there : door, ms: 620, rests: 460 };
      const hands: readonly Doing[] = free === 1 ? [] : [{ near: there.x - 60 * unit, does: (own, rest) => { const go = (out ? 1 : soft(AT.there - 420, AT.there + 200, t)) * (1 - free); return { ...own, size: own.size * mix(1, 1.5, go), palm: bowed(rest.palm, there, go, 40 * unit), lit: go > 0.02 ? 1 : 0, tremble: 0.12 * go }; } }];
      const shaft = (g: G, [x, y, w, h]: Hole, lit: number): void => {
        const top = on(x + w * 0.38, y - 40), foot = on(x, y + h), tone = g.createLinearGradient(0, top.y, 0, foot.y); tone.addColorStop(0, `rgba(255,244,214,${(0.75 * lit).toFixed(3)})`); tone.addColorStop(1, `rgba(255,238,200,${(0.34 * lit).toFixed(3)})`);
        g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = tone; g.beginPath(); g.moveTo(top.x, top.y); g.lineTo(top.x + w * 0.24 * k, top.y); g.lineTo(foot.x + w * k, foot.y); g.lineTo(foot.x, foot.y); g.fill(); g.restore();
      };
      /** In the wall's own dots, as bright as it is. */
      const inWall = (g: G, dark: number, what: () => void): void => { const from = on(0, 0); g.save(); g.translate(from.x, from.y); g.scale(k, k); g.filter = `brightness(${(inked ? 1 : dark).toFixed(2)})`; what(); g.restore(); };
      return {
        hands, deeds,
        behind(g, art, near) {
          inWall(g, mix(0.12, 0.9, soft(0, AT.there, t)) * (1 + 0.18 * Math.max(...Object.keys(deeds).map(near))), () => {
            g.drawImage(art(WALL.picture), 0, 0, WALL.w, WALL.h); if (most > 0) for (const other of [WALL.cells[0], WALL.cells[2]]) cellShut(g, art, other, 1);
            // Three cells, and light in each: the leaves have gone to over it, and open when she comes for one.
            if (free === 1) for (const one of WALL.cells) cellShut(g, art, one, GAP * soft(1160, 1500, t) * (1 - open), () => { g.globalAlpha *= soft(1160, 1400, t); g.fillStyle = LIT; const [x, y, w, h] = one; g.fillRect(x, y, w, h); });
            if (open > 0 && !out) leaves(g, WALL.door, 1 - open, (side, left) => g.drawImage(art(WALL.picture), dx + (side * dw) / 2, dy, dw / 2, dh, left, dy, dw / 2, dh), () => { g.fillStyle = LIT; g.fillRect(dx, dy, dw, dh); });
          });
          // The light falls on whom they speak of.
          if (free < 1 && !inked) shaft(g, cell, 0.5 * q * (1 - free));
        },
        // The leaves of its cell go to in front of it.
        draw(g, art) { if (shut > 0) inWall(g, 0.95, () => cellShut(g, art, cell, shut)); },
      };
    },
  };
}
export const trial = court({ into: 'serve', knocks: 'appeal' }), trialWon = court({ out: true, knocks: 'take' }), trialLost = court({ into: 'hand', most: 0.34 });
