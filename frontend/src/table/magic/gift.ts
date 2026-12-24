/** Whether what happens to a creature does it good: a counter it is given is not ringed like an exile. */
import { can } from '../kit/acting';
import { usePlay } from '../kit';
import type { Card, MagicBoard } from './shape';

const GOOD = [
  /\+1\/\+1 counters?\b[^.]*\b(on|among)\b[^.]*\btarget\b/i,
  /\btarget [^.]*\b(gets \+|can't be blocked|gains (?!control|\d))/i,
  /^untap [^.]*\btarget\b|\battach (it|this|[^.]* )to\b/i,
  /^equip\b/i,
  /^enchanted creature (gets \+|has )|^whenever enchanted creature deals /i,
];
const COSTS = /\b(sacrifice|discard|exile|return|destroy|tap)\b/i; // what is asked for on the way there

/** Whether a card's words, or those of one of its ways, give something to whom they are aimed at. What it says of itself or takes from its own side is no gift. */
export const gives = (text: string): boolean => text.replace(/\([^)]*\)/g, '').split(/\n|(?<=\.)\s+/).some((said) => GOOD.some((good) => good.test(said.replace(/^[•\s]+/, ''))));

/** What is held, asked for or happening just now, as far as it is aimed at this one of the side it helps. */
export function useGift(id: string): boolean {
  const { board, hold, card, table } = usePlay<MagicBoard>(), { coming, moves, yours } = table;
  const step = table.beat ? null : coming, own = [...board.you.creatures, ...board.you.others].includes(id) ? 'you' : 'foe';
  const says = (c: Card | undefined, modes: readonly number[] = []) => !!c && (c.modes?.length ? modes.length > 0 && modes.every((m) => gives(c.modes![m] ?? '')) : gives(c.text));
  if (step) return step.by === own && step.targets.includes(id) && step.source !== id && step.source !== null && says(step.board.cards[step.source] ?? card(step.source));
  const from = hold?.source ?? (yours ? board.ask?.source : null);
  if (own !== 'you' || !from || (!hold?.source && COSTS.test(board.ask?.prompt ?? ''))) return false;
  const aimed = moves.filter((m) => can(m) && m.targets.includes(id) && (!hold?.source || (m.source === from && hold.picked.every((p) => !p.startsWith('thing:') || m.targets.includes(p.slice(6))))));
  return aimed.length > 0 && aimed.every((m) => says(card(from), m.modes));
}
