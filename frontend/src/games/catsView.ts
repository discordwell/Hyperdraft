/**
 * The state of the Cats of the old sessions, as the watch page and the replays draw it (the game itself is `table/games/cats`).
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
 */
import type { LogEntry } from '../components/draft';
import type { CreateMatchRequest, GameState } from '../types';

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
