/** Where a card of the hand may be let go beside the very thing its move names: a door and the cell behind it are one to a card that speaks of doors. */
import { can, eitherFirst } from '../../kit/acting';
import type { Move } from '../../types';
import { known, placesOf, type Scp } from './types';

type Spots = ReadonlyMap<string, readonly Move[]>;
/** "Break in past one door", "every door before it", "Break into a cell". A monster or a door that is to be laid says it of itself, or nothing. */
const SPEAKS = /\bdoors?\b|\bbreak in/i;

export function leads(spot: string, spots: Spots, board: Scp, held: string): string | null {
  const card = board.cards[held];
  if (!known(card) || card.kind === 'door' || card.kind === 'monster' || card.kind === 'trap' || !SPEAKS.test(card.text)) return null;
  const at = placesOf(board).find((c) => spot === `place:${c.place}` || spot === `place:${c.corridor}` || c.doors.some((d) => spot === `thing:${d}`));
  if (!at) return null;
  const cell = `place:${at.place}`, doors = at.doors.map((d) => `thing:${d}`).filter((d) => spots.has(d));
  if (spots.get(cell)?.some((m) => m.kind !== 'lay')) return cell;
  return doors.length === 1 ? doors[0] : null;
}

/** Your moves as the hand finds them.
 *  What a press on a card in a cell means is heat until its monster is ready, and from then on the lock (2026-12-24: pressed once more it took heat
 *  nobody needed, 3 of 2). More heat is still under its number, and in a lamp carried there.
 *  And the Archivist's trade is there from the card in your hand: let go on a card in a cell it is his move, while he can still make one (2026-12-24: it
 *  was "A card lies here already", and the way led through his picture, three presses). Only for what belongs in a cell: a door let go there was meant
 *  to stand before it, and an order for what lies there.
 *  The Broken Auction takes a card of the hand that is let go on it, as it takes one that is pressed after it (2026-12-24: it stood framed and wanted a card,
 *  the Embassy was carried onto it, and was played). */
export function moves(listed: Move[], board: Scp): Move[] {
  const all = eitherFirst(listed); // the two cells of Rotation Drill: cell 4 was dark, and after cell 3 no other but it could be chosen (2026-12-29)
  const sold = all.flatMap((m) => {
    const [id] = m.targets;
    return m.kind === 'use' && can(m) && m.source !== null && m.placement === null && m.targets.length === 1 && board.you.hand.includes(id) ? [{ ...m, source: id, targets: [m.source] }] : [];
  });
  if (board.you.side !== 'guards') return sold.length ? [...all, ...sold] : all;
  const cellOfLock = (m: Move) => (m.kind === 'lock' && can(m) ? m.placement?.replace('lock/', 'cell/') : undefined), ready = new Set(all.map(cellOfLock).filter(Boolean));
  const found = all.map((m) => (cellOfLock(m) ? { ...m, placement: cellOfLock(m)! } : m.kind === 'heat' && ready.has(m.placement!) ? { ...m, placement: m.placement!.replace('cell/', 'heat/') } : m));
  const traded = all.flatMap((m) => {
    const [id] = m.targets, card = board.cards[id];
    return m.kind === 'use' && can(m) && m.targets.length === 1 && m.placement?.startsWith('cell/') && board.you.hand.includes(id) && /^(monster|trap)$/.test(card?.kind) ? [{ ...m, source: id, targets: [] }] : [];
  });
  return ready.size || traded.length ? [...found, ...traded] : all;
}

/** Let go where nothing takes it and nothing says why. */
export function elsewhere(spots: Spots): string | null {
  const kinds = new Set([...spots.values()].flat().map((m) => m.kind));
  if (kinds.has('door')) return 'A door goes before a cell, or into one as a lie';
  return kinds.has('play') ? 'This goes on a cell' : kinds.has('lay') ? 'This goes into an empty cell' : null;
}
