// Where the arms of her float who is dead, and what lies in their hands (asked for so, 2026-12-23).
import { CARDS } from '../content/cards.ts';
import type { Observation } from '../rules/observe.ts';
import { type Pile, faceOf, piles } from '../client/face.ts';
import { EMPTY } from './holds.ts';
import type { Float } from './limbs.ts';
import { partIn } from './parts.ts';

/** Where her arms float, none like another: over her as many as she has but two, and two that trail below her (asked for so, 2026-12-23). */
type Slot = Omit<Float, 'src' | 'hand'>;
const slot = (grows: number, x: number, y: number, way: number, other = false): Slot => ({ grows, at: { x, y }, way, under: y > 0, other });
const OVER: Readonly<Record<number, readonly Slot[]>> = {
  3: [slot(0.0, -0.13, -0.262, -0.92), slot(0.17, 0.385, -0.205, 1.72, true), slot(-0.2, -0.425, -0.195, -1.5)],
  4: [slot(-0.07, -0.225, -0.258, -0.98), slot(0.23, 0.43, -0.185, 1.78, true), slot(0.08, 0.155, -0.268, 0.62, true), slot(-0.22, -0.45, -0.17, -1.62)],
  5: [slot(-0.12, -0.275, -0.25, -1.02), slot(0.13, 0.245, -0.25, 1.0, true), slot(0.02, 0.0, -0.275, -0.26), slot(0.25, 0.44, -0.155, 1.86, true), slot(-0.24, -0.47, -0.145, -1.7)],
};
const TRAIL: readonly Slot[] = [slot(0.1, -0.06, 0.24, -2.35, true), slot(0.33, 0.14, 0.23, -2.2)];
/** What she has grown and taken on the way, the last of it first: neither what she set out with, nor what no hand is painted with yet. */
const grown = (obs: Observation): readonly Pile[] => {
  const had = new Map<string, Pile>();
  for (const { card, n, uids } of piles(obs.deck.filter((c) => (c.level > 0 || CARDS[c.id]?.rarity !== 'starter') && (faceOf(c).family !== 'taken' || partIn(c.id) !== null)))) { const old = had.get(card.id); had.set(card.id, { card, n: n + (old?.n ?? 0), uids: [...(old?.uids ?? []), ...uids] }); }
  return [...had.values()].toReversed();
};
export type Floating = { readonly float: Float; readonly pile: Pile | null };
/** Her arms, and what is in up to six of their hands. A hand that `keeps` a part, told from her stern to her bow, has it still; what else she got goes into the others, the last of it first. */
export function floating(obs: Observation, phone: boolean, keeps: readonly (string | null)[] | null = null): readonly Floating[] {
  const over = phone ? 0.93 : 1, all = [...OVER[Math.min(5, Math.max(3, obs.arms.length - 2))]!, ...TRAIL], astern = all.toSorted((a, b) => a.at.x - b.at.x), own = piles(obs.deck.filter((c) => partIn(c.id) !== null));
  const kept = new Map(astern.flatMap((s, n) => { const pile = own.find((p) => p.card.id === keeps?.[n]); return pile === undefined ? [] : [[s, pile] as const]; })), left = grown(obs).filter((p) => ![...kept.values()].some((q) => q.card.id === p.card.id)); let room = 6 - kept.size;
  return all.map((s) => { const pile = kept.get(s) ?? (room-- > 0 ? (left.shift() ?? null) : null); return { float: { ...s, at: { x: s.at.x, y: s.at.y * over }, ...((pile === null ? null : partIn(pile.card.id)) ?? EMPTY) }, pile }; });
}
