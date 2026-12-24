/** For the tests: a match that was played (`table/recorded/depths.json`), with its whole board at every step. */
import recorded from '../../recorded/depths.json';
import type { Step } from '../../types';
import type { DepthsBoard } from './board-state';

/** Each step was kept with what it changes. */
export const steps: Step<DepthsBoard>[] = [];
for (const { put = {}, gone = {}, ...kept } of recorded as unknown as (Partial<Step<DepthsBoard>> & { put?: Record<string, object>; gone?: Record<string, string[]> })[]) {
  const board: Record<string, unknown> = { ...(kept.board ?? steps[steps.length - 1].board) };
  for (const [key, value] of Object.entries(put)) board[key] = /^(you|foe|cards)$/.test(key) ? { ...(board[key] as object), ...value } : value;
  for (const [key, ids] of Object.entries(gone)) board[key] = Object.fromEntries(Object.entries(board[key] as object).filter(([id]) => !ids.includes(id)));
  steps.push({ n: steps.length, by: null, kind: '', label: '', source: null, targets: [], placement: null, beats: [], undoes: null, ...kept, board } as unknown as Step<DepthsBoard>);
}
