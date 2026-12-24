/** Where the second way to use a card stands ("Evoke", an ability). The first one leads up, out of the hand onto the table and out of the row into the
 *  fight, and nothing may catch a finger there: what lies on the table is cast in full (the critic, 2026-12-24: a Mulldrifter for five mana was evoked). */
import type { Box } from '../kit/clear';

const OFF = 12, EDGE = 6;
const foot = (b: Box): number => b.top + b.height;

export interface Laid {
  /** The card as it lies or stands lifted, and how large the label is. */
  card: Box;
  label: { width: number; height: number };
  /** The hand it comes from, null for what stands on the table; and its own place there. */
  hand: Box | null;
  rests?: Box | null;
  /** Your row on the table. */
  row: Box | null;
  /** It can go up into the fight from where it stands. */
  fights: boolean;
  /** What the label leaves free: the buttons. */
  buttons: readonly Box[];
  window: { width: number; height: number };
}

export function standsBeside({ card, label, hand, rests, row, fights, buttons, window: { width, height } }: Laid): { left: number; top: number } {
  const middle = card.left + card.width / 2 - label.width / 2, held = (left: number, right = width) => Math.max(EDGE, Math.min(left, right - label.width - EDGE));
  const above = { left: held(middle), top: Math.max(EDGE, card.top - label.height - OFF) };
  const under = (top: number) => {
    const right = Math.min(width, ...buttons.filter((b) => b.top < top + label.height + EDGE && foot(b) > top && b.left > width / 2).map((b) => b.left)), low = buttons.some((b) => b.left <= width / 2 && b.top < top + label.height + EDGE);
    return top + label.height + EDGE <= height && !low && label.width + 2 * EDGE <= right ? { left: held(middle, right), top } : null;
  };
  if (!hand) return (fights && under(foot(card) + OFF / 2)) || above;
  const free = row ? foot(row) + EDGE : 0;
  const below = under(foot(hand) + EDGE);
  if (below) return below;
  if (row && foot(row) > hand.top) { // the table goes down to the edge of the window and the hand lies on it, as in Magic: beside its place in the hand, which is larger while it is read
    const at = rests ?? card, off = OFF + at.width / 4, right = width - at.left - at.width > at.left;
    return { left: held(right ? at.left + at.width + off : at.left - label.width - off), top: Math.min(at.top, height - label.height - EDGE) };
  }
  if (above.top >= free) return above;
  // Neither under the hand nor between it and the table: at that side of the card where there is more room.
  const right = width - card.left - card.width > card.left;
  return { left: held(right ? card.left + card.width + OFF : card.left - label.width - OFF), top: Math.max(free, card.top) };
}
