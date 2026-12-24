/** What is seen and heard of a match, over one that was played (`table/recorded/depths.json`). */
import { expect, it, vi } from 'vitest';
import { heardIn } from '../../heard';
import { played } from '../../beats';
import { follow } from '../../lesson-steps';
import { tellingOf } from '../../pace';
import recorded from '../../recorded/depths.json';
import type { Board as AnyBoard, Move, Step } from '../../types';
import game from '.';
import { beat, tell, type DepthsBeat } from './beats';
import type { DepthsBoard } from './board-state';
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

it('tells a card of theirs to whoever reads it, when it is played and where it lies', () => {
  const { board } = steps[45], id = board.foe.standing[0] ?? board.foe.wreck[0], card = board.cards[id];
  const about = (across?: string) => game.about!({ ...card, text: 'Your boats go dark.', across }, id, board);
  expect([about('Their boats go dark.').announced, about('Their boats go dark.').text!.split('\n')[0]]).toEqual(['Their boats go dark.', 'Their boats go dark.']);
  expect(about().announced).toBe('Your boats go dark.'); // one of yours comes as it is printed
});

it('says what a guard takes and gives in a line', () => {
  const said = (label: string) => tell({ kind: 'guard', label } as Step<DepthsBoard>);
  expect(said('Your Ace guards: it takes 3 damage (3 → 0, sinks) and fires back for 2 damage (25 → 23)')).toBe('guards with Ace: it takes 3 and sinks and fires back for 2');
  expect(said('Their Flagship guards: it takes 2 damage (24 → 22) and fires back for 4 damage (4 → 0, sinks)')).toBe('guards with Flagship: it takes 2 and fires back for 4, which sinks it');
});

it('tells somebody who is fired at what to do, at whatever step the first lesson stands', () => {
  const move = (kind: string): Move => ({ id: kind, label: kind, kind, source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] });
  const told = (...kinds: string[]) => follow(game.lesson!, [steps[0] as unknown as Step], kinds.map(move)).say;
  expect(told('look', 'end')).toMatch(/Sonar to see it/);
  expect(told('guard', 'let')).toMatch(/let a loaded boat take the hit/);
  expect(told('let')).toMatch(/let it hit/);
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

// On 2026-12-23 your own card flew past the boat it was for and hung in their corner, while the boat had long been loaded.
it('brings your own card to the boat it is for before anything comes of it, and never holds it up', () => {
  const { board } = steps[0], me = board.you.flagship;
  const order = (name: string, more: Partial<DepthsBoard['cards'][string]> = {}) => ({ name, kind: 'order' as const, price: [2, 1] as [number, number], ...more });
  const before = { ...board, you: { ...board.you, torpedoes: 5, sonar: 4, hand: ['h1', 'h2'], boats: [me, 's1'] }, cards: { ...board.cards, h1: order('Quick Reload'), h2: order('Chart Plot'), s1: { ...board.cards[me], flagship: false, name: 'Wolf Cub', loaded: false } } } as DepthsBoard;
  const play = (name: string, beats: object[], targets: string[] = [], standing: string[] = []): Step<DepthsBoard> => ({
    n: 1, by: 'you', kind: 'play', label: `Play ${name}`, source: 'h1', targets, placement: null, undoes: null, beats: [{ kind: 'play', source: 'h1', card: name }, ...beats] as Step['beats'],
    board: { ...before, you: { ...before.you, torpedoes: 3, sonar: 3, hand: ['h2'], standing, wreck: standing.length ? [] : ['h1'] }, cards: { ...before.cards, h1: order(name), s1: { ...before.cards.s1, loaded: true } } } as DepthsBoard,
  });
  const loads = play('Quick Reload', [{ kind: 'load', target: 's1' }], ['s1']);
  const told = tellingOf([{ ...steps[0], board: before }, loads] as unknown as Step[], 1, game, { others: (step) => step?.by === 'foe', read: () => false, waited: 0 });
  const [goes, load] = told.inside as unknown as { beat: DepthsBeat; board: DepthsBoard }[];
  expect(told.own).toBeNull();
  expect(goes.beat).toMatchObject({ kind: 'goes', to: 's1', into: 'hull' });
  expect(goes.board.you).toMatchObject({ hand: ['h2'], torpedoes: 3, sonar: 3 });
  expect(goes.board.cards.s1.loaded).toBe(false);
  expect(load.board.cards.s1.loaded).toBe(true);
  expect(told.beats[0]).toBeLessThan(0.33);

  const into = (step: Step<DepthsBoard>) => { const { to, into: where } = beat(step.beats[0] as never, before, step)!; return [to, where]; };
  expect(into(play('Periscope Sweep', [{ kind: 'found', target: 'f1' }], [board.foe.flagship]))).toEqual([me, 'bow']);
  expect(into(play('Chart Plot', [{ kind: 'draw' }]))).toEqual([me, 'hull']);
  expect(into(play('Whisper Below', []))[1]).toBe('over');
  expect(into(play('Nightfall', [{ kind: 'light' }]))[1]).toBe('sun');
  expect(into(play('Resupply Run', [{ kind: 'charge' }]))[1]).toBe('rack');
  expect(into(play('Cold Layer', [], [], ['h1']))[1]).toBe('orders');
});

// On 2026-12-23 a mine that went off struck twice, "-5" and once more "-5", and hung on her chain unhurt meanwhile.
it('lets a mine strike once, and go to the boat she takes', () => {
  const { board } = steps[0], foe = board.foe.flagship;
  const contact = { name: 'A contact', kind: 'dark' as const, depth: 1, seen: false, known: false };
  const before = { ...board, foe: { ...board.foe, boats: [foe, 'm1'] }, cards: { ...board.cards, m1: contact } } as DepthsBoard;
  const me = board.you.flagship;
  const step = { n: 1, by: 'foe', kind: 'end', label: '', source: null, targets: [], beats: [
    { kind: 'mine', target: 'm1', by: me }, { kind: 'strike', card: 'Magnetic Mine', sources: ['m1'], targets: [me] }, { kind: 'hurt', target: me, n: 5 },
  ], board } as unknown as Step<DepthsBoard>;
  const told = step.beats.map((raw) => beat(raw as never, before, step)!);
  expect(told.filter((b) => b.blows?.[me]).map((b) => [b.kind, b.how, b.blows![me].n])).toEqual([['strike', 'dive', 5]]);
  expect((told[0].set as Record<string, unknown>).m1).toMatchObject({ kind: 'mine', seen: true, depth: 1 }); // from here on it is seen what it was
  expect(told[1].set).toEqual({ 'foe.boats': [foe] });
});

// On 2026-12-23 Dive Order took two and a half seconds, because one boat after another went down.
it('sends the boats of one order down nearly together', () => {
  const before = steps[3].board, side = before.you, ids = ['a', 'b', 'c', 'd'];
  const fleet = (deeper: number) => ({ ...before, you: { ...side, boats: [side.flagship, ...ids] }, cards: { ...before.cards, o: { name: 'Dive Order', kind: 'order', price: [0, 2] }, ...Object.fromEntries(ids.map((id) => [id, { ...before.cards[side.flagship], flagship: false, name: id, depth: 1 + deeper }])) } });
  const dives = { n: 1, by: 'you', kind: 'play', label: 'Play Dive Order', source: null, targets: [], placement: null, undoes: null, board: fleet(1), beats: [{ kind: 'play', source: 'o', card: 'Dive Order' }, ...ids.map((target) => ({ kind: 'moves', target, depth: 2 }))] };
  const { beats } = tellingOf([{ ...steps[3], n: 0, board: fleet(0) }, dives] as unknown as Step[], 1, game, { others: (step) => step?.by === 'foe', read: () => true, waited: 0 });
  const [, one, two, three, last] = beats.map((part) => part * 1.3); // seconds, at the common pace
  for (const wait of [one, two, three]) expect(wait).toBeLessThan(0.15);
  expect(last).toBeGreaterThan(0.3); // she is on her way before anything comes of it
});
