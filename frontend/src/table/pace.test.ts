/** How long the other side's turns are, worked out from matches that were played: on Hard, by the bot, against cards nobody has read before. */
import { expect, it } from 'vitest';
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

const THEIRS = { others: (s: Step | undefined) => s?.by === 'foe', read: () => true, waited: 0 };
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
  let waited = 0, blow = Infinity, still = 0;
  for (let n = 1; n <= steps.length; n++) {
    if (steps[n]?.by !== 'foe' && waited) {
      turns.push(waited * PACE_MS / 1000);
      waited = 0;
    }
    if (!steps[n]) continue;
    const told = tellingOf(steps, n, module, { ...THEIRS, read: () => false, waited, still });
    still = told.still;
    if (steps[n].by !== 'foe') continue;
    waited += all(told);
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

// Twelve who filmed six games, 2026-12-29: a card of theirs with eight lines was up for as long as one with a line and a half.
it('a card of theirs that you meet for the first time stays the longer the more it says', () => {
  const up = (words: number) => {
    const board = (hand: string[], minions: string[]) => ({ cards: { x: { name: 'Xerxes', text: Array(words).fill('word').join(' ') } }, you: { hand: [] }, foe: { hand, minions } }) as unknown as Board;
    return tellingOf(stepsOf([{ board: board(['x'], []) }, { by: 'foe', kind: 'play', source: 'x', board: board([], ['x']) }]), 1, {}, { ...THEIRS, read: () => false }).stands * PACE_MS;
  };
  expect(up(30)).toBeGreaterThan(up(7) * 1.7);
  expect(up(30)).toBeGreaterThan(2500);
  expect(up(200)).toBeLessThan(4000);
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
