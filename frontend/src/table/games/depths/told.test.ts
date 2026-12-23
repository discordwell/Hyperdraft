/** What is seen and heard of a match, over one that was played (`table/recorded/depths.json`). */
import { expect, it, vi } from 'vitest';
import { heardIn } from '../../heard';
import { played } from '../../beats';
import { follow } from '../../lesson';
import { tellingOf } from '../../pace';
import recorded from '../../recorded/depths.json';
import type { Board as AnyBoard, Move, Step } from '../../types';
import game from '.';
import { beat, tell } from './beats';
import type { DepthsBoard } from './board';
import sound from './sound';

vi.mock('./scene/stage', () => ({}));

/** Each step was kept with what it changes. */
const steps: Step<DepthsBoard>[] = [];
for (const { put = {}, gone = {}, ...kept } of recorded as unknown as (Partial<Step<DepthsBoard>> & { put?: Record<string, object>; gone?: Record<string, string[]> })[]) {
  const board: Record<string, unknown> = { ...(kept.board ?? steps[steps.length - 1].board) };
  for (const [key, value] of Object.entries(put)) board[key] = /^(you|foe|cards)$/.test(key) ? { ...(board[key] as object), ...value } : value;
  for (const [key, ids] of Object.entries(gone)) board[key] = Object.fromEntries(Object.entries(board[key] as object).filter(([id]) => !ids.includes(id)));
  steps.push({ n: steps.length, by: null, kind: '', label: '', source: null, targets: [], placement: null, beats: [], undoes: null, ...kept, board } as unknown as Step<DepthsBoard>);
}
/** What the change of a step sounds like, all at once. */
const heard = (n: number): string[] => {
  const step = steps[n];
  const [before, after] = [steps[n - 1].board, step.board];
  const usual = heardIn(before as AnyBoard, after as AnyBoard, step as Step, null, false);
  return (sound.hears({ is: 'beat', step, beat: null, before, after, theirs: step.by === 'foe', usual }) ?? usual).map((cue) => cue.voice);
};

it('hears a boat go in, a shape nobody has found, a dive, a rise and the light', () => {
  expect(heard(1)[0]).toMatch(/^sl(ip|ide)s$/);
  expect(heard(6)).toEqual(['shadow']);
  expect(heard(12)).toEqual(['dives']);
  expect(heard(21)).toEqual(['rises']);
  expect(heard(33)).toContain('sinking');
});

it('leaves every blow to the water, which is heard where it lands', () => {
  for (const [n, step] of steps.entries()) {
    if (n && step.beats.some((b) => b.kind === 'hurt')) expect(heard(n).filter((voice) => !['draw', 'sinking', 'theirs'].includes(voice)), `step ${n}`).toEqual([]);
  }
});

it('sends the shot back of a guard so that it lands with its own number', () => {
  for (const n of [4, 23, 50]) { // the last of them sinks before its shot is there
    const told = steps[n].beats.map((raw) => beat(raw as never, steps[n - 1].board, steps[n]));
    const back = told.findIndex((b) => b?.answer);
    const { by, at, blow } = told[back]!.answer!;
    const next = steps[n].beats[back + 1] as { kind: string; target?: string; n?: number };
    expect([by, at], `step ${n}`).toEqual([steps[n].beats[0].source, steps[n].beats[0].target]);
    expect(next).toMatchObject({ kind: 'hurt', target: at, n: blow.n });
  }
});

it('shows a shape that fires and gives itself away as the boat it is, before its torpedo is on the way', () => {
  const before = steps[43].board;
  const id = steps[44].beats[0].source!;
  expect(before.cards[id]).toMatchObject({ kind: 'dark', name: 'Contact 1' });
  const [fire] = played(steps[44], before, beat);
  expect(fire.beat.kind).toBe('fire');
  expect(fire.board.cards[id]).toMatchObject({ kind: 'boat', name: 'Stalker', seen: true, loaded: false });
});

it('does not wait before a shape in the dark, where there is nothing to read', () => {
  const told = (n: number) => tellingOf(steps as unknown as Step[], n, game, { others: (step) => step?.by === 'foe', read: () => false, waited: 0 });
  expect(steps[6]).toMatchObject({ kind: 'launch', by: 'foe' });
  expect(told(6).stands).toBeLessThan(0.3);
  expect(told(45).stands).toBeGreaterThan(0.8); // an order of theirs is read
});

it('says what a guard takes and gives in a line', () => {
  const said = (label: string) => tell({ kind: 'guard', label } as Step<DepthsBoard>);
  expect(said('Your Ace guards: it takes 3 damage (3 → 0, sinks) and fires back for 2 damage (25 → 23)')).toBe('guards with Ace: it takes 3 and sinks and fires back for 2');
  expect(said('Their Flagship guards: it takes 2 damage (24 → 22) and fires back for 4 damage (4 → 0, sinks)')).toBe('guards with Flagship: it takes 2 and fires back for 4, which sinks it');
});

it('tells somebody who is fired at what to do, at whatever step the first lesson stands', () => {
  const move = (kind: string): Move => ({ id: kind, label: kind, kind, source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] });
  const told = (...kinds: string[]) => follow(game.lesson!, [steps[0] as unknown as Step], kinds.map(move)).say;
  expect(told('look', 'end')).toMatch(/look at it/);
  expect(told('guard', 'let')).toMatch(/let a loaded boat take it/);
  expect(told('let')).toMatch(/brace/);
});

// On 2026-12-23 the torpedo hung in the water while they thought, and then again before it ran on.
it('goes on with their answer to your shot at once, and takes as long where somebody might have stepped in and could not', () => {
  const guarded = (step: Step<DepthsBoard>) => ({ ...step.board, cards: { ...step.board.cards, f0: { ...step.board.cards.f0, aims: { b7: { damage: 2, loss: 0, hull_left: {}, guards: { b2: 3 } } } } } }) as unknown as DepthsBoard;
  const before = { ...steps[56], board: guarded(steps[56]) }, whole = steps[57];
  const [fire, ...rest] = whole.beats;
  const told = (all: Step<DepthsBoard>[], n: number) => tellingOf(all as unknown as Step[], n, game, { others: (step) => step?.by === 'foe', read: () => true, waited: 0 });
  const could = [steps[55], before, { ...whole, beats: [fire], board: { ...before.board, cards: { ...before.board.cards, f0: whole.board.cards.f0 } } }, { ...whole, by: 'foe' as const, kind: 'let', source: null, targets: [], beats: rest }];
  const [shot, answer] = [told(could, 2), told(could, 3)];
  expect(whole.beats.slice(0, 2).map((b) => b.kind)).toEqual(['fire', 'run']);
  expect(answer.before).toBe(0);
  expect(answer.stands).toBeLessThan(0.2);
  const could_not = told([steps[55], before, whole], 2);
  const hits = shot.before + shot.stands + shot.beats[0] + answer.before + answer.stands + answer.beats[0];
  const alone = could_not.before + could_not.stands + could_not.beats[0] + could_not.beats[1];
  expect(alone).toBeGreaterThan(hits); // and the moment they think
  expect(alone).toBeLessThan(hits + 0.25);
});

// On 2026-12-23 a boat had sunk one depth when the next card stood in the middle of the sea before it.
it('lets a boat go down before their next step begins', () => {
  const told = (n: number) => tellingOf(steps as unknown as Step[], n, game, { others: (step) => step?.by === 'foe', read: () => true, waited: 0, still: 0 });
  expect(steps[27].beats.map((b) => b.kind)).toEqual(['fire', 'run', 'hurt', 'sunk']);
  expect(steps[28].by).toBe('foe');
  expect(told(28).before + told(27).beats[3]).toBeGreaterThan(0.8);
});
