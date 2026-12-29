/**
 * Your record in each card game, kept in this browser: for each game and level one small total that is counted up when a
 * match ends, so nothing is ever counted from a list. A match against an AI of your own is kept apart, under its name; a
 * draft counts as one thing, by what came of its matches.
 */
import { anyPicked, isTaught, lastPicked, read, write } from './memory';
import type { Level, Page } from './types';

/** One match, or one run of several (a draft): how many were won and lost. A drawn match is neither. */
export interface Ended {
  id: string;
  at: number;
  won: number;
  lost: number;
}

export interface Tally {
  played: number;
  /** Those with nothing lost and something won: a match won, a draft of three wins. */
  won: number;
  /** And the other way round. What is in neither was drawn, or a draft with some of both. */
  lost: number;
  /** Won one after another, up to now and at most. Anything else ends it, a draw too. */
  streak: number;
  best: number;
  /** The last ones, the newest at the end. */
  last: Ended[];
}
/** A draft's total has its best result too: 2 won, 1 lost. */
export interface RunTally extends Tally {
  top: [won: number, lost: number];
}

export interface GameRecord {
  matches: Partial<Record<Level, Tally>>;
  runs: Partial<Record<Level, RunTally>>;
  guests: Record<string, Tally>;
  /** Matches won with each of your decks. */
  decks: Record<string, Partial<Record<Level, number>>>;
}

const RECORD = 'hyperdraft:table:record';
/** How many of the last ones are kept, and shown. */
export const LAST = 10;

const NEW: Tally = { played: 0, won: 0, lost: 0, streak: 0, best: 0, last: [] };
const all = () => read<Record<string, Partial<GameRecord>>>(RECORD, {});
/** The level a game stands at: the one played last; for somebody who knows another game here Hard, for somebody who knows none Regular. */
export const levelFor = (game: string): Level => lastPicked(game)?.level ?? (Object.keys(all()).length || anyPicked() ? 'hard' : 'regular');
export const recordOf = (game: string): GameRecord => ({ matches: {}, runs: {}, guests: {}, decks: {}, ...all()[game] });
const keep = (game: string, record: GameRecord): void => write(RECORD, { ...all(), [game]: record });

/** The total with one more in it, or null when that one is in it already. */
function counted(was: Tally = NEW, id: string, won: number, lost: number): Tally | null {
  if (was.last.some((e) => e.id === id)) return null;
  const clean = won > 0 && lost === 0;
  const streak = clean ? was.streak + 1 : 0;
  return {
    played: was.played + 1, won: was.won + Number(clean), lost: was.lost + Number(lost > 0 && won === 0), streak, best: Math.max(was.best, streak),
    last: [...was.last, { id, at: Date.now(), won, lost }].slice(-LAST),
  };
}

/**
 * Counts a match that has ended, once. Not one that was only watched, one the server broke off, one whose other seat stayed
 * empty, or one of a run (`countRun` has those). The caller knows that it was played in this browser.
 */
export function countMatch({ id, game, level, decks, over, watch, run, guest }: Omit<Page, 'steps'>): void {
  if (!over || over.broke || watch || run || guest?.name === null || isTaught(id)) return; // a match that was dealt to teach is none of yours: who gave it up had "Lost on Regular" at the door (SCP, 2026-12-29)
  const record = recordOf(game);
  const [won, lost] = [Number(over.won === true), Number(over.won === false)];
  const tally = counted(guest ? record.guests[guest.name!] : record.matches[level], id, won, lost);
  if (!tally) return;
  if (guest) record.guests[guest.name!] = tally;
  else {
    record.matches[level] = tally;
    if (won) record.decks[decks.you.id] = { ...record.decks[decks.you.id], [level]: (record.decks[decks.you.id]?.[level] ?? 0) + 1 };
  }
  keep(game, record);
}

/** Counts a run of several matches that has ended, once: a draft and its 2 won, 1 lost. */
export function countRun(game: string, { id, level, won, lost }: { id: string; level: Level; won: number; lost: number }): void {
  const record = recordOf(game);
  const was = record.runs[level];
  const tally = counted(was, id, won, lost);
  if (!tally) return;
  const better = !was || won - lost > was.top[0] - was.top[1];
  record.runs[level] = { ...tally, top: better ? [won, lost] : was.top };
  keep(game, record);
}

export type Shown = Ended & { level: Level };
/** The last ones of both levels in the order they ended, and the level of the newest. */
export function lastOf(totals: Partial<Record<Level, Tally>>): { last: Shown[]; level: Level | null } {
  const last = (Object.keys(totals) as Level[]).flatMap((level) => totals[level]!.last.map((e) => ({ ...e, level }))).sort((a, b) => a.at - b.at);
  return { last, level: last[last.length - 1]?.level ?? null };
}

/** The AI of yours you played last, and how it stands between you. */
export function lastGuest({ guests }: GameRecord): { name: string; won: number; lost: number } | null {
  const at = (t: Tally) => t.last[t.last.length - 1].at;
  const [name, tally] = Object.entries(guests).sort(([, a], [, b]) => at(b) - at(a))[0] ?? [];
  return tally ? { name: name!, won: tally.won, lost: tally.lost } : null;
}
