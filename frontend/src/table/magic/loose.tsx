/** Mana made and not spent lies loose beside the lands as its own signs, until it is spent or the step ends (the critic, 2026-12-24: three colourless
 *  lay ready after an ability, and no place on the page said so). */
import type { CSSProperties } from 'react';
import { usePlay } from '../kit';
import { Pip } from './mana';
import { COLOURS, type MagicBoard, type Side } from './shape';
import type { Who } from '../types';

const KINDS = [...COLOURS, 'C'] as const;
/** So many lie there one by one; of more, one of each kind with its number. */
const MOST = 5;

/** `spends`: what is held would take it, or the step would end; `makes`: what is held would make it. */
export interface Bit { of: string; n: number; how?: 'spends' | 'makes' }

export function looseOf(is: Side['pool'] = {}, then: Side['pool'] = is): Bit[] {
  const kinds = KINDS.map((of) => ({ of, now: is[of] ?? 0, next: then[of] ?? 0 })).filter((k) => k.now || k.next);
  if (kinds.reduce((sum, k) => sum + Math.max(k.now, k.next), 0) > MOST) return kinds.map(({ of, now, next }) => ({ of, n: now || next, how: !now ? 'makes' : !next ? 'spends' : undefined }));
  return kinds.flatMap(({ of, now, next }) => Array.from({ length: Math.max(now, next) }, (_, i) => ({ of, n: 1, how: i >= now ? 'makes' as const : i >= next ? 'spends' as const : undefined })));
}

export function useLoose(who: Who): Bit[] {
  const { board, preview } = usePlay<MagicBoard>();
  return looseOf(board[who].pool, (preview?.board as MagicBoard | undefined)?.[who].pool);
}

export function Loose({ who }: { who: Who }) {
  const bits = useLoose(who);
  if (!bits.length) return null;
  return (
    <span className="mx-loose" data-who={who} role="img" aria-label={`Mana ready: ${bits.map((b) => `${b.n > 1 ? `${b.n} ` : ''}${b.of}`).join(', ')}`}
      data-say={who === 'you' ? 'Mana you have made and not spent yet. What is left of it goes when this step ends.' : 'Mana they have made and not spent yet. What is left of it goes when this step ends.'}>
      {bits.map((b, i) => <span key={`${b.of}${i}`} data-how={b.how} style={{ '--i': i } as CSSProperties}><Pip of={b.of} />{b.n > 1 && <b>{b.n}</b>}</span>)}
    </span>
  );
}
