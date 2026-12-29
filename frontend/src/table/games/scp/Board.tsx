import { useCovered } from '../../../turning';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { say } from '../../audio';
import type { BoardProps } from '../../module';
import { MoveButton, newView, usePlay } from '../../kit';
import { deckAhead, usePaintings } from './ahead';
import { useArrived } from './Climb';
import { BACK_MS, travel, wayIn } from './camera';
import { Corridor } from './Corridor';
import { warmGreat } from './curtain';
import { Face } from './Face';
import { fetchStage } from './Ending';
import { DARK_MS, Fallen, Robbed, goneAt, robbedOf } from './Fallen';
import { openFore } from './fore';
import type { Glow } from './glow';
import { Beside, House, HouseLight, useLooked, wonBy } from './House';
import { Filters, Mark, Sign } from './marks';
import { Near } from './Near';
import { offers } from './Offers';
import { cardWidth, site, unit, type Site } from './plan';
import { Peek } from './Peek';
import { Rests, Wakes } from './Rests';
import { Reveal, Spread, greatPower } from './Reveal';
import { Sends, useSent } from './Sent';
import { Burns, useSpent } from './Spent';
import { emptied } from './sent-ways';
import { HallLight } from './Stretch';
import { known, placeNumber, placesOf, sideOf, type Run, type Scp, type SideName } from './types';
import { CURTAIN, STOLEN, wayUp } from './tempo';
import { Shifts, useShift } from './Turn';
import { useLeaving } from './useLeaving';
import { useHired } from './Water';
import { SAYS, sayAnswer, type Looked, type Shown } from './words';
import { Uses } from './Uses';

function useSite(): [React.RefObject<HTMLDivElement>, Site] {
  const own = useRef<HTMLDivElement>(null);
  const [s, setSite] = useState(() => site(window.innerWidth || 1728, (window.innerHeight || 934) - 40));
  useLayoutEffect(() => {
    const el = own.current;
    if (!el) return;
    const measure = () => el.clientWidth && setSite((was) => (was.w === el.clientWidth && was.h === el.clientHeight ? was : site(el.clientWidth, el.clientHeight)));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return [own, s];
}

/** What a card asks of you, when the cards to choose from are on the board: the card, and what it does in its signs. */
function Asks() {
  const { board, table } = usePlay<Scp>(), q = board.question;
  if (q?.who === 'you' && table.yours) {
    if (offers(board)) return null; // the card stands by those it holds out: The Archive Sprint showed itself three times (2026-12-24)
    const card = board.cards[q.card], answers = q.kind === 'press' ? table.moves : []; // both stand here, side by side; the cell shows too
    return (
      <div className="scp-asks t-stuff" data-look={q.card} data-small="">
        <span><Face id={q.card} card={card} size="tiny" /></span>
        {answers.length > 0 ? <div className="scp-answers">{answers.map((m) => <span key={m.id} className="scp-way" data-own-touch="" data-say={sayAnswer(m)}><MoveButton move={m} className="scp-tape">{m.placement ? <><Sign is="eye" />Show it</> : <>Pay<span className="scp-price">−{/\d+/.exec(m.label)?.[0]}<Sign is="coin" /></span></>}</MoveButton></span>)}</div>
          : known(card) && <span className="scp-card-n"><Uses of={card} /></span>}
      </div>
    );
  }
  if (table.moves.some((m) => m.kind === 'drop')) return <div className="scp-asks scp-asks-drop t-stuff" data-say={SAYS.drop(board.you.hand_limit, board.you.hand_size - board.you.hand_limit)}><Mark is="gone" n={board.you.hand_size - board.you.hand_limit} /><span className="scp-keeps"><Sign is="card" />{board.you.hand_size}<i>/{board.you.hand_limit}</i></span></div>;
  return null;
}

/** What is held, or pointed out, ends the match for you. */
function Wins() {
  const { preview, by, hold, sent } = usePlay<Scp>();
  return !sent && (preview?.board as Scp | undefined)?.ended === 'you' ? <div className="scp-wins-at"><Beside beside={!!hold && by === 'drag'} className="scp-wins">You win</Beside></div> : null;
}

/** The guards are asked while the thieves are still on their way up, and the answers stand in the corridor. Until it is open they are said to be there: on a slow machine the
 *  frame offered the same question in a panel of its own (2026-12-29). */
function Awaited({ inside }: { inside: boolean }) {
  const { bind, table } = usePlay<Scp>();
  return inside ? null : <>{table.moves.filter((m) => m.kind === 'close' || m.kind === 'leave').map((m) => <i key={m.id} ref={bind(`move:${m.id}`)} hidden />)}</>;
}

/** A break-in that ends with the curtain is left while the curtain covers it: what is won flies through the house, not through the corridor. */
function useOut(covered: boolean, { coming, step }: BoardProps<Scp>['table']): boolean {
  const acting = coming ?? step, ends = acting?.board.run === null ? acting.n : null, [out, setOut] = useState<number | null>(null);
  useEffect(() => {
    if (!covered || ends === null) return;
    const timer = setTimeout(() => setOut(ends), CURTAIN.tears);
    return () => clearTimeout(timer);
  }, [covered, ends]);
  return ends !== null && out === ends;
}

/** The great curtain while it hangs. What comes of it is seen in the house, and it goes before that (`holds`). */
function useCurtain({ beat, beatMs }: BoardProps<Scp>['table']): { reveal: Shown | null; gone: Shown | null } {
  const shown = beat?.kind === 'reveal' ? (beat as Shown) : null, [over, setOver] = useState<Shown | null>(null);
  useEffect(() => {
    if (!shown?.holds) return;
    const timer = setTimeout(() => setOver(shown), beatMs * shown.holds);
    return () => clearTimeout(timer);
  }, [shown, beatMs]);
  return shown === over ? { reveal: null, gone: shown } : { reveal: shown, gone: null };
}

/** Once the house stands and has nothing to do: the corridor is made ready only then, or the first page would wait for it too. */
function useSettled(): boolean {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const now = () => setSettled(true);
    let idle = 0;
    const timer = setTimeout(() => {
      if (typeof requestIdleCallback === 'function') idle = requestIdleCallback(now, { timeout: 1500 });
      else now();
    }, 1500);
    return () => {
      clearTimeout(timer);
      if (idle) cancelIdleCallback(idle);
    };
  }, []);
  return settled;
}

/** In at the very shaft they went up, and out of it when they turn back. A break-in that ends with a curtain is left behind it. */
function useCamera(own: RefObject<HTMLElement | null>, s: Site, run: Run | null, inside: boolean, lookingBack: boolean) {
  const been = useRef(inside), there = run !== null;
  useLayoutEffect(() => {
    if (been.current === inside) return;
    been.current = inside;
    if (!run || lookingBack) return;
    const [house, hall, world] = ['.scp-dive', '.scp-hall', '.scp-world'].map((of) => own.current!.querySelector(of));
    const moved = travel(wayIn(s, placeNumber(run.place)), s, { left: house, frames: [hall, world], back: !inside });
    return () => moved.forEach((a) => a.cancel());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inside, there]);
}

/** What comes down on the board is heard for what it is: iron before a cell, cloth drawn over it, somebody in the water. */
function useLandings(own: RefObject<HTMLElement | null>, board: Scp) {
  const now = useRef(board);
  now.current = board;
  useEffect(() => {
    const el = own.current;
    const lands = ({ detail: { id, x } }: HTMLElementEventMap['t-lands']) => {
      const card = now.current.cards[id], cell = now.current.cells.some((c) => c.card === id);
      const voice = cell ? 'curtain' : !known(card) ? null : card.kind === 'door' ? 'door-set' : card.kind === 'crew' ? 'splash' : null;
      if (voice) say(voice, { pan: (x / window.innerWidth - 0.5) * 0.8 });
    };
    el?.addEventListener('t-lands', lands);
    return () => el?.removeEventListener('t-lands', lands);
  }, [own]);
}

/** The end is told once: it has been when the match was over as it was opened, or when somebody comes back to it from an earlier round. */
function useTold(won: SideName | null): boolean {
  const [told, setTold] = useState(won !== null), came = useRef(told);
  useEffect(() => {
    if (won !== null) came.current = true;
    else if (came.current) setTold(true);
  }, [won]);
  return told;
}

/** The crew goes under when the guards have won, or is off with the box when it has, and is heard to. */
function useEnd(won: SideName | null, told: boolean, crew: number, guards: boolean, robbed: number | null) {
  useEffect(() => {
    if (won === null || told) return;
    if (won === 'thieves') { // the box is shut and the alarm goes; then they are off with it from one side of the page to the other, and the lamps go out behind them
      const { shuts, runs, takes } = STOLEN, at = goneAt(robbed), first = Math.min(...at);
      say('lid', { after: shuts / 1000, pan: -0.3 });
      say('klaxon', { after: shuts / 1000 + 0.03, gain: guards ? 0 : -6, pan: -0.4 });
      at.forEach((ms, place) => say('out', { after: ms / 1000, gain: ms === first ? 2 : -3, pan: (place - 2) * 0.3 }));
      for (let i = 0; i < 3; i++) {
        const after = (runs + (i * takes) / 3) / 1000, pan = -0.5 + i * 0.6;
        say('away', { after, gain: 5 - i, pan });
        say('splash', { after, gain: -4 - 3 * i, pan });
      }
    }
    if (won === 'guards') for (let i = 0; i < Math.min(3, crew); i++) say('splash', { after: DARK_MS / 1000 + 0.35 + i * 0.13, gain: -5 - 2 * i, pan: -0.3 + 0.15 * i });
    // Once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [won]);
}

const LEAVES = Object.fromEntries(Object.entries(STOLEN).map(([name, ms]) => [`--${name}`, `${ms}ms`]));

export function Table({ board, table }: BoardProps<Scp>) {
  const [own, s] = useSite();
  const [flame, setFlame] = useState<{ x: number; y: number } | null>(null);
  const beat = table.beat, { reveal, gone } = useCurtain(table);
  const sent = useSent(board), { flight } = sent, looked = useLooked(board), after = (table.coming ?? table.step)?.board;
  const out = useOut(reveal !== null, table), torn = gone ?? (out ? reveal : null); // the cell is empty while the great curtain still hangs before it: the one that was torn hung there again for a moment after it
  const seen = useMemo(() => (torn && after ? { ...sent.seen, cells: emptied(torn.place, sent.seen, after) } : sent.seen), [sent.seen, torn, after]);
  const arrived = useArrived(board.run, table);
  const scene = useLeaving<Run>(out ? null : arrived, BACK_MS), veil = useLeaving(reveal, 470);
  const peek = useLeaving(beat?.kind === 'look' ? (beat as Looked) : null, 260);
  const run = scene.gone && veil.shown ? null : scene.shown; // left behind the curtain
  usePaintings(table.steps);
  const { you: mine, foe: theirs } = table.page?.decks ?? {};
  const ends = table.page?.over;
  useEffect(() => { if (ends) fetchStage(ends.won, board.you.side, ends.cause); }, [ends, board.you.side]);
  useEffect(() => [theirs, mine].forEach((deck) => deck && deckAhead(deck.id)), [mine, theirs]); // of theirs several cards are seen with every turn, of yours one is drawn
  const hangs = run && !run.office ? board.cells[placeNumber(run.place) - 1]?.heat : undefined, at = run ? placeNumber(run.place) + 1 : 0;
  useEffect(() => { // the great curtain is painted while they are still at the doors
    if (hangs !== undefined) warmGreat(s, greatPower(hangs), at);
  }, [hangs, at, s]);
  useLayoutEffect(() => {
    const top = own.current?.closest<HTMLElement>('.t-table');
    for (const [name, value] of [['--u', `${s.u}px`], ['--t-card-w', `${cardWidth(s)}px`]]) top?.style.setProperty(name, value);
  }, [own, s]);
  const covered = useCovered();
  useEffect(() => { // the page has turned behind it
    if (covered) return;
    // Not before the house is painted: where nothing is turned over, as with a match opened by its address, one looked through the open curtain at a blank page.
    const began = performance.now();
    let frame = requestAnimationFrame(function look() {
      if (own.current?.querySelector('.scp-dive > .scp-light[data-lit]') || performance.now() - began > 3000) openFore();
      else frame = requestAnimationFrame(look);
    });
    return () => cancelAnimationFrame(frame);
  }, [covered, table.page?.id]);
  const shift = useShift(board), settled = useSettled(), spent = useSpent(own, s, table);
  useLandings(own, board);
  useHired(own, board, table);
  const won = wonBy(table, board), guards = board.you.side === 'guards', burning = beat?.kind === 'burn';
  const told = useTold(won), robbed = won === 'thieves' ? robbedOf(table.steps) : null;
  useEnd(won, told, 1 + board[sideOf(board, 'thieves')].table.filter((id) => board.cards[id]?.kind === 'crew').length, guards, robbed);
  const pyre = useMemo(() => (burning ? { x: s.house.size[0] / 2, y: s.house.size[1] / 2 } : null), [burning, s]); // what burns lights the house, and it goes dim round it
  const onFlame = useCallback((at: { x: number; y: number } | null) => setFlame(at), []);
  const inside = scene.shown !== null && !scene.gone, [hall, setHall] = useState<Glow | null>(null);
  useCamera(own, s, run, inside, table.lookingBack);
  const view = inside && run ? `${run.place} ${run.at} ${run.door === null}` : 'house', stood = useRef(view);
  useLayoutEffect(() => { // the house, or one door of the corridor
    if (stood.current === view) return;
    stood.current = view;
    newView(own.current);
  }, [view]);
  return (
    <div ref={own} className="scp" style={{ '--way': `${Math.round(wayUp(table.pace))}ms`, ...LEAVES, '--off': unit((s.w - s.x) / s.u) } as CSSProperties} data-own-light="" data-won={won ?? undefined} data-told={won !== null && told ? '' : undefined} data-phone={s.phone ? '' : undefined} data-side={board.you.side} data-fresh={shift?.to === 'you' ? '' : undefined} data-inside={inside ? '' : undefined} data-over={gone ? '' : undefined} data-spent={spent ? (spent.burns ? 'burns' : 'goes') : undefined} data-carrying={flame ? '' : undefined} data-asked={board.question?.who === 'you' ? '' : undefined}>
      <Filters />
      <div className="scp-dive">
        <HouseLight s={s} seen={seen} flame={flame ?? pyre} on={!inside} looked={looked} told={told} />
        <div className="scp-house" style={{ left: s.x, top: s.y }}>
          <House s={s} seen={seen} flight={flight} lit={flame !== null} looked={looked} over={gone !== null} />
          <Rests s={s} />
          <Near s={s} onFlame={onFlame} away={inside} over={won !== null} />
          {shift && won === null && <Shifts key={shift.n} s={s} shift={shift} />}
          <Sends s={s} flight={flight} />
          <Wakes s={s} />
          {spent?.burns && <Burns key={spent.id} s={s} spent={spent} />}
          {won === 'guards' && <Fallen s={s} told={told} kept={guards ? placesOf(board).map(({ card }) => card !== null && board.cards[card]?.kind === 'monster') : null} />}
          {won === 'thieves' && <Robbed s={s} place={robbed} guards={guards} />}
        </div>
      </div>
      {(settled || board.run) && <HallLight run={run} s={s} seen={run !== null} on={inside} glow={hall} ready={setHall} />}
      {run && <Corridor run={run} s={s} gone={scene.gone} hall={hall} />}
      {(burning || beat?.kind === 'show') && <Spread cards={(beat!.cards as string[]) ?? []} burning={burning} />}
      {veil.shown && <Reveal key={`${veil.shown.shows} ${veil.shown.outcome}`} shown={veil.shown} gone={veil.gone} s={s} inside={board.run !== null} />}
      {peek.shown && <Peek key={`${peek.shown.place} ${peek.shown.card}`} looked={peek.shown} gone={peek.gone} s={s} inside={board.run !== null} />}
      <Asks />
      <Awaited inside={inside} />
      <Wins />
    </div>
  );
}
