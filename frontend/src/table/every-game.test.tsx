/**
 * What each of the twelve games has to do at the table, on matches the server has played (`recorded/last`, `recorded/middle`, written by
 * `scripts/table/ends.py`): the end is told and leads on, the wiki knows what lies there. Every test names what went wrong, and when (December 2026).
 */
import { board as plain, cleared, laid, later, open, page as made, server, step } from '../test/table';
import { fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { CARD_GAMES } from '../shelf/cards';
import { fatesOf } from './kit/compare';
import { liesOn } from './lies';
import { insideOf } from './Log';
import { markIntro } from './memory';
import { aboutOf, loadGame, type GameModule } from './module';
import { onTable } from './pointed';
import type { Board, Page, Step } from './types';

// Its sea is painted on a canvas, which a test has not.
vi.mock('./games/depths/scene/stage', () => ({ Stage: class { start() {} stop() {} set() {} follow() {} settle() {} raise() {} carry() {} lands() {} darkIn() { return 0; } foresee() {} berth() { return null; } where() { return null; } no() {} tipAt() { return null; } } }));

const GAMES = CARD_GAMES.map((g) => g.id);
const last = import.meta.glob<Record<'won' | 'lost', Page>>('./recorded/last/*.json', { import: 'default' }), middle = import.meta.glob<Page>('./recorded/middle/*.json', { import: 'default' });
const real = {} as Record<string, GameModule>;
beforeAll(async () => {
  const { loadGame: load } = await vi.importActual<typeof import('./module')>('./module');
  await Promise.all(GAMES.map(async (id) => { real[id] = (await load(id))!; }));
}, 60_000);
beforeEach(() => {
  laid();
  vi.mocked(loadGame).mockImplementation(async (id) => real[id]);
});
afterEach(cleared);
const sees = (page: Page) => {
  server.match = page;
  markIntro(page.game);
  open(`/play/${page.id}`);
};

// 24, Finance: its board broke as soon as somebody was out of Capital, and a lost match ended in a black page.
describe.each(GAMES)('the end of a match of %s', (id) => {
  const ends = async (how: 'won' | 'lost') => {
    sees((await last[`./recorded/last/${id}.json`]())[how]);
    return within(await screen.findByRole('dialog', { name: 'The match is over' }, { timeout: 20_000 }));
  };

  it('won: it says so, a press meant for the board does nothing, and Again deals the match again, also when the server had to be asked twice', async () => {
    const end = await ends('won'), again = end.getByRole('button', { name: /^Again on/ });
    expect(end.getByRole('heading', { name: 'You won' })).toBeInTheDocument();
    fireEvent.click(again);
    expect(server.sent).toEqual([]);
    await later(1000);
    server.down = true;
    fireEvent.click(again);
    await screen.findByText('The server did not answer. Try again.');
    server.down = false;
    fireEvent.click(again);
    await later(50);
    expect(server.sent.map((s) => s.path)).toEqual(['/again']);
  });

  it('lost: it says so, and one looks back at the match and comes to the end again', async () => {
    const end = await ends('lost');
    expect(end.getByRole('heading', { name: 'You lost' })).toBeInTheDocument();
    expect(screen.queryByText(/The table tripped/)).toBeNull();
    await later(1000);
    fireEvent.click(end.getByRole('button', { name: 'Look back' }));
    expect(document.querySelector('.t-table')).toHaveAttribute('data-lies'); // the table steps aside for the list: it lay over the player's own half (29 December 2026)
    await screen.findByRole('dialog', { name: 'What happened' });
    expect(screen.queryByRole('dialog', { name: 'The match is over' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'The end' }));
    expect(await screen.findByRole('heading', { name: 'You lost' })).toBeInTheDocument();
  });
});

describe.each(GAMES)('the wiki over a table of %s', (id) => {
  // 24: Cats had a whole wiki, and neither its door nor its match nor a card of it led there.
  it('is there, and is told what lies on the table, all of it and nothing that the board does not show', async () => {
    const page = await middle[`./recorded/middle/${id}.json`](), game = real[id], { board } = page.steps[0];
    expect(game.wiki).toBe(true);
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 120, 160)); // nothing is laid out here, and what is small is no card to be read
    sees(page);
    await screen.findByLabelText('Wiki', {}, { timeout: 5000 });
    const { things, heaps } = onTable(game, board, { yours: true, over: null, lookingBack: false, moves: page.moves });
    const pageOf = (card: string) => aboutOf(game, board.cards[card], card, board).wiki, drawn = new Set(things.map((t) => t.id)), piled = heaps.flatMap((h) => h.cards);
    const rest = [...liesOn(board)].flatMap(([card, { zone }]) => (/^(you|foe)\./.test(zone) && zone !== 'foe.hand' && !drawn.has(card) && pageOf(card) ? [pageOf(card)] : []));
    const known = new Set([...Object.keys(board.cards).map(pageOf), ...(game.toldOf?.(board) ?? []).flatMap((h) => h.cards)]);
    expect(rest.filter((wiki) => !piled.includes(wiki!))).toEqual([]);
    expect(piled.filter((wiki) => !known.has(wiki))).toEqual([]);
  });
});

// 23, a player: Finance showed a skull for what goes back to a hand; Magic, Yu-Gi-Oh! and Kindling said "gone" of it. A card of theirs is then nowhere to be
// seen, as a token is that has truly died.
type Row = [game: string, zone: string, card: Record<string, unknown>, fate: 'dies' | 'leaves'];
it.each<Row>([
  ['finance', 'floor', { name: 'Magpie' }, 'leaves'], ['finance', 'floor', { name: 'Lemming', token: true }, 'dies'],
  ['mtg', 'creatures', { name: 'Llanowar Elves', token: false }, 'leaves'], ['mtg', 'creatures', { name: 'Monk', token: true }, 'dies'],
  ['draft', 'creatures', { name: 'Wall of Omens', token: false }, 'leaves'], ['draft', 'creatures', { name: 'Soldier', token: true }, 'dies'],
  ['yugioh', 'monsters', { name: 'Face-down monster', hidden: true, kind: 'monster' }, 'leaves'], ['yugioh', 'monsters', { name: 'Sheep Token', sub: 'token' }, 'dies'],
  ['kindling', 'front', { name: 'Jack of Knives', form: 'jack' }, 'leaves'], ['kindling', 'front', { name: 'Emberchick', form: 'emberchick' }, 'dies'],
])('what goes back to a hand has not died: %s, from their %s, %o %s', (id, zone, card, fate) => {
  const game = real[id], half = (at: string[]) => ({ ...plain({ cards: at.length ? { x: card } : {} }), you: { exile: [] }, foe: { exile: [], hand: [], [zone]: at } }) as unknown as Board;
  const before = half(['x']), gone: Step = { ...step(1, half([])), kind: 'play', label: '' }, name = String(card.name);
  expect(fatesOf(before, gone.board, game.dies).get('x')?.kind).toBe(fate);
  const own = game.saysGone?.(gone, name) ? game.tell!({ ...gone, kind: 'resolve', label: 'Fire happens' }, before) : ''; // Magic's own sentence says who dies
  expect([own, ...insideOf(gone, before, game, made([])).map((l) => l.says)].join(' ').includes(name)).toBe(fate === 'dies');
});
