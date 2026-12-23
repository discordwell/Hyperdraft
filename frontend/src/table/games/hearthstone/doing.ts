/**
 * What is being shown between two boards, and when each part of it is seen: a blow takes its time to arrive, a stone
 * comes out of the fire before its mana is there. Numbers, pictures and sounds all go by this one list.
 */
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useReducer, useRef } from 'react';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { readPace } from '../../memory';
import type { Beat, Step } from '../../types';
import { HIT_MS, type Look } from './paint/blow';
import { known, type Card, type Hearthstone } from './types';

/** A blow: it draws back, drives, is held for a moment where it lands, and goes home. In ms. */
export const BLOW = { back: 150, drive: 90, held: 65, home: 260 };
/** A pane is set into the window; a card goes into the fire and its stone into the bed; a round of glass is held to the sun.
 * Theirs come from where they were held up to be read, which is farther. */
export const SET = 200, THEIRS_SET = 300, SWALLOWED = 170, BORN = 430, THEIRS_BORN = 480, CAST = 130;
/** A step that puts a card into the fire: a burn, or what another card has burned (Feed the Fire, Quick Hands). */
export const burnsIn = (step: Pick<Step, 'kind' | 'placement'>): boolean => step.kind === 'burn' || step.placement === 'hearth';
export const setsIn = (by: 'you' | 'foe') => (by === 'you' ? SET : THEIRS_SET);
/** One that dies into its hearth stands so long, struck, before it burns. */
export const BURNS = 90;
/** A weapon is in its hero's hand: theirs comes from where it was held up. */
const ARMED = 190, THEIRS_ARMED = 290;
/** Gold runs up the leads of one that grows; when it closes at the top, the new numbers are there. */
export const GROWS = 240;
/** One after another, where a deed strikes several. */
const NEXT = 45;

export interface Hit {
  /** How much it lost; below 0, how much it got back. */
  much: number;
  /** Ms from the board's coming until it lands. */
  at: number;
}
/** One that is stronger now than it was: by how much in all, and when the gold has closed round it. */
export interface Growth { by: number; at: number }
export interface Doing {
  before: Hearthstone;
  board: Hearthstone;
  /** The cards as the whole step leaves them: a spell of theirs that sets something off is out of the hand and in no pile while it does. */
  leaves: Hearthstone['cards'];
  kind: string;
  source: string | null;
  targets: readonly string[];
  by: 'you' | 'foe';
  beat: Beat | null;
  /** A step's end after its beats have shown it, and the end of stones that were thrown. */
  rest: boolean;
  threw: boolean;
  /** 1 as it is meant; less is faster. */
  slow: number;
  /** The ones that are struck or healed. */
  hits: ReadonlyMap<string, Hit>;
  /** Minions that stood there and have become stronger, or can do something they could not. */
  grown: ReadonlyMap<string, Growth>;
  /** By the path of a number on the board, or the id of a card: how long what it was is still to be seen. */
  late: ReadonlyMap<string, number>;
  /** Minions that stand there now and did not: the one that was played out of a hand is set, the others are called. */
  set: string | null;
  called: readonly string[];
  /** What went into a hearth now, and when it lies there as a stone. */
  born: string | null;
  /** Those of the window that die into a hearth: each breaks no more than to burn, and flies to its bed. When it lies there. */
  ashes: ReadonlyMap<string, number>;
  /** Of those called, the ones that step out of a hearth, each with the stone it was. */
  rises: ReadonlyMap<string, string>;
  /** When stones that are melted run out of their beds: once what melts them has arrived. */
  melts: number;
}

export const lookOf = (card: Card): Look => (card.tribe === 'Beast' ? 'Beast' : card.class === 'Neutral' && card.name.includes('Dragon') ? 'Dragon' : (card.class as Look));
export const cardIn = (d: Pick<Doing, 'board' | 'before' | 'leaves'>, id: string | null): Card | undefined => (
  id === null ? undefined : [d.board.cards[id], d.before.cards[id], d.leaves[id]].find(known));

/** Who lost something between two boards, and how much; below 0, who got it back. */
export function changed(was: Hearthstone, now: Hearthstone): Map<string, number> {
  const out = new Map<string, number>();
  for (const who of ['you', 'foe'] as const) {
    const lost = was[who].life + was[who].armor - now[who].life - now[who].armor;
    if (lost > 0 || now[who].life > was[who].life) out.set(now[who].hero, lost || -1);
    for (const id of was[who].minions) {
      const a = was.cards[id], b = now.cards[id], stands = now.you.minions.includes(id) || now.foe.minions.includes(id);
      if (!known(a)) continue;
      if (!stands) {
        if ((a.health ?? 1) > 0 && (now[who].graveyard.includes(id) || now[who].hearth.includes(id) || !b)) out.set(id, a.health ?? 1); // at 0 it was hit before
      } else if (known(b)) {
        const less = (a.health ?? 0) - (b.health ?? 0), broke = a.keywords?.includes('Shield') && !b.keywords?.includes('Shield');
        if (less > 0 || broke) out.set(id, Math.max(1, less));
        else if (less < 0 && a.max_health === b.max_health) out.set(id, less);
      }
    }
  }
  return out;
}

/** Whose attack or health is higher than it was, or who has a new keyword; a turn that begins gives nobody one. */
function stronger(was: Hearthstone, now: Hearthstone): Map<string, number> {
  const out = new Map<string, number>();
  for (const id of [...was.you.minions, ...was.foe.minions]) {
    const a = was.cards[id], b = now.cards[id];
    if (!known(a) || !known(b) || !(now.you.minions.includes(id) || now.foe.minions.includes(id))) continue;
    const by = Math.max(0, (b.attack ?? 0) - (a.attack ?? 0)) + Math.max(0, (b.max_health ?? 0) - (a.max_health ?? 0));
    if (by || b.keywords?.some((word) => !a.keywords?.includes(word))) out.set(id, Math.max(1, by));
  }
  return out;
}

const SLOW = { fast: 0.62, normal: 0.92, slow: 1.15 };
/** How long everything takes, 1 as it is meant: theirs goes by the pace the person has set, your own is hardly ever hurried. */
export function slowness(theirs: boolean): number {
  const pace = readPace();
  return theirs ? SLOW[pace] : pace === 'fast' ? 0.8 : 1;
}

/** Stones that are gone from a hearth and came to no hand and no table. */
export function meltedOf({ before, board, source, rises }: Pick<Doing, 'before' | 'board' | 'source' | 'rises'>, who: 'you' | 'foe'): string[] {
  const rose = new Set(rises.values());
  const left = before[who].hearth.filter((id) => !(['you', 'foe'] as const).some((w) => board[w].hearth.includes(id) || board[w].minions.includes(id) || board[w].hand.includes(id)) && id !== source && !rose.has(id));
  return who === 'foe' && board.foe.hand_size > before.foe.hand_size ? [] : left; // taken back into a hand nobody sees
}

/** Which of the minions that are new were stones before: a minion has another id than the card it was. */
function risen(before: Hearthstone, board: Hearthstone, called: readonly string[]): Map<string, string> {
  const out = new Map<string, string>(), left = (['you', 'foe'] as const).flatMap((w) => before[w].hearth.filter((id) => !board[w].hearth.includes(id)));
  for (const id of called) {
    const now = board.cards[id], at = left.findIndex((x) => { const was = before.cards[x]; return x === id || (known(was) && known(now) && was.name === now.name); });
    if (at >= 0) out.set(id, left.splice(at, 1)[0]);
  }
  return out;
}

/** When the weapon that is new in a hero's hand is there, and how long it has come by then; null where none is new. */
export function armedAt(d: Pick<Doing, 'before' | 'board' | 'leaves' | 'source' | 'kind'>, who: 'you' | 'foe'): { at: number; comes: number } | null {
  const { weapon } = d.board[who];
  if (!weapon || weapon === d.before[who].weapon) return null;
  const comes = who === 'foe' && weapon === d.source ? THEIRS_ARMED : ARMED;
  return { at: (d.kind === 'power' || cardIn(d, d.source)?.kind === 'spell' ? 100 : 0) + comes, comes };
}

/** Pure: what is to be seen of a step, or of one beat in it. */
export function doingOf(before: Hearthstone, board: Hearthstone, what: Pick<Step, 'kind' | 'source' | 'targets' | 'by'> & Partial<Pick<Step<Hearthstone>, 'board'>>, beat: Beat | null, rest: boolean, threw: boolean, slow: number): Doing {
  const { source } = what, kind = rest ? 'end' : what.kind, targets = what.targets ?? [], hits = new Map<string, Hit>(), grown = new Map<string, Growth>(), late = new Map<string, number>();
  const by = (['you', 'foe'] as const).find((w) => [before[w].hero, before[w].power, before[w].weapon, ...before[w].hearth, ...before[w].minions].includes(source ?? '')) ?? (what.by === 'foe' ? 'foe' : 'you');
  const stood = new Set([...before.you.minions, ...before.foe.minions]), new_ = [...board.you.minions, ...board.foe.minions].filter((id) => !stood.has(id));
  const set = !rest && kind !== 'power' && source !== null && new_.includes(source) && !before[by].hearth.includes(source) ? source : null;
  const stones = (['you', 'foe'] as const).flatMap((w) => board[w].hearth.filter((id) => !before[w].hearth.includes(id) && !before[w === 'you' ? 'foe' : 'you'].hearth.includes(id)));
  const born = stones.find((id) => !stood.has(id)) ?? null, ashes = new Map<string, number>();
  const called = new_.filter((id) => id !== set);
  const all = changed(before, board), out: Doing = { before, board, leaves: what.board?.cards ?? {}, kind, source, targets, by, beat, rest, threw, slow, hits, grown, late, set, called, rises: risen(before, board, called), born, ashes, melts: 0 };

  const land = kind === 'attack' ? (BLOW.back + BLOW.drive) * slow
    : (kind === 'burn' || (born !== null && born === source) ? SWALLOWED + 30 : set !== null ? setsIn(by) : cardIn(out, source)?.kind === 'spell' && !rest && kind !== 'hit' ? CAST : 0) * slow + HIT_MS;
  const thrown = beat?.kind === 'stone' || threw; // the stones say themselves when they land
  let nth = 0;
  const first = kind === 'attack' ? [targets[0], source] : [];
  for (const id of [...first.filter((id): id is string => !!id && all.has(id)), ...[...all.keys()].filter((id) => !first.includes(id))]) {
    const at = thrown ? 0 : first.includes(id) ? land : land + NEXT * nth++;
    hits.set(id, { much: all.get(id)!, at });
    late.set(id, at).set(`${id}.health`, at);
    for (const who of ['you', 'foe'] as const) if (board[who].hero === id) late.set(`${who}.life`, at).set(`${who}.armor`, at);
  }
  nth = 0;
  for (const [id, by] of stronger(before, board)) {
    const at = (thrown ? 0 : kind === 'attack' ? land + 120 * slow : land) + GROWS * slow + NEXT * nth++;
    grown.set(id, { by, at });
    late.set(`${id}.attack`, at);
    if (!hits.has(id)) late.set(`${id}.health`, at);
  }
  for (const id of stones) if (stood.has(id)) {
    const lies = (hits.get(id)?.at ?? HIT_MS) + BURNS + THEIRS_BORN * slow, who = board.you.hearth.includes(id) ? 'you' : 'foe';
    ashes.set(id, lies);
    late.set(`${who}.mana`, lies).set(`${who}.mana_next_turn`, lies);
  }
  if (!thrown && !rest && source !== null) out.melts = land;
  for (const who of ['you', 'foe'] as const) if (who !== by && out.melts && meltedOf(out, who).length) late.set(`${who}.mana`, out.melts).set(`${who}.mana_next_turn`, out.melts);
  for (const who of ['you', 'foe'] as const) { const armed = armedAt(out, who); if (armed) late.set(`${board[who].hero}.attack`, armed.at); }
  if (kind === 'attack' && source) late.set(`lit:${source}`, (BLOW.back + BLOW.drive + BLOW.held + BLOW.home) * slow);
  if (born) late.set(`${by}.mana`, (by === 'you' ? BORN : THEIRS_BORN) * slow).set(`${by}.mana_next_turn`, (by === 'you' ? BORN : THEIRS_BORN) * slow);
  return out;
}

interface Was { board: Hearthstone; n: number; beat: Beat | null }

/** What is shown now that was not on the board before this one; null where nothing follows from what was on the screen. */
export function useDoing(): Doing | null {
  const { board, table: { step, coming, beat, lookingBack } } = usePlay<Hearthstone>(), was = useRef<Was | null>(null), kept = useRef<Doing | null>(null);
  const doing = useMemo(() => {
    const before = was.current;
    if (!before || !step || lookingBack || still()) return null;
    // The same moment told anew (the match ends with it, the server answers again): what is under way goes on.
    if (before.n === step.n && before.beat === beat) return kept.current;
    const threw = before.beat?.kind === 'stone', slow = slowness((coming ?? step).by === 'foe');
    // A step whose inside is shown in beats has its blow in one of them; what is left for its end is thrown as any other.
    if (beat) return beat === before.beat ? null : doingOf(before.board, board, { kind: beat.kind, source: beat.source ?? null, targets: beat.targets ?? [], by: coming?.by ?? null, board: coming?.board }, beat, false, threw, slow);
    return step.n === before.n + 1 && step.undoes === null ? doingOf(before.board, board, step, null, before.beat !== null, threw, slow) : null;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board, step, beat]);
  useLayoutEffect(() => {
    kept.current = doing;
    if (step) was.current = { board, n: step.n, beat };
  }, [board, step, beat]);
  return doing;
}

export const Now = createContext<Doing | null>(null);

/** How long what was there is still to be seen: until the blow, the stone or the light has arrived. */
export const useLate = (key: string | undefined): number => useContext(Now)?.late.get(key ?? '') ?? 0;

/** Whether a thing is new on the board now and is brought there by `Blows`, not by the frame. */
export function useComes(id: string): boolean {
  const d = useContext(Now);
  return !!d && (d.set === id || d.born === id || d.ashes.has(id) || d.called.includes(id));
}

/** A value as it is to be seen: the last one, until `late` ms after it changed. */
export function useSettled<T>(value: T, late: number): T {
  const [, look] = useReducer((n: number) => n + 1, 0), held = useRef({ value, old: value, until: 0 });
  if (held.current.value !== value) held.current = { value, old: held.current.value, until: late ? performance.now() + late : 0 };
  const waits = held.current.until - performance.now();
  useEffect(() => {
    if (held.current.until <= performance.now()) return;
    const timer = setTimeout(look, held.current.until - performance.now() + 1);
    return () => clearTimeout(timer);
  }, [value]);
  return waits > 0 ? held.current.old : value;
}

/** The glass of a pane that is struck dead is down, past your hand, so long after the blow. */
const DOWN_MS = 850;
/** For how long the glass of yours that a step of theirs has struck dead still falls, in ms from the step's coming; 0 where none does.
 * What its beats have broken fell while they were shown. */
export function fallsFor(before: Hearthstone, step: Pick<Step<Hearthstone>, 'kind' | 'source' | 'targets' | 'by' | 'board' | 'beats'>): number {
  if (step.beats.length || still()) return 0;
  const slow = slowness(true), { hits, ashes } = doingOf(before, step.board, step, null, false, false, slow);
  const struck = before.you.minions.filter((id) => !step.board.you.minions.includes(id) && !step.board.foe.minions.includes(id) && !ashes.has(id) && hits.has(id));
  return struck.length ? Math.max(...struck.map((id) => hits.get(id)!.at)) + DOWN_MS * slow : 0;
}

/** The moments of a movement as the browser takes them: none before its start or after its end, none before the last one.
 * Shown fast, what is reckoned back from the blow can fall before the movement begins, and the browser then moves nothing. */
export function inTime(frames: Keyframe[]): Keyframe[] {
  let last = 0;
  return frames.map((f) => (typeof f.offset === 'number' ? { ...f, offset: (last = Math.min(1, Math.max(last, f.offset))) } : f));
}
