/**
 * From the list of legal moves to what a hand may do: pure, so that it can be tested without a page.
 *
 * A move is made by picking up its source and answering its questions in order: its place, then each target, then its
 * mode or number. A spot is one place such an answer can be given: "thing:<id>", "place:<name>", or "table", the board at
 * large, for a move that asks nothing. Nothing here makes up a move: every answer leads to one from the list.
 */
import type { Move } from '../types';

export type Spot = string;
export const TABLE: Spot = 'table';
export const thing = (id: string): Spot => `thing:${id}`;
export const place = (name: string): Spot => `place:${name}`;

/** What is held: a source, or null for moves that start nowhere (a claim, a target asked for), and the answers so far. */
export interface Hold {
  source: string | null;
  picked: readonly Spot[];
  /** One of its uses was pressed. From then on it is aimed at as every other thing is. */
  pressed?: boolean;
}

/** A way to use a card that is named beside it ("use:0"), and no place where it would stand. */
export const isUse = (spot: Spot): boolean => spot.startsWith('place:use:');

/** What a thing is taken up for. One that can do nothing but one aimed use (a ninja, once nobody has blocked) is held for
 * that at once, so that what it is let go on is its answer. */
export function takenUp(moves: readonly Move[], source: string): Hold {
  const own = moves.filter((m) => can(m) && m.source === source);
  const use = own[0]?.placement ? place(own[0].placement) : null;
  return { source, picked: use && isUse(use) && own.every((m) => m.placement === own[0].placement && m.targets.length > 0) ? [use] : [] };
}

export const can = (m: Move): boolean => m.why_not === null;

/** A question a card answers by going somewhere itself: "Which of them do you burn?", "Who comes to the front?" */
const ANSWERS = /^(pick|choose|open|promote|drop)$/;
/** The cards that answer what is asked, each with its move. They are pointed out like a target, or dragged to where they go.
 * One that can answer in several ways is taken up, for its place is asked next; so is every card that is played. */
function answering(moves: readonly Move[]): Map<string, Move> {
  const own = new Map<string, Move[]>();
  for (const m of moves) if (m.source !== null && can(m)) own.set(m.source, [...(own.get(m.source) ?? []), m]);
  return new Map([...own].flatMap(([id, [m, ...more]]): [string, Move][] => (ANSWERS.test(m.kind) && !more.length && !m.targets.length ? [[id, m]] : [])));
}

/** Placements that stand nowhere on the board ("face down", a colour of mana): no spot, but one of the ways to choose from. */
export type Nowhere = ReadonlySet<string>;
export const NONE: Nowhere = new Set();

/** The spots a move is answered at, in order. */
export function spotsOf(m: Move, nowhere = NONE): Spot[] {
  return [...(m.placement !== null && !nowhere.has(m.placement) ? [place(m.placement)] : []), ...m.targets.map(thing)];
}

/** Your moves, with those for two targets once more the other way round: whoever holds the card may show either of the two first, and it is the same
 * move. Not where the list has the same two both ways: there the first gets something else than the second. */
export function eitherFirst(moves: Move[]): Move[] {
  const two = (m: Move, targets = m.targets) => JSON.stringify([m.source, m.kind, m.placement, m.modes, m.x, targets]);
  const way = (m: Move) => JSON.stringify([m.source, m.kind, m.placement, m.modes, m.x]);
  const there = new Set(moves.map((m) => two(m))), turned = (m: Move) => [...m.targets].reverse();
  const strict = new Set(moves.filter((m) => m.targets.length === 2 && there.has(two(m, turned(m)))).map(way));
  return moves.flatMap((m) => (m.source !== null && m.targets.length === 2 && !strict.has(way(m)) ? [m, { ...m, targets: turned(m) }] : [m]));
}

export interface Question {
  /** Where the next answer can be given, and the moves each leaves. */
  spots: Map<Spot, Move[]>;
  /** Moves that are whole with the answers given. Beside open spots they are the way to stop there ("up to two targets");
   * more than one differ by mode or number and are to be chosen from. */
  whole: Move[];
  /** What the held thing can do to itself. A click on what is held puts it back and never spends it, so these are buttons with words. */
  itself: Move[];
}

/** The moves still open to a hold. */
export function openTo(moves: readonly Move[], hold: Hold, nowhere = NONE): Move[] {
  return moves.filter((m) => {
    if (!can(m) || m.source !== hold.source) return false;
    const spots = spotsOf(m, nowhere);
    return hold.picked.every((p, i) => spots[i] === p);
  });
}

export function question(moves: readonly Move[], hold: Hold, nowhere = NONE): Question {
  const spots = new Map<Spot, Move[]>();
  const whole: Move[] = [], itself: Move[] = [];
  const add = (spot: Spot, m: Move) => spots.set(spot, [...(spots.get(spot) ?? []), m]);
  for (const m of openTo(moves, hold, nowhere)) {
    const [next, ...more] = spotsOf(m, nowhere).slice(hold.picked.length);
    if (next === undefined) whole.push(m);
    else if (hold.source !== null && next === thing(hold.source) && !more.length && !hold.pressed) itself.push(m);
    else add(next, m);
  }
  if (hold.source === null && !hold.picked.length) for (const [id, m] of answering(moves)) add(thing(id), m);
  // Where nothing has to be hit, letting go on the open board does what needs no place; or goes to the only place there is.
  // A thing that would take the card for a use of its own (`game.moves` gives it once more) does not close the board to it (2026-12-28: with The Broken Auction
  // on the table every card of the hand had to be played by a button).
  const lent = (m: Move) => moves.some((o) => o.id === m.id && o.source !== m.source), things = hasThings({ spots: new Map([...spots].filter(([, by]) => !whole.length || !by.every(lent))) });
  if (whole.length && !things && hold.source !== null) spots.set(TABLE, whole);
  else if (!whole.length && spots.size === 1 && !things) spots.set(TABLE, [...spots.values()][0]);
  return { spots, whole, itself };
}

/** Questions that a card of one's own asks. */
const ASKED = /^(choice|target)$/;
/** The one answer on the board to such a question, where all else there is lets it be. */
export function yesOf(moves: readonly Move[], ask: string | null, pass: Move | undefined): Move | undefined {
  if (ask === null || !ASKED.test(ask) || !pass || !can(pass)) return undefined;
  const own = moves.filter((m) => can(m) && m !== pass);
  return own.length === 1 && (own[0].source !== null || own[0].targets.length > 0) ? own[0] : undefined;
}

/** What the button says that gives an answer, where the game has no word for it: the move's own label, but for one that is only the name of what it means. That
 * stands there already, and "Red Sky Dragon (7/7)" on a button does not say what the button does (Nine Fires on a phone, 2026-12-29). */
export const answerOf = (move: Move, nameOf: (id: string) => string | undefined): string => (
  [move.source, ...move.targets].some((id) => { const name = id === null ? undefined : nameOf(id); return !!name && (move.label === name || move.label.startsWith(`${name} (`)); }) ? 'Choose' : move.label);

/** What the big button says that makes the move a finger's first touch has shown, by its kind. One that is not here is made by a second touch. */
const DOES: Readonly<Record<string, string>> = {
  play: 'Play', cast: 'Cast', land: 'Play', summon: 'Summon', call: 'Summon', set: 'Set', attack: 'Attack', strike: 'Strike', hit: 'Strike', fire: 'Fire', burn: 'Burn', launch: 'Launch',
  weld: 'Weld', yard: 'Weld', build: 'Build', block: 'Block', energy: 'Attach', evolve: 'Evolve', craft: 'Craft', mine: 'Mine', work: 'Mine', use: 'Use', act: 'Use', ability: 'Use', power: 'Use', retreat: 'Retreat',
};
export const doesOf = (move: Move): string | undefined => (move.source === null ? undefined : DOES[move.kind]);

/** Decisions that a move of the other side waits for. */
const WAITS = /^(respond|block)$/;
/** Whether what is taken up now answers a move of theirs that waits, and could be let be. */
export const replying = (ask: string | null, theirs: boolean, pass: Move | undefined): boolean => theirs && ask !== null && WAITS.test(ask) && pass !== undefined;

/** The only thing that what is held can do, where it is not to be aimed: a trap that asks for no target. */
export function loneOf(moves: readonly Move[], hold: Hold, nowhere = NONE): Move | null {
  const own = openTo(moves, hold, nowhere);
  return own.length === 1 && !own[0].targets.length ? own[0] : null;
}

/** The move that is made by stopping at the targets chosen so far, where the card would take one more. */
export const stopOf = (hold: Hold | null, asked: Question): Move | null =>
  hold?.picked.length && asked.whole.length === 1 && !asked.spots.has(TABLE) ? asked.whole[0] : null;

/** Whether the next answer is a thing on the board, not a place for it. */
export const hasThings = (q: Pick<Question, 'spots'>): boolean => [...q.spots.keys()].some((s) => s.startsWith('thing:'));

export type Answer =
  /** One move is meant. */
  | { kind: 'move'; move: Move }
  /** The same place and targets, several ways: choose one. */
  | { kind: 'ways'; moves: Move[] }
  /** Another question follows. */
  | { kind: 'more'; hold: Hold };

/** What giving the next answer at `spot` comes to, or null when the spot is no answer. `sole`: the only move that is left then is meant,
 * without asking for the rest of it (`game.sole`). */
export function answer(moves: readonly Move[], hold: Hold, spot: Spot, nowhere = NONE, sole?: (move: Move) => boolean): Answer | null {
  const asked = question(moves, hold, nowhere);
  const left = asked.spots.get(spot);
  if (!left) return null;
  if (left === asked.whole) return left.length === 1 ? { kind: 'move', move: left[0] } : { kind: 'ways', moves: left };
  const meant = spot === TABLE ? [...asked.spots.keys()][0] : spot;
  const next: Hold = { source: hold.source, picked: [...hold.picked, meant], pressed: hold.pressed || (hold.source !== null && isUse(meant)) };
  const after = question(moves, next, nowhere);
  const more = after.itself.length > 0 || [...after.spots.keys()].some((s) => s !== TABLE);
  if (more) return left.length === 1 && sole?.(left[0]) ? { kind: 'move', move: left[0] } : { kind: 'more', hold: next };
  return left.length === 1 ? { kind: 'move', move: left[0] } : { kind: 'ways', moves: left };
}

/** So many are looked at before one of them is pointed at. */
const FEW = 6;
/** The moves that the next answer makes, where they are few: each of them may be looked at as soon as the thing is held. */
export function nearOf(moves: readonly Move[], hold: Hold, asked: Question, nowhere = NONE, sole?: (move: Move) => boolean): Move[] {
  if (asked.spots.size > FEW + 1) return []; // the open board stands for one of them
  const made = [...asked.spots.keys()].map((spot) => answer(moves, hold, spot, nowhere, sole)).flatMap((a) => (a?.kind === 'move' ? [a.move] : []));
  const each = [...new Set(made)];
  return each.length > FEW ? [] : each;
}

/**
 * What to ask of one who holds a thing with uses that cannot be aimed. `aimless`: and nothing else is open to it. A card of
 * the hand with one such use goes to the table for it; a thing that lies there already has it listed, even when it is the only one.
 */
export function waysOf(moves: readonly Move[], hold: Hold, asked: Question, inHand = true): { ways: Move[]; aimless: boolean } | null {
  const { spots, whole, itself } = asked;
  if (hold.source === null || !(whole.length + itself.length)) return null;
  const board = spots.get(TABLE) === whole; // the open board does it
  const aimless = board ? spots.size === 1 : !spots.size;
  if (hold.picked.length) {
    const ways = [...(!board && whole.length > 1 ? whole : []), ...itself];
    return ways.length ? { ways, aimless } : null;
  }
  const off = moves.filter((m) => m.source === hold.source && !can(m) && !m.targets.length && !whole.some((o) => o.label === m.label));
  if (inHand && board && whole.length + (aimless ? off.length : 0) === 1) return null;
  return { ways: [...whole, ...itself, ...off], aimless };
}

/** A move that only marks a card and can be made the other way again: a click makes it at once. Every other needs a second act. */
export const marksOnly = (m: Move): boolean => /^(toss|mark|stop)$/.test(m.kind);

/** What a click on a thing does at once: tap it for mana, when that is all it can do. Undo takes it back, and nothing is spent. */
export function tapOf(moves: readonly Move[], id: string): Move | null {
  const own = moves.filter((m) => m.source === id && can(m));
  return own.length === 1 && own[0].kind === 'mana' ? own[0] : null;
}

/** Whether a press takes it up: it has a move, and not only one that a pull finds (`Move.pulled`). */
export const takesUp = (moves: readonly Move[], id: string): boolean => moves.some((m) => m.source === id && can(m) && !m.pulled);

/** What a thing on the board can be to the hand now. */
export type Standing = 'use' | 'spot' | 'held' | 'no' | null;

export function standingOf(moves: readonly Move[], hold: Hold | null, id: string, asked = question(moves, hold ?? { source: null, picked: [] })): Standing {
  if (asked.spots.has(thing(id))) return 'spot';
  if (hold?.source === id) return 'held';
  if (hold) return null;
  if (takesUp(moves, id)) return 'use';
  const own = moves.filter((m) => m.source === id && !m.pulled);
  return own.length ? 'no' : null;
}

const eachWay = (own: readonly Move[]): string => [...new Set(own.map((m) => `${m.label}: ${m.why_not!}`))].join('\n');
/** Why this thing cannot be used, when it has moves and none can be made: if they differ, what `say` makes of them, by default each of them. */
export function refusalOf(moves: readonly Move[], id: string, say = eachWay): string | null {
  const own = moves.filter((m) => m.source === id);
  if (!own.length || own.some(can)) return null;
  const whys = new Set(own.map((m) => m.why_not));
  return whys.size === 1 ? own[0].why_not : say(own);
}

/** Why what is held cannot go to this thing or place, where the game says so: "A Taunt stands in the way". */
export function refusedAt(moves: readonly Move[], hold: Hold, spot: Spot): string | null {
  const at = [...hold.picked, spot];
  return moves.find((m) => !can(m) && m.source === hold.source && spotsOf(m).join() === at.join())?.why_not ?? null;
}

/** Why a card cannot be played itself, where all that would still take it is something else on the table (`game.moves` gives that move to the card once more):
 * Archive Sprint, which The Broken Auction would have bought, was told to choose what it goes for, and nothing said that the deck was too small for it (SCP, 2026-12-29). */
export function ownRefusal(moves: readonly Move[], hold: Hold): string | null {
  const open = openTo(moves, hold);
  if (hold.source === null || hold.picked.length || !open.length || !open.every((m) => moves.some((o) => o.id === m.id && o.source !== m.source))) return null;
  return moves.find((m) => m.source === hold.source && !can(m) && spotsOf(m).length === 0)?.why_not ?? null;
}

/** The spots it is refused at so, each with the move that says why. */
export const refusedSpots = (moves: readonly Move[], { source, picked }: Hold): ReadonlyMap<Spot, readonly Move[]> => new Map(
  picked.length ? [] : moves.filter((m) => !can(m) && m.source === source && spotsOf(m).length === 1).map((m): [Spot, Move[]] => [spotsOf(m)[0], [m]]));

/** Moves that stand on no thing or place: end the turn, pass, yes and no. */
export function bare(moves: readonly Move[]): Move[] {
  return moves.filter((m) => m.source === null && spotsOf(m).length === 0);
}

const ENDS = new Set(['end_turn', 'end', 'pass', 'done']);
/** A move that only lets something happen, or ends something, begins at no thing, whatever the rules say it is about: their creature whose
 * ability waited glowed as if it could be used, and pulled a finger's breadth it answered "Let it happen" (Magic on a phone, 2026-12-24). */
export const beginsNowhere = (m: Move): Move => (ENDS.has(m.kind) && m.source !== null && spotsOf(m).length === 0 ? { ...m, source: null } : m);
/** The big button's move: the one that ends the turn, or the only bare one there is ("Let it hit"). */
export function endMoveOf(moves: readonly Move[]): Move | undefined {
  const own = bare(moves);
  const open = own.filter(can);
  return open.find((m) => ENDS.has(m.kind)) ?? (open.length === 1 ? open[0] : undefined) ?? own.find((m) => ENDS.has(m.kind));
}
export const endWordOf = (move: Move): string => (/^end/.test(move.kind) ? 'End turn' : move.label);

/** The moves that nothing on the board leads to, given what stands on it: the frame offers them itself. (One whose source
 * stands and whose place does not is offered as a way to use the source; one whose first answer stands is asked for the next in a row of cards.) */
export function outOfReach(moves: readonly Move[], stands: (key: string) => boolean): Move[] {
  return moves.filter((m) => {
    if (!can(m) || stands(`move:${m.id}`)) return false;
    if (m.source !== null && !stands(thing(m.source))) return true;
    const spots = spotsOf(m);
    if (m.source === null) return !spots.length || !spots.every(stands);
    return !m.targets.map(thing).every(stands) && !(spots.length > 1 && stands(spots[0]));
  });
}
