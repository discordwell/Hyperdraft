/**
 * How long each thing the other side does is told: long enough to be followed, and no longer. Pure, so that a turn's
 * length can be worked out from its steps without a page (`pace.test.ts`), by the same sums the page goes by.
 *
 * All times are parts of the pace the person set. What falls on them (a blow, a thing of theirs that dies) has the most;
 * what only the other side has to know goes by quickly; what nobody can see takes nothing. A thing told again and again
 * is told faster each time, and so is the rest of a turn that has gone on for long.
 */
import { USES, cardIn, cardOf, played, type Held, type Played } from './beats';
import { ARMOUR, LIFE } from './heard';
import { UNSEEN, diesByDefault, fatesOf, zonesOf, type Dies } from './kit/compare';
import { LUNGES, SWINGS, landsAt } from './kit/strike';
import { aboutOf, turnOf, type GameModule } from './module';
import type { Beat, Board, Step } from './types';

/** The common pace, ms: what all the times below are parts of. */
export const PACE_MS = 1300;

/** What a change is to the person who watches it. */
export enum Falls { Unseen, Aside, OnThem, OnYou }
const { Unseen, Aside, OnThem, OnYou } = Falls;

/** The other side acts: the line from its thing to what it is aimed at, or the thing that is used. */
const POINTS = [0, 0.08, 0.26, 0.36];
/** The same where the step has beats, which show it again. */
const BEGINS = [0.08, 0.08, 0.1, 0.18];
const NOTHING = [0, 0, 0, 0];
/** One beat; `lasts` of the beat counts against this. */
const BEAT = [0.3, 0.14, 0.3, 0.42];
/** A beat that is only there to show something (the card they took) is seen, however late it is. */
const SHOWS = 0.27;
/** One after another on the same thing. */
const THERE = 0.82;
/** A blow needs this much to get there, however late it is. */
const FLIES = 0.26;
/** Blow after blow in one fight: each has a moment of its own, however many there are (two robots in the air at once, and the number of the last one still up; 2026-12-29). */
const BLOWS = [0.87, 0.68] as const;
/** What a step has left on the board is looked at before the next begins. */
const LEFT = [0, 0.08, 0.2, 0.34];
/** What a card did that was held up for it: it was read for two seconds, and what came of it was over in an eighth of one (Pokémon, 2026-12-29). */
const DID = 0.28;
const AFTER_BEATS = 0.12;
/** However long their turn has been, what they did to be seen has so much of `LEFT` before the next begins: five things happened in 0.9 s after a card that had stood for three and a half (Magic, 2026-12-29). */
const RESTS = 0.7;
/** What has fallen is down, this long after it was struck: until then nothing else begins. */
const DOWN = 0.35;
/** One of the table became something else, larger as a rule: it is looked at before anything else begins, where the game does not say how long (`leaves`). */
const BECOMES = 0.6;
/** After your own move. */
const TURNS = 0.15;
/** Your turn has ended and theirs begins: that is seen and heard before the first thing they do, for so long the first two times, and then for a breath
 * (`Banner`). Their first card was on its way 0.2 s after your button (2026-12-29). */
const GOES_OVER = [0.45, 0.45, 0.3];
/** Theirs has ended and yours begins: the sign and its sound come first, and then the card you draw, the light over your hand and the button. (Magic, the draft: the button was gold and the
 * card drawn half a second before the sign; four filmers, 2026-12-29.) The first two times, and from then on. */
const SIGN_FIRST = [0.36, 0.36, 0.24];
/** A life that has just gone down is read before the turn goes over: the sign and the next card came over a number that was still falling (Finance, Magic, 2026-12-29). */
const COUNTED = 0.36;
/** A card held up to be known again, and one with nothing on it to weigh (a plain land). */
const KNOWN = 0.38;
/** The same card held up for the third time in a match, and from then on: a glance says which it is. */
const WELL = 0.3;
/** But no card is up for less, however long their turn has been: 0.2 s is a flicker, and one did not know what it had been (a filmer, 2026-12-29). */
const SEEN = 0.24;
/** The card that ends the match is held up as long as any other, however well it is known: Forced Sale had 0.2 s, and one did not know what had beaten one (Finance, 2026-12-29). */
const DECIDES = 0.7;
/** One that a beat turns up is seen to turn, so much for each of its `lasts`. */
const TURNED = 0.44;
const GLANCE = 0.25;
/** What is used is seen to do it by itself. */
const ACTS = 0.1;
/** What only goes on with the step before it (they are asked something by their own card, and answer): one movement with it, and faster. */
const ANSWERS = /^(pick|choose|part|stop)$/;
const GOES_ON = 0.7;
/** The same thing used or played for the second time in a match, and from the third on: you know what it does. */
const USED = [1, 0.75, 0.5];

/** To read a card of theirs that the person sees for the first time in this match, and has not met in three matches before (`Listener.knows`), whatever it does: so long as it stands still. About four words a second, at the common pace 1.2 s at the least
 * and two and a half at the most. Fifty words had got what seven get (twelve filmers in six games); at four seconds a card stood there like a pause; and with 1.2 s, its way there included, sixteen
 * words went by unread (Depths, Finance; all 2026-12-29). One without words is only seen, and one that is known stands for `LEAST`, at its first coming in a match. Who is done presses "Next" or the card, and who wants longer lays the pointer or a finger on it. */
const LEAST = 0.93;
const reading = (words: number): number => Math.max(LEAST, Math.min(1.9, 0.19 * words));
/** On its way up a card cannot be read: so long is that (`WAY_MS` in kit/Over.tsx). */
const COMES = 0.28;
/** One that falls on the person stands for so much at the least, however many new ones there were. */
const LEAST_ON_YOU = 1.35;
const GLANCED = 0.5; // one with nothing on it to read, its way there included
/** All that a turn of theirs is made longer by for new cards, over what each had at the least: two seconds. The second long one of a turn is up for less: with
 * four new ones it had been nearly five seconds (decided by the coordinator, 2026-12-29: more than two is too long). */
const MORE_A_TURN = 1.55;
/** But a land, or whatever its game says is little (`reads`), is up for no longer than this, unless it falls on the person: one with four lines stood there for three seconds (Magic, 2026-12-29). */
const LITTLE = 0.9;

/** The nth of the same kind in a row. */
const again = (nth: number): number => Math.max(0.5, 0.82 ** nth);
/** After so much of a turn the rest goes faster, what falls on you and what is to be read less so. */
const LONG = [2, 3];
const tempo = (waited: number, falls: Falls): number => (
  falls === OnYou ? Math.max(0.62, 1 - 0.055 * Math.max(0, waited - LONG[1])) : Math.max(0.45, 1 - 0.13 * Math.max(0, waited - LONG[0])));

type Side = 'you' | 'foe';
/** Whose each card on the board is: as the card says (one that stands before your door may be theirs), else by where it stands. */
function sides(board: Board, zones: Map<string, string>): (id: string) => Side | null {
  const one = (v: unknown): v is Side => v === 'you' || v === 'foe';
  return (id) => {
    const card = board.cards[id];
    return [card?.owner, card?.side].find(one) ?? zones.get(id)?.split('.').find(one) ?? null;
  };
}

const less = (was: Record<string, unknown> | undefined, is: Record<string, unknown> | undefined): boolean => !!was && !!is
  && Object.keys(is).some((key) => {
    const more = Number(is[key]) - Number(was[key]);
    return key === 'damage' ? more > 0 : (LIFE.test(key) || ARMOUR.test(key)) && more < 0;
  });
const costsLife = (was: Board, is: Board): boolean => less(was.you, is.you) || less(was.foe, is.foe);
const same = (a: unknown, b: unknown): boolean => a === b || JSON.stringify(a) === JSON.stringify(b);

/** What the way from one board to the next is to the person. `at`: what it is aimed at, or says it is about. */
export function fallsOn(was: Board, is: Board, at: readonly string[] = [], dies?: GameModule['dies']): Falls {
  const zones = zonesOf(was);
  const side = sides(was, zones);
  if (at.some((id) => id === 'you' || (side(id) === 'you' && !UNSEEN.test(zones.get(id) ?? '')))) return OnYou;
  let falls = at.length ? OnThem : Unseen;
  if (was === is) return falls;
  if (less(was.you, is.you) || Object.keys(is.cards).some((id) => side(id) === 'you' && less(was.cards[id], is.cards[id]))) return OnYou;
  for (const [id, fate] of fatesOf(was, is, dies)) {
    const seen = (zone: string | null) => zone !== null && !UNSEEN.test(zone);
    if (side(id) === 'you' && fate.from !== null && (seen(fate.from) || seen(fate.to))) return OnYou; // it dies, or is taken away
    if (seen(fate.from) || seen(fate.to)) falls = OnThem;
  }
  if (falls === OnThem || less(was.foe, is.foe)) return OnThem;
  return same(was, is) ? Unseen : Aside;
}

/** Whether something fell on the way from one board to the next: it died, or was taken off the table alive, back to a hand or a deck. */
function falls(was: Board, is: Board, dies: Dies = diesByDefault): boolean {
  if (was === is) return false;
  for (const [id, { kind, from, to }] of fatesOf(was, is, dies)) {
    if (kind === 'dies') return true;
    const card = was.cards[id];
    if (from !== null && (to === null || UNSEEN.test(to)) && (dies(from, 'graveyard', card) || dies(from, 'discard', card))) return true;
  }
  return false;
}

/** Whatever a beat names besides who does it. */
const named = (beat: Beat): string[] => Object.entries(beat).flatMap(([key, value]) => (
  /^(source|by|set|says|kind|what|is|sound|words|shows|name)$/.test(key) ? [] : typeof value === 'string' ? [value]
    : Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []));

/** A step as it is told: its beats, the cards it holds up, and how long each part of it takes. */
export interface Telling<B extends Board = Board> {
  inside: Played<B>[];
  /** The card held up for the step, and what each beat turns up. */
  own: Held | null;
  turned: (Held | null)[];
  /** The board is looked at as it stands; the step is announced; each of its beats. */
  before: number;
  stands: number;
  beats: number[];
  /** How long something that fell, or came, is still at it once the step has been told. */
  still: number;
  /** So much of it is only there for a card to be read. The rest of the turn is not hurried for it (`Listener.waited`). */
  read: number;
  /** What of `MORE_A_TURN` it has used. */
  more: number;
}

export interface Listener {
  /** Whether a step is somebody else's, to be told; the person's own shows at once. */
  others: (step: Step | undefined) => boolean;
  /** Whether the person has met this card in so many matches that they know what it says (`knowsCard`). Default: no. */
  knows?: (name: string, text: string) => boolean;
  /** How long the person has waited since they last did something, without what they read meanwhile. */
  waited: number;
  /** `more` of all they have done since then. */
  more?: number;
  /** `still` of the step before, as it was told. */
  still?: number;
  /** What the times are parts of, ms. */
  pace?: number;
}

/** What is printed on a card; what the game adds about how it stands now is not it. */
export const printed = (game: Pick<GameModule, 'about'>, id: string, board: Board): string => {
  const card = board.cards[id];
  return typeof card?.text === 'string' && card.text ? card.text : (card && aboutOf(game, card, id, board).text) ?? '';
};

const wordsIn = (text: string): number => text.split(/\s+/).length;
/** Only a part of what is printed on it is told under it (what its fire does, as it burns): the card itself is still to be read. */
export const inPart = (game: Pick<GameModule, 'about'>, id: string, board: Board): boolean => {
  const card = board.cards[id], told = card && aboutOf(game, card, id, board).announced;
  return typeof told === 'string' && wordsIn(told) < wordsIn(printed(game, id, board)); // not by length: a card of theirs says "your" where "their" is printed
};

const held = new WeakMap<Step, string[]>();
/** What a step held up, its beats' cards too: their names, and with each the part of its words that was told, where that was not all. */
function heldIn(step: Step, before: Board, game: Pick<GameModule, 'about'>): string[] {
  const had = held.get(step);
  if (had) return had;
  const all = [cardOf(step, before), ...step.beats.map(cardIn)].flatMap((id) => (id === null ? [] : readAs(game, id, id in step.board.cards ? step.board : before)));
  held.set(step, all);
  return all;
}
/** The card that was held up last, by their steps before this one, with none of yours between: it has just come to lie there. */
function lastUp<B extends Board>(steps: readonly Step<B>[], n: number, others: Listener['others']): string | null {
  for (let i = n - 1; i > 0 && others(steps[i]); i--) {
    const before = steps[i - 1].board, id = [cardOf(steps[i], before), ...steps[i].beats.map(cardIn)].filter((c) => c !== null).pop();
    if (id) return id;
  }
  return null;
}
const readAs = (game: Pick<GameModule, 'about'>, id: string, board: Board): string[] => {
  const card = board.cards[id];
  return !card?.name ? [] : [inPart(game, id, board) ? `${card.name}\n${aboutOf(game, card, id, board).announced}` : card.name];
};

export type Reader<B extends Board = Board> = Pick<GameModule<B>, 'beat' | 'about' | 'reads' | 'dies' | 'leaves' | 'goesOn' | 'lands' | 'between' | 'moves' | 'whose' | 'banner' | 'callsFirst'>;

/** Their last deed took something of yours: that is seen before a turn is called. Steps in which nothing can be seen (a fight
 * that nobody begins) may lie between the two. */
function restsIn<B extends Board>(steps: readonly Step<B>[], n: number, game: Reader<B>): number {
  for (let i = n - 1; i > 0 && steps[i].by !== 'you'; i--) {
    const { board, targets, beats } = steps[i];
    if (beats.length) return 0; // they have shown it
    const f = fallsOn(steps[i - 1].board, board, targets, game.dies);
    if (f >= OnThem) return f === OnYou ? LEFT[OnYou] : 0;
  }
  return 0;
}

/** The card with this id; one that acts with a part of itself ("c19:ability") is that card. */
const cardFor = (board: Board, id: string) => board.cards[id] ?? board.cards[id.split(':')[0]];

/** How often the same thing has been used before in this turn: one that lies on the table, by its name (an Ability, a power). */
function usedBefore<B extends Board>(steps: readonly Step<B>[], n: number, others: Listener['others']): number {
  const nameOf = (i: number): string | null => {
    const { source, kind } = steps[i], board = steps[i - 1].board, card = source === null ? undefined : cardFor(board, source);
    return card?.name && USES.test(kind) && !UNSEEN.test(zonesOf(board).get(source!.split(':')[0]) ?? 'hand') ? `${kind} ${card.name}` : null;
  };
  const name = nameOf(n);
  let used = 0;
  for (let i = n - 1; name !== null && i > 0 && (others(steps[i]) || steps[i].by === null); i--) if (nameOf(i) === name) used++;
  return used;
}

/** How often the same side has used or played this card before in the match. */
function metBefore<B extends Board>(steps: readonly Step<B>[], n: number): number {
  const nameOf = (i: number): string | null => {
    const board = steps[i - 1].board, id = cardOf(steps[i], board), card = id === null ? undefined : cardFor(steps[i].board, id) ?? cardFor(board, id);
    return card?.name ? `${steps[i].kind} ${card.name}` : null;
  };
  const name = nameOf(n);
  let met = 0;
  for (let i = n - 1; name && i > 0; i--) if (steps[i].by === steps[n].by && nameOf(i) === name) met++;
  return met;
}

/** What their turn's beginning still has of the table as `steps[n]` begins, the first thing they do in it. */
function goesOver<B extends Board>(steps: readonly Step<B>[], n: number, game: Pick<GameModule<B>, 'whose' | 'callsFirst'>): number {
  const whose = (i: number) => turnOf(steps[i].board, game);
  let i = n - 1;
  while (i > 0 && whose(i) === 'foe' && whose(i - 1) === 'foe' && steps[i].source === null && !steps[i].targets.length && !steps[i].beats.length) i--;
  if (i === 0 && whose(0) === 'foe' && game.callsFirst) return GOES_OVER[0];
  if (i < 1 || whose(i) !== 'foe' || whose(i - 1) !== 'you') return 0;
  let known = 0;
  for (let k = i - 1; k > 0; k--) if (whose(k) === 'foe' && whose(k - 1) === 'you') known++;
  return GOES_OVER[Math.min(known, GOES_OVER.length - 1)];
}

/** Whether your turn comes with this step, from theirs: it is called out before its board is shown, for so much of the pace. A last deed of theirs that ends their turn is seen first;
 * that they end it, and nothing comes of that but your card, is no deed: the card and the lit button stood there before the sign (Depths, 2026-12-29). Nor is your own last answer in it: the
 * sign came down on the Typhoon that had just been played, and two seconds later the table was yours (Yu-Gi-Oh!, 2026-12-29). Such a one is called as the turn goes over within it (`TurnCalls`). */
export function comesToYou<B extends Board>(steps: readonly Step<B>[], n: number, game: Pick<GameModule<B>, 'whose' | 'banner'>): number {
  const whose = (i: number) => (steps[i] ? turnOf(steps[i].board, game) : null), passes = (i: number) => whose(i) === 'you' && whose(i - 1) === 'foe';
  const calm = () => steps[n].beats.every((b) => /^(draw|charge|turn_begins)$/.test(b.kind ?? (b as { what?: string }).what ?? '')), only = steps[n]?.kind === 'turn' || (steps[n]?.by === 'foe' ? steps[n].kind === 'end' && calm() : calm());
  if (!passes(n) || !only || game.banner?.(steps[n].board) === null) return 0;
  let known = 0;
  for (let k = n - 1; k > 0; k--) if (passes(k)) known++;
  return SIGN_FIRST[Math.min(known, SIGN_FIRST.length - 1)];
}

/** How long what `steps[n]` brought, or what fell in it (`still`, as it was told), is at it before anything else begins. The first of them found nothing before it. */
export const atIt = <B extends Board>(steps: readonly Step<B>[], n: number, game: Pick<GameModule<B>, 'leaves'>, still = 0): number => (
  Math.max(still, game.leaves ? game.leaves(steps[n], (steps[n - 1] ?? steps[n]).board, steps[n + 1]) : becomes((steps[n - 1] ?? steps[n]).board, steps[n].board) ? BECOMES : 0));
function becomes(was: Board, is: Board): boolean {
  if (was === is) return false;
  const zones = zonesOf(was), now = zonesOf(is);
  return Object.keys(is.cards).some((id) => {
    const [from, to] = [zones.get(id), now.get(id)], [a, b] = [was.cards[id]?.name, is.cards[id]?.name];
    return !!a && !!b && a !== b && !!from && !!to && !UNSEEN.test(from) && !UNSEEN.test(to);
  });
}

/** How `steps[n]` is told after the one before it. */
export function tellingOf<B extends Board>(steps: readonly Step<B>[], n: number, game: Reader<B>, to: Listener): Telling<B> {
  const step = steps[n], last = steps[n - 1];
  const { others } = to;
  const theirs = others(step);
  const met = metBefore(steps, n), inside = played(step, last.board, game.beat, met);
  const acts = inside.some((b) => b.beat.acts);

  const upSoFar = steps.slice(1, n).flatMap((s, i) => heldIn(s, steps[i].board, game as Reader<Board>)), seen = new Set(upSoFar);
  const words: number[] = [], knows: boolean[] = [];
  const hold = (id: string | null, board: B, reads = true): Held | null => {
    if (id === null) return null;
    const card = step.board.cards[id] ?? board.cards[id], there = id in step.board.cards ? step.board : board;
    const about = card?.name ? aboutOf(game as Reader<Board>, card, id, step.board) : null, as = readAs(game as Reader<Board>, id, there)[0];
    const says = about?.announced ?? about?.text;
    const fresh = reads && !!says && !seen.has(card.name) && !seen.has(as);
    if (as) seen.add(as);
    if (fresh) {
      words.push(about!.announced === null ? 0 : says!.split(/\s+/).length); // null: it lies on the table to be read
      knows.push(!!to.knows?.(card.name, printed(game as Reader<Board>, id, there)));
    }
    return { id, fresh, glance: about?.glance };
  };
  // The game says that it only goes on with the last step (the spell just read happens): done on the spot, whomever it falls on, and its card is not held up again.
  const goes = n > 1 && theirs ? game.goesOn?.(step, last, steps) : undefined, does = goes === true || goes === 'yours' || typeof goes === 'number', mine = !theirs || goes === 'yours';
  const used = theirs ? usedBefore(steps, n, others) : 0, readable = theirs ? game.reads?.(step) : false;
  const id = cardOf(step, last.board), just = theirs ? lastUp(steps, n, others) : null, lies = id !== null && just?.split(':')[0] === id.split(':')[0] && !UNSEEN.test(zonesOf(last.board).get(id.split(':')[0]) ?? 'hand') && readAs(game as Reader<Board>, id, step.board).every((as) => seen.has(as)); // the card they have just played does what it says: the same nine lines came up again for 0.4 s (Yu-Gi-Oh!, 2026-12-29)
  const first = used || readable === null || lies || (does && step.source === last.source) ? null : hold(id, last.board, theirs && readable !== false);
  const own = acts && !first?.fresh ? null : first;
  const name = own && (step.board.cards[own.id] ?? last.board.cards[own.id])?.name, well = upSoFar.filter((n) => n === name).length > 1;
  // What the step before only pointed at (they chose it): it points there still, and that has been seen.
  const newly = (n: number): string[] => {
    const { targets, beats } = steps[n], before = steps[n - 1];
    const aimed = n > 1 && others(before) && !before.beats.length && !beats.length && fallsOn(steps[n - 2].board, before.board, [], game.dies) !== OnYou ? before.targets : [];
    return targets.filter((id) => !aimed.includes(id));
  };
  const points = newly(n);
  const onWith = (n: number) => n > 1 && n < steps.length && others(steps[n])
    && ((game.goesOn?.(steps[n], steps[n - 1], steps) ?? (others(steps[n - 1]) && ANSWERS.test(steps[n].kind))) !== false);
  const goesOn = onWith(n) || (theirs && step.targets.length > 0 && !points.length);
  if (step.placement !== null && step.placement in last.board.cards) points.push(step.placement);
  const swift = mine ? 1 : USED[Math.min(met, USED.length - 1)] * (goesOn ? GOES_ON : 1); // what falls on you keeps its time
  const turned = inside.map((b) => hold(cardIn(b.beat), b.board, !b.beat.glance));

  // The beats. What strikes at you and what comes of it have their time; the third draw does not.
  let run = 0;
  const board = (i: number) => (i < 0 ? last.board : inside[i].board);
  const at = inside.map(({ beat }) => named(beat));
  const on = inside.map((_, i) => fallsOn(board(i - 1), board(i), at[i], game.dies)), f = Math.max(fallsOn(last.board, step.board, points, game.dies), ...on) as Falls;
  const readIn = (nth: number) => {
    const full = !words[nth] ? GLANCED : COMES + (knows[nth] && f !== OnYou ? LEAST : reading(words[nth]));
    return readable === 'little' && f !== OnYou ? Math.min(LITTLE, full) : Math.min(full, Math.max(COMES + (f === OnYou ? LEAST_ON_YOU : LEAST), LEAST + MORE_A_TURN - (to.more ?? 0)));
  }, upTo = (card: Held) => (card.fresh ? readIn(first?.fresh ? 1 : 0) : KNOWN);
  const reads = words.length ? readIn(0) : 0;
  const beats = inside.map(({ beat }, i) => {
    if (turned[i]) return Math.max(upTo(turned[i]!), TURNED * (beat.lasts ?? 0)); // known or not, it is first to be turned up
    run = i && inside[i - 1].beat.kind === beat.kind ? run + 1 : 0;
    const shows = (beat.lasts ?? 1) > 1 && on[i] !== OnYou && !at[i].some((id) => id in last.board.cards), f = shows ? OnThem : on[i]; // this beat's own
    // The blow is on its way: what comes of it has the time.
    const leads = f === OnYou && on[i + 1] === OnYou && fallsOn(board(i - 1), board(i), [], game.dies) !== OnYou;
    const eye = i ? at[i - 1] : goes === 'yours' ? [last.source, ...last.targets] : [], there = !turned[i - 1] && at[i].some((id) => eye.includes(id)); // the eye is on it already
    const next = LUNGES.test(beat.kind) ? Math.max(BLOWS[1], BLOWS[0] ** run) : again(run);
    const all = BEAT[mine && f !== Aside ? OnYou : leads ? OnThem : f] * (beat.lasts ?? 1) * next * (there && (beat.lasts ?? 1) <= 1 ? THERE : 1) * tempo(to.waited, f) * (f === OnYou ? 1 : swift);
    return leads ? Math.max(all, Math.min(FLIES, BEAT[OnThem] * (beat.lasts ?? 1))) : shows ? Math.max(all, SHOWS) : all;
  });
  const { pace = PACE_MS } = to, lands = (of: Beat | Step<B>, has: number) => (landsAt(game as Reader<Board>, of, has * pace) ?? 0) / pace;
  // Who fell in one blow is down before the next begins.
  let fell = 0;
  inside.forEach(({ beat }, i) => {
    if (i + 1 < inside.length && LUNGES.test(inside[i + 1].beat.kind) && falls(board(i - 1), board(i), game.dies)) beats[i] = Math.max(beats[i], lands(beat, beats[i]) + DOWN * again(fell++));
  });
  const over = turnOf(last.board, game) !== turnOf(step.board, game);
  if (over && inside.length) {
    const cost = inside.reduce((i, _, k) => (costsLife(board(k - 1), board(k)) ? k : i), -1);
    if (cost >= 0) beats[beats.length - 1] += Math.max(0, COUNTED + lands(inside[cost].beat, beats[cost]) - beats.slice(cost).reduce((sum, b) => sum + b, 0));
  }
  const counts = n > 1 && over && costsLife(steps[n - 2].board, last.board) ? COUNTED : 0;
  const all = beats.reduce((sum, b) => sum + b, 0);
  // What of it is still falling when it has been told: that long after its blow has landed. What fell or came before it may take longer.
  let left = all, down = -Infinity;
  inside.forEach(({ beat }, i) => {
    if (falls(board(i - 1), board(i), game.dies)) down = DOWN + lands(beat, beats[i]) - left;
    left -= beats[i];
  });
  if (falls(board(inside.length - 1), step.board, game.dies)) down = DOWN + (inside.length ? 0 : lands(step, SWINGS));
  const still = atIt(steps, n - 1, game, to.still);
  const told = (before: number, stands: number): Telling<B> => ({
    inside, own, turned, before, stands, beats, still: Math.max(0, down, still - before - stands - all),
    read: (own?.fresh ? Math.max(0, stands - KNOWN) : 0) + beats.reduce((sum, b, i) => sum + (turned[i]?.fresh ? Math.max(0, b - KNOWN) : 0), 0),
    more: words.reduce((sum, _, i) => sum + Math.max(0, readIn(i) - LEAST), 0),
  });
  // What the step before has left to look at; one with beats has shown it.
  const was = n > 1 && others(last) ? (last.beats.length ? null : fallsOn(steps[n - 2].board, last.board, newly(n - 1), game.dies)) : undefined;
  if (!theirs) { // at once; only a blow of your own waits until what came or fell before it is through
    const signs = comesToYou(steps, n, game);
    return told(step.kind === 'turn' || signs ? Math.max(restsIn(steps, n, game), still, counts) : inside.length ? still : 0, signs || (inside.length && others(last) && game.goesOn?.(step, last, steps) !== true ? LEFT[OnThem] : 0));
  }

  // The step itself.
  let alike = 0;
  while (others(steps[n - 1 - alike]) && steps[n - 1 - alike].kind === step.kind && !own?.fresh) alike++;
  const sooner = again(alike) * tempo(to.waited, f), known = sooner * (goesOn && f !== OnYou ? GOES_ON : 1), faster = sooner * (f === OnYou ? 1 : swift);
  const quiet = !inside.length && !own && f === Unseen;
  // Of what one card does in one movement each thing is seen before the next: who comes stands there, and then does what it says. Several of one kind (they all step in the way) are one.
  const lasts = n > 2 && others(last) && last.kind !== step.kind && !last.beats.length ? game.goesOn?.(last, steps[n - 2], steps) : undefined, chained = (lasts === true || lasts === 'yours') && was ? LEFT[was] * RESTS : 0;
  const bare = !inside.length && step.source === null && step.placement === null && !step.targets.length;
  // Who steps forward to attack without a word is the first deed of a turn too: he turned round under the sign (Finance, 2026-12-29).
  const before = quiet ? (step.source === null ? 0 : goesOver(steps, n, game)) : Math.max(still, counts, bare ? 0 : goesOver(steps, n, game), step.kind === 'turn' ? restsIn(steps, n, game) : 0, does || (goesOn && f !== OnYou) ? chained : was === undefined ? TURNS : was === null ? AFTER_BEATS * (f === OnYou ? 1 : Math.min(1, faster * 1.4)) : Math.max(LEFT[was], was !== Unseen && cardOf(last, steps[n - 2].board) !== null && game.reads?.(last) !== false ? DID : 0) * (was === OnYou ? 1 : was === OnThem ? Math.max(RESTS, faster) : faster));
  const decides = steps[n + 1]?.kind === 'over'; // the match ends with it
  const stands = own?.fresh ? reads // what it does begins once it has been read: it flies off to it (Finance: sixteen words for 0.9 s)
    : own ? Math.max(decides ? DECIDES : SEEN, (well ? WELL : own.glance ? GLANCE : KNOWN) * known) // a glance is as short as it gets: not `USED` as well
      : bare || quiet || (does && !points.length) ? 0 : (acts ? ACTS : (goesOn && inside.length ? NOTHING : inside.length ? BEGINS : POINTS)[f]) * faster;
  if (typeof goes === 'number') return { ...told(before, all ? 0 : goes), beats: beats.map((b) => b / all * goes) };
  return told(before, Math.max(stands, comesToYou(steps, n, game)));
}

/** How long the card is up that is held up when `begun` of the beats have begun: its own beat, or all until one takes it down or turns up another. */
export function upFor({ inside, turned, stands, beats }: Pick<Telling, 'inside' | 'turned' | 'stands' | 'beats'>, begun: number): number {
  let up = begun ? beats[begun - 1] : stands;
  for (let i = begun; !turned[begun - 1] && i < beats.length && !turned[i] && !inside[i].beat.down; i++) up += beats[i];
  return up;
}
