/** Wall Street on parade day: your balloons in front, theirs behind, the Rates on the line across the street. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { BoardProps } from '../../module';
import { Choice, Controls, Pile, Place, Stat, usePlay } from '../../kit';
import { fetchAll, picture } from './art';
import { Blows, Dues, Joins, Throws } from './Blows';
import { Face } from './Face';
import { Grave, Hand, Opening } from './Hand';
import { layoutOf, spots } from './layout';
import { Fitted, Crate, Scraps, Slip, minus } from './signs';
import { Sky, type Stood } from './Sky';
import { Capital, KeptRow, Tape, TheirHand } from './Street';
import { Trader } from './Trader';
import { ahead, drawn, list, num, rateOn, type Card, type FinanceBoard } from './types';
import TERMS from './terms.json';
import { endMove } from './words';

const WHO = ['foe', 'you'] as const;

/** Who blocks whom, who bet against whom, and the pump's hose: lines that lie between things and follow them. */
function Lines({ pairs }: { pairs: { from: string; to: string; kind: string }[] }) {
  const { el } = usePlay();
  const own = useRef<SVGSVGElement>(null);
  const key = pairs.map((p) => `${p.from}>${p.to}`).join();
  useEffect(() => {
    let frame = 0;
    const draw = () => {
      const box = own.current?.getBoundingClientRect();
      own.current?.querySelectorAll('path').forEach((path, i) => {
        const pair = pairs[i]; // none yet for a line drawn a moment before this effect runs again
        const a = pair && el(pair.from)?.getBoundingClientRect(), b = pair && el(pair.to)?.getBoundingClientRect();
        if (!a || !b || !box) return path.setAttribute('d', '');
        const hose = pair.kind === 'hose';
        const x0 = a.left + a.width * (hose ? 0.92 : 0.5) - box.left, y0 = a.top + a.height * (hose ? 0.8 : 0.35) - box.top;
        const x1 = b.left + b.width / 2 - box.left, y1 = b.top + b.height * (hose ? 0.86 : 0.55) - box.top;
        const d = hose ? `M${x0} ${y0}C${x0 + 90} ${y0 + 26} ${x1 - 10} ${y0 - 10} ${x1} ${y1}` : `M${x0} ${y0}Q${(x0 + x1) / 2 + 26} ${(y0 + y1) / 2} ${x1} ${y1}`;
        if (path.getAttribute('d') !== d) path.setAttribute('d', d);
      });
      frame = requestAnimationFrame(draw);
    };
    if (pairs.length) draw();
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, el]);
  return <svg ref={own} className="fi-lines" aria-hidden>{pairs.map((p) => <path key={`${p.from}>${p.to}`} data-kind={p.kind} />)}</svg>;
}

/** Cash is a coin, credit is a pump: a Trader brought to the pump borrows, brought to the coin it pays back. */
function Till({ pumping }: { pumping: boolean }) {
  const { open, board } = usePlay<FinanceBoard>();
  const air = open('place:pump'), pay = open('place:cash');
  return (
    <div className="fi-till">
      <Place name="cash" exact className="fi-cash" label="Your Cash" title={TERMS.Cash}>
        <Stat of="you.cash" floats={false} label="Your Cash" />
        <small data-now={pay ? '' : undefined}>{pay ? 'Pay back' : 'Cash'}</small>
      </Place>
      <Place name="pump" exact className="fi-pump" label="Borrow" title={TERMS.Debt} data-pumping={pumping ? '' : undefined}>
        <Fitted name="handle" className="fi-handle" /><Fitted name="pump" />
        <small data-now={air ? '' : undefined}>Borrow</small>
      </Place>
      <Pile of="you.library" label="Your library" className="fi-pile"><Crate />{board.you.library === 0 && <span className="fi-dry" title={`With no card left to draw you lose ${board.you.empty_draw_costs} Capital`}><Slip>{minus(-board.you.empty_draw_costs)}</Slip></span>}</Pile>
      <Pile of="you.discard" label="Your discard" className="fi-pile"><Scraps /></Pile>
    </div>
  );
}

export function FinanceTable({ board, table }: BoardProps<FinanceBoard>) {
  const play = usePlay<FinanceBoard>();
  const own = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 1728, h: 894 });
  useLayoutEffect(() => {
    const el = own.current;
    if (!el) return;
    const measure = () => setSize((was) => (was.w === el.clientWidth && was.h === el.clientHeight ? was : { w: el.clientWidth, h: el.clientHeight }));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const lay = useMemo(() => layoutOf(size.w || 1728, size.h || 894), [size]);
  // What is held is drawn beside the board, not in it, and must be as large there.
  useLayoutEffect(() => own.current?.closest<HTMLElement>('.t-table')?.style.setProperty('--u', `${lay.u}px`), [lay.u]);
  const then = ahead(play.preview);
  const rate = Math.min(3, rateOn(then?.tape?.[0]) ?? rateOn(board.tape[0]) ?? 1);

  // Where each balloon stood last: its scraps fly from there.
  const stood = useRef(new Map<string, Stood>());
  const rows = WHO.map((who) => {
    const zone = play.zone(`${who}.floor`);
    return { who, zone, at: spots(lay, who, zone.map((c) => drawn(play.card(c.id)))) };
  });
  useEffect(() => {
    const base = own.current?.getBoundingClientRect();
    for (const { zone } of rows) {
      for (const { id, ghost } of zone) {
        const r = ghost ? null : play.el(`thing:${id}`)?.getBoundingClientRect();
        const card = board.cards[id];
        if (r && base && card) stood.current.set(id, { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height, draw: card.draw, debt: card.debt ?? 0 });
      }
    }
  });
  useEffect(() => fetchAll([...board.you.floor, ...board.foe.floor, ...board.you.hand].map((id) => board.cards[id]?.draw ?? '')), [board]);
  useEffect(() => { for (let r = 0; r < 4; r++) new Image().src = picture(`street-${lay.phone ? 'phone' : 'desk'}${r}`); }, [lay.phone]);
  // How many cards they swap says nothing: your own hand is asked for at once.
  const dealt = table.watching && !table.thinking && !table.lookingBack && table.steps[table.steps.length - 1]?.board.phase === 'deal';
  useEffect(() => { if (dealt) table.skip(); }, [dealt, table]);
  const beat = table.beat;
  const burst = useMemo(() => (beat && Array.isArray(beat.burst) ? { ids: list(beat.burst), n: table.beats.length } : null), [beat, table.beats.length]);

  const attack = board.attack;
  const pairs = Object.entries(attack?.blocks ?? {}).map(([b, a]) => ({ from: `thing:${b}`, to: `thing:${a}`, kind: 'block' }));
  for (const [id, card] of Object.entries(board.cards)) {
    const to = card.bet_against && Object.keys(board.cards).find((c) => board.cards[c].called === card.bet_against);
    if (to) pairs.push({ from: `thing:${id}`, to: `thing:${to}`, kind: 'bet' });
  }
  for (const id of list(attack?.line)) {
    if (!Object.values(attack?.blocks ?? {}).includes(id)) pairs.push({ from: `thing:${id}`, to: `thing:${board.active === 'you' ? 'foe' : 'you'}`, kind: 'aim' });
  }
  const looked = play.preview?.move;
  const air = looked?.kind === 'borrow' ? looked.source : null;
  if (air) pairs.push({ from: 'place:pump', to: `thing:${air}`, kind: 'hose' });

  const end = endMove(table.moves);
  const bill = num(then?.you?.bill) ?? board.you.bill;
  const line = list(attack?.line);
  const force = line.reduce((sum, id) => sum + (board.cards[id]?.attack ?? 0), 0);
  const deal = board.phase === 'deal';
  const picks = table.moves.filter((m) => m.kind === 'pick');
  const sprung = beat?.kind === 'spring' ? (beat.order as Card) : null;
  const lit = WHO.find((who) => play.open(`place:${who === 'foe' ? 'street' : 'home'}`));
  return (
    <div ref={own} className="fi" data-rate={rate} data-phone={lay.phone ? '' : undefined} data-phase={board.phase} style={{ '--u': `${lay.u}px`, '--ledge': `${lay.H - lay.ledge}px`, '--hand': Math.max(4, board.you.hand.length) } as CSSProperties}>
      {[0, 1, 2, 3].map((r) => <i key={r} className="fi-street" data-on={r === rate ? '' : undefined} style={{ backgroundImage: r === rate || size.w ? `url(${picture(`street-${lay.phone ? 'phone' : 'desk'}${r}`)})` : undefined }} />)}
      <Sky rate={rate} burst={burst} stood={stood} calm={!!play.hold || deal} />
      <Tape />
      {WHO.map((who) => (
        <Place
          key={who} name={who === 'foe' ? 'street' : 'home'} exact className="fi-half" data-who={who} label={who === 'foe' ? 'Up the street: attack' : 'Your side'}
          style={{ left: who === 'foe' ? 0 : lay.half.you.x, top: lay.half[who].y, width: who === 'foe' ? lay.W : lay.half.you.w, height: lay.half[who].h }}
        >
        </Place>
      ))}
      <Capital who="foe" lay={lay} />
      <Capital who="you" lay={lay} />
      <KeptRow who="foe" />
      <KeptRow who="you" />
      <TheirHand />
      <Lines pairs={pairs} />
      {rows.map(({ zone, at }) => zone.map((c, i) => <Trader key={c.id} id={c.id} ghost={c.ghost} spot={at[i]} lay={lay} z={(zone === rows[1].zone ? 12 : 4) + (i % 2)} />))}
      {lit && <span className="fi-half-word" style={{ top: lay.half[lit].y + (lit === 'foe' ? 6 : 0) * lay.u }}>{lit === 'foe' ? 'Attack' : 'Call back'}</span>}
      {board.phase === 'block' && table.yours && !play.hold && !Object.keys(attack?.blocks ?? {}).length && <p className="fi-say">They attack for {force}. Drag a Trader onto an attacker to block it, one to each.</p>}
      <div className="fi-ledge" />
      <Till pumping={!!air} />
      {!deal && <Grave />}
      {!deal && <Hand />}
      {deal && <Opening />}
      <div className="fi-controls" data-end={play.hold ? 'hold' : end?.kind ?? 'wait'} data-off={end?.why_not ? '' : undefined}>
        <Controls />
        {!play.hold && end?.kind === 'end' && bill > 0 && <span className="fi-toll" title={`Ending your turn costs ${bill} Capital`}><Slip>{minus(-bill)}</Slip></span>}
        {/* With no bill today the frame's reminder stands in this place. */}
        {!play.hold && end?.kind === 'end' && board.you.bill > 0 && <span className="fi-sum">{num(then?.you?.debt) ?? board.you.debt} Debt × Rate {num(then?.you?.rate) ?? board.you.rate}</span>}
        {!play.hold && end?.kind === 'fight' && <b className="fi-force">{force}</b>}
      </div>
      {picks.length > 0 && <div className="fi-ask"><Choice moves={picks} title={board.ask?.words}>{(m) => <span data-look={m.source ?? undefined}><Face id={m.source!} card={board.cards[m.source!]} size="large" /></span>}</Choice></div>}
      <Blows />
      <Throws />
      <Joins />
      <Dues stood={stood} />
      {sprung && <div className="fi-sprung"><Face id="" card={sprung} size="large" /></div>}
    </div>
  );
}
