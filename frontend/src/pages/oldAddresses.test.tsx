/**
 * The addresses of the time before the table still open. Nobody is sent to them, and who kept one finds its page: an old match of
 * every game, watched or played again, the replays, the deck builder and the lists of cards.
 * The matches are those the server's own tests recorded (`tests/fixtures/client_state`), as the person and as the bot saw them.
 */
import { act, cleanup, render, waitFor } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import type { GameState } from '../types';

vi.mock('../services/socket', () => new Proxy({ isConnected: () => true } as Record<string, unknown>, {
  get: (known, name) => (name === 'then' ? undefined : known[name as string] ?? (() => true)),
  has: () => true,
}));

import { App } from '../App';
import { useGameStore } from '../stores/gameStore';

/** Where `/game/:id` leads for a match of each game: its old board, or, where that is gone, to a page that is there. */
const LEADS: Record<string, string> = {
  mtg: '/game/m1', hearthstone: '/game/m1', cats: '/game/m1', clankers: '/game/m1', pokemon: '/game/m1/pkm', minecraft: '/game/m1/mc',
  yugioh: '/draft/yugioh', depths: '/spectate/m1', finance: '/spectate/m1', scp: '/',
};

interface Seen { kind: string; viewer: string; state: GameState }
const node = (globalThis as unknown as { process: { getBuiltinModule(id: string): never } }).process;
const { readFileSync } = node.getBuiltinModule('node:fs') as { readFileSync(path: string): Uint8Array };
const { gunzipSync } = node.getBuiltinModule('node:zlib') as { gunzipSync(data: Uint8Array): Uint8Array };
const HERE = decodeURIComponent(import.meta.url.replace(/^file:\/\//, '')).replace(/[^/]*$/, '');

/** Three moments of the recorded match: near its beginning, in the middle, and its end. */
function moments(game: string): Seen[] {
  const file = readFileSync(`${HERE}../../../tests/fixtures/client_state/${game}.json.gz`);
  const { snapshots } = JSON.parse(new TextDecoder().decode(gunzipSync(file))) as { snapshots: Seen[] };
  const seen = snapshots.filter((s) => s.viewer === 'human');
  for (const { state } of seen) state.match_id = 'm1';
  return [seen[1]!, seen[Math.floor(seen.length / 2)]!, seen.find((s) => s.kind === 'end') ?? seen[seen.length - 1]!];
}

let served: [RegExp, unknown][];
beforeEach(() => {
  localStorage.clear();
  served = [];
  vi.stubGlobal('fetch', async (url: string) => {
    const hit = served.find(([address]) => address.test(url));
    return hit ? Response.json(hit[1]) : new Response('{}', { status: 404 });
  });
});

async function open(address: string, arrives = address) {
  cleanup();
  window.history.pushState({}, '', address);
  const { container } = render(<App />);
  await waitFor(() => expect(document.querySelector('[data-arriving]')).toBeNull(), { timeout: 15_000 });
  await waitFor(() => expect(window.location.pathname).toBe(arrives));
  return container;
}
/** The board of that moment is drawn: a side or a card of it is named on the page. */
const shows = (page: HTMLElement, state: GameState) => waitFor(() => {
  const named = [...JSON.stringify(state).matchAll(/"name":"([^"\\]{4,})"/g)].map((hit) => hit[1]!);
  expect(named.some((name) => page.textContent!.includes(name))).toBe(true);
});

it.each(Object.keys(LEADS))('an old match of %s opens and goes on to its end, and can be watched and seen again', async (game) => {
  const [first, middle, end] = moments(game);
  useGameStore.setState({ matchId: 'm1', playerId: Object.keys(first!.state.players)[0]!, isSpectator: false, gameState: first!.state });
  const played = await open(LEADS[game]!.startsWith('/game') ? LEADS[game]! : '/game/m1', LEADS[game]);
  if (LEADS[game]!.startsWith('/game')) {
    for (const { state } of [first!, middle!, end!]) {
      act(() => useGameStore.setState({ gameState: state }));
      await shows(played, state);
    }
    expect(played.querySelector('button, a'), 'there is a way out').not.toBeNull();
  }
  const frame = { turn: 1, phase: '', step: '', action: null, state: middle!.state, timestamp: 1 };
  served = [[/bot-game\/m1\/state/, middle!.state], [/bot-game\/m1\/status/, { game_id: 'm1', status: 'running' }],
    [/\/m1\/replay/, { game_id: 'm1', winner: null, total_turns: 1, frames: [frame] }]];
  await shows(await open('/spectate/m1'), middle!.state);
  await shows(await open('/replay/m1'), middle!.state);
  await shows(await open('/replay/match/m1'), middle!.state); // where the list of replays leads
});

it.each([
  ['/replays', 'Replay'], ['/watch/live', 'Now running'], ['/m/m1', 'Copy link'], ['/deckbuilder', 'Deckbuilder'], ['/deckbuilder/minecraft', 'Deckbuilder'],
  ['/pokemon-gatherer', 'Gatherer'], ['/scp-cards', 'SCP'], ['/cards/scp', 'SCP'], ['/rules-diff', 'Rules diff'], ['/admin/training', 'Admin'],
])('%s opens, with nothing on the server that answers', async (address, word) => {
  const page = await open(address);
  await waitFor(() => expect(page.textContent).toContain(word));
});

// An address with nothing at it was an empty page until 2026-12-24.
it.each([
  ['/nothing/here', '/'], ['/roguelike', '/'], ['/draft/older', '/draft'], ['/gatherer', '/draft/mtg'], ['/cats', '/draft/cats'],
  ['/clankers', '/draft/clankers'], ['/scp', '/draft/scp'],
])('%s leads to %s', async (address, to) => {
  expect((await open(address, to)).textContent).not.toBe('');
});
