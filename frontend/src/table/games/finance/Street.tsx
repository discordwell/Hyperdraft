/** What hangs over the street and stands at its sides: the Rates to come, both Capitals, what the other side holds. */
import type { CSSProperties } from 'react';
import { Pile, Stat, Thing, usePlay } from '../../kit';
import { isUnsure, type Who } from '../../types';
import type { Layout } from './layout';
import { Coin, Crate, Fitted, Scraps, Slip, Star, Weather, minus } from './signs';
import { ahead, drawn, num, rateOn, type Day, type FinanceBoard } from './types';

/** Today's Rate and the next three, each with what both sides would pay for their Debt that day. */
export function Tape() {
  const { board, preview, bind, table } = usePlay<FinanceBoard>();
  const then = ahead(preview);
  const days: Day[] = Array.isArray(then?.tape) ? then!.tape : board.tape;
  const pays = (who: Who, rate: unknown) => (num(then?.[who]?.debt) ?? board[who].debt) * (num(rate) ?? 0);
  return (
    <div className="fi-tape" ref={bind('thing:tape')} role="group" aria-label="The Rate, today and the next three days">
      {days.map((d, i) => {
        const rate = rateOn(d) ?? rateOn(board.tape[i]) ?? 0, printed = num(d.rate) ?? board.tape[i]?.rate ?? rate;
        /** A Rate of its own, for a side that pays another than the flag says. */
        const other = (r: unknown) => { const own = num(r); return own === null || own === rate ? null : <em>Rate {own}</em>; };
        const you = pays('you', d.your_rate), foe = pays('foe', d.their_rate);
        return (
          <div key={i} className="fi-flag" data-today={i === 0 ? '' : undefined} data-due={i === 0 && table.beat?.kind === 'owing' ? '' : undefined} title={`${['Today', 'Tomorrow', 'In 2 days', 'In 3 days'][i]}: each Debt costs ${rate} Capital`}>
            <span className="fi-flag-cloth">{i < 2 && <small>{i ? 'tomorrow' : 'Rate today'}</small>}<Weather rate={rate} />{printed !== rate && <s>{printed}</s>}<b>{rate}</b></span>
            <span className="fi-flag-slips">
              {you > 0 && <span className="fi-pays" data-who="you" title={`You pay ${you}`}><Slip>{minus(-you)}</Slip>{other(d.your_rate)}{you >= board.you.capital && <Star />}</span>}
              {foe > 0 && <span className="fi-pays" data-who="foe" title={`They pay ${foe}`}><Slip>{minus(-foe)}</Slip>{other(d.their_rate)}{foe >= board.foe.capital && <Star />}</span>}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** A side's Capital: a long banner. What the lined-up attack takes hangs black at its foot, and the coming bill red, with what is left over the tear. */
export function Capital({ who, lay }: { who: Who; lay: Layout }) {
  const { board, preview, bind, table } = usePlay<FinanceBoard>();
  const { phone, u } = lay;
  const then = ahead(preview);
  const cap = num(then?.[who]?.capital) ?? board[who].capital;
  const bill = cap > 0 ? num(then?.[who]?.bill) ?? board[who].bill : 0;
  const attack = !then || !('attack' in then) || isUnsure(then.attack) ? board.attack : then.attack;
  const after = num(attack?.as_it_stands?.[who === 'you' ? 'your_capital' : 'their_capital']);
  const hit = after === null || cap <= 0 ? 0 : Math.max(0, cap - after);
  const left = cap - hit - bill;
  const [base, each] = phone ? (who === 'you' ? [62, 4.4] : [56, 3.2]) : who === 'you' ? [150, 7.6] : [120, 6];
  const label = (phone ? 24 : 50) * u;
  const long = (n: number) => Math.min(44, Math.max(0, n)) * each * u;
  const black = hit ? Math.max(label, long(hit)) : 0, red = bill ? Math.max(label, long(bill)) + (phone ? 6 : 14) * u : 0;
  const gold = Math.max((left !== cap ? (phone ? 56 : 130) : phone ? 40 : 100) * u, base * u + long(cap) - black - red);
  const whose = who === 'you' ? 'Your' : 'Their';
  return (
    <div
      className="fi-banner" data-who={who} ref={bind(`thing:${who}`)} data-struck={table.beat?.targets?.includes(who) ? '' : undefined}
      title={`${whose} Capital: ${cap}.${bill ? ` The next bill takes ${bill}.` : ''} At 0 ${who === 'you' ? 'you are' : 'they are'} out.`}
    >
      <i className="fi-pole" />
      <div className="fi-cloth">
        <div className="fi-gold" style={{ height: gold }}>
          <Stat of={`${who}.capital`} className="fi-capital" label={`${whose} Capital`} />
          {left !== cap && <span className="fi-left">{minus(left)}</span>}
        </div>
        {hit > 0 && <div className="fi-black" style={{ height: black }}>{minus(-hit)}</div>}
        {bill > 0 && <div className="fi-red" style={{ height: red }}>{minus(-bill)}</div>}
      </div>
      {left <= 0 && cap > 0 && <Star className="fi-ruin" />}
    </div>
  );
}

/** A card that stays beside the floor: a machine on a plank, or an order in its envelope. */
export function Kept({ id, ghost, order = false }: { id: string; ghost: boolean; order?: boolean }) {
  const card = drawn(usePlay<FinanceBoard>().card(id));
  if (!card) return null;
  const known = order && !card.face_down;
  return (
    <Thing id={id} ghost={ghost} className={order ? 'fi-kept fi-order' : 'fi-kept'} data-used={card.used_this_turn ? '' : undefined}>
      <Fitted name={order ? 'face-down' : card.draw} />
      {known && <span className="fi-inside"><Fitted name={card.draw} /></span>}
      {!!card.holds_cash && <Coin><Stat of={`${id}.holds_cash`} /></Coin>}
      <span className="fi-name">{card.name}</span>
    </Thing>
  );
}

export function KeptRow({ who }: { who: Who }) {
  const { zone } = usePlay<FinanceBoard>();
  const machines = zone(`${who}.fixtures`), orders = zone(`${who}.face_down`);
  return (
    <div className="fi-side" data-who={who}>
      {machines.length > 0 && <div className="fi-plank" style={{ '--n': machines.length } as CSSProperties}>{machines.map((c) => <Kept key={c.id} {...c} />)}</div>}
      {orders.length > 0 && <div className="fi-orders">{orders.map((c) => <Kept key={c.id} {...c} order />)}</div>}
    </div>
  );
}

/** What they hold: a bunch of small balloons nobody can read, their Cash, and what they have left to draw. */
export function TheirHand() {
  const { board: { foe } } = usePlay<FinanceBoard>();
  const n = foe.hand_size;
  return (
    <div className="fi-their" title={`${n} cards in their hand`}>
      <div className="fi-bunch" aria-label={`${n} cards in their hand`}>
        {Array.from({ length: n }, (_, i) => {
          const at = i - (n - 1) / 2;
          return <span key={i} style={{ '--at': at, '--up': Math.abs(at) } as CSSProperties}><i /><Fitted name="balloon" /></span>;
        })}
      </div>
      <Coin className="fi-their-cash"><Stat of="foe.cash" floats={false} label="Their Cash" /></Coin>
      <Pile of="foe.library" label="Their library" className="fi-pile"><Crate /></Pile>
      <Pile of="foe.discard" label="Their discard" className="fi-pile"><Scraps /></Pile>
    </div>
  );
}
