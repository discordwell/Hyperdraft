/**
 * What changes between two boards. A path names a value: "you.life", "you.piles.nap" (a list reads as its length), or a
 * card's own, "c0000012.health". A card is wherever its id stands in the board outside `cards`; that place's path is its zone.
 */
import { isUnsure, type Board } from '../types';

export type Value = string | number | boolean | null | undefined;
export const UNKNOWN = '?' as const;

/** The value at a path: a list as its length, `UNKNOWN` where something hidden decides it, undefined where there is none. */
export function valueAt(board: Board | null | undefined, path: string): Value {
  if (!board) return undefined;
  const keys = path.split('.');
  let here: unknown = keys[0] in board.cards ? board.cards : board;
  for (const key of keys) {
    if (isUnsure(here)) return UNKNOWN;
    if (typeof here !== 'object' || here === null) return undefined;
    here = (here as Record<string, unknown>)[key];
  }
  if (isUnsure(here)) return UNKNOWN;
  if (Array.isArray(here)) return here.some((card) => isUnsure(card) && card.maybe) ? UNKNOWN : here.length; // "7" stood red over a pile that a lie would go to, and told that it was one (2026-12-28, SCP)
  return typeof here === 'object' && here !== null ? undefined : (here as Value);
}

/** The board with other values at some paths. What did not change stays the same object. */
export function patched<B extends Board>(board: B, set: Readonly<Record<string, unknown>> | undefined): B {
  if (!set) return board;
  const put = (here: unknown, keys: string[], value: unknown): unknown => {
    if (!keys.length) return value;
    const [key, ...rest] = keys;
    if (Array.isArray(here)) return here.map((v, i) => (String(i) === key ? put(v, rest, value) : v));
    const was = typeof here === 'object' && here !== null ? (here as Record<string, unknown>) : {};
    return { ...was, [key]: put(was[key], rest, value) };
  };
  return Object.entries(set).reduce<unknown>((b, [path, value]) => {
    const keys = path.split('.');
    return put(b, keys[0] in (b as Board).cards ? ['cards', ...keys] : keys, value);
  }, board) as B;
}

/** What two ways of making a move come to alike. Where they differ, the board stands as it does now. `least`: what both do at the least counts, too: of 2 and of 4 damage the 2, and who dies in either. */
export function agreed(now: Board, a: Board, b: Board, least = false): Board {
  const record = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v), ids = (v: unknown): v is string[] => Array.isArray(v) && v.every((one) => typeof one === 'string');
  const merge = (was: unknown, x: unknown, y: unknown, deep: number): unknown => {
    if (JSON.stringify(x) === JSON.stringify(y)) return x;
    if (least && typeof x === 'number' && typeof y === 'number' && (was === undefined || typeof was === 'number')) {
      const from = was ?? 0; // a creature that is not hurt has no damage
      return Math.sign(x - from) === Math.sign(y - from) ? (Math.abs(x - from) < Math.abs(y - from) ? x : y) : was;
    }
    if (least && ids(was) && ids(x) && ids(y)) return [...was.filter((id) => x.includes(id) || y.includes(id)), ...x.filter((id) => y.includes(id) && !was.includes(id))];
    if (!deep || !record(was) || !record(x) || !record(y)) return was;
    const all = [...new Set([...Object.keys(was), ...Object.keys(x)])].map((key) => [key, merge(was[key], x[key], y[key], deep - 1)]);
    return Object.fromEntries(all.filter(([, v]) => v !== undefined));
  };
  return merge(now, a, b, least ? 3 : 2) as Board; // a side's zones and a card count as wholes
}

export interface Change {
  from: Value;
  to: Value;
  /** `to - from` when both are numbers. */
  by: number | null;
  unsure: boolean;
}

/** The change at a path, or null when there is none. A card that is not in `after` has no change of its own. */
export function changeAt(before: Board | null, after: Board | null, path: string): Change | null {
  if (!before || !after) return null;
  const id = path.split('.')[0];
  if (id in before.cards && !(id in after.cards)) return null;
  const from = valueAt(before, path);
  const to = valueAt(after, path);
  if (from === to) return null;
  return {
    from, to, unsure: to === UNKNOWN,
    by: typeof from === 'number' && typeof to === 'number' ? to - from : null,
  };
}

/** Where every card stands: id to the path of its zone, in the board's own order. A card in two places counts as in the first. */
export function zonesOf(board: Board): Map<string, string> {
  const zones = new Map<string, string>();
  const walk = (value: unknown, path: string) => {
    if (typeof value === 'string') {
      if (value in board.cards && !zones.has(value)) zones.set(value, path);
    } else if (Array.isArray(value)) {
      value.forEach((v, i) => walk(v, typeof v === 'string' ? path : `${path}.${i}`));
    } else if (typeof value === 'object' && value !== null) {
      for (const [key, v] of Object.entries(value)) if (path || key !== 'cards') walk(v, path ? `${path}.${key}` : key);
    }
  };
  walk(board, '');
  return zones;
}

/** Your cards, from left to right. */
export const handOf = (board: Board): string[] => [...zonesOf(board)].filter(([, zone]) => /^you\.hand(\.|$)/i.test(zone)).map(([id]) => id);
const A_HAND = 3;
/** Whether this deals you a hand, or another one: before anybody has had a turn (`start`: the match's first board) most of what you hold now is new. */
export function dealsHand(before: Board, after: Board, start: Board): boolean {
  if (after.turn !== start.turn) return false;
  const had = new Set(handOf(before)), has = handOf(after), fresh = has.filter((id) => !had.has(id)).length;
  return fresh >= A_HAND && fresh * 2 > has.length;
}

/** What becomes of a card: it dies, goes to another zone, comes from nowhere, or may be gone ("perhaps"). */
export interface Fate {
  kind: 'dies' | 'moves' | 'leaves' | 'comes' | 'perhaps';
  from: string | null;
  to: string | null;
}

/** A zone of what is used up or dead. */
export const GONE = /(^|\.)(\w*(graveyard|discard|trash|exile|banish|removed|scrap|gone|lost|dead|wreck)\w*)(\.|$)/i;
/** A zone whose cards the other side does not see. */
export const UNSEEN = /(^|\.)(\w*(hand|library|deck)\w*)(\.|$)/i;

/** Whether a card that goes from one zone to another (null: nowhere to be seen) has died; `card` is it as it stood. */
export type Dies = (from: string, to: string | null, card: Board['cards'][string]) => boolean;
export function diesByDefault(from: string, to: string | null): boolean {
  return !UNSEEN.test(from) && !GONE.test(from) && (to === null || GONE.test(to));
}

function holdsUnsure(board: Board, path: string): boolean {
  let here: unknown = board;
  for (const key of path.split('.')) {
    if (isUnsure(here)) return true;
    if (typeof here !== 'object' || here === null) return false;
    here = (here as Record<string, unknown>)[key];
  }
  return isUnsure(here) || (Array.isArray(here) && here.some((card) => isUnsure(card) && !card.new)); // a new card off the deck is not the one that has gone: "?" lay on the whole hand while Iono was held (Pokémon, 2026-12-29)
}

/** It goes back to a hand or a deck, or away altogether: what it is there says nothing of a change to it here. */
export const goesHome = (fate: Fate | null | undefined): boolean => !!fate && (fate.kind === 'moves' || fate.kind === 'leaves') && !/\.hand$/.test(fate.from ?? '') && (fate.to === null || /\.(hand|deck|library)$/.test(fate.to));

export function fatesOf(before: Board, after: Board, dies: Dies = diesByDefault): Map<string, Fate> {
  const was = zonesOf(before);
  const is = zonesOf(after);
  const fates = new Map<string, Fate>();
  for (const [id, from] of was) {
    const to = is.get(id) ?? null;
    if (to === from) continue;
    if (to === null && holdsUnsure(after, from)) fates.set(id, { kind: 'perhaps', from, to });
    else if (dies(from, to, before.cards[id])) fates.set(id, { kind: 'dies', from, to });
    else fates.set(id, { kind: to === null ? 'leaves' : 'moves', from, to });
  }
  for (const [id, to] of is) if (!was.has(id)) fates.set(id, { kind: 'comes', from: null, to });
  return fates;
}

/** The list at a path, as the board has it. One that is alone there is a list of one. */
export function listAt(board: Board | null, path: string): unknown[] {
  let here: unknown = board;
  for (const key of path.split('.')) here = typeof here === 'object' && here !== null ? (here as Record<string, unknown>)[key] : undefined;
  return Array.isArray(here) ? here : typeof here === 'string' ? [here] : [];
}

/** A card of a zone as it should be drawn: one that is there, or a ghost of one that a previewed move would bring. */
export interface Shown {
  id: string;
  ghost: boolean;
}

/** The cards of a zone, with the ones the previewed board would add standing where they would stand. A newcomer nobody
 * can know has an id that begins with "?" and is in no `cards`. */
export function zoneOf(now: Board, then: Board | null, path: string): Shown[] {
  const here = listAt(now, path).filter((v): v is string => typeof v === 'string');
  const shown: Shown[] = here.map((id) => ({ id, ghost: false }));
  if (!then) return shown;
  const later = listAt(then, path);
  const known = later.filter((v): v is string => typeof v === 'string');
  later.forEach((id, i) => {
    if (typeof id !== 'string' || here.includes(id)) return;
    // after the nearest card before it that is already standing here
    const left = later.slice(0, i).reverse().find((v): v is string => typeof v === 'string' && shown.some((s) => s.id === v));
    shown.splice(left === undefined ? 0 : shown.findIndex((s) => s.id === left) + 1, 0, { id, ghost: true });
  });
  const strangers = later.length - here.length - known.filter((id) => !here.includes(id)).length;
  for (let i = 0; i < strangers; i++) shown.push({ id: `?${path}.${i}`, ghost: true });
  return shown;
}
