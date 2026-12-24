/**
 * What lies on the table, for the wiki laid over it: whose each card is, and under which words it stands there "As a list". It is read off the
 * board as the server sends it to this player, once for every game: a card stands where its id stands (`you.creatures`), and what lies on another
 * card (a gear, an Energy, a part) stands with that one.
 */
import { listAt } from './kit/compare';
import { aboutOf, type GameModule } from './module';
import type { Board } from './types';

/** Where a card is: the path of its zone, and the card it lies on, whose zone that then is. */
export interface Lies {
  zone: string;
  on: string | null;
}

/** A pile as the table names it: `of` is its path in the board, "you.graveyard". */
export interface Named {
  of: string;
  label: string;
}

/** A side of the board anywhere in a path: "you.creatures", "lanes.2.foe". */
const SIDE = /(?:^|\.)(you|foe)(?=\.|$)/;
const record = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Every place at which the board names one of its cards. In a list it lies there; by itself it may only be spoken of ("struck by"). */
function placesOf(board: Board): Map<string, { zone: string; listed: boolean }[]> {
  const places = new Map<string, { zone: string; listed: boolean }[]>();
  const walk = (value: unknown, zone: string, listed: boolean): void => {
    if (typeof value === 'string') {
      if (Object.hasOwn(board.cards, value)) places.set(value, [...(places.get(value) ?? []), { zone, listed }]);
    } else if (Array.isArray(value)) value.forEach((v, i) => (typeof v === 'string' ? walk(v, zone, true) : walk(v, `${zone}.${i}`, false)));
    else if (record(value)) for (const [key, v] of Object.entries(value)) if (zone || key !== 'cards') walk(v, zone ? `${zone}.${key}` : key, false);
  };
  walk(board, '', false);
  return places;
}

/** What a card has on it: the parts of its own that are cards by their `id` (the Energy on a Pokémon). */
const carriedBy = (card: Board['cards'][string]): string[] => {
  const parts = Object.values(card).flatMap((v) => (Array.isArray(v) ? v : [v]));
  return parts.flatMap((v) => (record(v) && typeof v.id === 'string' ? [v.id] : []));
};

export function liesOn(board: Board): Map<string, Lies> {
  const { cards } = board, places = placesOf(board), out = new Map<string, Lies>(), host = new Map<string, string>();
  for (const [id, card] of Object.entries(cards)) {
    if (typeof card.on === 'string' && card.on !== id && Object.hasOwn(cards, card.on)) host.set(id, card.on);
    for (const part of carriedBy(card)) if (part !== id && Object.hasOwn(cards, part) && !places.has(part) && !host.has(part)) host.set(part, id);
  }
  for (const id of Object.keys(cards)) {
    let base = id;
    for (let up = host.get(base), far = 0; up !== undefined && far < 4; up = host.get(base), far++) base = up;
    const all = places.get(base) ?? [], sided = (p: { zone: string }) => SIDE.test(p.zone);
    const at = all.find((p) => p.listed && sided(p)) ?? all.find((p) => p.listed) ?? all.find(sided) ?? all[0];
    if (at) out.set(id, { zone: at.zone, on: host.get(id) ?? null });
  }
  return out;
}

/** The words a card stands under by its zone: the name of its pile, what the game calls the place, or whose side it is on. Undefined: it is nobody's. */
export function headOf(game: Pick<GameModule, 'heads'>, board: Board, zone: string, piles: readonly Named[]): string | undefined {
  const named = piles.find((p) => p.of === zone)?.label ?? game.heads?.(zone, board);
  if (named !== undefined) return named;
  const whose = SIDE.exec(zone)?.[1];
  return zone === 'foe.hand' ? 'Their hand' : whose === undefined ? undefined : whose === 'you' ? 'Yours' : 'Theirs';
}

/** What stands under one head of the list, each card by its place in the wiki (`About.wiki`). A hidden one has none, and is not there. */
export interface Heap {
  name: string;
  cards: string[];
}

/** A pile nobody plays from in its order: a list of it says nothing of what comes next. */
const DECK = /(library|deck|extra)$/i;

/**
 * What is on the table and not among the things `lit` there: the cards of each open pile, the top one first as when it is opened, and what
 * lies on or in something. Each stands under the words of its place (`headOf`), so that a pile adds to what is lit under the same ones.
 */
export function undrawn(game: GameModule, board: Board, piles: readonly Named[], lit: ReadonlySet<string>): Heap[] {
  const heaps = new Map<string, string[]>(), zones = new Map<string, { bare: string[]; borne: string[] }>();
  const put = (name: string | undefined, wiki: string | undefined) => void (name !== undefined && wiki && heaps.set(name, [...(heaps.get(name) ?? []), wiki]));
  for (const [id, { zone, on }] of liesOn(board)) {
    if (zone === 'you.hand' || lit.has(id)) continue;
    const at = zones.get(zone) ?? { bare: [], borne: [] };
    (on === null ? at.bare : at.borne).push(id);
    zones.set(zone, at);
  }
  for (const [zone, { bare, borne }] of zones) {
    const pile = piles.some((p) => p.of === zone), name = headOf(game, board, zone, piles), order = listAt(board, zone);
    const lies = bare.sort((a, b) => (DECK.test(zone) ? board.cards[a].name.localeCompare(board.cards[b].name) : pile ? order.indexOf(b) - order.indexOf(a) : order.indexOf(a) - order.indexOf(b)));
    // What stands on the table by itself is drawn there; only a pile, or a place the game names, holds what is not.
    for (const id of [...(pile || game.heads?.(zone, board) !== undefined ? lies : []), ...borne]) put(name, aboutOf(game, board.cards[id], id, board).wiki);
  }
  for (const { name, cards } of game.toldOf?.(board) ?? []) for (const wiki of cards) put(name, wiki);
  return [...heaps].map(([name, cards]) => ({ name, cards }));
}
