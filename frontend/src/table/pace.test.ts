/** How long the other side's turns are, worked out from matches that were played: on Hard, by the bot, against cards nobody has read before. */
import { describe, expect, it } from 'vitest';
import { loadGame } from './module';
import { Falls, PACE_MS, fallsOn, tellingOf, type Reader, type Telling } from './pace';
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

const THEIRS = { others: (s: Step | undefined) => s?.by === 'foe', waited: 0 };
/** The steps told one after another, the last of which is to be looked at. */
function inTurn(steps: Step[], game: Reader): Telling[] {
  const told: Telling[] = [];
  for (let n = 1; n < steps.length; n++) told[n] = tellingOf(steps, n, game, { ...THEIRS, still: told[n - 1]?.still });
  return told;
}
const all = ({ before, stands, beats }: Telling) => before + stands + beats.reduce((sum, b) => sum + b, 0);

/** What is told between two moves of the person, in seconds; with the shortest time anything had that fell on them. */
async function turnsOf(game: string) {
  const module = (await loadGame(game))!;
  const steps = stepsOf(recorded[`./recorded/${game}.json`]);
  const turns: number[] = [];
  let waited = 0, lasts = 0, more = 0, blow = Infinity, still = 0;
  for (let n = 1; n <= steps.length; n++) {
    if (steps[n]?.by !== 'foe' && lasts) {
      turns.push(lasts * PACE_MS / 1000);
      waited = lasts = more = 0;
    }
    if (!steps[n]) continue;
    const told = tellingOf(steps, n, module, { ...THEIRS, waited, still, more });
    more += told.more;
    still = told.still;
    if (steps[n].by !== 'foe') continue;
    waited += all(told) - told.read;
    lasts += all(told);
    if (fallsOn(steps[n - 1].board, steps[n].board, [], module.dies) === Falls.OnYou) blow = Math.min(blow, all(told) * PACE_MS / 1000);
  }
  return { turns: turns.sort((a, b) => a - b), blow };
}

// Six Psychic Embraces stood there one after another, 0.7 s each (the critic, 2026-12-24).
it('Pokémon: one Ability of theirs used again and again is told faster, and each number is still seen to change', async () => {
  const game = (await loadGame('pokemon'))!, { board } = positions.fight, by = board.foe.active!, was = board.cards[by as keyof typeof board.cards] as { hp_left: number };
  const embrace = (n: number): Partial<Step> => ({ by: 'foe', kind: 'ability', source: `${by}:ability`, targets: [by], board: { ...board, cards: { ...board.cards, [by]: { ...was, hp_left: was.hp_left - 20 * n } } } as unknown as Board,
    beats: [{ kind: 'strike', by, name: 'Psychic Embrace', at: [by], n: 0, type: 'Psychic' }, { kind: 'counters', on: by, n: 20, left: was.hp_left - 20 * n }] as unknown as Step['beats'] });
  const told = inTurn(stepsOf([embrace(0), ...[1, 2, 3, 4, 5, 6].map(embrace)]), game as Reader).slice(1).map((t) => all(t) * PACE_MS);
  expect(told[1]).toBeLessThan(told[0]);
  expect(told.at(-1)).toBeLessThan(told[1] * 0.8);
  told.forEach((ms) => expect(ms).toBeGreaterThan(100));
});

// Until 2026-12-22 every step waited as long as every other, and a turn took 15 seconds and up to 40.
it.each(['hearthstone', 'depths', 'yugioh'])('%s: none of their turns takes as long as most once did, and what falls on you is seen', async (game) => {
  const { turns, blow } = await turnsOf(game);
  expect(turns.length).toBeGreaterThan(3);
  expect(turns[turns.length >> 1]).toBeLessThan(15 / 2);
  expect(turns.at(-1)).toBeLessThan(15);
  expect(blow).toBeGreaterThan(0.3);
});

// Twelve who filmed six games, 2026-12-29: a card of theirs with eight lines was up for as long as one with a line and a half. Then, that day: four seconds were a pause (Yu-Gi-Oh!); a land with four
// lines stood for three seconds (Magic); and sixteen words that change what looking costs were gone after 1.2 (Depths).
describe('a card of theirs', () => {
  const text = (words: number) => Array(words).fill('word').join(' ');
  const COMES_MS = 364; // the way up, on which nobody can read it
  /** Theirs come one after another, each with so many words; `twice`: the first is played again. How long each stands still, ms. */
  const up = (words: readonly number[], { twice = false, game = {} as Reader } = {}) => {
    const names = words.map((_, i) => `c${i}`), all = [...names, ...(twice ? ['again'] : [])];
    const cards = Object.fromEntries(all.map((id, i) => [id, { name: id === 'again' ? 'c0' : id, text: text(words[i] ?? words[0]) }]));
    const board = (n: number) => ({ cards, you: { life: 20, hand: [] }, foe: { hand: all.slice(n), minions: all.slice(0, n) } }) as unknown as Board;
    const steps = stepsOf([{ board: board(0) }, ...all.map((id, i): Partial<Step> => ({ by: 'foe', kind: 'play', source: id, board: board(i + 1) }))]);
    let more = 0;
    return steps.slice(1).map((_, i) => {
      const told = tellingOf(steps, i + 1, game, { ...THEIRS, more });
      more += told.more;
      return Math.round(told.stands * PACE_MS) - COMES_MS;
    });
  };

  it('stands still as long as its words take the first time in a match, between 1.2 and 2.5 seconds, and only to be known again after that', () => {
    const [few, some, many] = [3, 9, 60].map((words) => up([words])[0]);
    expect(few).toBeGreaterThanOrEqual(1200);
    expect(few).toBeLessThan(1300);
    expect(some).toBeGreaterThan(2100);
    expect(some).toBeLessThan(2400);
    expect(many).toBeGreaterThan(2400);
    expect(many).toBeLessThanOrEqual(2500);
    const [first, again] = up([16], { twice: true });
    expect(again).toBeLessThan(first / 2);
  });

  it('that is a land has little more than a second, and several new ones make a turn no more than two seconds longer', () => {
    expect(up([30], { game: { reads: () => 'little' } })[0]).toBeLessThan(1300);
    const four = up([60, 60, 60, 60]);
    expect(four[0]).toBeGreaterThan(2400);
    expect(Math.min(...four)).toBeGreaterThanOrEqual(1200);
    expect(four.reduce((sum, ms) => sum + ms - 1209, 0)).toBeLessThan(2050);
  });
});

// The nine lines of one that had just been summoned came up again as it used its power, 2026-12-29.
it('a card of theirs that has just been held up is not held up again for what it does next', () => {
  const board = (hand: string[], minions: string[]) => ({ cards: { x: { name: 'Xerxes', text: 'When it comes, it takes one of yours.' }, y: { name: 'Yolanda', text: 'It hides.' } }, you: { hand: [] }, foe: { hand, minions } }) as unknown as Board;
  const uses: Partial<Step> = { by: 'foe', kind: 'ability', source: 'x', board: board([], ['x', 'y']) };
  const held = (...steps: Partial<Step>[]) => inTurn(stepsOf([{ board: board(['x', 'y'], []) }, ...steps]), {}).slice(1).map((t) => t.own?.id ?? null);
  expect(held({ by: 'foe', kind: 'play', source: 'x', board: board(['y'], ['x']) }, { ...uses, board: board(['y'], ['x']) })).toEqual(['x', null]);
  expect(held({ by: 'foe', kind: 'play', source: 'x', board: board(['y'], ['x']) }, { by: 'foe', kind: 'play', source: 'y', board: board([], ['x', 'y']) }, uses)).toEqual(['x', 'y', 'x']);
});

// The sign of the turn came down over a number that was still falling (Finance, Magic, 2026-12-29).
it('a life that has just gone down is read before the turn goes over, whoever paid it', () => {
  const board = (active: string, you: number, foe: number) => ({ active, cards: {}, you: { life: you }, foe: { life: foe } }) as unknown as Board;
  const goes = (from: 'you' | 'foe', you: number, foe: number) => {
    const to = from === 'you' ? 'foe' : 'you';
    return inTurn(stepsOf([{ board: board(from, 20, 20) }, { by: from, kind: 'pays', board: board(from, you, foe) }, { by: to, kind: 'turn', board: board(to, you, foe) }]), {})[2].before * PACE_MS;
  };
  for (const from of ['you', 'foe'] as const) for (const [you, foe] of [[18, 20], [20, 18]]) expect(goes(from, you, foe)).toBeGreaterThan(400);
  expect(goes('foe', 20, 20)).toBe(0);
  const bill = { kind: 'bill', targets: ['foe'], set: { 'foe.life': 10 } }, [, ends] = inTurn(stepsOf([{ board: board('foe', 20, 20) }, { by: 'foe', kind: 'end', beats: [bill] as unknown as Step['beats'], board: board('you', 20, 10) }]), {});
  expect(ends.beats[0] * PACE_MS).toBeGreaterThan(400);
});

// 2026-12-23: a creature of yours was still on its way out when your turn was called, or when their next blow fell.
it('what their deed took from you is down before their next blow and before your turn is called; your own move waits for nothing', () => {
  const side = { life: 20, hand: [], graveyard: [] as string[] };
  const board = (mine: string[]) => ({ cards: { a: { name: 'Ant' }, b: { name: 'Bat' } }, you: { ...side, minions: mine, graveyard: ['a', 'b'].filter((id) => !mine.includes(id)) }, foe: side } as unknown as Board);
  const waits = (then: Partial<Step>) => inTurn(stepsOf([
    { board: board(['a', 'b']) }, { by: 'foe', kind: 'attack', source: 'x', targets: ['a'], board: board(['b']) }, { board: board(['b']), ...then },
  ]), {})[2].before * PACE_MS;
  expect(waits({ by: 'foe', kind: 'attack', source: 'y', targets: ['b'], board: board([]) })).toBeGreaterThan(300);
  expect(waits({ by: 'you', kind: 'turn' })).toBeGreaterThan(300);
  expect(waits({ by: 'you', kind: 'play' })).toBe(0);
});
