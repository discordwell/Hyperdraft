/** Two numbers that meet: the attacker's against what it runs into. One that goes at a life meets no number: what it takes stands beside that. */
import { useRef, type CSSProperties } from 'react';
import { Skull, usePlay } from '../../kit';
import { LOSES } from '../../here';
import { flat, type Block } from './layout';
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
  // Each at the edge that is turned away from the other, half over it: whoever strikes and whoever is struck keep their faces (29 December 2026).
  const [dx, dy] = reach(court, from, to, side), high = 34 * court.s, edge = (b: Block, above: boolean, [x, y] = [0, 0]): CSSProperties => {
    const [p, q, r, s] = flat(court, b, b.h);
    // Close under the upper edge there is no room over its head: there it stands beside that, on the side where nobody stands.
    const over = p[1] + y - high * 0.5, low = over < high, row = low ? board.foe.monsters.filter((id): id is string => id !== null).map((id) => blockOf(id)?.x ?? b.x) : [], way = row.some((o) => o > b.x && o < b.x + 300) ? -1 : 1;
    return above ? { left: (p[0] + q[0]) / 2 + x + (low ? way * ((q[0] - p[0]) / 2 + high * 0.9) : 0), top: Math.max(over, high) } : { left: (r[0] + s[0]) / 2 + x, top: r[1] + y + high * 0.5 };
  };
  const target = fight.t ? board.cards[fight.t] : undefined, beat = table.beat as { what?: string; lasts?: number; last?: boolean; rams?: boolean } | null, hits = beat?.what === 'clash';
  const own = <span className="yg-big" data-tone="attack" data-who={side} data-ends={!hits ? undefined : clash.attacker_falls ? 'broken' : !fight.t || clash.target_falls ? 'wins' : 'held'} key="a" style={edge(from, side === 'foe', [dx, dy])}><Sign name="blade" />{clash.attack}</span>;
  const their = fight.t && (
    <span className="yg-big" data-tone={target?.stands === 'atk' ? 'attack' : 'guard'} data-who={side === 'you' ? 'foe' : 'you'} data-ends={!hits ? undefined : clash.target_falls ? 'broken' : 'wins'} key="t" style={to ? edge(to, side === 'you') : undefined}>
      <Sign name={target?.stands === 'atk' ? 'blade' : 'shield'} />{clash.against ?? '?'}
    </span>
  );
  return (
    <div className="yg-fight" data-last={beat?.last ? '' : undefined} key={`${fight.a}${fight.t}`} data-by={side} data-seen={aimed ? '' : undefined} style={{ '--meets': `${clockOf(table.beatMs, beat ?? {}).meets}ms`, '--back': `${side === 'you' ? back : -back}px` } as CSSProperties}>
      {side === 'you' ? <>{their}{own}</> : <>{own}{their}</>}
    </div>
  );
}

/** The attack that was let go and held back, because it loses the match: until something else is done its price stands there as large as any other. It said "Once more"
 *  on a small grey plate, and not what for (29 December 2026). */
export function useWarned(): { id: string; n: number } | null {
  const { notes, aimed, board } = usePlay<DuelBoard>(), last = useRef(aimed);
  if (aimed) last.current = aimed;
  const move = last.current, id = notes?.words === LOSES && notes.at?.startsWith('thing:') ? notes.at.slice(6) : null;
  if (!id || move?.source !== id || move.kind !== 'attack') return null;
  return { id, n: Math.min(board.you.life, board.clashes[id]?.[move.targets[0] ?? 'face']?.to_attacker ?? 0) };
}

/** Whose attack that was: a skull on it, as large as its number. */
export function Warned() {
  const court = useCourt(), warned = useWarned(), block = useBlock()(warned?.id ?? '');
  if (!warned || !block) return null;
  const [a, b, c] = flat(court, block, block.h);
  return <span className="yg-warned" style={{ left: (a[0] + b[0]) / 2, top: a[1] * 0.62 + c[1] * 0.38 }} aria-hidden><Skull /></span>;
}

/** What each side loses in the attack that is looked at or asked about, as it stands: nothing is sure while a card answers it. */
export function useLoss(side: Side): { by: number; open: boolean } | null {
  const { preview, aimed, board, sent, hold } = usePlay<DuelBoard>(), clash = useClash(), fight = useFight(), warned = useWarned();
  if (warned) return side === 'you' && warned.n ? { by: -warned.n, open: false } : null;
  if (preview?.move.kind === 'guess') return null; // it costs something only where it is wrong: the question says how much
  if (board.chain.length && !hold) return null; // somebody has answered: what was foreseen is no longer so
  if (preview) {
    const change = preview.change(`${side}.life`);
    return change?.by ? { by: change.by, open: !preview.sure } : change?.unsure ? { by: 0, open: true } : null;
  }
  if (!clash || !fight || board.chain.length > 0 || (aimed && aimed.kind !== 'attack') || (sent && !aimed)) return null;
  const by: Side = board.you.monsters.includes(fight.a) ? 'you' : 'foe', n = Math.min(board[side].life, (by === side ? clash.to_attacker : clash.to_target) ?? 0); // no more than is left, as the look at it said
  return n ? { by: -n, open: true } : null;
}
