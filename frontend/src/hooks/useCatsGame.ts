/**
 * The Cats client state and the person's two requests.
 *
 * `src/server/modes/cats.py` (`CatsModeAdapter.client_fields`) sends, relative to the viewer ("me"
 * and "opponent"):
 *  - `cats`: the round, the phase, the trick on the table, each seat's hand, piles and Commander,
 *    and the final scores once the game is over;
 *  - `mode_state`: `last_trick` (the last trick resolved, held until the next one resolves) and
 *    the board's numbers, `scores`, `trinkets`, `marks` and `claim`;
 *  - `game_log`: one line per core event, of both seats.
 * The types below are that payload as the board reads it; `catsView` gathers it with the seats'
 * names and the match's `match_config`. Frames recorded before a field existed lack it, so the
 * `mode_state` fields are optional.
 *
 * The person's requests are `CATS_PLAY_CARD` with `card_id` and `CATS_CHOOSE_PILE` with
 * `pile_name` `pile_<pile>`. `submit` resolves to the server's answer, `{ ok, reason }`, for the
 * kit's `useRefusal`.
 */
import { useCallback, useMemo } from 'react';
import { useGameStore } from '../stores/gameStore';
import { useSocket } from './useSocket';
import { matchAPI } from '../services/api';
import type { LogEntry, SubmitAnswer } from '../components/draft';
import type { ActionType, CreateMatchRequest, GameState, PlayerActionRequest } from '../types';

export type CatsCategory = 'Sleek' | 'Fluffy' | 'Scrappy' | 'Sneaky';
export type CatsCardType = 'Cat' | 'Mood' | 'Snack' | 'Trinket' | 'Commander';
export type CatsPileName = 'territory' | 'nap' | 'snack' | 'attention';
export type CatsScoringPile = Exclude<CatsPileName, 'attention'>;
export type CatsPhase = 'pounce' | 'counter_pounce' | 'claim';
export type CatsSeat = 'me' | 'opponent';

export const CATS_PILES: readonly CatsPileName[] = ['territory', 'nap', 'snack', 'attention'];
export const CATS_SCORING_PILES: readonly CatsScoringPile[] = ['territory', 'nap', 'snack'];

/**
 * One of the core's effects (`cats_core.py`), its type's name and its fields. `Triggered` carries
 * `when` (win, lose, enter, claimed, round_start, round_end, fills, each_claim, game_end), `do`
 * (draw, mark, points, peek), `n` and its conditions; the static ones are `PileCap`, `TrinketCap`,
 * `PileScore`, `SneakyPrinted` and `CounterRule`.
 */
export interface CatsEffect {
  type: string;
  when?: string;
  do?: string;
  n?: number;
  pile?: string | null;
  cap?: number;
  points?: number;
  test?: string;
  then?: string | null;
  [field: string]: unknown;
}

export interface CatsCard {
  id: string;
  name: string;
  value: number;
  category?: CatsCategory | null;
  card_type: CatsCardType;
  /** The rules text, rendered by the core from the card's effects. */
  text?: string;
  flavor?: string;
  /** The hidden Sneaky value, printed on the card. */
  sneaky?: number | null;
  effects?: CatsEffect[];
  /** A Trinket's pile. */
  attaches?: CatsPileName;
}

export type CatsPiles = Record<CatsPileName, CatsCard[]>;

export interface CatsSeatState {
  hand: CatsCard[];
  hand_size: number;
  piles: CatsPiles;
  commander: CatsCard | null;
}

export interface ScoreBreakdown {
  territory: number;
  nap: number;
  snack: number;
  attention: number;
  bonus?: number;
  total: number;
}

export interface CatsTrick {
  pounce_card: CatsCard | null;
  counter_card: CatsCard | null;
  winner: CatsSeat | null;
  installed_rule: CatsCategory | null;
}

/** The `cats` payload. */
export interface CatsState {
  /** 1 to 9. */
  round_number: number;
  /** A finished game sends `pounce` with `game_over`. */
  phase: CatsPhase;
  /** The seat that plays the Counter this round. */
  lead_player: CatsSeat;
  current_trick: CatsTrick;
  player: CatsSeatState;
  opponent: CatsSeatState;
  game_over: boolean;
  final_scores?: Record<CatsSeat, ScoreBreakdown>;
}

export interface CatsPlay {
  seat: CatsSeat;
  card: CatsCard;
}

/** The last trick resolved (`TrickResolved`) and the claim that followed it (`Claimed`). */
export interface CatsLastTrick {
  round: number;
  /** None when the seat had no card. */
  pounce: CatsPlay | null;
  counter: CatsPlay | null;
  /** A Category, or a Countered Mood's test (lowest, highest, fewer_hand, more_piles, fewer_piles); null on a forfeit. */
  rule: string | null;
  /** The Category, or the Mood's name. */
  set_by: string | null;
  /** The values compared, the Pounce's first: the hidden ones under Sneaky. */
  values: [number, number] | null;
  /** What settled equal values. */
  tie: string | null;
  winner: CatsSeat | null;
  forfeit: boolean;
  /** Null until the claim. */
  pile: CatsPileName | null;
  points: number | null;
  /** The core's sentence for why the claim had no choice. */
  forced: string | null;
}

export interface CatsPileScore {
  points: number;
  cap: number;
}

export type CatsScores = Record<CatsScoringPile, CatsPileScore> & {
  bonus: number;
  attention: number;
  total: number;
};

export interface CatsTrinkets {
  piles: CatsPiles;
  /** Trinkets each pile holds. */
  cap: number;
}

/** One pile of the person's claim: its points, or the server's reason for refusing it. */
export interface CatsClaimPile {
  points: number | null;
  reason: string | null;
}

export interface CatsForcedClaim {
  pile: CatsPileName;
  points: number;
}

/** What a claim would score, for the viewer only. */
export interface CatsClaimPreview {
  /** While the viewer owes a claim. */
  piles: Record<CatsPileName, CatsClaimPile> | null;
  /** While the viewer owes its card and holds own Snacks: by card id, where a win with it is forced. */
  forced: Record<string, CatsForcedClaim> | null;
}

export interface CatsModeState {
  last_trick?: CatsLastTrick | null;
  scores?: Record<CatsSeat, CatsScores>;
  trinkets?: Record<CatsSeat, CatsTrinkets>;
  marks?: Record<CatsSeat, number>;
  claim?: CatsClaimPreview | null;
}

/** Everything the board reads from one client state. */
export interface CatsView {
  cats: CatsState;
  mode: CatsModeState;
  log: LogEntry[];
  /** The viewer's player id: the person, or the seat a Watch spectator follows. */
  playerId: string | null;
  names: Record<CatsSeat, string>;
  /** The request this match was made from; posting it again starts a rematch. */
  matchConfig: CreateMatchRequest | null;
}

export type CatsAction =
  | { type: 'CATS_PLAY_CARD'; cardId: string }
  | { type: 'CATS_CHOOSE_PILE'; pile: CatsPileName };

/** The view of a client state, or null when it has no `cats` payload. */
export function catsView(gameState: GameState | null, playerId: string | null): CatsView | null {
  const cats = (gameState?.cats ?? null) as CatsState | null;
  if (!gameState || !cats) return null;
  const players = Object.values(gameState.players ?? {});
  const me = players.find((p) => p.id === playerId) ?? players[0];
  const opponent = players.find((p) => p !== me);
  return {
    cats,
    mode: (gameState.mode_state ?? {}) as CatsModeState,
    log: (gameState.game_log ?? []) as LogEntry[],
    playerId,
    names: { me: me?.name ?? 'You', opponent: opponent?.name ?? 'Opponent' },
    matchConfig: gameState.match_config ?? null,
  };
}

/** `types/game.ts`'s request type has no `pile_name` (the field the server reads for a claim). */
export type CatsRequest = PlayerActionRequest & { pile_name?: string };

export function catsRequest(action: CatsAction, playerId: string): CatsRequest {
  return action.type === 'CATS_PLAY_CARD'
    ? { action_type: 'CATS_PLAY_CARD' as ActionType, player_id: playerId, card_id: action.cardId }
    : { action_type: 'CATS_CHOOSE_PILE' as ActionType, player_id: playerId, pile_name: `pile_${action.pile}` };
}

export interface UseCatsGameResult {
  /** Null until a state of this match has arrived. */
  view: CatsView | null;
  submit: (action: CatsAction) => Promise<SubmitAnswer>;
  isConnected: boolean;
}

export function useCatsGame(): UseCatsGameResult {
  const matchId = useGameStore((s) => s.matchId);
  const playerId = useGameStore((s) => s.playerId);
  const gameState = useGameStore((s) => s.gameState);
  const setGameState = useGameStore((s) => s.setGameState);
  const setError = useGameStore((s) => s.setError);

  const { isConnected } = useSocket({
    matchId: matchId || undefined,
    playerId: playerId || undefined,
    isSpectator: false,
    onError: (message) => setError(message),
  });

  // A state left in the store by another match is not this match's.
  const view = useMemo(
    () => (gameState && gameState.match_id === matchId ? catsView(gameState, playerId) : null),
    [gameState, matchId, playerId],
  );

  const submit = useCallback(
    async (action: CatsAction): Promise<SubmitAnswer> => {
      if (!matchId || !playerId) return { ok: false, reason: 'Not connected to a match.' };
      try {
        const answer = await matchAPI.submitAction(matchId, catsRequest(action, playerId));
        if (answer.success && answer.new_state) setGameState(answer.new_state);
        return { ok: answer.success, reason: answer.success ? null : answer.message };
      } catch (err) {
        return { ok: false, reason: err instanceof Error ? err.message : null };
      }
    },
    [matchId, playerId, setGameState],
  );

  return { view, submit, isConnected };
}
