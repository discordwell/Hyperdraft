/** What the ways of one move are drawn as when they are to be chosen from: the form it would become, the light it would turn to. */
import type { ReactNode } from 'react';
import type { Move } from '../../types';
import { Bead } from './signs';
import { Slip } from './Slip';
import type { KinBoard, Light } from './types';
import { formOf } from './words';

export function modeName(move: Move, board: KinBoard): ReactNode {
  if (move.kind === 'attack') {
    const a = move.source ? board.cards[move.source]?.attacks?.[move.modes[0] ?? 0] : undefined;
    return a ? `${a.name}, ${a.damage ?? '?'} damage` : undefined;
  }
  // A ghost let go on one that may eat it anyway.
  if (move.placement?.startsWith('mouth_')) return move.kind === 'power' ? 'By its own power' : 'As its food this turn';
  const into = formOf(move);
  const form = into ? board.cards[into] : undefined;
  if (into && form) return <span className="kin-way" data-look={into}><Slip id={into} card={form} size="hand" /><b>{form.name}</b></span>;
  if (into) return <span className="kin-way-light" role="img" aria-label={into}><Bead of={into as Light} /></span>;
  return move.label.includes(': ') ? move.label.slice(move.label.indexOf(': ') + 2) : undefined;
}
