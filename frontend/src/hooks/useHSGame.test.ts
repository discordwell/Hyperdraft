/**
 * useHSGame reads the viewer's moves from the offers the server sends (`mode_state.legal`, `costs`,
 * `refusals`) and nothing else, and `send` posts an offer's request as the server wrote it.
 */
import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GameState } from '../types';

vi.mock('./useSocket', () => ({
  useSocket: () => ({ isConnected: true }),
}));

import { useGameStore } from '../stores/gameStore';
import { useHSGame } from './useHSGame';

const ME = 'p-me';
const BOT = 'p-bot';

const offer = (over: Record<string, unknown>) => ({ label: '', ...over });

const LEGAL = [
  offer({ id: 'play:c-fireball:m-croc', type: 'HS_PLAY_CARD', card_id: 'c-fireball', target_id: 'm-croc',
    request: { action_type: 'HS_PLAY_CARD', card_id: 'c-fireball', targets: [['m-croc']] } }),
  offer({ id: 'play:c-fireball:h-bot', type: 'HS_PLAY_CARD', card_id: 'c-fireball', target_id: 'h-bot',
    request: { action_type: 'HS_PLAY_CARD', card_id: 'c-fireball', targets: [['h-bot']] } }),
  ...[0, 1].flatMap((choice) => [0, 1].map((slot) => offer({
    id: `play:c-claw:c${choice}:s${slot}`, type: 'HS_PLAY_CARD', card_id: 'c-claw', choice, slot,
    option: choice === 0 ? 'Charge' : '+2 Health and Taunt',
    request: { action_type: 'HS_PLAY_CARD', card_id: 'c-claw', choice, slot },
  }))),
  offer({ id: 'hero_power:m-croc', type: 'HS_HERO_POWER', target_id: 'm-croc',
    request: { action_type: 'HS_HERO_POWER', targets: [['m-croc']] } }),
  offer({ id: 'hero_power:h-bot', type: 'HS_HERO_POWER', target_id: 'h-bot',
    request: { action_type: 'HS_HERO_POWER', targets: [['h-bot']] } }),
  offer({ id: 'attack:m-raptor:m-croc', type: 'HS_ATTACK', attacker_id: 'm-raptor', target_id: 'm-croc',
    request: { action_type: 'HS_ATTACK', source_id: 'm-raptor', targets: [['m-croc']] } }),
  offer({ id: 'attune:c-claw', type: 'HS_ATTUNE_CARD', card_id: 'c-claw',
    request: { action_type: 'HS_ATTUNE_CARD', card_id: 'c-claw' } }),
  offer({ id: 'end_turn', type: 'HS_END_TURN', label: 'End turn', request: { action_type: 'HS_END_TURN' } }),
];

function hsState(modeState: Record<string, unknown> | null): GameState {
  return {
    match_id: 'm-1', turn_number: 7, phase: 'PRECOMBAT_MAIN', step: 'MAIN',
    active_player: ME, priority_player: ME,
    players: {
      [ME]: { id: ME, name: 'Ada', life: 30, has_lost: false, hand_size: 3, library_size: 20, hero_id: 'h-me' },
      [BOT]: { id: BOT, name: 'AI Opponent', life: 30, has_lost: false, hand_size: 4, library_size: 20, hero_id: 'h-bot' },
    },
    battlefield: [], stack: [], hand: [], graveyard: {}, legal_actions: [], combat: null,
    is_game_over: false, winner: null, game_mode: 'hearthstone', variant: null,
    mode_state: modeState ?? undefined,
  } as GameState;
}

const WITH_MOVES = {
  seats: {},
  legal: LEGAL,
  costs: { 'c-fireball': 1, 'c-claw': 5, 'c-control': 10 },
  refusals: { 'c-control': 'Needs 10 mana', 'm-watcher': 'It cannot attack', 'h-me': 'Your hero has no weapon' },
};

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  useGameStore.getState().clearGame();
});

function hook(modeState: Record<string, unknown> | null = WITH_MOVES) {
  useGameStore.setState({ matchId: 'm-1', playerId: ME, gameState: hsState(modeState) });
  return renderHook(() => useHSGame());
}

describe('useHSGame', () => {
  it('answers each query from the offers alone', () => {
    const { moves } = hook().result.current;

    expect(moves.playOffers('c-fireball').map((o) => o.id)).toEqual(['play:c-fireball:m-croc', 'play:c-fireball:h-bot']);
    expect(moves.playTargets('c-fireball')).toEqual(['m-croc', 'h-bot']);
    expect(moves.playTargets('c-claw', 1)).toEqual([]);
    expect(moves.options('c-claw')).toEqual([
      { choice: 0, label: 'Charge' },
      { choice: 1, label: '+2 Health and Taunt' },
    ]);
    expect(moves.options('c-fireball')).toEqual([]);
    expect(moves.hasPlaces('c-claw')).toBe(true);
    expect(moves.hasPlaces('c-fireball')).toBe(false);
    expect(moves.playOffers('c-control')).toEqual([]);

    expect(moves.attackTargets('m-raptor')).toEqual(['m-croc']);
    expect(moves.attackOffers('m-watcher')).toEqual([]);
    expect(moves.heroPowerTargets()).toEqual(['m-croc', 'h-bot']);
    expect(moves.attuneOffer('c-claw')?.request).toEqual({ action_type: 'HS_ATTUNE_CARD', card_id: 'c-claw' });
    expect(moves.attuneOffer('c-fireball')).toBeNull();
    expect(moves.endTurnOffer()?.request).toEqual({ action_type: 'HS_END_TURN' });

    expect(moves.cost('c-fireball')).toBe(1);
    expect(moves.cost('c-unknown')).toBeNull();
    expect(moves.refusal('c-control')).toBe('Needs 10 mana');
    expect(moves.refusal('m-watcher')).toBe('It cannot attack');
    expect(moves.refusal('c-fireball')).toBeNull();
    expect(moves.refusal(null)).toBeNull();
  });

  it('offers nothing for a state without moves (a spectator, the bot seat, an old state)', () => {
    const { moves } = hook({ seats: {} }).result.current;
    expect(moves.legal).toEqual([]);
    expect(moves.endTurnOffer()).toBeNull();
    expect(moves.cost('c-fireball')).toBeNull();
    expect(hook(null).result.current.moves.legal).toEqual([]);
  });

  it('sends an offer’s request unchanged, with the player id, and applies the accepted state', async () => {
    const next = hsState({ seats: {} });
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ success: true, message: '', new_state: next, events: [] }), {
      status: 200, headers: { 'Content-Type': 'application/json' },
    }));
    const { result } = hook();
    const claw = result.current.moves.playOffers('c-claw')[3];

    let answer: unknown;
    await act(async () => { answer = await result.current.send(claw); });

    expect(answer).toEqual({ ok: true, reason: null });
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toContain('/match/m-1/action');
    expect(JSON.parse(String((init as RequestInit).body))).toEqual({ ...claw.request, player_id: ME });
    expect(useGameStore.getState().gameState).toEqual(next);
  });

  it('answers a refused send with the server’s reason and keeps the state', async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ success: false, message: 'Not a legal target', events: [] }), {
      status: 200, headers: { 'Content-Type': 'application/json' },
    }));
    const { result } = hook();
    const before = useGameStore.getState().gameState;

    let answer: unknown;
    await act(async () => { answer = await result.current.send(result.current.moves.playOffers('c-fireball')[0]); });

    expect(answer).toEqual({ ok: false, reason: 'Not a legal target' });
    expect(useGameStore.getState().gameState).toBe(before);
    expect(useGameStore.getState().ui.error).toBeNull();
  });
});
