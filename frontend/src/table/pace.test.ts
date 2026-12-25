/**
 * How long the other side's turns are, worked out from matches that were played: on Hard, by the bot, against cards nobody
 * has read before. Until 2026-12-22 every step waited as long as every other, and a turn took 15 seconds and up to 40.
 */
import { describe, expect, it } from 'vitest';
import { loadGame } from './module';
import { Falls, PACE_MS, fallsOn, tellingOf, type Listener, type Reader, type Telling } from './pace';
import positions from './recorded/pokemon.json';
import type { Board, Step } from './types';

const recorded = import.meta.glob<Recorded[]>('./recorded/*.json', { eager: true, import: 'default' });
/** A step as it was sent, with what it changed on the board in place of the whole board. */
type Recorded = Partial<Step> & { put?: Record<string, unknown>; gone?: Record<string, string[]> };

function stepsOf(kept: readonly Recorded[]): Step[] {
  const steps: Step[] = [];
  kept.forEach(({ put = {}, gone = {}, ...step }, n) => {
    let board = step.board ?? steps[n - 1].board;
    for (const [key, value] of Object.entries(put)) {
      board = { ...board, [key]: /^(you|foe|cards)$/.test(key) ? { ...(board[key as 'you']), ...(value as object) } : value };
    }
    for (const [key, ids] of Object.entries(gone)) {
      board = { ...board, [key]: Object.fromEntries(Object.entries(board[key as 'you']).filter(([id]) => !ids.includes(id))) } as Board;
    }
    steps.push({ n, by: null, kind: '', label: `step ${n}`, source: null, targets: [], placement: null, beats: [], undoes: null, ...step, board });
  });
  return steps;
}

const THEIRS = { others: (s: Step | undefined) => s?.by === 'foe', read: () => true, waited: 0 };
/** The steps told one after another, the last of which is to be looked at. */
function inTurn(steps: Step[], game: Reader, to: Partial<Listener> = {}): Telling[] {
  const told: Telling[] = [];
  for (let n = 1; n < steps.length; n++) told[n] = tellingOf(steps, n, game, { ...THEIRS, ...to, still: told[n - 1]?.still });
  return told;
}

/** What is told between two moves of the person, in seconds; with the shortest time anything had that fell on them. */
async function turnsOf(game: string, read: boolean) {
  const module = (await loadGame(game))!;
  const steps = stepsOf(recorded[`./recorded/${game}.json`]);
  const turns: number[] = [];
  let waited = 0, blow = Infinity, still = 0;
  for (let n = 1; n <= steps.length; n++) {
    if (steps[n]?.by !== 'foe' && waited) {
      turns.push(waited * PACE_MS / 1000);
      waited = 0;
    }
    if (!steps[n]) continue;
    const told = tellingOf(steps, n, module, { ...THEIRS, read: () => read, waited, still });
    still = told.still;
    if (steps[n].by !== 'foe') continue;
    const all = told.before + told.stands + told.beats.reduce((sum, b) => sum + b, 0);
    waited += all;
    if (fallsOn(steps[n - 1].board, steps[n].board, [], module.dies) === Falls.OnYou) blow = Math.min(blow, all * PACE_MS / 1000);
  }
  return { turns: turns.sort((a, b) => a - b), blow };
}

it('Pokémon: one Ability of theirs used again and again is one breath, also from the Active', async () => { // six Psychic Embraces, 0.7 s each (critic-14a, 2026-12-24)
  const game = (await loadGame('pokemon'))!, { board } = positions.fight, by = board.foe.active!, was = board.cards[by as keyof typeof board.cards] as { hp_left: number };
  const embrace = (n: number): Partial<Step> => ({ by: 'foe', kind: 'ability', source: `${by}:ability`, targets: [by], board: { ...board, cards: { ...board.cards, [by]: { ...was, hp_left: was.hp_left - 20 * n } } } as unknown as Board,
    beats: [{ kind: 'strike', by, name: 'Psychic Embrace', at: [by], n: 0, type: 'Psychic' }, { kind: 'counters', on: by, n: 20, left: was.hp_left - 20 * n }] as unknown as Step['beats'] });
  const told = inTurn(stepsOf([embrace(0), ...[1, 2, 3, 4, 5, 6].map(embrace)]), game as Reader).slice(1).map((t) => (t.before + t.stands + t.beats.reduce((sum, b) => sum + b, 0)) * PACE_MS);
  expect(told.reduce((sum, ms) => sum + ms, 0)).toBeLessThan(2300);
  told.forEach((ms) => expect(ms).toBeGreaterThan(130)); // each number is still seen to change
});

describe('the length of the other side\'s turn', () => {
  it.each(['hearthstone', 'depths', 'yugioh'])('%s: most take a few seconds, none is endless, and what falls on you is seen', async (game) => {
    const { turns, blow } = await turnsOf(game, false);
    expect(turns.length).toBeGreaterThan(3);
    expect(turns[turns.length >> 1]).toBeLessThan(7);
    expect(turns[turns.length - 1]).toBeLessThan(15);
    expect(blow).toBeGreaterThan(0.45);
    const later = await turnsOf(game, true); // the next match with the same cards
    const sum = (all: number[]) => all.reduce((a, b) => a + b, 0);
    expect(sum(later.turns)).toBeLessThan(sum(turns));
  }, 20_000);

  it('what their last deed brought has come to rest before your turn is called, though steps nobody sees lie between', () => {
    const board = (minions: string[], phase = 'main') => ({ turn: 1, active: 'foe', phase, you: { life: 20 }, foe: { life: 20, minions }, cards: { wolf: { name: 'Wolf' } } }) as unknown as Board;
    const steps = stepsOf([{ by: 'you', kind: 'end', board: board([]) }, { by: 'foe', kind: 'resolve', board: board(['wolf']) }, { by: null, kind: 'still', board: board(['wolf'], 'fight') }, { by: 'foe', kind: 'attack', board: board(['wolf'], 'end') }, { by: 'you', kind: 'turn', board: board(['wolf']) }]);
    const waits = (game: Reader) => inTurn(steps, game).slice(2).reduce((sum, { before }) => sum + before, 0);
    expect(waits({ leaves: ({ kind }) => (kind === 'resolve' ? 0.4 : 0) })).toBeGreaterThanOrEqual(0.4);
    expect(waits({})).toBeLessThan(0.2);
  });

  it('what their last deed took from you is seen before your turn is called', () => {
    const side = { life: 20, hand: [], graveyard: [] };
    const board = (mine: string[]) => ({ cards: { a: { name: 'Bashtronaut' } }, you: { ...side, battlefield: mine, exile: mine.length ? [] : ['a'] }, foe: side } as unknown as Board);
    const steps = stepsOf([
      { board: board(['a']) }, { by: 'foe', kind: 'cast', board: board(['a']) },
      { by: 'foe', kind: 'choose', board: board([]) }, { by: 'you', kind: 'turn', board: board([]) }, { by: 'you', kind: 'land', board: board([]) },
    ]);
    const told = (n: number) => tellingOf(steps, n, {}, { others: (s) => s?.by === 'foe', read: () => true, waited: 0 });
    expect(told(3).before * PACE_MS).toBeGreaterThan(300);
    expect(told(4).before).toBe(0); // your own move never waits
  });

  describe('what has fallen is down before anything else begins', () => {
    const side = { life: 20, hand: [], graveyard: [] as string[] };
    const board = (mine: string[]) => ({ cards: { a: { name: 'Ant' }, b: { name: 'Bat' } }, you: { ...side, minions: mine, graveyard: ['a', 'b'].filter((id) => !mine.includes(id)) }, foe: side } as unknown as Board);
    const struck = (after: Partial<Step>, game: Reader = {}, to: Partial<Listener> = {}) => inTurn(stepsOf([
      { board: board(['a', 'b']) }, { by: 'foe', kind: 'attack', source: 'x', targets: ['a'], board: board(['b']) }, { by: 'foe', kind: 'attack', source: 'y', targets: ['b'], board: board([]), ...after },
    ]), game, to)[2].before * (to.pace ?? PACE_MS);

    it('their next blow waits for it, and less when all goes faster', () => {
      expect(struck({})).toBeGreaterThan(400);
      expect(struck({}, {}, { pace: 650 })).toBeLessThan(struck({}) * 0.75);
    });
    it('also where the blow lands late in its step', () => {
      expect(struck({}, { lands: () => 200 })).toBeGreaterThan(struck({}, { lands: () => 0 }) + 150);
    });
    it('but not when it has long been down, while other beats went by', () => {
      const beats = (after: number) => stepsOf([
        { board: board(['a', 'b']) },
        { by: 'foe', kind: 'spell', board: board(['b']), beats: [{ kind: 'strike', source: 'x', targets: ['a'], lasts: 0.3, set: { 'you.minions': ['b'], 'you.graveyard': ['a'] } }, ...Array.from({ length: after }, () => ({ kind: 'draw', by: 'foe' as const, set: {} }))] },
        { by: 'foe', kind: 'attack', source: 'y', targets: ['b'], board: board([]) },
      ]);
      expect(inTurn(beats(0), {})[2].before).toBeGreaterThan(inTurn(beats(5), {})[2].before + 0.1);
    });
    it('and what comes with a moment of its own is waited for as long as its game says', () => {
      const grows = [{ board: board(['a', 'b']) }, { by: 'foe' as const, kind: 'evolve', board: board(['a', 'b']) }, { by: 'foe' as const, kind: 'attack', source: 'y', targets: ['b'], board: board(['a']) }];
      expect(inTurn(stepsOf(grows), { leaves: ({ kind }) => (kind === 'evolve' ? 0.7 : 0) })[2].before).toBeCloseTo(0.7);
    });
    it('your own move waits for nothing', () => {
      expect(struck({ by: 'you' })).toBe(0);
    });
  });

  it('a card nobody has read stands as long as its words take, also where they are left out beside its printed face', () => {
    const side = { life: 20, hand: [], graveyard: [] };
    const board = { cards: { bat: { name: 'Deep-Cavern Bat' } }, you: side, foe: side } as unknown as Board;
    const steps = stepsOf([{ board }, { by: 'foe', kind: 'cast', source: 'bat', board }]);
    const stands = (read: boolean) => tellingOf(steps, 1, { about: () => ({ text: undefined, announced: 'Flying, lifelink. When this creature enters, look at target opponent\'s hand.' }) }, { others: (s) => s?.by === 'foe', read: () => read, waited: 0 }).stands;
    expect(stands(false)).toBeGreaterThan(2 * stands(true));
  });

  it('no card of theirs holds the table up for long: a new one however wordy a second and a half, one you know less than half of one', () => {
    const side = { life: 20, hand: [], graveyard: [] }, text = Array.from({ length: 60 }, () => 'word').join(' ');
    const board = { cards: { a: { name: 'Secret Box', text }, b: { name: 'Secret Box', text } }, you: side, foe: side } as unknown as Board;
    const told = inTurn(stepsOf([{ board }, { by: 'foe', kind: 'cast', source: 'a', board }, { by: 'foe', kind: 'cast', source: 'b', board }]), { about: (card) => ({ text: String(card.text) }) }, { read: () => false });
    expect(told[1].stands * PACE_MS).toBeGreaterThan(1200);
    expect(told[1].stands * PACE_MS).toBeLessThanOrEqual(1500);
    expect(told[2].stands * PACE_MS).toBeLessThanOrEqual(400);
  });

  it('and one they play for the third time in a match is up about half as long as for the second', () => {
    const side = { life: 20, hand: [], graveyard: [] }, ids = ['a', 'b', 'c', 'd'], theirs = (source: string) => ({ by: 'foe' as const, kind: 'cast', source, board });
    const board = { cards: Object.fromEntries(ids.map((id) => [id, { name: 'Secret Box', text: 'Look into it.' }])), you: side, foe: side } as unknown as Board;
    const told = inTurn(stepsOf([{ board }, ...ids.flatMap((id) => [theirs(id), { by: 'you' as const, kind: 'wait', board }])]), { about: (card) => ({ text: String(card.text) }) }, { read: () => false });
    const [, second, third, fourth] = [1, 3, 5, 7].map((n) => told[n].stands);
    expect(third).toBeLessThan(second * 0.65);
    expect(fourth).toBeCloseTo(third);
  });

  describe('small steps that belong together are one movement', () => {
    const side = { life: 20, hand: ['h1', 'h2', 'h3'], graveyard: [] as string[], bench: ['k'] }, cards = { k: { name: 'Kirlia' }, v: { name: 'Vessel' }, mine: { name: 'Mine' } };
    const board = (hand: string[], life = 20) => ({ cards, you: { ...side, bench: ['mine'], life }, foe: { ...side, hand, graveyard: ['h1', 'h2', 'h3'].filter((id) => !hand.includes(id)) } } as unknown as Board);
    const all = ({ before, stands, beats }: Telling) => before + stands + beats.reduce((sum, b) => sum + b, 0);
    const foe = (kind: string, hand: string[], more: Partial<Step> = {}): Partial<Step> => ({ by: 'foe', kind, board: board(hand), ...more });

    it('what their card asks of them goes on with it at once, and it is read for less long because that says what it does', () => {
      const asks = (then: string) => inTurn(stepsOf([{ board: board(['h1', 'h2', 'v']) }, foe('play', ['h1', 'h2'], { source: 'v' }), foe(then, ['h2']), foe(then, [])]), { about: () => ({ text: 'Throw a card away and look for two others.' }) }, { read: () => false });
      const [, plays, throws, more] = asks('pick'), apart = asks('energy');
      expect([throws.before, more.before]).toEqual([0, 0]);
      expect(plays.stands).toBeLessThan(apart[1].stands);
      expect(all(throws) + all(more)).toBeLessThan((all(apart[2]) + all(apart[3])) * 0.7);
    });

    it('however late in their turn it is, the card they take is there long enough to be known', () => {
      const takes = foe('pick', ['h1'], { beats: [{ kind: 'find', seat: 'foe', names: ['Earthen Vessel'], lasts: 2, set: {} } as Step['beats'][number]] });
      const [, told] = inTurn(stepsOf([foe('play', ['h1', 'v']), takes]), {}, { waited: 12 });
      expect(told.beats[0] * PACE_MS).toBeGreaterThan(300);
    });

    it('what you answer to theirs happens as you have said it, where a game says that it goes on with it', () => {
      const falls = { beats: [{ kind: 'blow', struck: 'mine', set: {} } as Step['beats'][number]], board: board([], 18) };
      const waits = (goesOn?: Reader['goesOn']) => inTurn(stepsOf([{ board: board([]) }, foe('fight', []), { by: 'you', kind: 'done', ...falls }]), { goesOn })[2].stands;
      expect([waits(() => true), waits() > 0]).toEqual([0, true]);
    });

    const ability = (hand: string[], more: Partial<Step> = {}) => foe('ability', hand, { source: 'k', ...more });
    it('the same thing used again in one turn goes by faster each time and is not held up again; in the next turn it is', () => {
      const told = inTurn(stepsOf([
        { board: board(['h1', 'h2', 'h3']) }, ability(['h1', 'h2']), foe('energy', ['h1', 'h2']), ability(['h1']), foe('energy', ['h1']), ability([]), { by: 'you', kind: 'turn', board: board([]) }, ability(['h1']),
      ]), {});
      expect([1, 3, 5, 7].map((n) => told[n].own?.id)).toEqual(['k', undefined, undefined, 'k']);
      expect(all(told[3])).toBeLessThan(all(told[1]) * 0.8);
      expect(all(told[5])).toBeLessThan(all(told[3]) * 0.8);
    });
    it('a card they play for the third time in the match is held up half as long, whatever turn it is', () => { // the third Nest Ball stood as long as the first (critic-14a, 2026-12-24)
      const plays = foe('play', ['h1'], { source: 'v' }), yours = { by: 'you' as const, kind: 'turn', board: board(['h1', 'v']) };
      const told = inTurn(stepsOf([yours, plays, yours, plays, yours, plays]), {});
      expect(told[5].own?.id).toBe('v');
      expect(told[5].stands).toBeLessThan(told[1].stands * 0.6);
    });
    it('but what falls on you has its time however often it comes', () => {
      const hits = (n: number) => ability([], { targets: ['mine'], board: board([], 20 - n) });
      const told = inTurn(stepsOf([{ board: board([]) }, hits(1), hits(2), hits(3)]), {});
      expect(all(told[3]) * PACE_MS).toBeGreaterThan(400);
    });
    it('and what they have pointed at once is not pointed at again by the ability that was chosen for: it is done', () => {
      const goesOff = (chosen: string[]) => inTurn(stepsOf([
        { board: board([]) }, foe('resolve', [], { source: 'k' }), foe('choose', [], { targets: chosen }), foe('trigger', [], { source: 'k', targets: ['mine'] }), foe('resolve', [], { source: 'k', board: board([], 18) }),
      ]), {}).slice(3).reduce((sum, told) => sum + all(told), 0);
      expect(goesOff(['mine'])).toBeLessThan(goesOff([]) - 0.5);
    });
    it('a spell of theirs that was read happens at once, also to you, and the reading is as long as it was; a word of yours between the two gives it its time again', () => {
      const card = { text: 'Destroy target creature with the greatest power among the creatures of whoever owns it.' };
      const casts = foe('cast', ['h1'], { source: 'v', targets: ['mine'] }), happens = foe('resolve', ['h1'], { source: 'v', board: board(['h1'], 18) });
      const told = (goesOn: boolean, ...between: Partial<Step>[]) => inTurn(stepsOf([{ board: board(['h1', 'v']) }, casts, ...between, happens]), { about: () => card, goesOn: (step, last) => (goesOn && step.source === last.source) || undefined }, { read: () => false });
      const [, reads, goes] = told(true), [, readsApart, apart] = told(false);
      expect([goes.before, goes.stands, goes.own]).toEqual([0, 0, null]);
      expect(all(apart)).toBeGreaterThan(0.5);
      expect(reads.stands).toBe(readsApart.stands);
      expect(all(told(true, { by: 'you', kind: 'pass', board: board(['h1']) })[3])).toBeGreaterThan(0.3);
    });
    it('your own blow waits until what an ability of yours took just before it is seen to go, and nothing else of yours waits', () => {
      const own = (kind: string, life: number, more: Partial<Step> = {}): Partial<Step> => ({ by: 'you', kind, board: { ...board([]), foe: { ...board([]).foe, life } } as unknown as Board, ...more });
      const before = (last: Partial<Step>, step: Partial<Step>) => inTurn(stepsOf([own('attack', 20), last, step]), { leaves: ({ kind }) => (kind === 'resolve' ? 0.3 : 0) })[2].before;
      const blow = own('damage', 18, { beats: [{ kind: 'blow', set: {} } as Step['beats'][number]] });
      expect(before(own('resolve', 19), blow)).toBe(0.3);
      expect(before(own('block', 20), blow)).toBe(0);
      expect(before(own('resolve', 19), own('cast', 19))).toBe(0);
    });
    it('and what a game says needs no card held up is only seen going where it goes', () => {
      const [, told] = inTurn(stepsOf([{ board: board(['v']) }, foe('energy', [], { source: 'v', targets: ['k'] })]), { reads: () => null }, { read: () => false });
      expect(told.own).toBeNull();
      expect(told.stands).toBeGreaterThan(0);
    });
  });

  it('a card that only burned is shown for what its fire does, and is still new when it is played', () => {
    const side = { life: 20, hand: [], minions: [], graveyard: [] }, text = 'When played: deal 2 damage to every other minion on the table. Ember: draw a card.';
    const board = (hearth: string[], minions: string[]) => ({ cards: Object.fromEntries([...hearth, ...minions].map((id) => [id, { name: 'Lantern', text }])), you: side, foe: { ...side, hearth, minions } } as unknown as Board);
    const steps = stepsOf([
      { board: board([], []) }, { by: 'foe', kind: 'burn', source: 'a', placement: 'hearth', board: board(['a'], []) }, { by: 'foe', kind: 'play', source: 'b', placement: 'table', board: board(['a'], ['b']) },
    ]);
    const about = (card: Board['cards'][string], id: string, now: Board) => ({ text: String(card.text), announced: (now.foe as unknown as { hearth: string[] }).hearth.includes(id) ? 'draw a card' : undefined });
    const told = (n: number) => tellingOf(steps, n, { about }, { others: (s) => s?.by === 'foe', read: () => false, waited: 0 });
    expect(told(1).stands).toBeLessThan(told(2).stands * 0.8);
    expect(told(2).own).toMatchObject({ id: 'b', fresh: true });
  });
});
