// Where the arms of her are who is dead and of her who has arrived, and what lies in their hands (asked for so, 2026-12-23).
import type { Observation } from '../rules/observe.ts';
import type { Pile } from '../client/face.ts';
import { inHands } from '../client/up.ts';
import { grownOf, toolOf } from './grips.ts';
import { KNUCKLES } from './jib.ts';
import type { Float } from './limbs.ts';
import { footAt, LONG } from './stand.ts';

/** Where the nth of so many arms comes to be, from her stern on, and none like the one beside it. Lost: they hung under her as she was struck, and there they go slack, drift apart and turn away, the outer ones farther (asked for so, 2026-12-23). */
const drifts = (n: number, many: number): Pick<Float, 'at' | 'way' | 'other'> => { const f = footAt(n, many, 'under') - 0.5, odd = n % 2 === 1; return { at: { x: (f < 0 ? 1.26 : 1.12) * f + [-0.012, 0.018, -0.02, 0.01][n % 4]!, y: [0.235, 0.27, 0.215, 0.26, 0.24][n % 5]! }, way: Math.PI - 1.9 * f + [0.32, -0.3, 0.12, -0.42, 0.24][n % 5]!, other: odd }; };
/** Who has arrived holds all of them up. */
const raised = (n: number, many: number): Pick<Float, 'at' | 'way' | 'other'> => { const f = footAt(n, many) - 0.5; return { at: { x: 1.42 * f, y: -(n % 2 === 1 ? 0.305 : 0.265) + 0.5 * f * f }, way: 1.9 * f + (n % 2 === 1 ? 0.06 : -0.08), other: f > 0 }; };
/** How far the part in a hand goes beyond the middle of its palm, in her lengths: what is long is held lower, for its name has to go over it, and over that stand her guests (asked for so, 2026-12-23). */
const reach = (part: string | null): number => { const own = part === null ? null : grownOf(part); return (own !== null ? own.s * own.long : ((part === null ? null : toolOf(part))?.long ?? 3.4)) * (KNUCKLES / 2 / LONG); };
export type Floating = { readonly float: Float; readonly pile: Pile | null };
/** Her arms from her stern to her bow, as many as she had, and what is in their hands (`client/up.ts`). */
export function floating(obs: Observation, phone: boolean, won: boolean, keeps: readonly (string | null)[] | null = null): readonly Floating[] {
  const held = inHands(obs, won, keeps), size = phone ? 1.2 : 1;
  return held.map((pile, n) => ({ pile, float: { ...(won ? raised : drifts)(n, held.length), part: pile?.card.id ?? null, size } })).map(({ float: f, pile }) => ({ pile, float: won ? { ...f, at: { x: f.at.x, y: Math.max(f.at.y, reach(f.part) * size * Math.cos(f.way) - (phone ? 0.28 : 0.285)) } } : phone ? { ...f, at: { x: f.at.x, y: 0.72 * f.at.y } } : f }));
}
