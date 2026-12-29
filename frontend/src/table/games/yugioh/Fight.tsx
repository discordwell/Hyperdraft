/** Two numbers that meet: the attacker's against what it runs into. One that goes at a life meets no number: what it takes stands beside that. */
import { useRef, type CSSProperties } from 'react';
import { usePlay } from '../../kit';
import { beside, flat } from './layout';
import { reach, useBack, useBlock, useFight } from './Field';
import { Sign } from './signs';
import { useCourt } from './Slab';
import { clockOf } from './strike';
import type { Clash, DuelBoard, Side } from './types';

export function useClash(): Clash | null {
  const { board, aimed } = usePlay<DuelBoard>(), fight = useFight(), key = fight && `${fight.a}>${fight.t}`;
  const now = fight && ((aimed ? null : board.moment?.clash) ?? board.clashes[fight.a]?.[fight.t ?? 'face']), last = useRef({ key, clash: now });
  if (now || last.current.key !== key) last.current = { key, clash: now }; // between letting go and the blow the board says nothing of it
  return last.current.clash ?? null;
}

export function Fight() {
  const court = useCourt(), { board, table, aimed } = usePlay<DuelBoard>(), fight = useFight(), clash = useClash(), blockOf = useBlock(), back = useBack();
  const from = fight && blockOf(fight.a), to = fight?.t ? blockOf(fight.t) : null;
  if (!fight?.t || !clash || !from || !board.you.life || !board.foe.life) return null; // the last blow has fallen: nothing is compared any more
  const side: Side = board.you.monsters.includes(fight.a) ? 'you' : 'foe';
  const [dx, dy] = reach(court, from, to, side), a = flat(court, from, from.h), mid = (a[0][0] + a[1][0] + a[2][0] + a[3][0]) / 4 + dx;
  // Over the edge of the two that meet, where nothing stands beside them, else on the side of the middle. Left of the leftmost stands a life: never there.
  const [left, right] = fight.t && !court.phone ? beside(board[side === 'you' ? 'foe' : 'you'].monsters, fight.t) : [null, null];
  const x = mid + (mid < court.W * 0.27 ? 1 : left && !right ? 1 : right && !left ? -1 : mid < court.W * 0.45 ? 1 : -1) * (a[1][0] - a[0][0]) * 0.54;
  const y = !fight.t ? (a[0][1] + a[2][1]) / 2 + dy + (side === 'you' ? 1 : -1) * 26 * court.s : side === 'you' ? Math.max(a[0][1] + dy, 74 * court.s) : a[2][1] + dy;
  const target = fight.t ? board.cards[fight.t] : undefined, beat = table.beat as { what?: string; lasts?: number; last?: boolean; rams?: boolean } | null, hits = beat?.what === 'clash';
  const own = <span className="yg-big" data-tone="attack" data-who={side} data-ends={!hits ? undefined : clash.attacker_falls ? 'broken' : !fight.t || clash.target_falls ? 'wins' : 'held'} key="a"><Sign name="blade" />{clash.attack}</span>;
  const their = fight.t && (
    <span className="yg-big" data-tone={target?.stands === 'atk' ? 'attack' : 'guard'} data-who={side === 'you' ? 'foe' : 'you'} data-ends={!hits ? undefined : clash.target_falls ? 'broken' : 'wins'} key="t">
      <Sign name={target?.stands === 'atk' ? 'blade' : 'shield'} />{clash.against ?? '?'}
    </span>
  );
  return (
    <div className="yg-fight" key={`${fight.a}${fight.t}`} data-by={side} data-seen={aimed ? '' : undefined} style={{ left: x, top: y, '--meets': `${clockOf(table.beatMs, beat ?? {}).meets}ms`, '--back': `${side === 'you' ? back : -back}px` } as CSSProperties}>
      {side === 'you' ? <>{their}{own}</> : <>{own}{their}</>}
    </div>
  );
}

/** What each side loses in the attack that is looked at or asked about, as it stands: nothing is sure while a card answers it. */
export function useLoss(side: Side): { by: number; open: boolean } | null {
  const { preview, aimed, board, sent } = usePlay<DuelBoard>(), clash = useClash(), fight = useFight();
  if (preview?.move.kind === 'guess') return null; // it costs something only where it is wrong: the question says how much
  if (preview) {
    const change = preview.change(`${side}.life`);
    return change?.by ? { by: change.by, open: !preview.sure } : change?.unsure ? { by: 0, open: true } : null;
  }
  if (!clash || !fight || board.chain.length > 0 || (aimed && aimed.kind !== 'attack') || (sent && !aimed)) return null;
  const by: Side = board.you.monsters.includes(fight.a) ? 'you' : 'foe', n = Math.min(board[side].life, (by === side ? clash.to_attacker : clash.to_target) ?? 0); // no more than is left, as the look at it said
  return n ? { by: -n, open: true } : null;
}
