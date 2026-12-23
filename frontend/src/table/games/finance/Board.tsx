/** Wall Street on parade day: your balloons in front, theirs behind, the Rates on the line across the street. */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import type { BoardProps } from '../../module';
import type { Move } from '../../types';
import { say } from '../../audio';
import { Here, type Play } from '../../here';
import { Choice, Controls, Pile, Place, Stat, usePlay } from '../../kit';
import { fetchAll, picture } from './art';
import { Blows, Dues, Joins, Numbers, Losses, Throws } from './Blows';
import { bangsOf, letGo, pumped } from './blow';
import { Face } from './Face';
import { Grave, Hand, Opening } from './Hand';
import { Breath } from './Breath';
import { Crash } from './Crash';
import { layoutOf, street, type Spot } from './layout';
import { Bell, Coins, Crowd, Ending, Light, strokeCoin, useStruck } from './Life';
import { Fitted, Crate, Scraps, Slip, minus } from './signs';
import { Air, Sky, type Burst, type Stood } from './Sky';
import { Capital, KeptRow, Tape, TheirHand, Weathered } from './Street';
import { Trader } from './Trader';
import { ahead, drawn, list, rateOn, telling, type FinanceBoard } from './types';
import TERMS from './terms.json';
import { blocksIn } from './wait';
import { bellMove } from './words';

const WHO = ['foe', 'you'] as const;

/** From a point to a point by way of a third, broad where it sets out and sharp where it gets to. */
const taper = (x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, wide: number): string => {
  const far = Math.hypot(x1 - x0, y1 - y0) || 1, x = -(y1 - y0) / far * wide, y = (x1 - x0) / far * wide;
  return `M${x0 + x} ${y0 + y}Q${cx + x * 0.6} ${cy + y * 0.6} ${x1} ${y1}Q${cx - x * 0.6} ${cy - y * 0.6} ${x0 - x} ${y0 - y}Z`;
};

/** Who blocks whom, who bet against whom, the pump's hose, and at whom an attack is aimed: lines that lie between things and follow them. `under`: behind the balloons. */
function Lines({ pairs, under }: { pairs: { from: string; to: string; kind: string }[]; under?: boolean }) {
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
        const d = pair.kind === 'aim' ? taper(x0, y0, (x0 + x1) / 2, Math.max(y0, y1) + a.height * 0.12, x1, y1, a.width * 0.11) : hose ? `M${x0} ${y0}C${x0 + 90} ${y0 + 26} ${x1 - 10} ${y0 - 10} ${x1} ${y1}` : `M${x0} ${y0}Q${(x0 + x1) / 2 + 26} ${(y0 + y1) / 2} ${x1} ${y1}`;
        if (path.getAttribute('d') !== d) path.setAttribute('d', d);
      });
      frame = requestAnimationFrame(draw);
    };
    if (pairs.length) draw();
    return () => cancelAnimationFrame(frame);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, el]);
  return <svg ref={own} className="fi-lines" data-under={under ? '' : undefined} aria-hidden>{pairs.map((p) => <path key={`${p.from}>${p.to}`} data-kind={p.kind} />)}</svg>;
}

const ONLY_MS = 160, FIRST_MS = 420, STROKE_MS = 360;
const UNMEANT_MS = 130; // a stroke that came as the hand let go was not waited for
/** A Trader held over the pump takes one Debt after another for as long as it is held there, and the board shows each; let
 *  go, it has borrowed what it took. Over the coin it pays back the same way. Let go before the first stroke, or tapped
 *  there, it is asked how much. Gives back the strokes so far. */
function usePouring(): { n: number; into: 'pump' | 'cash' | null } {
  const { hold, by, aim, ways, rest, make, table, sent, el } = usePlay<FinanceBoard>();
  const [n, setN] = useState(0);
  /** A stroke is felt and heard: higher as the rubber gets tighter; a coin comes out for it, or goes in. */
  const pull = useCallback((k: number, back: boolean) => {
    pumped.at = performance.now();
    say(back ? 'vent' : `pump${Math.min(5, k)}`, { pan: -0.6 });
    say('coin', { after: 0.23, gain: -2, pan: -0.7 });
    strokeCoin(el('place:pump')?.closest('.fi')?.querySelector<HTMLElement>('.fi-coins') ?? null, el('place:pump'), el('place:cash'), back);
  }, [el]);
  const poured = useRef<{ move: Move; before: Move | null; at: number } | null>(null);
  const into = !ways && by !== 'tap' && hold?.source ? (aim === 'place:pump' ? 'pump' : aim === 'place:cash' ? 'cash' : null) : null;
  const source = hold?.source;
  const { moves } = table;
  const look = useRef(table.look);
  look.current = table.look;
  useEffect(() => {
    const strokes = moves.filter((m) => into && m.source === source && m.kind === (into === 'pump' ? 'borrow' : 'repay') && m.why_not === null).sort((a, b) => a.x! - b.x!);
    if (strokes.length < 2) { // one way only: the frame shows and makes it
      if (!strokes.length) return;
      const once = setTimeout(() => {
        setN(1);
        pull(1, into === 'cash');
      }, ONLY_MS);
      return () => {
        clearTimeout(once);
        setN(0);
      };
    }
    for (const m of strokes) void look.current(m); // each is known by the time its stroke comes
    let k = 0;
    const stroke = () => {
      poured.current = { move: strokes[k], before: poured.current?.move ?? null, at: performance.now() };
      rest(strokes[k]);
      setN(++k);
      pull(k, into === 'cash');
      if (k < strokes.length) timer = setTimeout(stroke, Math.max(170, STROKE_MS - k * 40));
    };
    let timer = setTimeout(stroke, FIRST_MS);
    return () => {
      clearTimeout(timer);
      setN(0);
      if (poured.current) rest(null, poured.current.move);
      poured.current = null;
    };
  }, [into, source, moves, rest, pull]);
  /** It stood in the street all the while: the frame has nothing to bring home from the pump. */
  const stays = useCallback((id: string | null | undefined) => {
    const it = id ? el(`thing:${id}`) : null;
    if (!it) return;
    it.dataset.ownWay = '';
    setTimeout(() => delete it.dataset.ownWay, 1500);
  }, [el]);
  useLayoutEffect(() => {
    if (!sent || (aim !== 'place:pump' && aim !== 'place:cash')) return;
    stays(source);
    if (n) pumped.at = performance.now();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sent, aim, stays]);
  useLayoutEffect(() => {
    if (!ways || !poured.current) return;
    const { move, before, at } = poured.current;
    poured.current = null;
    stays(source);
    pumped.at = performance.now();
    make(before && performance.now() - at < UNMEANT_MS ? before : move);
  }, [ways, make, stays, source]);
  return { n, into };
}

/** Cash is a coin, credit is a pump: a Trader brought to the pump borrows, brought to the coin it pays back. */
function Till({ pumping }: { pumping: boolean }) {
  const { open, board, hold, note, table, sent, aim } = usePlay<FinanceBoard>();
  const air = open('place:pump'), pay = open('place:cash');
  const { n, into } = usePouring();
  const ask = (e: MouseEvent) => {
    if (hold || !table.yours || !(e.target as HTMLElement).closest('[data-place=pump]')) return;
    note(table.moves.some((m) => m.kind === 'borrow' && m.why_not === null) ? 'Hold a Trader over the pump' : 'None of your Traders can take more Debt now', 'place:pump');
  };
  return (
    <div className="fi-till" data-pouring={n ? into : undefined} data-poured={sent && (aim === 'place:pump' || aim === 'place:cash') ? '' : undefined} onClick={ask}>
      <Place name="cash" exact meant className="fi-cash" label="Your Cash" title={TERMS.Cash}>
        <Stat of="you.cash" floats={false} label="Your Cash" />
        <small data-now={pay ? '' : undefined}>{pay ? 'Pay back' : 'Cash'}{into === 'cash' && n > 0 && ` ${n}`}</small>
      </Place>
      <Place name="pump" exact meant className="fi-pump" label="Borrow" title={TERMS.Debt} data-pumping={pumping && !n ? '' : undefined}>
        <Fitted key={n} name="handle" className={n ? 'fi-handle fi-stroke' : 'fi-handle'} /><Fitted name="pump" />
        <small data-now={air ? '' : undefined}>Borrow{into === 'pump' && n > 0 && ` ${n}`}</small>
      </Place>
      <Pile of="you.library" label="Your library" className="fi-pile"><Crate />{board.you.library === 0 && <span className="fi-dry" title={`With no card left to draw you lose ${board.you.empty_draw_costs} Capital`}><Slip>{minus(-board.you.empty_draw_costs)}</Slip></span>}</Pile>
      <Pile of="you.discard" label="Your discard" className="fi-pile"><Scraps /></Pile>
    </div>
  );
}

/** Nobody is seen to have less than no Health: by how much it was too much flies off it. */
const aliveOf = new WeakMap<FinanceBoard, FinanceBoard>();
function alive(board: FinanceBoard): FinanceBoard {
  const had = aliveOf.get(board);
  if (had) return had;
  const under = Object.entries(board.cards).filter(([, c]) => typeof c.health === 'number' && c.health < 0);
  const is = under.length ? { ...board, cards: { ...board.cards, ...Object.fromEntries(under.map(([id, c]) => [id, { ...c, health: 0 }])) } } : board;
  aliveOf.set(board, is);
  return is;
}

export function FinanceTable({ board: now, table }: BoardProps<FinanceBoard>) {
  const at = usePlay<FinanceBoard>();
  const board = alive(useStruck(now, table.beat, table.beatMs, `${table.coming?.n}.${table.beats.length}`));
  const play = useMemo(() => (board === now ? at : { ...at, board, card: (id: string) => board.cards[id] ?? at.card(id) }), [at, board, now]);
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
  useLayoutEffect(() => { if (own.current) own.current.dataset.open = ''; }, []); // who comes from now on is seen to come
  // What is held is drawn beside the board, not in it, and must be as large there.
  useLayoutEffect(() => own.current?.closest<HTMLElement>('.t-table')?.style.setProperty('--u', `${lay.u}px`), [lay.u]);
  const then = ahead(play.preview);
  const won = table.over && !table.over.broke ? table.over.won : null;
  /** The weather is the day's Rate. But whoever wins has the sun, and whoever is out the rain. */
  const rate = won === true ? 0 : won === false ? 3 : Math.min(3, rateOn(then?.tape?.[0]) ?? rateOn(board.tape[0]) ?? 1);

  const { beat, coming } = table;
  // Where each balloon stood last: its scraps fly from there. A string of them goes off from the left to the right.
  const stood = useRef(new Map<string, Stood>());
  const burst = useMemo((): Burst | null => {
    if (!beat || !Array.isArray(beat.burst)) return null;
    const middle = (id: string) => { const at = stood.current.get(id); return at ? at.x + at.w / 2 : 0; };
    return { ids: list(beat.burst).sort((a, b) => middle(a) - middle(b)), at: bangsOf(beat, table.beatMs), n: table.beats.length };
  }, [beat, table.beatMs, table.beats.length]);
  const [rung, ring] = useState(0);
  const [charged, charge] = useState(-1); // on the board with this number Attack was pressed
  const wasOver = useRef(!!table.over), out = board.you.capital <= 0 || board.foe.capital <= 0;
  const rows = WHO.map((who) => ({ who, zone: play.zone(`${who}.floor`).filter((c) => !out || !stood.current.size || stood.current.has(c.id)) })); // nobody comes after the last blow
  const blocks = blocksIn(board.attack, coming), fights = Object.keys(blocks).length > 0;
  const floors = ([foe, you]: typeof rows) => ({ foe: foe.zone.map(({ id }) => ({ id, card: drawn(play.card(id)) })), you: you.zone.map(({ id }) => ({ id, card: drawn(play.card(id)) })) });
  /** While the blows fall, while a string of them goes off, and while two become one, everybody keeps the place he had as it began: nobody closes up behind one who has burst in the middle of it, or been taken in. */
  const stand = useRef<{ lay: typeof lay; places: Map<string, Spot> } | null>(null), kept = beat && (fights || beat.kind === 'join' || beat.joined || (burst && burst.ids.length > 1)) && stand.current?.lay === lay ? stand.current.places : null;
  const places = new Map([...street(lay, floors(rows), blocks, board.active), ...kept ?? []]);
  useLayoutEffect(() => { if (!kept) stand.current = { lay, places }; });
  useEffect(() => {
    const base = own.current?.getBoundingClientRect();
    for (const { who, zone } of rows) {
      for (const { id, ghost } of zone) {
        const it = ghost ? null : play.el(`thing:${id}`), away = stood.current.has(id) && it?.getAnimations?.().some((a) => a.id === 'blow'); // it bursts where it hangs, not where it struck
        const r = away ? null : it?.querySelector('.fi-drawn')?.getBoundingClientRect();
        const card = board.cards[id];
        if (r?.width && base && card) stood.current.set(id, { who, x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height, draw: card.draw, debt: card.debt ?? 0, turned: it?.dataset.turned !== undefined });
      }
    }
    for (const [id, was] of stood.current) {
      if (rows.some(({ zone }) => zone.some((c) => c.id === id && !c.ghost))) continue;
      if (burst) was.gone = true; // its scraps still fly from there; it may come again
      else stood.current.delete(id);
    }
  });
  useEffect(() => fetchAll([...board.you.floor, ...board.foe.floor, ...board.you.hand].map((id) => board.cards[id]?.draw ?? '')), [board]);
  // How many cards they swap says nothing: your own hand is asked for at once.
  const dealt = table.watching && !table.thinking && !table.lookingBack && table.steps[table.steps.length - 1]?.board.phase === 'deal';
  useEffect(() => { if (dealt) table.skip(); }, [dealt, table]);

  const { attack } = board;
  const stands = (id: string) => WHO.some((who) => board[who].floor.includes(id)); // one sent home in the middle of it draws no line from your hand
  const line = list(attack?.line).filter(stands);
  const pairs: { from: string; to: string; kind: string }[] = [];
  for (const [id, card] of Object.entries(board.cards)) {
    const to = card.bet_against && Object.keys(board.cards).find((c) => board.cards[c].called === card.bet_against);
    if (to) pairs.push({ from: `thing:${id}`, to: `thing:${to}`, kind: 'bet' });
  }
  const aims = line.filter((id) => !Object.values(blocks).includes(id)).map((id) => ({ from: `thing:${id}`, to: `thing:${board.active === 'you' ? 'foe' : 'you'}`, kind: 'aim' }));
  const looked = play.preview?.move;
  const air = looked?.kind === 'borrow' ? looked.source : null;
  if (air) pairs.push({ from: 'place:pump', to: `thing:${air}`, kind: 'hose' });

  const end = bellMove(table);
  const lifted = play.hold && !play.sent;
  const { you: purse } = telling(board, play.preview).now;
  const bill = Math.max(0, purse.capital - purse.capital_after_bill);
  const force = line.reduce((sum, id) => sum + (board.cards[id]?.attack ?? 0), 0);
  const deal = board.phase === 'deal';
  const first = table.steps.filter((s) => s.by === 'you').length < 2, [begins] = useState(!deal && first); // a lesson: its first move is made before the board is seen
  const picks = table.moves.filter((m) => m.kind === 'pick');
  const lit = WHO.find((who) => play.open(`place:${who === 'foe' ? 'street' : 'home'}`));
  /** The bell rings under the finger, not when the server has answered. */
  const press = (e: MouseEvent) => {
    const on = (e.target as HTMLElement).closest<HTMLElement>('.t-end');
    if (!on || lifted || !end || end.why_not || on.dataset.quiet !== undefined) return;
    if (end.kind === 'fight') charge(table.step?.n ?? -1);
    if (end.kind !== 'end') return;
    say('bell', { pan: 0.6 });
    ring((n) => n + 1);
  };
  useLayoutEffect(() => {
    const id = play.sent && play.hold?.source, places = id ? [document.querySelector('.t-held'), play.el(`thing:${id}`)] : [];
    const from = places.map((it) => it?.querySelector('.fi-waiting-air .fi-fitted')?.getBoundingClientRect()).find((r) => r?.width);
    if (id && from) Object.assign(letGo, { draw: board.cards[id]?.draw, from });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [play.sent]);
  const theirs = board.phase !== 'deal' && board.active === 'foe';
  return (
    <Here.Provider value={play as unknown as Play}>
    <div ref={own} className="fi" data-beat={beat?.kind} data-own-light="" data-own-shown="" data-mine={coming?.by === 'you' && coming.source === table.shows?.id && !table.page?.watch ? '' : undefined} data-turn={theirs ? 'foe' : 'you'} data-closing={burst ? '' : undefined} data-rate={rate} data-phone={lay.phone ? '' : undefined} data-phase={board.phase} style={{ '--u': `${lay.u}px`, '--ledge': `${lay.H - lay.ledge}px`, '--hand': Math.max(4, board.you.hand.length) } as CSSProperties}>
      {[0, 1, 2, 3].map((r) => <Weathered key={r} on={r === rate} src={picture(`street-${lay.phone ? 'phone' : 'desk'}${r}`)} />)}
      <Crowd key={rate} lay={lay} rate={rate} />
      <Light lay={lay} on={theirs ? 'foe' : 'you'} />
      {won !== true && <Air rate={rate} />}
      <Sky burst={burst} stood={stood} party={won === true} />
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
      <Lines pairs={aims} under />
      <Lines pairs={pairs} />
      {rows.map(({ zone, who }) => zone.map((c, i) => <Trader key={c.id} id={c.id} ghost={c.ghost} spot={places.get(c.id)!} lay={lay} stood={stood} z={places.get(c.id)!.fights ? 13 : (who === 'you' ? 12 : 4) + (i % 2)} />))}
      {lit && <span className="fi-half-word" style={{ top: lay.half[lit].y + (lit === 'foe' ? 6 : 0) * lay.u }}>{lit === 'foe' ? 'Attack' : 'Call back'}</span>}
      {board.phase === 'block' && table.yours && !play.hold && !Object.keys(attack?.blocks ?? {}).length && <p className="fi-say">They attack for {force}. Drag a Trader onto an attacker to block it, one to each.</p>}
      <div className="fi-ledge" />
      <Till pumping={!!air} />
      {!deal && <Grave />}
      {!deal && <Hand deals={begins && first} />}
      {deal && <Opening />}
      <div className="fi-controls" data-end={lifted ? 'hold' : end?.kind ?? 'wait'} data-off={end?.why_not ? '' : undefined} onClick={press}>
        <Controls />
        <Bell rung={rung} />
        {!lifted && end?.kind === 'end' && bill > 0 && <span className="fi-toll" title={`Ending your turn costs ${bill} Capital`}><Slip>{minus(-bill)}</Slip></span>}
        {/* With no bill today the frame's reminder stands in this place. */}
        {!lifted && end?.kind === 'end' && board.you.bill > 0 && purse.debt * purse.rate === bill && <span className="fi-sum">{purse.debt} Debt × Rate {purse.rate}</span>}
        {!lifted && end?.kind === 'fight' && <b className="fi-force">{force}</b>}
      </div>
      {picks.length > 0 && <div className="fi-ask"><Choice moves={picks} title={board.ask?.words}>{(m) => <span data-look={m.source ?? undefined}><Face id={m.source!} card={board.cards[m.source!]} size="large" /></span>}</Choice></div>}
      <Breath pressed={charged === table.step?.n && (table.busy || table.steps.length > charged + 1)} u={lay.u} />
      <Blows />
      <Losses />
      <Coins />
      {table.over && !table.lookingBack && <Ending won={won} was={wasOver.current} />}
      <Throws />
      <Joins />
      <Numbers />
      <Dues stood={stood} burst={burst} />
      <Crash burst={burst} u={lay.u} />
    </div>
    </Here.Provider>
  );
}
