import { useCallback, useMemo } from 'react';
import { useGameStore } from '../stores/gameStore';
import { useSocket } from './useSocket';
import { matchAPI } from '../services/api';
import { useRefusal } from '../components/draft/RefusalNote';
import type { ActionType, CardData, GameState, PlayerData } from '../types';

/**
 * The fields of a Minecraft move request (`PlayerActionRequest`, the player id
 * aside), as an offer's `request` holds them.
 */
export interface MinecraftRequest {
  action_type: ActionType;
  card_id?: string;
  cell?: { x: number; y: number };
  targets?: string[][];
  source_id?: string;
  biome_index?: number;
  action_kind?: string;
  target_column?: number;
  attackers?: MinecraftAttack[];
  blockers?: { attacker_id: string; blocker_id: string }[];
}

/**
 * One move the server offers the seat that decides now
 * (`src/engine/minecraft_legal_actions.py`): a play, a Worker's or the
 * avatar's mine, an explore, an avatar attack on a column, one mob's attack
 * on a column, one block pair, or end. `disabled_reason` is null for a move
 * the engine takes, else the reason it refuses it; `request` is what to send.
 */
export interface MinecraftOffer {
  id: string;
  kind: 'play' | 'mine' | 'explore' | 'avatar_attack' | 'declare' | 'block' | 'end';
  label: string;
  disabled_reason: string | null;
  request: MinecraftRequest;
}

/**
 * What the server sends in `mode_state` (`src/server/modes/mc.py`
 * client_fields): oil counters by seat and the count that loses, each mob's
 * ATK now (what it deals in combat, attacking or blocking), each avatar's
 * hit and armor, and `legal`, every move of the viewer's seat while it
 * decides (empty otherwise). `oil_to_lose` is null when the state carries
 * none.
 */
export interface MinecraftModeState {
  oil: Record<string, number>;
  oil_to_lose: number | null;
  attack: Record<string, number>;
  avatar: Record<string, { attack: number; armor: number }>;
  legal: MinecraftOffer[];
}

/** `mode_state` narrowed, with empty maps and lists for any key the state lacks. */
export function readMinecraftModeState(gameState: GameState | null): MinecraftModeState {
  const sent = (gameState?.mode_state ?? {}) as Partial<MinecraftModeState>;
  return {
    oil: sent.oil ?? {},
    oil_to_lose: sent.oil_to_lose ?? null,
    attack: sent.attack ?? {},
    avatar: sent.avatar ?? {},
    legal: sent.legal ?? [],
  };
}

/** The offers that play `cardId` from the hand. */
export function playOffers(legal: MinecraftOffer[], cardId: string): MinecraftOffer[] {
  return legal.filter((o) => o.kind === 'play' && o.request.card_id === cardId);
}

/** True when the offer is a move the engine takes now. */
export const isEnabled = (offer: MinecraftOffer) => offer.disabled_reason === null;

/** One attacker of a declaration and the column it attacks (0 to 2). */
export interface MinecraftAttack {
  attacker_id: string;
  target_column: number;
}

export function useMinecraftGame() {
  const store = useGameStore();
  const { matchId, playerId, gameState, setGameState, setError } = store;
  const { reason: refusal, submit, dismiss: dismissRefusal } = useRefusal();

  const { isConnected } = useSocket({
    matchId: matchId || undefined,
    playerId: playerId || undefined,
    isSpectator: false,
    onError: (msg) => setError(msg),
  });

  const sendMCAction = useCallback(async (
    actionType: ActionType,
    opts: {
      cardId?: string;
      sourceId?: string;
      targets?: string[][];
      cell?: { x: number; y: number };
      biomeIndex?: number;
      actionKind?: string;
      attackers?: { attacker_id: string; target_id?: string; target_column?: number }[];
      blockers?: { attacker_id: string; blocker_id: string }[];
      targetColumn?: number;
      keep?: boolean;
    } = {},
  ) => {
    if (!playerId || !matchId) return;
    const request = {
      action_type: actionType,
      player_id: playerId,
      card_id: opts.cardId,
      source_id: opts.sourceId,
      targets: opts.targets || [],
      cell: opts.cell,
      biome_index: opts.biomeIndex,
      action_kind: opts.actionKind,
      attackers: opts.attackers || [],
      blockers: opts.blockers || [],
      target_column: opts.targetColumn,
      keep: opts.keep,
    };
    try {
      await submit(async () => {
        const result = await matchAPI.submitAction(matchId, request);
        if (result.success && result.new_state) setGameState(result.new_state);
        return { ok: result.success, reason: result.message };
      });
    } catch {
      // The refusal note already shows the error's message.
    }
  }, [playerId, matchId, setGameState, submit]);

  const modeState = useMemo(() => readMinecraftModeState(gameState), [gameState]);

  // Once the game is over it is nobody's turn, so nothing on the board acts.
  const isMyTurn = useCallback(() => (
    !!gameState && !!playerId && !gameState.is_game_over && gameState.active_player === playerId
  ), [gameState, playerId]);

  const myPlayer = useMemo<PlayerData | null>(() => {
    if (!gameState || !playerId) return null;
    return gameState.players[playerId] || null;
  }, [gameState, playerId]);

  const opponentId = useMemo(() => {
    if (!gameState || !playerId) return null;
    return Object.keys(gameState.players).find((id) => id !== playerId) || null;
  }, [gameState, playerId]);

  const opponentPlayer = useMemo<PlayerData | null>(() => {
    if (!gameState || !opponentId) return null;
    return gameState.players[opponentId] || null;
  }, [gameState, opponentId]);

  const myMobs = useMemo(() => (gameState?.battlefield || []).filter(
    (c) => c.controller === playerId && c.types.includes('MC_MOB'),
  ), [gameState?.battlefield, playerId]);

  const opponentMobs = useMemo(() => (gameState?.battlefield || []).filter(
    (c) => c.controller !== playerId && c.types.includes('MC_MOB'),
  ), [gameState?.battlefield, playerId]);

  // What a card or a mob may do comes from the server's offers: the client
  // keeps no copy of the rules.
  const canPlayCard = useCallback((card: CardData) => (
    isMyTurn() && playOffers(modeState.legal, card.id).some(isEnabled)
  ), [isMyTurn, modeState.legal]);

  const canUseMob = useCallback((card: CardData) => isMyTurn() && modeState.legal.some((o) => isEnabled(o) && (
    (o.kind === 'declare' && o.request.attackers?.[0]?.attacker_id === card.id)
    || (o.kind === 'mine' && o.request.source_id === card.id)
  )), [isMyTurn, modeState.legal]);

  const canBlockMob = useCallback((card: CardData) => (
    card.controller === playerId
    && card.types.includes('MC_MOB')
    && !card.tapped
    && !card.mc_exhausted
  ), [playerId]);

  // A card that names a target sends it with the play; no play sends a column.
  const playCard = useCallback((
    cardId: string,
    cell?: { x: number; y: number },
    targetId?: string,
  ) => {
    sendMCAction('MC_PLAY_CARD', { cardId, cell, targets: targetId ? [[targetId]] : undefined });
  }, [sendMCAction]);

  const mineWithWorker = useCallback((workerId: string, biomeIndex: number) => {
    sendMCAction('MC_ASSIGN_WORKER', { sourceId: workerId, biomeIndex });
  }, [sendMCAction]);

  const avatarMine = useCallback((biomeIndex: number) => {
    sendMCAction('MC_AVATAR_ACTION', { actionKind: 'mine', biomeIndex });
  }, [sendMCAction]);

  const avatarExplore = useCallback((biomeIndex: number) => {
    sendMCAction('MC_AVATAR_ACTION', { actionKind: 'explore', biomeIndex });
  }, [sendMCAction]);

  const avatarAttack = useCallback((targetColumn: number) => {
    sendMCAction('MC_AVATAR_ACTION', { actionKind: 'attack', targetColumn });
  }, [sendMCAction]);

  // Every attacker goes in one declaration; they deal damage in this order.
  const attack = useCallback((attacks: MinecraftAttack[]) => {
    sendMCAction('MC_DECLARE_ATTACKERS', { attackers: attacks });
  }, [sendMCAction]);

  const declareBlockers = useCallback((blockers: { attacker_id: string; blocker_id: string }[]) => {
    sendMCAction('MC_DECLARE_BLOCKERS', { blockers });
  }, [sendMCAction]);

  const endTurn = useCallback(() => sendMCAction('MC_END_TURN'), [sendMCAction]);

  const sendMulliganDecision = useCallback(
    (keep: boolean) => sendMCAction('MC_MULLIGAN_DECISION', { keep }),
    [sendMCAction],
  );

  return {
    gameState,
    matchId,
    playerId,
    isConnected,
    myPlayer,
    opponentId,
    opponentPlayer,
    myMobs,
    opponentMobs,
    isMyTurn,
    canPlayCard,
    canUseMob,
    canBlockMob,
    playCard,
    mineWithWorker,
    avatarMine,
    avatarExplore,
    avatarAttack,
    attack,
    declareBlockers,
    endTurn,
    sendMulliganDecision,
    modeState,
    refusal,
    dismissRefusal,
    setError,
    error: store.ui.error,
  };
}
