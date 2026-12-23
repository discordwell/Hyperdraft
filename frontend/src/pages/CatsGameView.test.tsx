/**
 * CatsGameView mounts the introduction: shown before this browser's first Cats match, shut by Close or
 * Escape and not shown again, reopened by Basics beside Rules, once per page session when storage throws,
 * never over the end screen, and with the board behind it not live. The flag's logic is the kit's
 * (`useFirstMatchIntro`); this checks that the page uses it.
 *
 * The store holds a state of the Cats corpus (`tests/fixtures/corpus/cats/`); the socket is mocked as
 * connected and silent and the match API as answering, so the page renders the board from that state.
 * Each test loads the page's modules afresh, since the kit keeps a page-session flag in module state.
 */
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameState } from '../types';

vi.mock('../hooks/useSocket', () => ({ useSocket: () => ({ isConnected: true }) }));

const api = vi.hoisted(() => ({
  getState: vi.fn(),
  submitAction: vi.fn(),
  create: vi.fn(),
  start: vi.fn(),
}));

vi.mock('../services/api', () => ({ matchAPI: api }));

interface NodeFs {
  readdirSync(path: string): string[];
  readFileSync(path: string): Uint8Array;
}
interface NodeZlib {
  gunzipSync(data: Uint8Array): Uint8Array;
}
const node = (globalThis as unknown as { process: { getBuiltinModule(id: string): unknown } }).process;
const fs = node.getBuiltinModule('node:fs') as NodeFs;
const zlib = node.getBuiltinModule('node:zlib') as NodeZlib;
const HERE = decodeURIComponent(import.meta.url.replace(/^file:\/\//, '')).replace(/[^/]*$/, '');
const FOLDER = `${HERE}../../../tests/fixtures/corpus/cats/`;
// The corpus's first seed (tests/play/test_walk_cats.py's CORPUS_SEEDS): the person plays cards and the game ends.
const SEED = JSON.parse(new TextDecoder().decode(zlib.gunzipSync(fs.readFileSync(`${FOLDER}seed-2.json.gz`)))) as {
  person: string;
  states: { state: GameState }[];
};

/** The first state the person met in which they play a card, under the match id `m1`. */
const PLAYABLE = (() => {
  for (const { state } of SEED.states) {
    const cats = (state as unknown as { cats: { game_over: boolean; phase: string; lead_player: string; current_trick: { winner: string | null } } }).cats;
    const toMove = cats.phase === 'pounce' ? (cats.lead_player === 'me' ? 'opponent' : 'me') : cats.phase === 'counter_pounce' ? cats.lead_player : null;
    if (!cats.game_over && toMove === 'me') return { ...state, match_id: 'm1' } as GameState;
  }
  throw new Error('the corpus holds no state in which the person plays a card');
})();
const OVER = { ...SEED.states[SEED.states.length - 1].state, match_id: 'm1' } as GameState;

function installStorage(storage: Pick<Storage, 'getItem' | 'setItem'>) {
  Object.defineProperty(window, 'localStorage', { value: storage, configurable: true, writable: true });
}

function mapStorage() {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, String(value)),
  };
}

/** The page's modules, loaded afresh, with the store holding `state` for the person. */
async function load(state: GameState = PLAYABLE) {
  vi.resetModules();
  const { CatsGameView } = await import('./CatsGameView');
  const { useGameStore } = await import('../stores/gameStore');
  useGameStore.setState({ matchId: 'm1', playerId: SEED.person, gameState: state });
  const page = () =>
    render(
      <MemoryRouter initialEntries={['/game/m1/cats']}>
        <Routes>
          <Route path="/game/:matchId/cats" element={<CatsGameView />} />
        </Routes>
      </MemoryRouter>,
    );
  return { page };
}

const intro = () => screen.queryByRole('dialog', { name: 'A round' });
const board = () => document.querySelector('[data-cats-board]')!;

beforeEach(() => {
  installStorage(mapStorage());
  api.submitAction.mockResolvedValue({ success: true, message: '', new_state: null });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe('the Cats introduction on the match page', () => {
  it("opens on screen 1 before the first match, with two of the person's cards, and the board behind it is not live", async () => {
    const { page } = await load();
    page();
    expect(intro()).toBeInTheDocument();
    const hand = (PLAYABLE as unknown as { cats: { player: { hand: { name: string }[] } } }).cats.player.hand.map((c) => c.name);
    const faces = [...intro()!.querySelectorAll('[data-card]')].map((f) => f.querySelector('[data-name]')?.textContent);
    expect(faces).toEqual([...new Set(hand)].slice(0, 2));
    expect(window.localStorage.getItem('hd.intro.cats')).toBe('1');
    expect(board().closest('[inert]')).not.toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('heading', { name: 'Piles and scoring' })).toBeInTheDocument();
  });

  it('shuts on Close and stays shut on the next mount; Basics beside Rules opens it again', async () => {
    const { page } = await load();
    const first = page();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(intro()).toBeNull();
    expect(board().closest('[inert]')).toBeNull();
    first.unmount();

    page();
    expect(intro()).toBeNull();
    const basics = screen.getByRole('button', { name: 'Basics' });
    expect(basics.parentElement).toBe(screen.getByRole('button', { name: 'Rules' }).parentElement);
    fireEvent.click(basics);
    expect(intro()).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(intro()).toBeNull();
  });

  it('shows once in the page session when storage throws, and the match goes on', async () => {
    const blocked = () => {
      throw new Error('storage blocked');
    };
    installStorage({ getItem: vi.fn(blocked), setItem: vi.fn(blocked) });
    const { page } = await load();
    const first = page();
    expect(intro()).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    const card = board().querySelector<HTMLElement>('[data-primary-action][data-card]')!;
    await act(async () => card.click());
    expect(api.submitAction).toHaveBeenCalledTimes(1);
    first.unmount();

    page();
    expect(intro()).toBeNull();
    expect(board()).toBeInTheDocument();
  });

  it('never opens over the end screen', async () => {
    const { page } = await load(OVER);
    page();
    expect(screen.getByRole('button', { name: /Back to Draft/ })).toBeInTheDocument();
    expect(intro()).toBeNull();
  });
});
