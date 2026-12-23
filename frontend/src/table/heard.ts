/**
 * Which of the nine sounds belongs to what has just happened, read off the board, so that a game needs nothing for it. A
 * beat may name its own (`sound`; null for none). Pure: `Sounds.tsx` plays what comes out.
 */
import { changeAt, diesByDefault, fatesOf, zonesOf, type Dies } from './kit/compare';
import { LUNGES } from './kit/motion';
import type { Sound } from './sound';
import type { Beat, Board, Step } from './types';

export interface Heard {
  sound: Sound;
  /** Seconds from now. */
  after: number;
}

/** What a card or a side has of its life, by the names the games give it; less of it is a hit. `damage` counts the other way. */
export const LIFE = /^(life|health|hull|hp_left|body|workshop|capital|candles)$/;
export const ARMOUR = /^(armou?r|shield)$/;
const HAND = /(^|\.)hand(\.|$)/;
const GUARDS = /^(guard|block)$/;
/** A blow by its name, in games where nothing loses life by it. */
const CLASHES = /^(fight|clash|blow)$/;
const STOPPED = /\b(guard|block|shield|parr|prevent|countered)/i;
/** What is seen to strike arrives after this long (kit/motion.tsx), and what it fells falls after that. */
const BLOW = 0.13;
const FALLS = 0.1;
const DRAWN = 0.16;

/** As a move begins: the turn is ended, a guard is set, or a card leaves a hand. */
export function heardFirst(step: Step, before: Board): Sound | null {
  const { kind, source, board, by } = step;
  if (by === null) return null;
  if (/^end/.test(kind) || (/^(pass|done)$/.test(kind) && board.turn !== before.turn)) return 'end';
  if (GUARDS.test(kind)) return 'block';
  if (source === null) return (changeAt(before, board, `${by}.hand_size`)?.by ?? 0) < 0 ? 'play' : null; // laid face down
  const from = source in before.cards ? zonesOf(before).get(source) : 'hand'; // of theirs, nobody saw it before
  return from && HAND.test(from) && !HAND.test(zonesOf(board).get(source) ?? '') ? 'play' : null;
}

/** What the change from one board to the next sounds like. `beat` made it, or the step's landing did; `begun`: beats of the step were shown before that. */
export function heardIn(before: Board, after: Board, step: Step, beat: Beat | null, begun: boolean, dies: Dies = diesByDefault): Heard[] {
  if (beat?.sound !== undefined) return beat.sound ? [{ sound: beat.sound, after: 0 }] : [];
  const kinds = beat ? [beat.kind] : begun ? [] : [step.kind, ...step.beats.map(named)];
  // Where a beat of its own says who is hurt, the hit is heard there and not twice.
  const clash = kinds.some((k) => CLASHES.test(k)) && !step.beats.some((b) => /^(hurt|hit)$/.test(named(b)));
  let hurt = false;
  let stopped = !GUARDS.test(step.kind) && [...kinds, beat?.words ?? ''].some((w) => STOPPED.test(w));
  let armoured = false;
  const pairs = [[before.you, after.you], [before.foe, after.foe], ...Object.keys(after.cards).map((id) => [before.cards[id], after.cards[id]])];
  for (const [was, is] of pairs) {
    if (!was) continue;
    for (const key of Object.keys(is)) {
      const more = Number(is[key]) - Number(was[key]);
      if (!more || Number.isNaN(more)) continue;
      if (LIFE.test(key)) hurt ||= more < 0;
      else if (key === 'damage') hurt ||= more > 0;
      else if (ARMOUR.test(key)) [stopped, armoured] = [stopped || more < 0, armoured || more > 0];
    }
    stopped ||= shielded(was) && !shielded(is);
  }
  const fates = [...fatesOf(before, after, dies).values()];
  const falls = fates.some((f) => f.kind === 'dies');
  const drawn = fates.some((f) => f.to && HAND.test(f.to) && !(f.from && HAND.test(f.from)))
    || ['you.hand', 'foe.hand', 'you.hand_size', 'foe.hand_size'].some((path) => (changeAt(before, after, path)?.by ?? 0) > 0);

  const blow = kinds.some((k) => LUNGES.test(k)) ? BLOW : 0;
  const hit = hurt || (!stopped && clash) || (falls && blow > 0);
  const heard: Heard[] = [];
  if (hit) heard.push({ sound: 'hit', after: blow });
  else if (stopped) heard.push({ sound: 'blocked', after: blow });
  if (armoured) heard.push({ sound: 'block', after: 0 });
  if (falls) heard.push({ sound: 'fall', after: hit ? blow + FALLS : blow });
  if (drawn) heard.push({ sound: 'draw', after: heard.length ? blow + DRAWN : 0 });
  return heard;
}

/** A beat as the server sent it: some games call its kind something else and give it that name in their module's `beat`. */
const named = (b: Beat): string => String(b.kind ?? b.what ?? b.is ?? '');
const shielded = (card: Record<string, unknown>): boolean => Object.values(card).some((v) => Array.isArray(v) && v.includes('Shield'));
