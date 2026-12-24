// Where the arms of her are who is dead and of her who has arrived, and what lies in their hands (asked for so, 2026-12-23).
import { CARDS } from '../content/cards.ts';
import type { Observation } from '../rules/observe.ts';
import { type Pile, faceOf, piles } from '../client/face.ts';
import { grownOf, toolOf } from './grips.ts';
import { KNUCKLES } from './jib.ts';
import type { Float } from './limbs.ts';
import { partIn } from './parts.ts';
import { footAt, LONG } from './stand.ts';

/** Where the nth of so many arms comes to be, from her stern on, and none like the one beside it. Lost: they hung under her as she was struck, and there they go slack, drift apart and turn away, the outer ones farther (asked for so, 2026-12-23). */
const drifts = (n: number, many: number): Pick<Float, 'at' | 'way' | 'other'> => { const f = footAt(n, many, 'under') - 0.5, odd = n % 2 === 1; return { at: { x: (f < 0 ? 1.26 : 1.12) * f + [-0.012, 0.018, -0.02, 0.01][n % 4]!, y: [0.235, 0.27, 0.215, 0.26, 0.24][n % 5]! }, way: Math.PI - 1.9 * f + [0.32, -0.3, 0.12, -0.42, 0.24][n % 5]!, other: odd }; };
/** Who has arrived holds all of them up. */
const raised = (n: number, many: number): Pick<Float, 'at' | 'way' | 'other'> => { const f = footAt(n, many) - 0.5; return { at: { x: 1.42 * f, y: -(n % 2 === 1 ? 0.305 : 0.265) + 0.5 * f * f }, way: 1.9 * f + (n % 2 === 1 ? 0.06 : -0.08), other: f > 0 }; };
/** What she has grown and taken on the way, the last of it first: neither what she set out with, nor what no hand is painted with yet. */
const grown = (obs: Observation): readonly Pile[] => {
  const had = new Map<string, Pile>();
  for (const { card, n, uids } of piles(obs.deck.filter((c) => (c.level > 0 || CARDS[c.id]?.rarity !== 'starter') && (faceOf(c).family !== 'taken' || partIn(c.id) !== null)))) { const old = had.get(card.id); had.set(card.id, { card, n: n + (old?.n ?? 0), uids: [...(old?.uids ?? []), ...uids] }); }
  return [...had.values()].toReversed();
};
/** How far the part in a hand goes beyond the middle of its palm, in her lengths: what is long is held lower, for its name has to go over it, and over that stand her guests (asked for so, 2026-12-23). */
const reach = (part: string | null): number => { const own = part === null ? null : grownOf(part); return (own !== null ? own.s * Math.hypot(own.tip[0] - own.heel[0], own.tip[1] - own.heel[1]) : ((part === null ? null : toolOf(part))?.long ?? 3.4)) * (KNUCKLES / 2 / LONG); };
export type Floating = { readonly float: Float; readonly pile: Pile | null };
/** Her arms from her stern to her bow, as many as she had, and what is in up to six of their hands. A hand that `keeps` a part has it still; what else she got goes into the others, the last of it first. */
export function floating(obs: Observation, phone: boolean, won: boolean, keeps: readonly (string | null)[] | null = null): readonly Floating[] {
  const many = Math.max(1, Math.min(8, keeps?.length ?? obs.arms.length)), own = piles(obs.deck.filter((c) => partIn(c.id) !== null)), all = Array.from({ length: many }, (_, n) => n);
  // What several hands have kept is in each of them once, and what there is more of it in the first.
  const held = all.flatMap((n) => { const pile = own.find((p) => p.card.id === keeps?.[n]); return pile === undefined ? [] : [{ n, pile }]; }), kept = new Map(held.map(({ n, pile }) => { const same = held.filter((q) => q.pile === pile); return [n, { ...pile, n: same[0]!.n === n ? pile.n - same.length + 1 : 1 }]; })), left = grown(obs).filter((p) => ![...kept.values()].some((q) => q.card.id === p.card.id)); let room = 6 - kept.size;
  const size = phone ? 1.2 : 1;
  return all.map((n) => { const pile = kept.get(n) ?? (room-- > 0 ? (left.shift() ?? null) : null); return { float: { ...(won ? raised : drifts)(n, many), part: pile?.card.id ?? null, size }, pile }; }).map(({ float: f, pile }) => ({ pile, float: won ? { ...f, at: { x: f.at.x, y: Math.max(f.at.y, reach(f.part) * size * Math.cos(f.way) - (phone ? 0.28 : 0.285)) } } : phone ? { ...f, at: { x: f.at.x, y: 0.72 * f.at.y } } : f }));
}
