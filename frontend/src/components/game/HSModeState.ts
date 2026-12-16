/**
 * What the Hearthstone server sends beside the shared state: `mode_state.seats` maps each player
 * id to its hero's name and class, its secret count and its weapon card's id. The battlefield
 * holds every minion, both seats' weapons and only the viewer's own secrets.
 *
 * A seat a person plays also gets its own moves (`readHSMoves`): `legal`, each move the server
 * offers now with the request that sends it; `costs`, each hand card's price; `refusals`, by object
 * id, the rule's reason for each hand card, attacker and Hero Power that has no offer. The board
 * reads what can be played, attacked and targeted from these alone.
 */

import type { CardData, GameState } from '../../types';

export interface HSSeat {
  heroName: string | null;
  heroClass: string | null;
  /** The seat's secrets on the battlefield, or null when the state does not say. */
  secrets: number | null;
  weaponId: string | null;
}

const UNKNOWN: HSSeat = { heroName: null, heroClass: null, secrets: null, weaponId: null };

const text = (value: unknown): string | null => (typeof value === 'string' && value !== '' ? value : null);

/** A seat's part of `mode_state`; a missing or malformed one reads as unknown, never an error. */
export function readHSSeat(gameState: GameState, playerId: string | null): HSSeat {
  const seats = (gameState.mode_state as { seats?: unknown } | undefined)?.seats;
  if (!playerId || typeof seats !== 'object' || seats === null) return UNKNOWN;
  const seat = (seats as Record<string, unknown>)[playerId];
  if (typeof seat !== 'object' || seat === null) return UNKNOWN;
  const { hero_name, hero_class, secrets, weapon_id } = seat as Record<string, unknown>;
  return {
    heroName: text(hero_name),
    heroClass: text(hero_class),
    secrets: typeof secrets === 'number' && Number.isInteger(secrets) && secrets >= 0 ? secrets : null,
    weaponId: text(weapon_id),
  };
}

/** A minion: the only thing a row holds, attacks or is attacked. A token made with no type is a creature. */
export function isHSMinion(card: CardData): boolean {
  return card.types.includes('MINION') || card.types.includes('CREATURE');
}

export function isHSSecret(card: CardData): boolean {
  return card.types.includes('SECRET');
}

/** One move the server offers the viewer now (`mode_state.legal`). */
export interface HSOffer {
  /** The legal list's id, such as `play:<card>:<target>:c1:s2` or `attack:<attacker>:<target>`. */
  id: string;
  type: string;
  label: string;
  /** The hand card a play or an attune moves. */
  cardId: string | null;
  attackerId: string | null;
  targetId: string | null;
  /** The Choose One option (0-based, printed order) and its words on the card. */
  choice: number | null;
  option: string | null;
  /** The board place a minion goes to (0 to the minion count). */
  slot: number | null;
  /** The request that sends the move, sent as written with the player id. */
  request: Record<string, unknown>;
}

/** A Choose One option a set of offers holds. */
export interface HSOption {
  choice: number;
  label: string;
}

/** The viewer's moves, and the queries a board asks of them. */
export interface HSMoves {
  legal: HSOffer[];
  /** A hand card's plays: one per target, option and place the server takes. */
  playOffers(cardId: string): HSOffer[];
  attuneOffer(cardId: string): HSOffer | null;
  /** A minion's or the hero's attacks, one per target. */
  attackOffers(attackerId: string): HSOffer[];
  heroPowerOffers(): HSOffer[];
  endTurnOffer(): HSOffer | null;
  /** The legal targets of a hand card (under `choice`, when given). */
  playTargets(cardId: string, choice?: number): string[];
  attackTargets(attackerId: string): string[];
  heroPowerTargets(): string[];
  /** A hand card's Choose One options and whether its plays name a board place. */
  options(cardId: string): HSOption[];
  hasPlaces(cardId: string): boolean;
  /** What the server charges for a hand card, or null when it does not say. */
  cost(cardId: string): number | null;
  /** Why a hand card, attacker or Hero Power with no offer is refused, in the server's words. */
  refusal(objectId: string | null | undefined): string | null;
}

/** The distinct targets of `offers`, in the order the server lists them. */
export function targetsOf(offers: HSOffer[]): string[] {
  return [...new Set(offers.flatMap((o) => (o.targetId ? [o.targetId] : [])))];
}

/** The distinct Choose One options of `offers`, in printed order. */
export function optionsOf(offers: HSOffer[]): HSOption[] {
  const seen = new Map<number, string>();
  for (const o of offers) if (o.choice !== null && !seen.has(o.choice)) seen.set(o.choice, o.option ?? '');
  return [...seen].sort(([a], [b]) => a - b).map(([choice, label]) => ({ choice, label }));
}

const str = (value: unknown): string | null => (typeof value === 'string' && value !== '' ? value : null);
const int = (value: unknown): number | null => (typeof value === 'number' && Number.isInteger(value) ? value : null);
const record = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : {};

function readOffer(raw: unknown): HSOffer | null {
  const r = record(raw);
  const id = str(r.id);
  const type = str(r.type);
  const request = record(r.request);
  if (!id || !type || typeof request.action_type !== 'string') return null;
  return {
    id,
    type,
    label: str(r.label) ?? '',
    cardId: str(r.card_id),
    attackerId: str(r.attacker_id),
    targetId: str(r.target_id),
    choice: int(r.choice),
    option: str(r.option),
    slot: int(r.slot),
    request,
  };
}

/** The viewer's part of `mode_state`; a state without it offers nothing, never an error. */
export function readHSMoves(gameState: GameState | null | undefined): HSMoves {
  const raw = record(gameState?.mode_state);
  const legal = (Array.isArray(raw.legal) ? raw.legal : []).map(readOffer).filter((o): o is HSOffer => o !== null);
  const costs = record(raw.costs);
  const refusals = record(raw.refusals);

  const plays = (cardId: string) => legal.filter((o) => o.type === 'HS_PLAY_CARD' && o.cardId === cardId);
  const attacks = (attackerId: string) => legal.filter((o) => o.type === 'HS_ATTACK' && o.attackerId === attackerId);
  const powers = () => legal.filter((o) => o.type === 'HS_HERO_POWER');

  return {
    legal,
    playOffers: plays,
    attuneOffer: (cardId) => legal.find((o) => o.type === 'HS_ATTUNE_CARD' && o.cardId === cardId) ?? null,
    attackOffers: attacks,
    heroPowerOffers: powers,
    endTurnOffer: () => legal.find((o) => o.type === 'HS_END_TURN') ?? null,
    playTargets: (cardId, choice) =>
      targetsOf(plays(cardId).filter((o) => choice === undefined || o.choice === choice)),
    attackTargets: (attackerId) => targetsOf(attacks(attackerId)),
    heroPowerTargets: () => targetsOf(powers()),
    options: (cardId) => optionsOf(plays(cardId)),
    hasPlaces: (cardId) => plays(cardId).some((o) => o.slot !== null),
    cost: (cardId) => int(costs[cardId]),
    refusal: (objectId) => (objectId ? str(refusals[objectId]) : null),
  };
}
