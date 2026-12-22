/**
 * projectClankersState — the server's game state → ClankersState.
 *
 * The board half lives under `state.clankers` (`ClankersModeAdapter.client_fields`
 * in src/server/modes/clankers.py); whether the game is over and who won live
 * on the top-level state.
 */

import { describe, expect, it } from 'vitest';

import { projectClankersState, type ClankersState } from './useClankersGame';

// What ClankersModeAdapter.client_fields puts under `state.clankers`
// (FORGE-Δ vs ETHOS-7, viewer = FORGE-Δ).
const clankersPayload = {
  turn_number: 3,
  phase: 'assemble',
  active_player: 'me',
  active_player_id: 'p1',
  first_turn: false,
  deathclock_active: false,
  deathclock_turn: 0,
  player: {
    workshop_integrity: 25,
    compute_pool: 4,
    compute_cap: 10,
    scrap_pool: 0,
    hand: [
      { id: 'h1', name: 'Ironclad Foreman', kind: 'Chassis', compute_cost: 4, power: 4, integrity: 5, hidden: false },
      { id: 'h2', name: 'Forge Stoke', kind: 'Transient', compute_cost: 1, hidden: false },
    ],
    hand_size: 7,
    library_size: 53,
    scrap_heap_size: 0,
    floor: {
      chassis: [
        {
          id: 'c1',
          name: 'Heavy Assembly',
          base_power: 5,
          base_integrity: 6,
          effective_power: 7,
          effective_integrity: 6,
          damage: 2,
          tapped: false,
          weapon_slots: 2,
          add_on_slots: 2,
          attached_parts: [
            { id: 'w1', name: 'Buzzsaw Arm', kind: 'Weapon', power_bonus: 2, integrity_bonus: 0, armor_value: null, tapped: false, text: '' },
          ],
          text: '',
        },
      ],
      solo_parts: [
        { id: 'p1', name: 'Joybuzzer', kind: 'Weapon', power_bonus: 1, effective_power: 2, effective_integrity: 1, is_solo: true },
      ],
    },
    structures: [
      { id: 's1', name: 'Compounding Buttress', kind: 'Part', power_bonus: 0, integrity_bonus: 0, armor_value: null, tapped: false, text: '' },
    ],
    core: { id: 'core_me', name: 'FORGE-Δ', text: 'Your Chassis with integrity ≥5 cost 1 less Compute (min 1).' },
  },
  opponent: {
    workshop_integrity: 22,
    compute_pool: 0,
    compute_cap: 10,
    scrap_pool: 0,
    hand: [{ id: 'x', name: 'Hidden', hidden: true }],
    hand_size: 7,
    library_size: 53,
    scrap_heap_size: 0,
    floor: { chassis: [], solo_parts: [] },
    structures: [],
    core: { id: 'core_opp', name: 'ETHOS-7', text: 'The first Transient you play each turn costs 1 less Compute (min 0).' },
  },
};

function project(
  clankers: Record<string, unknown> = clankersPayload,
  top: { is_game_over?: boolean; winner?: string | null } = {},
  viewerId: string | null = 'p1',
): ClankersState {
  const s = projectClankersState(
    { clankers, is_game_over: top.is_game_over ?? false, winner: top.winner ?? null },
    viewerId,
  );
  if (!s) throw new Error('expected a projected state');
  return s;
}

describe('projectClankersState', () => {
  it('returns null for a state with no Clankers payload', () => {
    expect(projectClankersState({ clankers: undefined, is_game_over: false, winner: null }, 'p1')).toBeNull();
  });

  it('renames active_player → active_seat', () => {
    expect(project().active_seat).toBe('me');
    expect(project({ ...clankersPayload, active_player: 'opponent' }).active_seat).toBe('opponent');
  });

  it('reads game over and the winner from the top-level state', () => {
    const won = project(clankersPayload, { is_game_over: true, winner: 'p1' });
    expect(won.game_over).toBe(true);
    expect(won.winner).toBe('me');

    const lost = project(clankersPayload, { is_game_over: true, winner: 'p2' });
    expect(lost.winner).toBe('opponent');

    const draw = project(clankersPayload, { is_game_over: true, winner: null });
    expect(draw.game_over).toBe(true);
    expect(draw.winner).toBeNull();

    const running = project();
    expect(running.game_over).toBe(false);
    expect(running.winner).toBeNull();
  });

  it('gives the deathclock damage the engine deals at the next tick', () => {
    // clankers.py: tick n deals 2 * 2^(n-1); deathclock_turn counts ticks dealt.
    expect(project({ ...clankersPayload, deathclock_active: true, deathclock_turn: 0 }).deathclock)
      .toEqual({ active: true, turn: 0, next_damage: 2 });
    expect(project({ ...clankersPayload, deathclock_active: true, deathclock_turn: 3 }).deathclock)
      .toEqual({ active: true, turn: 3, next_damage: 16 });
  });

  it('flattens player.floor {chassis, solo_parts} into assembly_floor[]', () => {
    const floor = project().player.assembly_floor;
    expect(floor.map((c) => c.name)).toEqual(['Heavy Assembly', 'Joybuzzer']);
  });

  it('puts the server effective power/integrity on floor cards, printed stats in hand', () => {
    const s = project();
    const heavy = s.player.assembly_floor[0];
    expect([heavy.power, heavy.integrity, heavy.damage_marked]).toEqual([7, 6, 2]);
    const solo = s.player.assembly_floor[1];
    expect([solo.power, solo.integrity]).toEqual([2, 1]);
    expect([s.player.hand[0].power, s.player.hand[0].integrity]).toEqual([4, 5]);
  });

  it('projects attached parts via attachments[]', () => {
    const heavy = project().player.assembly_floor[0];
    expect(heavy.attachments?.map((p) => [p.name, p.card_type])).toEqual([['Buzzsaw Arm', 'CLANKERS_WEAPON']]);
  });

  it('maps kind strings to ClankersCardType', () => {
    const s = project();
    expect(s.player.hand.map((c) => c.card_type)).toEqual(['CLANKERS_CHASSIS', 'CLANKERS_TRANSIENT']);
  });

  it('keeps the cost only where the server sends one', () => {
    const s = project();
    expect(s.player.hand[0].compute_cost).toBe(4);
    expect(s.player.assembly_floor[0].compute_cost).toBeUndefined();
    expect(s.player.structures[0].compute_cost).toBeUndefined();
  });

  it('carries the Core ability text', () => {
    expect(project().player.core).toEqual({
      id: 'core_me',
      name: 'FORGE-Δ',
      text: 'Your Chassis with integrity ≥5 cost 1 less Compute (min 1).',
    });
  });

  it('has no integrity maximum unless the server sends one', () => {
    expect(project().opponent.workshop_integrity_max).toBeNull();
    const withMax = project({
      ...clankersPayload,
      opponent: { ...clankersPayload.opponent, workshop_integrity_max: 22 },
    });
    expect(withMax.opponent.workshop_integrity_max).toBe(22);
  });

  it('survives a totally empty payload without throwing', () => {
    const s = project({});
    expect(s.active_seat).toBe('me');
    expect(s.deathclock.active).toBe(false);
    expect(s.player.assembly_floor).toEqual([]);
  });
});
