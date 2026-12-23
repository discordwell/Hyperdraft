// Where the arms of her are who is dead and of her who has arrived, and what lies in their hands (asked for so, 2026-12-23).
import { CARDS } from '../content/cards.ts';
import type { Observation } from '../rules/observe.ts';
import { type Pile, faceOf, piles } from '../client/face.ts';
import { EMPTY } from './holds.ts';
import { type Float, HAND } from './limbs.ts';
import { partIn } from './parts.ts';

/** Those of her own hands that are painted at work, one on a wound and one with a container: here there is neither, and they are empty. */
const AT_WORK: ReadonlySet<string> = new Set(['seam', 'sling']);

/** Where her arms float, none like another: over her as many as she has but two, and two that trail below her (asked for so, 2026-12-23). */
type Slot = Omit<Float, 'src' | 'hand'>;
const slot = (grows: number, x: number, y: number, way: number, other = false): Slot => ({ grows, at: { x, y }, way, under: y > 0, other });
const OVER: Readonly<Record<number, readonly Slot[]>> = {
  3: [slot(0.0, -0.13, -0.262, -0.92), slot(0.17, 0.385, -0.205, 1.72, true), slot(-0.2, -0.425, -0.195, -1.5)],
  4: [slot(-0.07, -0.225, -0.258, -0.98), slot(0.23, 0.43, -0.185, 1.78, true), slot(0.08, 0.155, -0.268, 0.62, true), slot(-0.22, -0.45, -0.17, -1.62)],
  5: [slot(-0.12, -0.275, -0.25, -1.02), slot(0.13, 0.245, -0.25, 1.0, true), slot(0.02, 0.0, -0.275, -0.26), slot(0.25, 0.44, -0.155, 1.86, true), slot(-0.24, -0.47, -0.145, -1.7)],
};
const TRAIL: readonly Slot[] = [slot(0.1, -0.06, 0.24, -2.35, true), slot(0.33, 0.14, 0.23, -2.2)];
/** Who has arrived holds all of them up. */
const RAISED: Readonly<Record<number, readonly Slot[]>> = {
  5: [slot(0.0, -0.02, -0.285, -0.08), slot(0.13, 0.19, -0.24, 0.36, true), slot(-0.13, -0.22, -0.235, -0.42), slot(0.25, 0.4, -0.25, 0.72, true), slot(-0.24, -0.43, -0.235, -0.85)],
  6: [slot(0.04, 0.05, -0.285, 0.08), slot(-0.06, -0.13, -0.235, -0.2), slot(0.15, 0.225, -0.235, 0.38, true), slot(-0.16, -0.305, -0.275, -0.5), slot(0.26, 0.41, -0.25, 0.76, true), slot(-0.25, -0.485, -0.205, -0.95)],
  7: [slot(-0.01, -0.02, -0.285, -0.04), slot(0.09, 0.13, -0.235, 0.2, true), slot(-0.1, -0.175, -0.235, -0.26), slot(0.18, 0.285, -0.275, 0.5, true), slot(-0.18, -0.335, -0.27, -0.56), slot(0.27, 0.445, -0.215, 0.88, true), slot(-0.26, -0.505, -0.195, -1.0)],
};
/** What she has grown and taken on the way, the last of it first: neither what she set out with, nor what no hand is painted with yet. */
const grown = (obs: Observation): readonly Pile[] => {
  const had = new Map<string, Pile>();
  for (const { card, n, uids } of piles(obs.deck.filter((c) => (c.level > 0 || CARDS[c.id]?.rarity !== 'starter') && (faceOf(c).family !== 'taken' || partIn(c.id) !== null)))) { const old = had.get(card.id); had.set(card.id, { card, n: n + (old?.n ?? 0), uids: [...(old?.uids ?? []), ...uids] }); }
  return [...had.values()].toReversed();
};
/** So high over her middle, in her lengths, a thing reaches at most. */
const HIGH = 0.325;
export type Floating = { readonly float: Float; readonly pile: Pile | null };
/** Her arms, and what is in up to six of their hands. A hand that `keeps` a part, told from her stern to her bow, has it still; what else she got goes into the others, the last of it first. */
export function floating(obs: Observation, phone: boolean, won: boolean, keeps: readonly (string | null)[] | null = null): readonly Floating[] {
  const over = phone ? 0.93 : 1, many = Math.min(7, Math.max(5, obs.arms.length)), all = won ? RAISED[many]! : [...OVER[many - 2]!, ...TRAIL], astern = all.toSorted((a, b) => a.at.x - b.at.x), own = piles(obs.deck.filter((c) => partIn(c.id) !== null));
  // What several hands have kept is in each of them once, and what there is more of it in the first.
  const held = astern.flatMap((s, n) => { const pile = own.find((p) => p.card.id === keeps?.[n]); return pile === undefined ? [] : [{ s, pile }]; }), kept = new Map(held.map(({ s, pile }) => { const same = held.filter((q) => q.pile === pile); return [s, { ...pile, n: same[0]!.s === s ? pile.n - same.length + 1 : 1 }]; })), left = grown(obs).filter((p) => ![...kept.values()].some((q) => q.card.id === p.card.id)); let room = 6 - kept.size;
  return all.map((s) => {
    const pile = kept.get(s) ?? (room-- > 0 ? (left.shift() ?? null) : null), its = (pile === null || AT_WORK.has(pile.card.id) ? null : partIn(pile.card.id)) ?? EMPTY;
    // One that stands high over its middle as it is turned is held lower: its name still has to go over it.
    const { pinch, w } = its.hand, rises = pinch.y * Math.cos(s.way) + 0.85 * Math.max(pinch.x, w - pinch.x) * Math.abs(Math.sin(s.way));
    return { float: { ...s, at: { x: s.at.x, y: Math.max(s.at.y, (rises * HAND) / 620 - (phone ? 0.31 : HIGH)) * over }, ...its }, pile };
  });
}
