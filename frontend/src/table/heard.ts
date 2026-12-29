/**
 * Which of the frame's voices (`audio/types.ts`) belongs to what has just happened, read off the board, so that a game needs
 * nothing for it. A beat may name its own (`sound`; null for none). Pure: `Sounds.tsx` lets what comes out be heard.
 */
import { changeAt, diesByDefault, fatesOf, zonesOf, type Dies } from './kit/compare';
import { LUNGES, swingOf } from './kit/strike';
import type { Cue } from './audio';
import type { Beat, Board, Step } from './types';

/** What a card or a side has of its life, by the names the games give it; less of it is a hit. `damage` counts the other way. */
export const LIFE = /^(life|health|hull|hp_left|body|workshop|capital|candles)$/;
export const ARMOUR = /^(armou?r|shield)$/;
const HAND = /(^|\.)hand(\.|$)/;
const GUARDS = /^(guard|block)$/;
/** A blow by its name, in games where nothing loses life by it. */
const CLASHES = /^(fight|clash|blow)$/;
const STOPPED = /\b(guard|block|shield|parr|prevent|countered)/i;
/** What a blow fells falls this long after it lands (`kit/strike.ts` says when that is). */
const FALLS = 0.1;
const DRAWN = 0.16;
/** Of a whole life, a blow up to this much is a small one, and from that much a great one (2 and 8 of 30). */
const SMALL = 0.08;
export const GREAT = 0.25;
/** The other side's turn begins this long after what ended yours, as its sign comes up. */
const THEN_THEY = 0.22;

/** As a move begins: your turn is ended, a guard is set, or a card leaves a hand. */
export function heardFirst(step: Step, before: Board): Cue[] {
  const { kind, source, board, by } = step;
  const one = (voice: string | false): Cue[] => (voice ? [{ voice }] : []);
  if (by === null) return [];
  if (/^end/.test(kind) || (/^(pass|done)$/.test(kind) && board.turn !== before.turn)) return one(!(by === 'foe' && board.active === 'you') && 'end'); // that yours begins is heard in the same moment
  if (GUARDS.test(kind)) return one('block');
  if (source === null) return one((changeAt(before, board, `${by}.hand_size`)?.by ?? 0) < 0 && 'play'); // laid face down
  const from = source in before.cards ? zonesOf(before).get(source) : 'hand'; // of theirs, nobody saw it before
  return one(!!from && HAND.test(from) && !HAND.test(zonesOf(board).get(source) ?? '') && 'play');
}

/** What the change from one board to the next sounds like. `beat` made it, or the step's landing did; `begun`: beats of the step were shown before that;
 * `start`: the match's first board, against whose lives a blow is small or great;
 * `lands`: when the blow of this beat or step lands, in seconds, if it is not as the frame strikes. */
export function heardIn(before: Board, after: Board, step: Step, beat: Beat | null, begun: boolean, dies: Dies = diesByDefault, start: Board = before, lands: number | null = null): Cue[] {
  const kinds = beat ? [beat.kind] : begun ? [] : [step.kind, ...step.beats.map(named)];
  const blow = kinds.length ? lands ?? (kinds.some((k) => LUNGES.test(k)) ? swingOf().lands / 1000 : 0) : 0;
  if (beat?.sound !== undefined) return beat.sound ? [{ voice: beat.sound, ...(blow > 0 && { after: blow }) }] : [];
  // Where a beat of its own says who is hurt, the hit is heard there and not twice.
  const clash = kinds.some((k) => CLASHES.test(k)) && !step.beats.some((b) => /^(hurt|hit)$/.test(named(b)));
  let hurt = 0; // the greatest blow that fell, against a whole life; `struck`: on the person
  let struck = 0;
  let healed = false;
  const whole = wholeLife(start, before);
  let stopped = !GUARDS.test(step.kind) && [...kinds, beat?.words ?? ''].some((w) => STOPPED.test(w));
  let armoured = false;
  const pairs = [[before.you, after.you], [before.foe, after.foe], ...Object.keys(after.cards).map((id) => [before.cards[id], after.cards[id]])];
  for (const [i, [was, is]] of pairs.entries()) {
    if (!was) continue;
    const lose = (much: number, key: string) => {
      const part = much / (i < 2 && Number([start.you, start.foe][i][key]) || whole); // a side's against what it began with
      hurt = Math.max(hurt, part);
      if (i === 0) struck = Math.max(struck, part);
    };
    for (const key of Object.keys(is)) {
      const more = Number(is[key]) - Number(was[key]);
      if (!more || Number.isNaN(more)) continue;
      if (LIFE.test(key)) {
        lose(-more, key);
        healed ||= more > 0 && was.name === is.name; // it has not become something else
      } else if (key === 'damage') lose(more, key);
      else if (ARMOUR.test(key)) [stopped, armoured] = [stopped || more < 0, armoured || more > 0];
    }
    stopped ||= shielded(was) && !shielded(is);
  }
  const fates = [...fatesOf(before, after, dies).values()];
  const falls = fates.some((f) => f.kind === 'dies');
  const drawn = fates.some((f) => f.to && HAND.test(f.to) && !(f.from && HAND.test(f.from)))
    || ['you.hand', 'foe.hand', 'you.hand_size', 'foe.hand_size'].some((path) => (changeAt(before, after, path)?.by ?? 0) > 0);

  const hit = hurt > 0 || (!stopped && clash) || (falls && blow > 0);
  const heard: Cue[] = [];
  if (struck > 0) heard.push({ voice: 'hurt', after: blow, gain: struck <= SMALL ? -3 : struck < GREAT ? -1.5 : 0 });
  else if (hit) heard.push({ voice: hurt >= GREAT ? 'slam' : hurt > 0 && hurt <= SMALL ? 'graze' : 'hit', after: blow });
  else if (stopped) heard.push({ voice: 'blocked', after: blow });
  else if (healed) heard.push({ voice: 'heal' });
  if (armoured) heard.push({ voice: 'block' });
  if (falls) heard.push({ voice: 'fall', after: hit ? blow + FALLS : blow });
  if (drawn) heard.push({ voice: 'draw', after: heard.length ? blow + DRAWN : 0 });
  if (before.active === 'you' && after.active === 'foe') heard.push({ voice: 'theirs', after: THEN_THEY });
  return heard;
}

/** What a whole life is for a blow on a thing: a side's at the start, or that of two of the largest things there are. */
export function wholeLife(start: Board, now: Board): number {
  const most = (things: Record<string, unknown>[]): number =>
    Math.max(0, ...things.flatMap((t) => Object.keys(t).filter((key) => LIFE.test(key)).map((key) => Number(t[key]) || 0)));
  return Math.max(most([start.you, start.foe]), 2 * most(Object.values(now.cards))) || 20;
}

/** A beat as the server sent it: some games call its kind something else and give it that name in their module's `beat`. */
const named = (b: Beat): string => String(b.kind ?? b.what ?? b.is ?? '');
const shielded = (card: Record<string, unknown>): boolean => Object.values(card).some((v) => Array.isArray(v) && v.includes('Shield'));
