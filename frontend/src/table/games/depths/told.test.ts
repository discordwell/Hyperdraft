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
  const [boat] = Object.keys(steps[0].board.cards), { name } = steps[0].board.cards[boat];
  const move = (kind: string): Move => ({ id: kind, label: kind, kind, source: kind === 'guard' ? boat : null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] });
  const told = (...kinds: string[]) => follow(game.lesson!, [steps[0] as unknown as Step], kinds.map(move)).say;
  expect(told('look', 'end')).toMatch(/Sonar to see it/);
  expect(told('guard', 'let')).toContain(`let ${name} take the hit`);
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

const toldTo = (all: Step<DepthsBoard>[], n: number) => tellingOf(all as unknown as Step[], n, game, { others: (step) => step?.by === 'foe', read: () => true, waited: 0, still: 0 });

// On 2026-12-24 three Drones took four and a half seconds, before every first click against Carrier.
it('lets one Drone follow on the other, and counts the hull down one by one', () => {
  const { board } = steps[0], me = board.you.flagship, ids = ['d1', 'd2', 'd3'];
  const after = (n: number, damage = 1): DepthsBoard => ({ ...board, foe: { ...board.foe, shots: n, boats: [board.foe.flagship, ...ids] }, cards: { ...board.cards, [me]: { ...board.cards[me], damage: n * damage, left: 25 - n * damage },
    ...Object.fromEntries(ids.map((id, i) => [id, { name: 'Drone', kind: 'boat', keys: ['Quick', 'Homing', 'Aircraft'], depth: 0, power: damage, hull: 1, left: 1, damage: 0, seen: true, known: true, loaded: i >= n }])) } }) as DepthsBoard;
  const fires = (n: number, damage = 1): Step<DepthsBoard> => ({ n, by: 'foe', kind: 'fire', label: '', source: ids[n - 1], targets: [me], placement: null, undoes: null, board: after(n, damage), beats: [{ kind: 'fire', source: ids[n - 1], target: me }, { kind: 'run', source: ids[n - 1], target: me }, { kind: 'hurt', target: me, n: damage }] as unknown as Step['beats'] });
  for (const damage of [1, 4]) {
    const all = [{ ...steps[0], n: 0, board: after(0) }, ...ids.map((_, i) => fires(i + 1, damage))];
    const [one, two, three] = [1, 2, 3].map((n) => toldTo(all, n));
    const seconds = ({ before, stands, beats }: typeof one) => (before + stands + beats.reduce((sum, b) => sum + b, 0)) * 1.3;
    expect(seconds(one)).toBeGreaterThan(1);
    for (const next of [two, three]) {
      expect(next.before + next.stands).toBe(0);
      expect(seconds(next)).toBeGreaterThan(0.4);
      expect(seconds(next)).toBeLessThan(0.6);
    }
    expect([one, two, three].map((t) => (t.inside[t.inside.length - 1].board as unknown as DepthsBoard).cards[me].left)).toEqual([1, 2, 3].map((n) => 25 - n * damage));
  }
});

// On 2026-12-24 each of my Drones took 3.2 s where somebody could step in: 0.6 to be fired, 1.5 thought about, 1.1 to get there.
it('runs a shot for 1 home at once when they have answered it, and takes no longer where nobody could', () => {
  const { board } = steps[0], me = board.you.flagship, foe = board.foe.flagship;
  const at = (n: number, damage: number, guards: Record<string, null> = { g: null }): DepthsBoard => ({ ...board, shot: n === 1 ? { from: 'd', to: foe, power: damage, damage, hull_left: {}, seen: true, look: 0, guards: {} } : null, you: { ...board.you, boats: [me, 'd'] },
    cards: { ...board.cards, d: { name: 'Drone', kind: 'boat', keys: ['Aircraft'], depth: 0, power: damage, hull: 1, left: 1, damage: 0, seen: true, known: true, loaded: n === 0, ...(n === 0 ? { aims: { [foe]: { damage, loss: 0, hull_left: {}, steps_in: false, guards } } } : {}) }, [foe]: { ...board.cards[foe], damage: n === 2 ? damage : 0, left: 25 - (n === 2 ? damage : 0) } } }) as unknown as DepthsBoard;
  const of = (kind: string) => ({ kind, source: 'd', target: foe });
  const told = (damage: number) => {
    const step = (n: number, by: 'you' | 'foe', kind: string, board: DepthsBoard, beats: object[]) => ({ n, by, kind, label: '', source: kind === 'fire' ? 'd' : null, targets: kind === 'fire' ? [foe] : [], placement: null, undoes: null, board, beats }) as unknown as Step<DepthsBoard>;
    const deal = { ...steps[0], n: 0, board: at(0, damage) }, hurt = { kind: 'hurt', target: foe, n: damage };
    const seconds = (all: Step<DepthsBoard>[]) => all.slice(1).map((_, i) => { const { before, stands, beats } = toldTo(all, i + 1); return (before + stands + beats.reduce((sum, b) => sum + b, 0)) * 1.3; });
    return { asked: seconds([deal, step(1, 'you', 'fire', at(1, damage), [of('fire')]), step(2, 'foe', 'let', at(2, damage), [of('run'), hurt])]), nobody: seconds([deal, step(1, 'you', 'fire', at(2, damage), [of('fire'), of('run'), hurt])]) };
  };
  const { asked: [fired, home], nobody: [all] } = told(1);
  expect(fired).toBeLessThan(0.2);
  expect(home).toBeLessThan(0.5);
  expect(Math.abs(fired + home + 0.3 - all)).toBeLessThan(0.1); // they think for so long (`SMALL` in src/ai/depths/bot.py): the time tells nothing
  expect(told(3).nobody[0]).toBeGreaterThan(1.5);
});

// On 2026-12-24 three of their four shapes stayed black at the end, and nobody ever learnt what they had been.
it('takes the light to the bottom while the Flagship goes down, and shows every shape', () => {
  const { board } = steps[0], foe = board.foe.flagship, dark = { name: 'Contact 1', kind: 'dark', depth: 3, seen: false, known: false, damage: 0 };
  const before = { ...board, foe: { ...board.foe, boats: [foe, 'x'] }, cards: { ...board.cards, x: dark, [foe]: { ...board.cards[foe], left: 1, damage: 24 } } } as unknown as DepthsBoard;
  const after = { ...before, light: 4, light_sinks_in: null, foe: { ...before.foe, boats: ['x'] }, cards: { ...before.cards, x: { ...dark, name: 'Triton', kind: 'boat', hull: 8, left: 8, seen: true, known: true } } } as unknown as DepthsBoard;
  const step = { ...steps[0], n: 1, by: 'you', kind: 'fire', board: after, beats: [{ kind: 'hurt', target: foe, n: 1 }, { kind: 'sunk', target: foe }] } as unknown as Step<DepthsBoard>;
  const [hurt, sunk] = played(step, before, beat as never).map((b) => b.board as unknown as DepthsBoard);
  expect([hurt.light, hurt.cards.x.name]).toEqual([before.light, 'Contact 1']);
  expect([sunk.light, sunk.cards.x.name, sunk.cards.x.left, foe in sunk.cards]).toEqual([4, 'Triton', 8, true]);
});

// On 2026-12-24 a dive done twice read "-6" and then "-3" once more, and nobody saw which ship had thrown the barrels.
it('tells each blow of a card with its own number, and the second close on the first', () => {
  const { board } = steps[0], me = board.you.flagship, foe = board.foe.flagship;
  const struck = (card: string, to: string, by: string[]) => {
    const beats = by.flatMap((source) => [{ kind: 'strike', card, sources: [source], targets: [to] }, { kind: 'hurt', target: to, n: 2 }]);
    const before = { ...board, foe: { ...board.foe, boats: [foe, 's1', 's2'] }, cards: { ...board.cards, [to]: { ...board.cards[to], damage: 0, left: 25 } } } as DepthsBoard;
    const step = { n: 1, by: to === me ? 'foe' : 'you', kind: 'look', label: '', source: null, targets: [], placement: null, undoes: null, beats, board: { ...before, cards: { ...before.cards, [to]: { ...before.cards[to], damage: 2 * by.length, left: 25 - 2 * by.length } } } } as unknown as Step<DepthsBoard>;
    return { inside: beats.map((raw) => beat(raw as never, before, step)!), seconds: toldTo([{ ...steps[0], n: 0, board: before }, step], 1).beats.map((b) => b * 1.3) };
  };
  for (const { inside, seconds } of [struck('Hunter-Killer', me, ['s1', 's2']), struck('Black Demon', foe, [me, me])]) {
    expect(inside.map((b) => b.blows?.[b.to!]?.n ?? b.n)).toEqual([2, 2, 2, 2]);
    expect(seconds[1] + seconds[2]).toBeGreaterThan(0.5); // the first number has been read
    expect(seconds[1] + seconds[2]).toBeLessThan(0.75);
  }
  expect(struck('Hunter-Killer', me, ['s1', 's2']).inside.map((b) => b.from)).toEqual(['s1', undefined, 's2', undefined]);
});
