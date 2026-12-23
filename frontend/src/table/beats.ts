/**
 * What happens inside a step: which card is held up for everybody to read, and what each beat leaves behind. Pure, so that
 * the page that shows it, the time it takes and the log that tells it all go by the same list.
 */
import { UNSEEN, patched, zonesOf } from './kit/compare';
import type { GameModule } from './module';
import type { Beat, Board, Step } from './types';

/** A beat as the game shows it, with the board it leaves. */
export interface Played<B extends Board = Board> {
  beat: Beat;
  board: B;
}

export function played<B extends Board>(step: Step<B> | undefined, before: B | undefined, read: GameModule<B>['beat']): Played<B>[] {
  if (!step || !before || step.undoes !== null) return [];
  const out: Played<B>[] = [];
  let board = before;
  for (const raw of step.beats) {
    const beat = read ? read(raw, board, step) : raw.targets?.length || raw.words || raw.set || raw.sound || cardIn(raw) !== null ? raw : null;
    if (!beat) continue;
    board = patched(board, beat.set);
    out.push({ beat, board });
  }
  return out;
}

const USES = /power|abilit|activat|^use|cast/i;
const SPRINGS = /trap|spring|secret/i;

/** The card a step holds up: one that comes out of a hand or from where nobody saw it, or a thing in play that is used for what its words say. */
export function cardOf(step: Step, before: Board): string | null {
  const id = step.source;
  if (id === null) return null;
  const from = id in before.cards ? zonesOf(before).get(id) : 'hand';
  return USES.test(step.kind) || (from !== undefined && UNSEEN.test(from)) ? id : null;
}

/** The card a beat turns up: what it `shows`, or the trap that springs. */
export function cardIn(beat: Beat): string | null {
  return beat.shows ?? (SPRINGS.test(beat.kind) ? beat.source ?? null : null);
}

export const springs = (beat: Beat): boolean => SPRINGS.test(beat.kind);

/** A card held up over the board. `fresh`: it has words that nobody in this match has been shown yet, so it stays to be read. */
export interface Held {
  id: string;
  fresh: boolean;
  glance?: boolean;
}

/** The names of the cards a step held up, its beats' too. */
export function namesHeld(step: Step, before: Board): string[] {
  return [cardOf(step, before), ...step.beats.map(cardIn)]
    .flatMap((id) => (id === null ? [] : [(step.board.cards[id] ?? before.cards[id])?.name ?? []].flat()));
}
