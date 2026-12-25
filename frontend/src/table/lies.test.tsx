/**
 * What the wiki's list of a table holds, in every game, on boards out of the middle of played matches (`recorded/middle/<game>.json`, written by
 * `scripts/table/ends.py --middle`). That such a board itself shows nothing hidden is held by `tests/table/test_what_a_match_promises.py`.
 */
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { liesOn } from './lies';
import MatchPage from './Match';
import { markIntro } from './memory';
import { aboutOf, loadGame } from './module';
import { onTable } from './pointed';
import type { Page } from './types';

// Its sea is painted on a canvas, which a test has not.
vi.mock('./games/depths/scene/stage', () => ({ Stage: class { start() {} stop() {} set() {} follow() {} settle() {} raise() {} carry() {} lands() {} darkIn() { return 0; } foresee() {} berth() { return null; } } }));

const recorded = Object.entries(import.meta.glob<Page>('./recorded/middle/*.json', { import: 'default' })).map(([path, load]) => [path.replace(/.*\/|\.json/g, ''), load] as const);

beforeEach(() => localStorage.clear());
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

/** The table as it is drawn, and what it tells the wiki. */
async function told(load: () => Promise<Page>) {
  const page = await load(), game = (await loadGame(page.game))!, { board } = page.steps[0];
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(page)));
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 120, 160)); // nothing is laid out here, and what is small is no card to be read
  markIntro(page.game);
  render(<MemoryRouter initialEntries={[`/play/${page.id}`]}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  await screen.findByLabelText('Wiki', {}, { timeout: 9000 });
  return { board, game, ...onTable(game, board, { yours: true, over: null, lookingBack: false, moves: page.moves }) };
}

/** The words that stand over each part of the list, beside "Yours", "Theirs" and the hand. */
const HEADS: Record<string, string[]> = {
  cats: ['Ran off', 'Their hand'],
  clankers: ['Programs they ran', 'Programs you ran'],
  depths: ['Their wrecks', 'Your wrecks'],
  draft: ['Their graveyard', 'Your exiled cards'],
  finance: ['Their discard', 'Your discard'],
  hearthstone: ['Their graveyard', 'Your graveyard'],
  kindling: ['Their used cards', 'What theirs can become', 'What yours can become', 'Your used cards'],
  minecraft: ['Craft', 'Their graveyard', 'Your graveyard'],
  mtg: ['Their graveyard', 'Your graveyard'],
  pokemon: ['Their discard pile', 'Your Prize cards', 'Your discard pile'],
  scp: ['Locked up', 'Stolen', 'Their thrown-away cards', 'Your cell 1', 'Your cell 2', 'Your cell 3', 'Your cell 4', 'Your office', 'Your thrown-away cards'],
  yugioh: ['Their graveyard', 'Your extra deck', 'Your graveyard'],
};

it('has every game', () => expect(recorded.map(([game]) => game).sort()).toEqual(Object.keys(HEADS)));

it.each(recorded)('%s: tells what lies there, each under its place, and nothing the board does not show', async (id, load) => {
  const { board, game, things, heaps } = await told(load), lies = liesOn(board);
  const heads = new Set([...things.flatMap((t) => (t.hand ? [] : [t.under])), ...heaps.map((h) => h.name)]);
  expect([...heads].sort()).toEqual([...HEADS[id], 'Theirs', 'Yours'].sort());
  // Every card on a side of the table that has a page is told once, and there are no others but those that are only shown (a form to grow into).
  const pageOf = (card: string) => aboutOf(game, board.cards[card], card, board).wiki;
  const sided = [...lies].flatMap(([card, { zone }]) => (/^(you|foe)\./.test(zone) && zone !== 'foe.hand' && pageOf(card) ? [card] : []));
  const drawn = new Set(things.map((t) => t.id)), rest = sided.filter((card) => !drawn.has(card)).map(pageOf);
  const piled = heaps.flatMap((h) => h.cards), known = new Set([...Object.keys(board.cards).map(pageOf), ...(game.toldOf?.(board) ?? []).flatMap((h) => h.cards)]);
  expect(rest.filter((wiki) => !piled.includes(wiki!))).toEqual([]);
  expect(piled.filter((wiki) => !known.has(wiki))).toEqual([]);
  expect(piled.length).toBeGreaterThanOrEqual(rest.length);
}, 15_000);
