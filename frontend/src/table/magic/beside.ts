/** Where the second way to use a card stands ("Evoke", an ability). The first one leads up, out of the hand onto the table and out of the row into the
 *  fight, and nothing may catch a finger there: what lies on the table is cast in full (the critic, 2026-12-24: a Mulldrifter for five mana was evoked). */
import type { Box } from '../kit/clear';

const OFF = 12, EDGE = 6;
const foot = (b: Box): number => b.top + b.height;

export interface Laid {
  /** The card as it lies or stands lifted, and how large the label is. */
  card: Box;
  label: { width: number; height: number };
  /** The hand it comes from, null for what stands on the table or lies below it, in the graveyard; and its own place there. */
  hand: Box | null;
  rests?: Box | null;
  /** Who stands on the table besides it. */
  others?: readonly Box[];
  /** Your row on the table. */
  row: Box | null;
  /** It can go up into the fight from where it stands. */
  fights: boolean;
  /** What the label leaves free: the buttons. */
  buttons: readonly Box[];
  window: { width: number; height: number };
}

export function standsBeside({ card, label, hand, rests, others = [], row, fights, buttons, window: { width, height } }: Laid): { left: number; top: number } {
  const middle = card.left + card.width / 2 - label.width / 2, held = (left: number, right = width) => Math.max(EDGE, Math.min(left, right - label.width - EDGE));
  const above = { left: held(middle), top: Math.max(EDGE, card.top - label.height - OFF) };
  const under = (top: number) => {
    const right = Math.min(width, ...buttons.filter((b) => b.top < top + label.height + EDGE && foot(b) > top && b.left > width / 2).map((b) => b.left)), low = buttons.some((b) => b.left <= width / 2 && b.top < top + label.height + EDGE);
    return top + label.height + EDGE <= height && !low && label.width + 2 * EDGE <= right ? { left: held(middle, right), top } : null;
  };
  const free = row ? foot(row) + EDGE : 0, buried = !hand && row !== null && card.top >= foot(row);
  /** On a phone held sideways the rows stand so close that over a card of yours is one of theirs ("Crew", 2026-12-28). */
  const covers = others.some((b) => above.left < b.left + b.width && above.left + label.width > b.left && foot(b) - above.top > OFF && b.top < above.top + label.height);
  if (!hand && !buried) return ((fights || covers) && under(foot(card) + OFF / 2)) || above;
  /** At that side of the card where there is more room, up to the buttons (2026-12-25: on a phone on its side it lay over Undo and over the middle of the big one). */
  const next = (to: Box, off: number, top: number) => {
    const end = to.left + to.width, level = buttons.filter((b) => b.top < top + label.height + EDGE && foot(b) > top - EDGE);
    const from = Math.max(0, ...level.map((b) => b.left + b.width).filter((x) => x <= to.left)), until = Math.min(width, ...level.map((b) => b.left).filter((x) => x >= end));
    return { left: held(until - end > to.left - from ? end + off : to.left - label.width - off, until), top };
  };
  if (!hand) return above.top >= free ? above : next(card, OFF, Math.min(card.top, height - label.height - EDGE));
  const below = under(foot(hand) + EDGE);
  if (below) return below;
  if (row && foot(row) > hand.top) { // the table goes down to the edge of the window and the hand lies on it, as in Magic: beside its place in the hand, which is larger while it is read
    const at = rests ?? card;
    return next(at, OFF + at.width / 4, Math.min(at.top, height - label.height - EDGE));
  }
  if (above.top >= free) return above;
  return next(card, OFF, Math.max(free, card.top)); // neither under the hand nor between it and the table
}
