/** What hangs over the street and stands at its sides: the Rates to come, both Capitals, what the other side holds. */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { Pile, Stat, Thing, usePlay } from '../../kit';
import type { Who } from '../../types';
import { isPainted, paints } from './art';
import { fly } from './bits';
import { BREATH, OPENS_AFTER, OPENS_MS, holdsBack } from './blow';
import type { Layout } from './layout';
import { billSays, fightSays, flagSays, gainSays, leftSays, ownSays, slipSays, stoppable, sum, type Blocked } from './says';
import { Coin, Crate, Doom, Fitted, Scraps, Slip, TapAgain, Weather, minus } from './signs';
import { drawn, list, num, rateOn, telling, type FinanceBoard } from './types';

/** The street in one weather. It comes once it can be drawn, and hides what was there. */
export function Weathered({ src, on }: { src: string; on: boolean }) {
  const [there, setThere] = useState(() => isPainted(src));
  useEffect(() => {
    let gone = false;
    void paints(src).then(() => { if (!gone) setThere(true); });
    return () => {
      gone = true;
    };
  }, [src]);
  return <i className="fi-street" data-on={on && there ? '' : undefined} style={{ backgroundImage: `url(${src})` }} />;
}

const out = (who: Who) => (who === 'you' ? 'You are out then.' : 'They are out then.');

/** Today's Rate and the next three, and what both sides would pay for their Debt on each of those three: today's bill hangs from the banners. */
export function Tape() {
  const { board, preview, bind, table } = usePlay<FinanceBoard>();
  const { tape: days, after } = telling(board, preview);
  // A day is over: its flag has come off the line, and the others are drawn along by one place.
  const line = useRef<HTMLDivElement | null>(null), hung = useRef(new Map<string, number>());
  const today = days[0]?.day;
  const ref = useCallback((el: HTMLDivElement | null) => {
    line.current = el;
    bind('thing:tape')(el);
  }, [bind]);
  useLayoutEffect(() => {
    const flags = [...line.current?.querySelectorAll<HTMLElement>('.fi-flag') ?? []], was = hung.current;
    hung.current = new Map(flags.map((f) => [f.dataset.day!, f.offsetLeft]));
    if (!was.size || !was.has(String(today)) || !was.get(String(today)) || table.lookingBack) return;
    say('line');
    if (still()) return;
    flags.forEach((f, i) => {
      const from = was.get(f.dataset.day!) ?? f.offsetLeft + f.offsetWidth * 1.5;
      f.animate?.([{ translate: `${from - f.offsetLeft}px 0`, rotate: '0deg', opacity: was.has(f.dataset.day!) ? 1 : 0 }, { translate: '0 0', rotate: `${4 - i}deg`, opacity: 1, offset: 0.62 }, { rotate: `${i - 3}deg`, offset: 0.82 }, { translate: '0 0', rotate: '0deg' }], { duration: 620, delay: i * 25, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'backwards' });
    });
  }, [today, table.lookingBack]);
  // A card has changed a Rate: that day's flag is turned over (it was said in words that lay over the flag beside it, 2026-12-29).
  const rates = board.tape.map((d, i) => `${d.day}:${rateOn(d, i ? undefined : board.active)}`), read = useRef(rates);
  useLayoutEffect(() => {
    const was = new Map(read.current.map((r) => r.split(':') as [string, string]));
    read.current = rates;
    if (table.lookingBack || still()) return;
    for (const r of rates) {
      const [day, rate] = r.split(':'), had = was.get(day);
      if (had === undefined || had === rate || (day === String(today) && read.current[0] !== rates[0])) continue;
      line.current?.querySelector<HTMLElement>(`[data-day="${day}"] .fi-flag-cloth`)?.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.18, .06)', offset: 0.28, easing: 'ease-out' }, { transform: 'scale(1.42)', offset: 0.55, easing: 'ease-in-out' }, { transform: 'scale(1.36)', offset: 0.74, easing: 'ease-in-out' }, { transform: 'scale(1)' }], { duration: 760 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rates.join()]);
  return (
    <div className="fi-tape" ref={ref} role="group" aria-label="The Rate, today and the next three days">
      {days.map((d, i) => {
        const by = i ? undefined : board.active, rate = rateOn(d, by) ?? rateOn(board.tape[i], by) ?? 0, printed = num(d.rate) ?? board.tape[i]?.rate ?? rate;
        return (
          <div key={d.day ?? i} data-day={d.day ?? i} className="fi-flag" data-asks="" data-today={i === 0 ? '' : undefined} data-due={i === 0 && table.beat?.kind === 'owing' ? '' : undefined} data-say={flagSays(i, rate, d)}>
            <span className="fi-flag-cloth">{i < 2 && <small>{i ? 'tomorrow' : 'Rate today'}</small>}<Weather rate={rate} />{printed !== rate && <s>{printed}</s>}<b>{rate}</b></span>
            <span className="fi-flag-slips">
              {i > 0 && (['you', 'foe'] as const).map((who) => {
                const pays = num(who === 'you' ? d.your_bill : d.their_bill) ?? 0, own = num(who === 'you' ? d.your_rate : d.their_rate), other = own !== null && own !== rate, gone = d[who === 'you' ? 'you_out' : 'they_out'] === true;
                return (pays > 0 || other) && (
                  <span key={who} className="fi-pays" data-who={who} data-say={pays > 0 ? `${slipSays(who, d, i, after[who].debt)}${gone ? ` ${out(who)}` : ''}` : ownSays(who, i, own!)}>
                    {pays > 0 && <Slip>{minus(-pays)}</Slip>}{other && <em><Weather rate={own} />{own}</em>}{pays > 0 && gone && <Doom />}
                  </span>
                );
              })}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** A side's Capital: a long banner. What the lined-up attack or the card in the hand takes hangs black at its foot, and the coming bill red, with what is left over the tear;
 *  where more comes in until then than goes, a strip of its own cloth is pinned there. The number, less the strips, is always what is left. */
/** `aimed`: an attack may go for it; true, it does if one lets go now. */
export function Capital({ who, lay, aimed }: { who: Who; lay: Layout; aimed?: boolean }) {
  const { board, preview, bind, table } = usePlay<FinanceBoard>();
  const { phone, side, u } = lay;
  /** While the blows of an attack fall it says what is, and nothing of what was foreseen: with five attackers it said "+16" to one who was losing 18 (2026-12-29). */
  const decides = !!table.coming && (table.coming.board.you.capital <= 0 || table.coming.board.foe.capital <= 0); // as the last one is told, too: a red -8 with a skull came up between the -2 one had been promised and the blow (2026-12-29)
  const falls = !!table.beat && (list(board.attack?.line).length > 0 || decides), all = telling(falls ? { ...board, attack: null } : board, preview), now = all.now, after = falls ? all.now : all.after;
  const cap = board[who].capital, told = now[who].capital /* the number says this itself */, fought = after[who].capital;
  const hit = Math.max(0, cap - fought), card = Math.max(0, cap - told);
  // What an attack does is not certain before they have blocked, where one of them can or an order of theirs lies face down: its strip is an outline until then.
  const { attack, phase } = board, struck = !falls && board.active !== who && list(attack?.line).length > 0, stops = struck && stoppable(board, who);
  const blocked: Blocked = !struck ? null : phase === 'block' ? 'now' : stops ? 'open' : null, open = stops && hit > card && !(phase === 'block' && who === 'you');
  // Until the bill is paid more may happen than the bill (what dies with the turn, what is gained): the red is what all of it takes.
  const stood = preview && !preview.move.source ? sum(attack?.as_it_stands?.[who].fight_takes ?? []) : 0; // looked at, the fight says the same as before: 12 for one who has 11
  const took = Math.max(stood, card + (hit > card ? sum(after[who].fight_takes) : 0)), says = Math.max(hit, took); // a blow may be more than there is left
  const bill = !falls && cap > 0 && fought > 0 ? Math.max(0, fought - after[who].capital_after_bill) : 0; // who is out by then pays none
  const left = falls ? told : bill || after[who].bill || fought <= 0 ? after[who].capital_after_bill : fought;
  const [base, each] = phone ? (who === 'you' ? [62, 4.4] : [56, 3.2]) : side ? (who === 'you' ? [100, 6] : [96, 5.2]) : who === 'you' ? [150, 7.6] : [120, 6];
  const label = (phone ? 24 : 62) * u; // the number whole over the notch of the cloth
  const long = (n: number) => Math.min(44, Math.max(0, n)) * each * u;
  const ends = left <= 0 ? (phone ? 14 : 34) * u : 0; // the skull stands at its foot, clear of its number
  const black = hit ? Math.max(label, long(hit)) + (bill ? 0 : ends) : 0, red = bill ? Math.max(label, long(bill)) + (phone ? 6 : 14) * u + ends : 0;
  /** What comes in until then and is more than what goes (2026-12-29: 29, an attack of 9, and 21 was left). */
  const gain = left > 0 ? Math.max(0, left - (Math.max(cap, told) - (hit ? says : 0) - bill)) : 0, more = gain ? label + (phone ? 6 : 14) * u : 0;
  const gold = Math.max((left !== cap ? (phone ? 56 : 130) : phone ? 40 : 100) * u, base * u + long(cap) - black - red - more);
  const whose = who === 'you' ? 'Your' : 'Their';
  // What it has lost is torn off its foot and comes down.
  const pole = useRef<HTMLDivElement | null>(null);
  const ref = useCallback((el: HTMLDivElement | null) => {
    pole.current = el;
    bind(`thing:${who}`)(el);
  }, [bind, who]);
  const real = board[who].capital, was = useRef({ real, tall: 0, black: 0, red: 0 }); // what a card would cost is shown, and nothing falls for it
  const fell = real < was.current.real;
  useLayoutEffect(() => {
    const before = was.current, tall = gold + black + red + more, el = pole.current;
    was.current = { real, tall, black, red };
    if (real >= before.real || !el || table.lookingBack || still() || board[who === 'you' ? 'foe' : 'you'].capital <= 0) return; // whoever has won loses nothing more that anybody has to see
    const paid = /^(bill|capital)$/.test(table.beat?.kind ?? ''), off = Math.max((phone ? 16 : 34) * u, before.tall - tall), lean = who === 'you' ? 1 : -1;
    const piece = document.createElement('i');
    piece.className = 'fi-torn';
    piece.dataset.of = paid && before.red ? 'red' : before.black ? 'black' : who;
    piece.textContent = real <= 0 || /^(blow|bill|capital)$/.test(table.beat?.kind ?? '') ? '' : minus(real - before.real); // of these it is said large (`tells` in Blows.tsx)
    Object.assign(piece.style, { height: `${off}px`, top: `${Math.max(0, before.tall - off)}px` });
    fly(el, piece, [
      { translate: '0 0', rotate: '0deg', opacity: 1, easing: 'ease-out' }, { translate: `${lean * 10 * u}px ${26 * u}px`, rotate: `${lean * 9}deg`, opacity: 1, offset: 0.2, easing: 'cubic-bezier(.5,.1,.9,.7)' },
      { translate: `${lean * -14 * u}px ${190 * u}px`, rotate: `${lean * -13}deg`, opacity: 1, offset: 0.7, easing: 'linear' }, { translate: `${lean * 6 * u}px ${290 * u}px`, rotate: `${lean * 6}deg`, opacity: 0 },
    ], { duration: 880, delay: real <= 0 ? BREATH : 0 }); // the last of it hangs on until the banner falls
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [real, gold, black, red, more]);
  return (
    <div
      className="fi-banner" data-may-cover={side ? '' : undefined} data-aim={aimed === undefined ? undefined : aimed ? 'on' : 'may'} data-who={who} data-fell={fell ? '' : undefined} ref={ref} data-struck={table.beat?.targets?.includes(who) ? '' : undefined}
    >
      <i className="fi-pole" />
      <div className="fi-cloth">
        <div className="fi-gold" style={{ height: gold }} data-say={`${whose} Capital: ${cap}. At 0 ${who === 'you' ? 'you are' : 'they are'} out.`} /* all of the cloth: a finger held beside the number was told nothing (2026-12-29) */>
          <span><Stat of={`${who}.capital`} held={holdsBack(table)} className="fi-capital" label={`${whose} Capital`} /></span>
          {cap > 0 && left !== told && <span className="fi-left" data-open={open ? '' : undefined} data-say={leftSays(who, left, { card: card > 0, attack: hit > card, bill: bill > 0, gain }, blocked)}>{Math.max(0, left)}</span>}
        </div>
        {hit > 0 && <div className="fi-black" data-open={open ? '' : undefined} style={{ height: black }} data-say={fightSays(who, after[who], card, blocked)}>{minus(-says)}</div>}
        {bill > 0 && <div className="fi-red" style={{ height: red }} data-say={billSays(who, after[who], bill)}>{minus(-bill)}</div>}
        {gain > 0 && <div className="fi-more" data-open={open ? '' : undefined} style={{ height: more }} data-say={gainSays(who, after[who], gain, struck && !hit, blocked)}>+{gain}</div>}
      </div>
      {left <= 0 && cap > 0 && <Doom className="fi-ruin" says={`${who === 'you' ? 'You' : 'They'} would be out${open ? ', if nobody blocks' : ''}.`} />}
      <TapAgain at={`thing:${who}`} />
    </div>
  );
}

/** Whether an order of theirs that never sprang lies open: when the match is over, and their banner or yours has fallen. */
function useOpened(theirs: boolean) {
  const [out, open] = useState(theirs), inside = useRef<HTMLSpanElement>(null), was = useRef(out);
  useEffect(() => {
    if (!theirs) return open(false);
    const soon = setTimeout(() => open(true), OPENS_AFTER);
    return () => clearTimeout(soon);
  }, [theirs]);
  useLayoutEffect(() => {
    const it = inside.current, opens = out && !was.current;
    was.current = out;
    if (!opens || !it || still() || typeof it.animate !== 'function') return;
    it.previousElementSibling?.animate([{ scale: '1 1', easing: 'cubic-bezier(.3,.4,.6,1)' }, { scale: '.05 1.06', offset: 0.45, easing: 'cubic-bezier(.4,0,.9,.6)' }, { scale: '1 1' }], { duration: OPENS_MS });
    it.animate([{ translate: '0 60%', scale: '.2', opacity: 0 }, { translate: '0 40%', scale: '.4', opacity: 1, offset: 0.1 }, { translate: '0 -8%', scale: '1.12', offset: 0.65 }, { translate: '0 0', scale: '1' }], { duration: OPENS_MS, delay: OPENS_MS * 0.45, fill: 'backwards', easing: 'ease-out' });
  }, [out]);
  return { out, inside };
}

/** A card that stays beside the floor: a machine on a plank, or an order in its envelope. */
export function Kept({ id, ghost, order = false }: { id: string; ghost: boolean; order?: boolean }) {
  const { card: find, table: { beat } } = usePlay<FinanceBoard>(), card = drawn(find(id)), known = order && !!card && !card.face_down;
  const { out, inside } = useOpened(known && card.side === 'foe');
  if (!card) return null;
  return (
    <Thing id={id} ghost={ghost} className={order ? 'fi-kept fi-order' : 'fi-kept'} data-out={out ? '' : undefined} data-does={list(beat?.doers).includes(id) ? '' : undefined} data-used={card.used_this_turn ? '' : undefined}>
      <Fitted name={order ? 'face-down' : card.draw} />
      {known && (out || card.side !== 'foe') && <span ref={inside} className="fi-inside"><Fitted name={card.draw} /></span>}
      {!!card.holds_cash && <Coin><Stat of={`${id}.holds_cash`} /></Coin>}
      <span className="fi-name">{card.name}</span>
      <TapAgain at={`thing:${id}`} />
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

/** A discard tells of itself and not of the card on top of it: that one cannot be seen on it. */
export function Discard({ who }: { who: Who }) {
  const n = usePlay<FinanceBoard>().board[who].discard.length, label = who === 'you' ? 'Your discard' : 'Their discard';
  return (
    <Pile of={`${who}.discard`} label={label} className="fi-pile">
      <Scraps /><i className="fi-pile-says" data-own-touch="" aria-label={`${label}: ${n}`} data-say={n ? 'What has burst or been used up. Open it to look through it.' : 'What bursts or is used up comes here.'} />
    </Pile>
  );
}

/** What they hold: a bunch of small balloons nobody can read, their Cash, and what they have left to draw. */
export function TheirHand({ lay }: { lay: Layout }) {
  const { board: { foe, you, phase } } = usePlay<FinanceBoard>();
  const n = foe.hand_size, more = phase === 'deal' && n !== you.hand.length ? ` Whoever goes second begins with ${Math.abs(n - you.hand.length)} more: ${n > you.hand.length ? 'that is them' : 'that is you'}.` : '', held = `${n} ${n === 1 ? 'card' : 'cards'} in their hand${more && '.'}${more}`;
  return (
    <div className="fi-their" title={held} style={{ top: lay.counts - (lay.phone ? 31 : lay.side ? 116 : 124) * lay.u }}>
      <div className="fi-bunch" data-their-hand="" aria-label={held}>
        {Array.from({ length: n }, (_, i) => {
          const at = i - (n - 1) / 2;
          return <span key={i} style={{ '--at': at, '--up': Math.abs(at) } as CSSProperties}><i /><Fitted name="balloon" /></span>;
        })}
      </div>
      <Coin className="fi-their-cash"><Stat of="foe.cash" floats={false} label="Their Cash" /></Coin>
      <Pile of="foe.library" label="Their library" className="fi-pile"><Crate /></Pile>
      <Discard who="foe" />
    </div>
  );
}
