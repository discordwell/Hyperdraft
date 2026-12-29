/** What the ways of one move are drawn as when they are to be chosen from: the form it would become, the light it would turn to. */
import type { ReactNode } from 'react';
import type { Move } from '../../types';
import { Bead } from './signs';
import { Slip } from './Slip';
import { whom, type KinBoard, type Light } from './types';
import { formOf } from './words';

export function modeName(move: Move, board: KinBoard): ReactNode {
  if (move.kind === 'attack') {
    const a = move.source ? board.cards[move.source]?.attacks?.[move.modes[0] ?? 0] : undefined;
    return a ? `${a.name}, ${a.damage ?? '?'} damage` : undefined;
  }
  // A ghost let go on one that may eat it anyway.
  if (move.kind !== 'play' && move.placement?.startsWith('mouth_')) return move.kind === 'power' ? 'By its own power' : 'As its food this turn';
  const into = formOf(move);
  // As its shadow on the wall shows it: with the damage it would do from here and the health it would have left.
  const b = board.cards[whom(move) ?? '']?.can_become?.find((f) => f.form === into), id = b?.look ?? into, form = id ? board.cards[id] : undefined;
  if (id && form) return <span className="kin-way" data-look={id}><Slip id={id} card={{ ...form, health: b?.health ?? form.health, full_health: form.health }} size="hand" /><b>{form.name}</b></span>;
  if (into) return <span className="kin-way-light" role="img" aria-label={into}><Bead of={into as Light} /></span>;
  return move.label.includes(': ') ? move.label.slice(move.label.indexOf(': ') + 2) : undefined;
}
