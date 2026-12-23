// Somebody who has come to talk to her: large, at the lower left of the page, looking up at her (asked for so, 2026-12-23).
import type { DesignBox } from '../../../../packages/shell/src/game.ts';
import type { Spot } from '../../client/fight/arms-types.ts';
import type { Stand } from '../../client/her-layer.tsx';
import { comes, mix, soft } from '../../client/signals/scene.ts';
import type { Art } from '../hull.ts';
import { type G, hung, placed, type Room } from './call.ts';

/** She makes room for them: smaller, and further to the right. */
export const beside = ({ form, size: { w, h } }: DesignBox): Stand => (form === 'phone' ? { x: w * 0.675, y: h * 0.72, w: w * 0.5 } : { x: w * 0.68, y: h * 0.655, w: w * 0.58 });

/** Somebody painted, `w` by 1000 dots and cut off by the lower edge, `k` pixels for each: how they stand `t` ms after the page did, a place on their picture, and how they are drawn. */
export function person(name: string, w: number, { mid, foot, unit, now }: Room, t: number): { readonly on: (x: number, y: number) => Spot; readonly k: number; readonly draw: (g: G, art: Art) => void } {
  const q = comes(0, 760, t), k = 0.6 * unit, at = { x: mid.x, y: foot + (90 * (1 - q) + 2.5 + 2.5 * Math.sin(now * 0.9)) * unit }, turn = 0.004 * Math.sin(now * 0.63);
  return { on: placed(at, turn, k, [w / 2, 1000]), k, draw: (g, art) => { g.filter = `brightness(${mix(0.1, 1, soft(0, 700, t)).toFixed(2)})`; hung(g, at, turn, k, [w / 2, 1000], () => g.drawImage(art(name), 0, 0)); g.filter = 'none'; } };
}
