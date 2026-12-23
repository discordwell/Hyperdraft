/** A Trader is a balloon on a rope: its Debt is the air in it. Under it stand its Attack, its Credit and its Health, and each can be touched. */
import { useMemo, type CSSProperties } from 'react';
import { MoveButton, Stat, Thing, usePlay } from '../../kit';
import { standing } from '../../Log';
import { isUnsure, type Move } from '../../types';
import { sprite } from './art';
import type { Layout, Spot } from './layout';
import { slipWidth } from './layout';
import { Drawn, Fitted, Sign, Slip, Star } from './signs';
import { drawn, list, num, type Card, type FinanceBoard } from './types';

const mine = (moves: Move[], id: string, kind: string) => moves.filter((m) => m.kind === kind && m.source === id);

/** Its places for Debt. A red slip pays back one; one with a lock on it was taken this turn and says why it stays. An open
 *  place takes as much as fills it. But where a slip has been paid back this turn no touch borrows again: the next touch on
 *  the same spot would do the opposite. The pump still does. */
export function Credit({ id, card, debt, lay, room }: { id: string; card: Card; debt: number; lay: Layout; room: number }) {
  const { table, board, preview } = usePlay<FinanceBoard>();
  const { steps, step } = table;
  const paid = useMemo(() => standing(steps).some((s) => s.kind === 'repay' && s.by === 'you' && s.source === id && s.board.turn === step?.board.turn), [steps, step, id]);
  const moves = table.yours ? table.moves : [];
  const borrow = paid ? [] : mine(moves, id, 'borrow').filter((m) => m.why_not === null), repay = mine(moves, id, 'repay');
  const has = card.debt ?? 0, locked = card.debt_taken_this_turn ?? 0, old = has - locked;
  const places = Math.max(card.credit ?? 0, debt, has);
  if (!places) return null;
  const back = old ? repay.find((m) => m.x === 1) : undefined, not = locked ? repay.find((m) => m.x === old + 1) : undefined;
  const width = slipWidth(lay, room, places);
  const box = { '--slip': `${width || (lay.phone ? 17 : 27) * lay.u}px` } as CSSProperties;
  const put = (move: Move | undefined, key: string | number, slip: JSX.Element) =>
    move ? <MoveButton key={key} move={move} className="fi-slip-button">{slip}</MoveButton> : <span key={key}>{slip}</span>;
  const will = num((preview?.board as FinanceBoard | undefined)?.cards[id]?.debt_taken_this_turn) ?? locked;
  if (!width) { // no room for each: one slip with the sum, and one more to take, whose place stays when there is no more
    return (
      <span className="fi-credit" style={box}>
        {debt > 0 && put(back ?? not, 'debt', <Slip locked={will > 0 && will === debt}>{debt}</Slip>)}
        {put(borrow[0], 'more', <Slip open className={borrow.length ? 'fi-now' : debt ? 'fi-full' : ''} />)}
      </span>
    );
  }
  const goes = Math.max(0, has - debt), left = old - Math.min(old, goes); // what goes takes the old ones first
  return (
    <span className="fi-credit" style={box} data-who={board.you.floor.includes(id) ? 'you' : 'foe'}>
      {Array.from({ length: places }, (_, i) => {
        if (i < old) return put(back, i, <Slip open={i >= left} className={i < left ? '' : 'fi-going'} />);
        if (i < has) return put(not, i, i < has - (goes - old + left) ? <Slip locked /> : <Slip open className="fi-going" />);
        const move = borrow.find((m) => m.x === i - has + 1), red = i < debt;
        return put(move, i, <Slip open={!red} locked={red && will > locked} className={red ? 'fi-coming' : move ? 'fi-now' : ''} />);
      })}
    </span>
  );
}

export function Trader({ id, ghost, spot, lay, z }: { id: string; ghost: boolean; spot: Spot; lay: Layout; z: number }) {
  const { board, table, preview, card: find } = usePlay<FinanceBoard>();
  const card = drawn(find(id));
  if (!card) return null;
  const { phone, u } = lay;
  const who = card.side === 'foe' ? 'foe' : 'you';
  const then = preview?.board as FinanceBoard | undefined;
  const debt = num(then?.cards[id]?.debt) ?? card.debt ?? 0;
  const attack = then?.attack === undefined || isUnsure(then.attack) ? board.attack : then.attack;
  const lined = !!attack && list(attack.line).includes(id);
  const active = board.active === who;
  const rest = !lined && (card.spent || (card.just_came && active && !card.can_attack)) && !ghost;
  const doomed = !!attack?.as_it_stands && list(attack.as_it_stands.die).includes(id);
  const s = sprite(card.draw, debt), empty = sprite(card.draw);     // it swells about its own middle
  const scale = spot.scale * (1 + 0.035 * Math.min(8, debt));
  const w = s.w * scale, h = s.h * scale;
  const foot = (phone ? 14 : 26) * u;
  const step = !lined ? 0 : (who === 'you' ? -1 : 1) * (phone ? 16 : 30) * u;
  const go = table.yours ? table.moves.find((m) => (m.kind === 'send' || m.kind === 'back') && m.source === id && m.why_not === null) : undefined;
  const wide = Math.max(w * 0.86, Math.min(spot.room * 0.92, (phone ? 70 : 150) * u));
  const pin = <><Fitted name="pin" /><Stat of={`${id}.attack`} label="Attack" /></>;
  const signs = [...(card.keywords ?? []), ...(card.cannot_block_this_turn ? ['no_block'] : []), ...(card.dies_at_end_of_turn ? ['one_day'] : [])];
  return (
    <Thing
      id={id} ghost={ghost} className="fi-trader" data-who={who} data-lined={lined ? '' : undefined} data-rest={rest ? '' : undefined}
      data-leap={table.beat?.taken === id ? Math.round(170 * u) : undefined}
      label={`${card.called ?? card.name}, ${card.attack} Attack, ${card.health} Health, ${debt} Debt`}
      style={{ left: spot.x - wide / 2, top: spot.y + step - h, width: wide, height: h + foot, '--z': z, '--h': `${h}px`, '--rope': `${who === 'you' ? lay.ledge - spot.y - step + h * 0.2 : 230 * u}px` } as CSSProperties}
    >
      <i className="fi-rope" />
      <i className="fi-hit" />
      <span className="fi-body" style={{ '--sway': `${-0.25 * (Number(id.replace(/\D/g, '')) * 7 % 19)}s` } as CSSProperties}>
        <span className="fi-air"><Drawn name={card.draw} debt={debt} scale={scale} style={{ left: wide / 2 + (empty.x - empty.w / 2 - s.x) * scale, top: 0 }} /></span>
        {(card.gear ?? []).slice(0, 4).map((g, i) => (
          <span key={i} className="fi-gear" style={{ right: `${-4 + i * 20}%`, top: `${-6 + (i % 2) * 12}%` }} title={g.name}><Fitted name={g.draw} /></span>
        ))}
      </span>
      {signs.length > 0 && <span className="fi-signs">{signs.map((k) => <Sign key={k} of={k} />)}</span>}
      <span className="fi-row">
        {go ? <MoveButton move={go} className="fi-pin">{pin}</MoveButton> : <span className="fi-pin">{pin}</span>}
        <Credit id={id} card={card} debt={debt} lay={lay} room={spot.room} />
        <span className="fi-patch"><Stat of={`${id}.health`} label="Health" /></span>
      </span>
      {doomed && <Star className="fi-doomed" />}
      <span className="fi-name">{card.name}</span>
    </Thing>
  );
}
