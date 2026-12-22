/** A Trader is a balloon on a rope: its Debt is the air in it. Under it stand its Attack, its Credit and its Health, and each can be touched. */
import type { CSSProperties } from 'react';
import { MoveButton, Stat, Thing, usePlay } from '../../kit';
import { isUnsure, type Move } from '../../types';
import { sprite } from './art';
import type { Layout, Spot } from './layout';
import { slipWidth } from './layout';
import { Drawn, Fitted, Sign, Slip, Star } from './signs';
import { drawn, list, num, type Card, type FinanceBoard } from './types';

const mine = (moves: Move[], id: string, kind: string) => moves.filter((m) => m.kind === kind && m.source === id);

/** Its open and taken places for Debt. A place that can be filled now is a button for as many as fill it; a red slip that
 *  can be paid back is one for paying back from there on. */
function Credit({ id, card, debt, lay, room }: { id: string; card: Card; debt: number; lay: Layout; room: number }) {
  const { table, board } = usePlay<FinanceBoard>();
  const moves = table.yours ? table.moves : [];
  const borrow = mine(moves, id, 'borrow'), repay = mine(moves, id, 'repay');
  const has = card.debt ?? 0;
  const places = Math.max(card.credit ?? 0, debt, has);
  if (!places) return null;
  const width = slipWidth(lay, room, places);
  const box = { '--slip': `${width || (lay.phone ? 17 : 27) * lay.u}px` } as CSSProperties;
  const put = (move: Move | undefined, key: string | number, slip: JSX.Element) =>
    move ? <MoveButton key={key} move={move} className="fi-slip-button">{slip}</MoveButton> : <span key={key}>{slip}</span>;
  if (!width) { // no room for each: one slip with the sum, and one more to take
    return (
      <span className="fi-credit" style={box}>
        {debt > 0 && put(repay[0], 'debt', <Slip>{debt}</Slip>)}
        {(borrow.length > 0 || debt === 0) && put(borrow[0], 'more', <Slip open className={borrow.length ? 'fi-now' : ''} />)}
      </span>
    );
  }
  return (
    <span className="fi-credit" style={box} data-who={board.you.floor.includes(id) ? 'you' : 'foe'}>
      {Array.from({ length: places }, (_, i) => {
        const red = i < debt;
        if (i < has) return put(repay.find((m) => m.x === has - i) ?? (i === has - 1 ? repay[0] : undefined), i, <Slip open={!red} className={red ? '' : 'fi-going'} />);
        const move = borrow.find((m) => m.x === i - has + 1);
        return put(move, i, <Slip open={!red} className={red ? 'fi-coming' : move ? 'fi-now' : ''} />);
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
  const go = table.yours ? table.moves.find((m) => (m.kind === 'send' || m.kind === 'back') && m.source === id) : undefined;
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
