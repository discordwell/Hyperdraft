/**
 * The first lesson of a game: a few small steps on its real board, in a real match that is dealt from a fixed seed. Whoever follows it
 * has played the first turns of that match and simply goes on. `games/<id>/lesson.json` holds one, `tests/table/test_lessons.py` plays
 * each on the real rules, and `lesson_play.py` beside it finds another deal when a deck or a rule has changed.
 *
 * Nothing here is kept: where the lesson stands is read off the steps of the match, so Undo takes it back a step and a page loaded
 * again goes on with it.
 */
import { playOf } from '../routes';
import { bring } from './ahead';
import { table as server } from './api';
import { can, endMoveOf } from './kit/acting';
import { standing } from './Log';
import { beginLesson } from './memory';
import type { Dealt } from './opening';
import type { Board, Move, Page, Step, Who } from './types';

/**
 * What is to be done, or was: a pattern over moves and over the steps they become. What it leaves out may be anything.
 * `card`: whose move it is; `at`: what it goes to. Either is a card's name or a path of the board whose cards are meant ("you.front");
 * `card` can also be "it", the card the step before was done with, and `at` a place as the game's moves call it, or the beginning of one ("depth_*").
 */
export interface Act {
  kind?: string | readonly string[];
  card?: string | readonly string[];
  at?: string | readonly string[];
  /** "you", if not said, or "foe": a step may also end with something the other side does. */
  by?: string;
  /** What came of it, by the rules' own account of the step ("lie"). Of a move that is still to be made nobody knows, so it is meant all the same. */
  came?: string;
}
export interface Told {
  /** One sentence, at most sixteen words. "{card}" in it is the name of the card it is said of: then only that one is meant. A path of the
   *  board in braces ("{you.tonight.where}") is what stands there: a word, or a card's name. */
  say: string;
  do: Act;
  /** Said only while it is true: paths of the board, each with what has to stand there (of a number: that many or more; 0: none). */
  if?: Readonly<Partial<Record<string, string | number | boolean | null>>>;
  /** Said only while this can be done too, though it is not what the line asks for: a spell that is worth keeping. */
  beside?: Act;
}
export interface LessonStep extends Told {
  /** What does as well, though nothing points to it. */
  or?: readonly Act[];
  /** What to try first where it cannot be done yet. */
  else?: readonly Told[];
  /** In so many of your turns you may do other things before the lesson leaves you alone, if more than `LETS`: for a step that has to wait for the match to get there. */
  lets?: number;
}
export interface Lesson {
  /** Of the match. */
  seed: number;
  /** Yours and theirs, if other decks than those of the game's first match make it shorter and clearer. */
  decks?: Readonly<Record<Who, string>>;
  /** Made for the person before the board is shown: an opening hand that is kept. */
  before?: readonly Act[];
  steps: readonly LessonStep[];
  /** What to try, at any step, where neither it nor its own `else` can be done. */
  else?: readonly Told[];
  /** Said when nothing of it can be done this turn; the button that ends the turn is pointed out. */
  later: string;
  /** The last word, once it is over (`OVER`, if none is given): it stands until your turn ends. */
  last?: string;
}

/** In so many of your turns you may do other things than the step says: after that you are playing your own match, and nobody goes on talking. */
const LETS = 2;
/** Over a question that the lesson has no line for. */
export const ASKED = 'Answer this as you like.';
/** It went away in the middle of a turn without a word, a step still open, and the board grew: had one done something wrong? (Nine Fires, 2026-12-29) */
export const OVER = 'From here on the match is yours.';
/** While they play: a line of your turn over theirs is not true (Clankers, Finance: "end your turn" stood over their attack, 2026-12-24). */
export const THEIRS = 'Now it is their turn.';

const listed = (one: string | readonly string[]): readonly string[] => (typeof one === 'string' ? [one] : one);

const at = (board: Board, path: string) => path.split('.').reduce<unknown>((here, key) => (here as Record<string, unknown> | undefined | null)?.[key], board);

const isTrue = (told: Told, board: Board) => Object.entries(told.if ?? {}).every(([path, want]) => {
  const is = at(board, path);
  return typeof want === 'number' ? typeof is === 'number' && (want ? is >= want : is === 0) : is === want;
});

/** The card a move is made with: an attack or an ability of it has an id of its own ("b26:ability"). */
const cardOf = (source: string) => source.split(':')[0];

/** A line with the words that its braces stand for. */
const filled = (say: string, board: Board, card?: string | null) => say.replace(/\{([^}]+)\}/g, (_, path: string) => {
  const is = path === 'card' ? cardOf(String(card)) : String(at(board, path));
  return board.cards[is]?.name ?? is;
});

function isIt(what: string, id: string | null, boards: readonly Board[]): boolean {
  if (id === null) return false;
  return boards.some((board) => {
    if (!/^(you|foe)\./.test(what)) return (board.cards[id] ?? board.cards[cardOf(id)])?.name === what;
    const here = at(board, what);
    return Array.isArray(here) ? here.includes(id) : here === id;
  });
}

/** Whether a move or a step is what `act` asks for. `boards`: those its cards are on; `it`: the card the step before was done with. */
export function meets(act: Act, did: Pick<Move, 'kind' | 'source' | 'targets' | 'placement'> & Partial<Pick<Step, 'beats'>>, boards: readonly Board[], it: string | null = null): boolean {
  if (act.kind !== undefined && !listed(act.kind).includes(did.kind)) return false;
  if (act.came !== undefined && did.beats && !did.beats.some((b) => b.what === act.came)) return false;
  if (act.card !== undefined && !listed(act.card).some((card) => (card === 'it' ? it !== null && did.source === it : isIt(card, did.source, boards)))) return false;
  if (act.at === undefined) return true;
  const spot = did.placement;
  return listed(act.at).some((at) => did.targets.some((t) => isIt(at, t, boards))
    || (spot !== null && (spot === at || (at.endsWith('*') && spot.startsWith(at.slice(0, -1))) || [spot, spot.replace(/^[^_/:]*[_/:]/, '')].some((there) => isIt(at, there, boards)))));
}

export interface Now {
  /** How many of the steps are done. */
  done: number;
  /** It has been followed to its end, or left for a match of one's own. */
  over: boolean;
  say: string;
  /** The moves it means. Empty while it is not your move. */
  moves: readonly Move[];
}

/** Whether a step was what the lesson said, though it did not finish anything: what comes first ("play a land", "end your turn"), or a move that something else came of. */
const heeded = (step: LessonStep, s: Step, boards: readonly Board[], it: string | null) =>
  [...step.do.came ? [step] : [], ...step.else ?? []].some((t) => isTrue(t, boards[0]) && meets({ ...t.do, came: undefined }, s, boards, it));

const ENDS_TURN = /^end/;
/** Where the lesson stands. `steps`: all that has been shown; `moves`: what you can do now. */
export function follow(lesson: Lesson, steps: readonly Step[], moves: readonly Move[], endMove: (moves: Move[]) => Move | undefined = endMoveOf): Now {
  const shown = standing(steps);
  const turns = new Set<number>(); // those of yours you have moved in since the last step was done: not theirs, in which you may answer, nor what was made for you
  let done = 0, it: string | null = null;
  shown.forEach((s, i) => {
    const was = shown[i - 1], step = lesson.steps[done];
    if (!was || !step) return;
    const boards = [was.board, s.board];
    if ([step.do, ...step.or ?? []].some((act) => s.by === (act.by ?? 'you') && meets(act, s, boards, it))) {
      done++;
      it = s.source ?? it;
      turns.clear();
    } else if (s.by === 'you' && was.board.active !== 'foe' && !lesson.before?.some((act) => meets(act, s, boards)) && !heeded(step, s, boards, it)) turns.add(was.board.turn);
  });
  const step = lesson.steps[done];
  if (!step) return { done, over: true, say: lesson.steps[done - 1].say, moves: [] };
  const { board } = shown[shown.length - 1], open = moves.filter(can);
  const told = open.length ? [step, ...step.else ?? [], ...lesson.else ?? []].filter((t) => isTrue(t, board) && (!t.beside || open.some((m) => meets(t.beside!, m, [board]))))
    .map(({ say, do: act }) => {
      const fit = open.filter((m) => meets(act, m, [board], it)), named = say.includes('{card}') ? fit[0]?.source : undefined;
      return { say: filled(say, board, named), moves: named ? fit.filter((m) => m.source === named) : fit };
    }).find((t) => t.moves.length) : undefined;
  const last = open.length && !told ? endMove([...moves]) : undefined;
  const end = last && ENDS_TURN.test(last.kind) ? last : undefined; // not the "Done" of a question that the lesson knows nothing of
  return { done, over: turns.size > (step.lets ?? LETS), say: told?.say ?? (end ? lesson.later : ASKED), moves: told?.moves ?? (end ? [end] : []) };
}

const WAIT_S = 10; // for the other side's part of an opening
const TRIES = 3;

/** Deals the match a lesson is given in and makes the moves that come before it. */
export async function dealLesson(game: string, lesson: Lesson): Promise<Dealt> {
  let page = await server.open({ game, level: 'regular', seed: lesson.seed, deck: lesson.decks?.you, foe_deck: lesson.decks?.foe });
  let { board } = page.steps[page.steps.length - 1];
  const take = (next: Page) => {
    page = next;
    if (next.steps.length) ({ board } = next.steps[next.steps.length - 1]);
  };
  for (const act of lesson.before ?? []) {
    for (let i = 0; i < TRIES && page.turn === 'foe'; i++) take(await server.look(page.id, page.last, WAIT_S));
    const move = page.moves.find((m) => can(m) && meets(act, m, [board]));
    if (move) take(await server.move(page.id, move.id, page.last));
  }
  if (lesson.before?.length) bring(await server.look(page.id, -1)); // the page begins where these moves have led
  return { to: playOf(page.id), enter: () => beginLesson(game, page.id) };
}
