/**
 * What is only theirs in their turn. The middle of the court belongs to what touches you, evolves or attacks; the cards they take and throw
 * away, an Ability that does nothing to you and what one of theirs pays for it go by small, on their own side (the fourth critic, 2026-12-23:
 * "their long turn has twenty steps and none of them is the important one").
 */
import type { Step } from '../../types';
import type { Spot, Strike } from './strikes';
import type { PkBeat, PokemonBoard, Side } from './types';

type Told = Pick<Step, 'kind' | 'beats'> & { by?: Step['by'] };
const stands = (side: Side, id: string | undefined): boolean => !!id && (side.active === id || side.bench.includes(id));

/** Whose attack or Ability put these counters there, where it was the other side's. */
export function struckBy(b: PkBeat, board: PokemonBoard, step: Told | undefined): PkBeat | null {
  if (b.kind !== 'counters' || b.by || !step) return null;
  const beats = step.beats as unknown as PkBeat[], from = beats.slice(0, Math.max(0, beats.indexOf(b))).reverse().find((one) => one.kind === 'strike' && !!b.on && !!one.at?.includes(b.on));
  return from?.by && stands(board.you, from.by) !== stands(board.you, b.on) ? from : null;
}

export function isAside(b: PkBeat, board: PokemonBoard, step: Told | undefined): boolean {
  switch (b.kind) {
    case 'find': case 'recover': case 'discard': case 'draw': return b.seat === 'foe';
    case 'strike': return step?.by === 'foe' && step.kind !== 'attack' && board.phase !== 'attack' && !b.at?.some((id) => stands(board.you, id));
    case 'counters': case 'heal': return step?.by === 'foe' && stands(board.foe, b.on);
    default: return false;
  }
}

/** The Active's card is as large as six of the others: what is drawn for it here is as small as for one on the Bench. */
const SMALL = 0.42;
/** An Ability that is only theirs: its Pokémon hardly stirs, and nothing flies but what the Ability is made of. */
export const calm = (strike: Strike): Strike => ({
  ...strike, draws: strike.runs ? strike.draws : [], bench: false,
  body: strike.body.map(([t, along, up = 0, turn = 0, size = 1, solid = 1]) => [t, along, up * 0.3, turn * 0.4, 1 + (size - 1) * 0.4, solid]),
});
/** ... at the foot of the one it is used on, where its Energy lies, or about its own name on the card. */
export const calmly = (s: Spot, on: boolean): Spot => ({ x: s.x, y: s.y + s.h * (on ? 0.36 : 0.2), w: s.w * SMALL, h: s.h * SMALL });

interface Point { x: number; y: number }
/** The way between their hand and their piles: beside the one in front, down between it and the Bench, and never over the middle. `front`: their Active
 * Spot. `half`: half as wide as what goes there; `under`: half way it is no higher than this (on a phone hand and piles lie side by side at the very top). */
export function lane(from: Point, to: Point, front: { right: number } | undefined, half: number, under = 0): (q: number) => Point {
  const x = front ? front.right + half * 1.25 : (from.x + to.x) / 2, within = (v: number) => Math.max(Math.min(from.x, to.x), Math.min(Math.max(from.x, to.x), v));
  const sinks = Math.max(0, under - (from.y + to.y) / 2) / 0.75;
  const turns = (end: Point): Point => ({ x: within(front && end.x < front.right ? x + half * 2.5 : x), y: end.y + sinks }), a = turns(from), b = turns(to); // out from over the one in front before it goes down
  return (q) => {
    const p = 1 - q, along = (k: 'x' | 'y') => p ** 3 * from[k] + 3 * p * p * q * a[k] + 3 * p * q * q * b[k] + q ** 3 * to[k];
    return { x: along('x'), y: along('y') };
  };
}
/** It leaves and arrives quickly and is slow half way, where one sees which card it is. */
export const linger = (t: number): number => t + 0.1 * Math.sin(t * Math.PI * 2);
