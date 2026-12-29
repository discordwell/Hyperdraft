/** Your hand: balloons that wait on the ledge, each tied to its price. The opening hand is shown as whole cards. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import { CardBack, Hand as Fan, MoveButton, Stat, Thing, usePlay } from '../../kit';
import { awayBy, still } from '../../kit/motion';
import { sprite } from './art';
import { Face } from './Face';
import { Coin, Fitted } from './signs';
import { drawn, type FinanceBoard } from './types';

function Waiting({ id, nth }: { id: string; nth: number }) {
  const { card: find, board, table } = usePlay<FinanceBoard>();
  const card = drawn(find(id)), own = (table.page?.moves ?? []).filter((m) => m.source === id);
  if (!card) return null;
  const s = sprite(card.draw);
  const dear = (card.cost ?? 0) > board.you.cash || (own.length > 0 && own.every((m) => m.why_not !== null)); // too dear, or nothing it could do now: a second Poison Pill stood as bright as what could be played (2026-12-28)
  return (
    <div className="fi-waiting" data-kind={card.kind} data-dear={dear ? '' : undefined} style={{ '--limp': 0.8 + 0.1 * Math.min(7, card.cost ?? 1), '--nth': nth } as CSSProperties}>
      <i className="fi-string" />
      <span className="fi-waiting-air" style={{ aspectRatio: `${s.w} / ${s.h}` }}><Fitted name={card.draw} /></span>
      {card.kind === 'trader' && (
        <span className="fi-row"><span className="fi-pin"><Fitted name="pin" /><b>{card.attack}</b></span><span className="fi-patch"><b>{card.health}</b></span></span>
      )}
      <Coin><Stat of={`${id}.cost`} floats={false} good="down" label="Costs" /></Coin>
      <span className="fi-waiting-name" data-long={card.name.length > 13 ? '' : undefined}>{card.name}</span>
    </div>
  );
}

/** `deals`: the match begins with these, and nobody is asked which to keep (a lesson): they are dealt here. */
export function Hand({ deals = false }: { deals?: boolean }) {
  const { board: { you } } = usePlay<FinanceBoard>();
  return <Fan className={`fi-hand${deals ? ' fi-deals' : ''}${you.hand.length > 7 ? ' fi-many' : ''}`} fan={0} above>{(c) => <Waiting id={c.id} nth={you.hand.indexOf(c.id)} />}</Fan>;
}

/** So long the first hand is held out once more, with what came for the cards that were given back, in ms; `leaves` in index.tsx keeps the first turn waiting as long. */
export const freshMs = (n: number): number => 1250 + 260 * n;
/** What came for those you gave back in the first hand: the rules draw it behind the cards you kept. */
export const freshIn = (before: FinanceBoard, now: FinanceBoard): string[] => {
  const gone = before.you.hand.filter((id) => !now.you.hand.includes(id)).length;
  return before.phase === 'deal' && gone ? now.you.hand.slice(before.you.hand.length - gone, before.you.hand.length) : [];
};
/** The first hand as it lies before you: each card once, and what comes for one that is given back comes into its gap. It is held out for a moment longer than the question,
 *  also where the first turn begins at once, and only then goes down to the ledge (it lay there twice, over the cards that were kept, 2026-12-29). */
export function useFirstHand(board: FinanceBoard, lookingBack: boolean): string[] | null {
  const was = useRef(board), lies = useRef(board.phase === 'deal' ? board.you.hand : []), until = useRef(0), [, again] = useState(0);
  if (was.current !== board) {
    const fresh = lookingBack ? [] : freshIn(was.current, board), kept = new Set(board.you.hand);
    if (fresh.length) {
      const next = [...fresh];
      lies.current = lies.current.map((id) => (kept.has(id) ? id : next.shift() ?? id));
      until.current = performance.now() + freshMs(fresh.length);
    } else if (board.phase === 'deal' && (lies.current.length !== board.you.hand.length || lies.current.some((id) => !kept.has(id)))) lies.current = board.you.hand;
    was.current = board;
  }
  const left = until.current - performance.now(), waits = left > 0;
  useEffect(() => {
    if (!waits) return;
    const timer = setTimeout(() => again((n) => n + 1), left + 5);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waits, until.current]);
  return !lookingBack && (board.phase === 'deal' || waits) ? lies.current : board.phase === 'deal' ? board.you.hand : null;
}

/** The first cards, dealt one after another: touch the ones to swap. Kept, each goes down to the ledge from where it lay. */
export function Opening({ cards }: { cards: readonly string[] }) {
  const { board, table, bind, el } = usePlay<FinanceBoard>(), own = useRef<HTMLDivElement>(null);
  const [lie, setLie] = useState(false), last = cards[cards.length - 1], first = useRef(cards);
  const lie_ = () => new Map([...own.current?.querySelectorAll<HTMLElement>('[data-look]') ?? []].map((it) => [it.dataset.look!, it.getBoundingClientRect()]));
  useLayoutEffect(() => { // each comes out of the library, as every card does later on
    const pile = el('zone:you.library')?.getBoundingClientRect();
    if (pile?.width) own.current?.querySelectorAll<HTMLElement>('.fi-dealt').forEach((it) => {
      const r = it.getBoundingClientRect();
      it.style.setProperty('--from', `${pile.left + pile.width / 2 - r.left - r.width / 2}px ${pile.top + pile.height / 2 - r.top - r.height / 2}px`);
    });
    return () => { laidAt.current = lie_(); }; // where they lay when the street takes over (`Kept` below)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Who has been given back goes into the library as the other one comes.
  const lay = useRef(new Map<string, DOMRect>()), [given, give] = useState<{ id: string; at: DOMRect }[]>([]), were = useRef(cards);
  useLayoutEffect(() => {
    const gone = were.current.filter((id) => !cards.includes(id)).flatMap((id) => { const at = lay.current.get(id); return at?.width ? [{ id, at }] : []; });
    were.current = cards;
    if (gone.length && !still()) give(gone);
    lay.current = lie_();
  });
  const asks = board.phase === 'deal', may = table.moves.some((m) => m.kind === 'swap'), aside = useRef(board.swapping);
  if (may || board.swapping.length) aside.current = board.swapping; // once it is answered they stay set aside: they jumped up, as if they were kept (2026-12-29)
  return (
    <div className="fi-opening" data-dealing={!lie && table.yours && asks ? '' : undefined} style={{ '--n': cards.length } as CSSProperties}>
      <h2>{!asks ? '\u00a0' : table.yours ? 'Touch the cards you want to swap' : 'They look at their cards'}</h2>
      <div ref={own}>
        {cards.map((id, i) => {
          const move = table.moves.find((m) => m.kind === 'swap' && m.source === id), came = !first.current.includes(id);
          const face = <span ref={bind(`thing:${id}`)} className="fi-dealt" data-came={came ? '' : undefined} style={{ '--nth': i } as CSSProperties} data-look={id} onAnimationEnd={id === last ? () => setLie(true) : undefined}><Face id={id} card={board.cards[id]} size="large" />{!came && <CardBack className="fi-turned" />}</span>;
          return move
            ? <MoveButton key={i} move={move} className={aside.current.includes(id) ? 'fi-first fi-swapped' : 'fi-first'}><span className="fi-unseen">{move.label}</span>{face}</MoveButton>
            : <span key={i} className={aside.current.includes(id) ? 'fi-first fi-swapped' : 'fi-first'}>{face}</span>;
        })}
      </div>
      {given.map(({ id, at }) => <Back key={id} id={id} at={at} />)}
    </div>
  );
}
/** Where each card of the first hand lay a moment ago. */
const laidAt: { current: Map<string, DOMRect> } = { current: new Map() };
const middle = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
const lies = (it: HTMLElement, at: DOMRect) => {
  const base = it.offsetParent?.getBoundingClientRect() ?? { left: 0, top: 0 };
  Object.assign(it.style, { left: `${at.left - base.left}px`, top: `${at.top - base.top}px`, width: `${at.width}px` });
};

/** A card of the first hand that is given back: it goes to the library, turned over. */
function Back({ id, at }: { id: string; at: DOMRect }) {
  const { board, el } = usePlay<FinanceBoard>(), own = useRef<HTMLDivElement>(null), [gone, go] = useState(false);
  useLayoutEffect(() => {
    const it = own.current, pile = el('zone:you.library')?.getBoundingClientRect();
    if (!it || !pile?.width || typeof it.animate !== 'function') return go(true);
    lies(it, at);
    const a = middle(at), b = middle(pile);
    const flight = it.animate([{ translate: '0 0', scale: '.94', rotate: '-3deg', opacity: 0.8, easing: 'cubic-bezier(.5,0,.8,.5)' }, { translate: `${b.x - a.x}px ${b.y - a.y}px`, scale: '.16', rotate: '-30deg', opacity: 1, offset: 0.94 }, { translate: `${b.x - a.x}px ${b.y - a.y}px`, scale: '.12', rotate: '-30deg', opacity: 0 }], { duration: 340, fill: 'both' });
    flight.onfinish = () => go(true);
    say('play');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return gone ? null : <div ref={own} className="fi-goes-down" aria-hidden><Face id={id} card={board.cards[id]} size="large" /></div>;
}

/** So long the first hand goes down to the ledge, in ms, and so long after that the sign of the first turn has the street to itself, before the card of that turn comes. */
export const KEPT_MS = 620;
const SIGN_MS = 420;
/** The cards that have just been kept, while they go down (`Kept`); null at any other time. */
export function useKept(cards: readonly string[] | null, lookingBack: boolean): readonly string[] | null {
  const was = useRef(cards), goes = useRef<readonly string[] | null>(null), [, again] = useState(0);
  if (was.current !== cards) {
    goes.current = was.current && !cards && !lookingBack && !still() ? was.current : null;
    was.current = cards;
  }
  const { current } = goes;
  useEffect(() => {
    if (!current) return;
    const timer = setTimeout(() => {
      goes.current = null;
      again((n) => n + 1);
    }, KEPT_MS + SIGN_MS + 400); // until the card of the first turn has come as well
    return () => clearTimeout(timer);
  }, [current]);
  return current;
}
/** Each large card of the first hand goes from its place to its place on the ledge, once, and becomes the small one there, while the dark goes; nothing else moves until they are there. (They
 *  were gone in one picture, small ones came up in a heap, and then those jumped into the street and fell in a second time; two who saw it for the first time, 2026-12-29.) */
export function Kept({ cards }: { cards: readonly string[] }) {
  const { board, el } = usePlay<FinanceBoard>(), own = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = own.current, from = laidAt.current, pile = el('zone:you.library')?.getBoundingClientRect();
    if (!box) return;
    const flights: Animation[] = [], larges = new Map([...box.querySelectorAll<HTMLElement>('[data-goes]')].map((it) => [it.dataset.goes!, it]));
    larges.forEach((it, id) => { const at = from.get(id); if (at) lies(it, at); });
    // The frame brings in nobody who comes so. Until the hand has found its breadth they all lie in its middle.
    const toys = board.you.hand.flatMap((id) => { const toy = el(`thing:${id}`); return toy && typeof toy.animate === 'function' ? [{ id, toy }] : []; });
    for (const { toy } of toys) {
      toy.dataset.ownWay = '';
      Object.assign(toy.style, { transition: 'none', visibility: 'hidden' });
    }
    const shows = () => toys.forEach(({ toy }) => Object.assign(toy.style, { transition: '', visibility: '' }));
    const goes = () => {
      for (const { id, toy } of toys) {
        const b = toy.getBoundingClientRect(), to = middle(b), a = from.get(id), large = larges.get(id), n = cards.indexOf(id);
        if (!b.width) continue;
        if (a?.width && large) {
          const at = middle(a), way = `${to.x - at.x}px ${to.y - at.y}px`, small = String(Math.max(0.2, b.height / a.height * 0.8)), duration = KEPT_MS - 40 - 28 * cards.length, timing: KeyframeAnimationOptions = { duration, delay: n * 28, fill: 'both' };
          flights.push(large.animate([{ translate: '0 0', scale: '1', opacity: 1, easing: 'cubic-bezier(.5,0,.25,1)' }, { translate: way, scale: small, opacity: 1, offset: 0.8, easing: 'linear' }, { translate: way, scale: small, opacity: 0 }], timing));
          flights.push(toy.animate([{ opacity: 0 }, { opacity: 0, offset: 0.7 }, { opacity: 1, offset: 0.86 }, { opacity: 1 }], timing));
          say('down', { after: (n * 28 + duration * 0.76) / 1000, gain: -4, pitch: n - 2, pan: (n / cards.length - 0.5) * 0.6 });
        } else if (pile?.width) { // the card of the first turn: after its sign
          const at = middle(pile), after = KEPT_MS + SIGN_MS, way = awayBy(toy, at.x - to.x, at.y - to.y, 0.3); // it lies in the hand by a `transform`, which is made smaller with it
          flights.push(toy.animate([{ translate: `${way.x}px ${way.y}px`, scale: '.3', opacity: 0 }, { opacity: 1, offset: 0.15 }, { translate: '0 0', scale: '1', opacity: 1 }], { duration: 340, delay: after, fill: 'backwards', easing: 'cubic-bezier(.3,.1,.3,1)' }));
          say('draw', { after: after / 1000 });
        }
      }
      shows();
    };
    let frame = requestAnimationFrame(() => { frame = requestAnimationFrame(goes); });
    return () => {
      cancelAnimationFrame(frame);
      flights.forEach((one) => one.cancel());
      toys.forEach(({ toy }) => delete toy.dataset.ownWay);
      shows();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div ref={own} className="fi-kept-hand" aria-hidden>
      {cards.map((id) => <div key={id} className="fi-goes-down" data-goes={id}><Face id={id} card={board.cards[id]} size="large" /></div>)}
    </div>
  );
}

/** Traders in a discard that a card of the hand can bring back: they lie spread out while that card is held. */
export function Grave() {
  const { board, table, hold } = usePlay<FinanceBoard>();
  const gone = new Set([...board.you.discard, ...board.foe.discard]);
  const aims = table.moves.filter((m) => m.why_not === null && m.targets.some((t) => gone.has(t)));
  const ids = [...new Set(aims.flatMap((m) => m.targets))].filter((t) => gone.has(t));
  if (!ids.length) return null;
  const open = !!hold && aims.some((m) => m.source === hold.source);
  return (
    <div className="fi-grave" data-open={open ? '' : undefined} aria-hidden={!open}>
      {ids.map((id) => <Thing key={id} id={id} className="fi-buried"><Face id={id} card={board.cards[id]} size="hand" /></Thing>)}
    </div>
  );
}
