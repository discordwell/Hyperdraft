/** A duel for the page's tests: a court with nothing on it, and what a test lays there. */
import type { Move, Step } from '../../types';
import type { DuelBoard } from './types';

type Told = Record<string, unknown>;
export const EMPTY = { monsters: [null, null, null, null, null], backs: [null, null, null, null, null], hand: [], hand_size: 0, grave: [], banished: [], extra: [], life: 8000 };
export const duel = (cards: object, you: object = {}, foe: object = {}, more: object = {}) => ({
  turn: 2, own_turn: 1, active: 'you', phase: 'main', chain: [], clashes: {}, moment: null, unseen: [], guess: { at: [], cost: 1500, done: false }, cards, you: { ...EMPTY, ...you }, foe: { ...EMPTY, ...foe }, ...more,
}) as unknown as DuelBoard;
export const step = (board: DuelBoard, beats: Told[], more: Told = {}) => ({ n: 1, by: 'you', kind: 'play', label: '', source: null, targets: [], placement: null, undoes: null, beats, ...more, board }) as unknown as Step<DuelBoard>;
export const pick = (id: string, label = id, targets = [id]): Move => ({ id: `pick:${id}`, label, kind: 'pick', source: null, targets, modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] });
