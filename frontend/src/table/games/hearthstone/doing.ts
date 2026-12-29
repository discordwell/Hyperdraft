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
import { dealt, gaveArmor, known, shining, type Card, type Hearthstone } from './types';

/** A blow: it draws back, drives, is held for a moment where it lands, and goes home. In ms. */
export const BLOW = { back: 150, drive: 90, held: 65, home: 260 };
/** A pane is set into the window; a card goes into the fire and its stone into the bed; a round of glass is held to the sun.
 * Theirs come from where they were held up to be read, which is farther. */
export const SET = 200, THEIRS_SET = 300, SWALLOWED = 170, BORN = 430, THEIRS_BORN = 480, CAST = 130;
/** One off the top of the deck was held up to be seen, on the other side of the table: it has so much farther to the fire. */
export const FARTHER = 170;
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
/** One that is called: the first sparks fly up after this, and it stands in the window so long after them. */
const SPARKS = 40, GATHERS = 460;
/** Several that are called stand there one after the other, those with weight farther apart, and all of them within this. */
const APART = 90, APART_HEAVY = 190, ALL_CALLED = 500;
/** Three steps, and no slide between them: a small one just lands; from HEAVY on the window feels it (one that is called is then put together over its place, and falls into it);
 * and a great one has a moment. Of the nine decks' minions a third are small, half have weight, and ten cards are great, from The Horned King to The Old River. */
export const HEAVY = 4.5, GREAT_ONE = 8.5;
export type Heft = 0 | 1 | 2;
export const heftOf = (weight: number): Heft => (weight >= GREAT_ONE ? 2 : weight >= HEAVY ? 1 : 0);
/** What it does as it is played waits until it stands there: its beat lasts so many times longer. */
const GREAT_LASTS = 2.2;
export function beatOf(raw: Beat): Beat {
  const card = raw.kind === 'lands' ? raw.set?.[`cards.${raw.source}`] as Card | undefined : undefined;
  return card && heftOf(weightOf(card)) === 2 ? { ...raw, lasts: GREAT_LASTS * (raw.lasts ?? 1) } : raw;
}
/** So much longer each hangs over its place before it falls into it, in ms: over a great one the light goes first. */
const HANGS = [18, 62, 430] as const;
/** Stones that shine again in the middle of a turn (Five Stars): the first of them once the coin has flashed, and one after the other. */
const KINDLES = 60, KINDLED = 50;
/** Armor that is thrown lifts off its hero, and is there so long after that. */
export const FLUNG = 330;
/** One that is sent home stands in the smoke for so long, and only then is on its way. */
export const SMOKES = 150;

/** What a body weighs as it comes down in the window: a Shade 1, a giant 12. */
export const weightOf = (c: Card | undefined): number => Math.min(12, ((c?.attack ?? 1) + (c?.health ?? 1)) / 2 + (c?.cost ?? 0) * 0.35);

/** One that comes into the window: when it sets out, when it stands there, and with what weight. */
export interface Landing { starts: number; at: number; weight: number; /** The one great one of a step that has the moment: of several, the last. */ great: boolean }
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
  /** When each of these stands in the window. Of several that are called the heaviest is the last. */
  lands: ReadonlyMap<string, Landing>;
  /** Minions that are sent back to a hand: when the smoke takes them, and what they weigh. */
  home: ReadonlyMap<string, { at: number; weight: number }>;
  /** Minions that stand there still and are another now (Frog Song, Mirror Maiden): when what does it arrives. Until then the old one is seen. */
  became: ReadonlyMap<string, number>;
  /** Whose hero throws his own Armor: when it leaves him, and when it is there. It is no wound. */
  flung: { who: 'you' | 'foe'; leaves: number; at: number } | null;
  /** Stones that were dark and shine again within the turn: from which on, and when each of them does. */
  kindles: { who: 'you' | 'foe'; from: number; at: readonly number[] } | null;
  /** What went into a hearth now, and when it lies there as a stone. */
  born: string | null;
  /** How much later than one out of a hand it is in the fire, and in its bed. */
  farther: number;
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
    const lost = was[who].life + was[who].armor - now[who].life - now[who].armor - gaveArmor(was, now, who);
    if (lost > 0 || now[who].life > was[who].life) out.set(now[who].hero, lost || -1);
    for (const id of was[who].minions) {
      const a = was.cards[id], b = now.cards[id], stands = now.you.minions.includes(id) || now.foe.minions.includes(id);
      if (!known(a)) continue;
      if (!stands) {
        if ((a.health ?? 1) > 0 && (now[who].graveyard.includes(id) || now[who].hearth.includes(id) || !b)) out.set(id, a.health ?? 1); // at 0 it was hit before
      } else if (known(b) && b.name === a.name) {
        const less = (a.health ?? 0) - (b.health ?? 0), broke = a.keywords?.includes('Shield') && !b.keywords?.includes('Shield');
        if (less > 0 || broke) out.set(id, Math.max(1, less));
        else if (less < 0 && a.max_health === b.max_health) out.set(id, less);
      }
    }
  }
  return out;
}

/** Those that stand in the window as they did, and are another now. */
export const turnedInto = (was: Hearthstone, now: Hearthstone): string[] => [...now.you.minions, ...now.foe.minions].filter((id) => {
  const a = was.cards[id], b = now.cards[id];
  return (was.you.minions.includes(id) || was.foe.minions.includes(id)) && known(a) && known(b) && a.name !== b.name;
});

/** Whether one that stood in the window is in neither half now, and yet did not die: a hand has it back. */
const isSentHome = (now: Hearthstone, who: 'you' | 'foe', id: string): boolean => (
  !now.you.minions.includes(id) && !now.foe.minions.includes(id) && !now[who].graveyard.includes(id) && !now[who].hearth.includes(id) && !!now.cards[id]);

/** Whose attack or health is higher than it was, or who has a new keyword; a turn that begins gives nobody one. */
function stronger(was: Hearthstone, now: Hearthstone): Map<string, number> {
  const out = new Map<string, number>();
  for (const id of [...was.you.minions, ...was.foe.minions]) {
    const a = was.cards[id], b = now.cards[id];
    if (!known(a) || !known(b) || a.name !== b.name || !(now.you.minions.includes(id) || now.foe.minions.includes(id))) continue;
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

/** When each that is new in the window stands there. What a minion does as it is played begins only then, whether it came out of a hand or
 * out of the fire: `self`, the one that is played, is there before anybody it calls. */
function landings(board: Hearthstone, set: string | null, called: readonly string[], self: string | undefined, { setsIn, sparks, slow }: { setsIn: number; sparks: number; slow: number }): Map<string, Landing> {
  const out = new Map<string, Landing>(), weight = (id: string) => weightOf(known(board.cards[id]) ? board.cards[id] : undefined);
  if (set !== null) out.set(set, { starts: 0, at: setsIn + HANGS[heftOf(weight(set))] * slow, weight: weight(set), great: heftOf(weight(set)) === 2 });
  const first = (id: string) => (id === self ? 0 : 1), all = [...called].sort((a, b) => first(a) - first(b) || weight(a) - weight(b)), most = ALL_CALLED / Math.max(1, all.length - 1);
  let last = -Infinity;
  for (const id of all) {
    const w = weight(id), by = self !== undefined && id !== self ? out.get(self)!.at : sparks, great = heftOf(w) === 2 && id === all[all.length - 1] && !(set !== null && out.get(set)!.great);
    last = Math.max(by + GATHERS * slow, last + Math.min(most, w >= HEAVY ? APART_HEAVY : APART) * slow);
    const lies = last + (great ? HANGS[2] - HANGS[1] : 0) * slow;
    out.set(id, { starts: last - GATHERS * slow, at: lies, weight: w, great });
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
  const called = new_.filter((id) => id !== set), rises = risen(before, board, called), self = source === null ? undefined : set ?? called.find((id) => id === source || rises.get(id) === source);
  const spell = cardIn({ before, board, leaves: what.board?.cards ?? {} }, source)?.kind === 'spell', lands = landings(board, set, called, self, { setsIn: setsIn(by) * slow, sparks: (spell ? CAST : SPARKS) * slow, slow });
  const home = new Map<string, { at: number; weight: number }>(), became = new Map<string, number>();
  const all = changed(before, board), out: Doing = { before, board, leaves: what.board?.cards ?? {}, kind, source, targets, by, beat, rest, threw, slow, hits, grown, late, set, called, lands, home, became, flung: null, kindles: null, rises, born, farther: kind === 'burns' && by === 'you' ? FARTHER * slow : 0, ashes, melts: 0 };

  const giver = (['you', 'foe'] as const).find((w) => gaveArmor(before, board, w)), casts = spell && !rest && kind !== 'hit';
  if (giver) {
    const leaves = casts ? CAST * slow : 0;
    out.flung = { who: giver, leaves, at: leaves + FLUNG * slow };
    late.set(`${giver}.armor`, leaves);
  }
  const land = out.flung ? out.flung.at : kind === 'attack' ? (BLOW.back + BLOW.drive) * slow
    : (self !== undefined ? lands.get(self)!.at : (kind === 'burn' || (born !== null && born === source) ? SWALLOWED + 30 : casts ? CAST : 0) * slow + out.farther) + HIT_MS;
  const thrown = beat?.kind === 'stone' || threw; // the stones say themselves when they land
  let nth = 0;
  const first = kind === 'attack' ? [targets[0], source] : [];
  for (const id of [...first.filter((id): id is string => !!id && all.has(id)), ...[...all.keys()].filter((id) => !first.includes(id))]) {
    const at = thrown ? 0 : first.includes(id) ? land : land + NEXT * nth++;
    hits.set(id, { much: all.get(id)!, at });
    late.set(id, at).set(`${id}.health`, at);
    for (const who of ['you', 'foe'] as const) if (board[who].hero === id) late.set(`${who}.life`, at).set(`${who}.armor`, at);
  }
  for (const id of turnedInto(before, board)) {
    became.set(id, land);
    late.set(`as:${id}`, land).set(`${id}.attack`, land).set(`${id}.health`, land);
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
  for (const who of ['you', 'foe'] as const) for (const id of before[who].minions) if (isSentHome(board, who, id)) home.set(id, { at: kind === 'attack' ? HIT_MS : land, weight: weightOf(cardIn(out, id)) });
  if (!thrown && !rest && source !== null) out.melts = land;
  for (const who of ['you', 'foe'] as const) if (who !== by && out.melts && meltedOf(out, who).length) late.set(`${who}.mana`, out.melts).set(`${who}.mana_next_turn`, out.melts);
  for (const who of ['you', 'foe'] as const) { const armed = armedAt(out, who); if (armed) late.set(`${board[who].hero}.attack`, armed.at); }
  const who = board.active, from = before.active === who && before.phase === board.phase ? shining(before[who], true) : Infinity, upTo = shining(board[who], true) - (born && who === by ? 1 : 0); // a new stone comes with a light of its own
  if (upTo > from) {
    const at = Array.from({ length: upTo - from }, (_, i) => (casts ? CAST : 0) * slow + (KINDLES + KINDLED * i) * slow);
    out.kindles = { who, from, at };
    late.set(`${who}.mana`, at.at(-1)!);
  }
  if (kind === 'attack' && source) late.set(`lit:${source}`, (BLOW.back + BLOW.drive + BLOW.held + BLOW.home) * slow);
  if (born) for (const what of ['mana', 'mana_next_turn']) late.set(`${by}.${what}`, (by === 'you' ? BORN : THEIRS_BORN) * slow + out.farther);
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

/** The next of those that step out of the fire is only pointed at (`pace.ts`) so long after the last has set out: it follows while he is put together, before he falls. */
const FOLLOWS = 80;
/** How long those a step of theirs brings into the window are still on their way there, in ms from the step's coming: nobody strikes who does not
 * stand yet. The `next` of several that step out one by one does not wait for that, unless one wants it slow. */
export function comesFor(before: Hearthstone, step: Pick<Step<Hearthstone>, 'kind' | 'source' | 'targets' | 'by' | 'board' | 'beats'>, next: Pick<Step, 'kind'> | undefined): number {
  if (step.beats.length || still()) return 0;
  const slow = slowness(true), stands = Math.max(0, ...[...doingOf(before, step.board, step, null, false, false, slow).lands.values()].map(({ at }) => at));
  return next?.kind === 'pick' && readPace() !== 'slow' ? Math.min(stands, FOLLOWS * slow) : stands;
}

/** A blow that takes a third of a hero's life: what it has done is looked at for so long before anything else begins. */
const STAYS = 650, GREAT = 3;
/** For how long the table stands still after a step of theirs with such a blow in it, in ms from the step's coming; 0 where there is none. */
export function staysFor(before: Hearthstone, step: Pick<Step<Hearthstone>, 'kind' | 'source' | 'targets' | 'by' | 'board' | 'beats'>): number {
  const { board } = step, struck = (['you', 'foe'] as const).filter((who) => dealt(before, board, who) * GREAT >= (before.cards[before[who].hero]?.max_health ?? Infinity));
  if (step.beats.length || still() || !struck.length) return 0;
  const slow = slowness(true), { hits } = doingOf(before, board, step, null, false, false, slow);
  return Math.max(...struck.map((who) => hits.get(board[who].hero)?.at ?? 0)) + STAYS * slow;
}

/** The moments of a movement as the browser takes them: none before its start or after its end, none before the last one.
 * Shown fast, what is reckoned back from the blow can fall before the movement begins, and the browser then moves nothing. */
export function inTime(frames: Keyframe[]): Keyframe[] {
  let last = 0;
  return frames.map((f) => (typeof f.offset === 'number' ? { ...f, offset: (last = Math.min(1, Math.max(last, f.offset))) } : f));
}
