/** Under your hands: what you can build with, the gauge of your compute, and the crane's own control box. */
import type { CSSProperties } from 'react';
import { Controls, Hand, MoveButton, usePlay } from '../../kit';
import { isUnsure } from '../../types';
import { cutOf, hangOf } from './art';
import { Drawn, Photo } from './Floor';
import type { Hall } from './layout';
import SAID from './said.json';
import { Cutout, Duo, useStands } from './Machine';
import { useRollsUp } from './Shift';
import { Crate, Digits, Price, Sign, says } from './signs';
import { isPart, type Card, type Clankers } from './types';

const LEAN = [-3, 2.4, -1.8, 1.4, -2.6, 2];

export function Item({ id, card, i, box, named = true, called = false }: { id: string; card: Card | undefined; i: number; box: { w: number; h: number }; /** The letters of a name come out large enough to be read. */ named?: boolean; /** Its name stands under it. */ called?: boolean }) {
  const { table, preview, board } = usePlay<Clankers>(), stands = useStands(id);
  if (!card) return null;
  const cut = cutOf(card), can = !table.yours || stands !== 'no';
  const cost = card.cost ?? card.printed_cost;
  const poor = !can && cost > board.you.compute; // red; grey is what does not go now for another reason
  const most = isPart(card) ? [0.96 * Math.min(1, hangOf(card).size ?? 1), 0.86] : [0.98, 0.94];
  const k = cut ? Math.min((box.w * most[0]) / cut.w, (box.h * most[1]) / cut.h) : 0;
  const shape: CSSProperties = cut ? { width: cut.w * k, height: cut.h * k } : {};
  return (
    <span className="clk-item" data-off={can ? undefined : ''}>
      {cut ? (
        <span className="clk-lies" style={shape}>
          <Cutout card={card} shade turn={isPart(card) ? LEAN[i % 6] : 0} className="clk-under" />
          <Cutout card={card} turn={isPart(card) ? LEAN[i % 6] : 0} />
        </span>
      ) : <span className="clk-lies clk-print-box" style={{ transform: `rotate(${LEAN[i % 6]}deg)` }}><Photo card={card} does small={!named} /></span>}
      <Price n={cost} then={preview && preview.move.kind !== 'end' ? preview.board.cards[id]?.cost : undefined} off={!can && !poor} poor={poor} />
      {cut && <span className="clk-duo"><Duo card={card} /></span>}
      {called && <b className="clk-called">{card.name}</b>}
    </span>
  );
}

/** Your compute: what is left of this turn's, and how much the next turn brings. */
function Gauge({ board, hall }: { board: Clankers; hall: Hall }) {
  const { preview, table } = usePlay<Clankers>();
  const { you } = board, { s, phone } = hall, mine = table.coming?.by === 'you' && table.beats.length ? table.coming : null;
  const now = mine && mine.board.active === 'you' ? Math.min(you.compute, mine.board.you.compute) : you.compute, // what your own card costs is paid as you let it go, not when all it does has been seen
     then = preview?.change('you.compute')?.to, next = typeof then === 'number' ? then : now;
  const yours = board.active === 'you' && board.phase !== 'mulligan', coming = isUnsure(you.compute_next_turn) ? '?' : you.compute_next_turn;
  const rolls = useRollsUp(now, yours, table.lookingBack), has = rolls ?? now;
  const arc = (i: number) => {
    const a0 = ((130 + i * 28) * Math.PI) / 180, a1 = ((130 + i * 28 + 23) * Math.PI) / 180, p = (a: number, r: number) => `${(Math.cos(a) * r).toFixed(3)} ${(Math.sin(a) * r).toFixed(3)}`;
    return `M${p(a0, 0.8)}A.8 .8 0 0 1 ${p(a1, 0.8)}L${p(a1, 0.62)}A.62 .62 0 0 0 ${p(a0, 0.62)}Z`;
  };
  const changes = then !== undefined && next !== now;
  return (
    <div className="clk-gauge" style={{ fontSize: (phone ? 27 : 54) * s }} {...says(`${now} compute left, ${coming} next turn`, SAID.compute.you)}>
      <svg viewBox="-1.15 -1.15 2.3 2.3" data-over={rolls === null ? undefined : ''}>
        <circle r="1.1" fill="url(#clk-brass)" stroke="#3e2a0a" strokeWidth=".04" /><circle r=".92" fill={yours ? 'url(#clk-glass)' : 'url(#clk-glass-off)'} />
        {Array.from({ length: 10 }, (_, i) => <path key={i} d={arc(i)} fill={yours && i < Math.min(has, next) ? '#2c7453' : yours && i < has ? '#fffaf0' : '#cfc6ac'} stroke={yours && i >= next && i < now ? '#cf3f1f' : 'none'} strokeWidth=".05" />)}
        <Digits n={yours ? rolls ?? next : 0} high={0.86} ink={yours ? '#20292c' : '#8b8778'} />
      </svg>
      {changes && <Sign kind="dial" n={now} className="clk-gauge-was" />}
      <small>next turn {coming}</small>
    </div>
  );
}

export function Bench({ board, hall }: { board: Clankers; hall: Hall }) {
  const { table, bind } = usePlay<Clankers>();
  const { s, phone } = hall, all = table.moves.find((m) => m.kind === 'send_all'), alone = table.moves.filter((m) => m.kind === 'send' && m.why_not === null), one = board.phase === 'building' && alone.length === 1 ? alone[0] : undefined;
  const n = Math.max(1, board.you.hand.length);
  const lays = board.phase === 'mulligan'; // before the first turn they lie large on the floor, where one chooses among them
  const card = phone ? (lays ? 118 : Math.min(132, 366 / Math.max(2.8, n * 0.7))) : Math.min(212, ((lays ? 1240 : 1290) * hall.k) / Math.max(5, n));
  // With ten and more in it, who holds parts and no robot gets one card a turn: each keeps its numbers beside the next one's.
  const free = n > 1 ? Math.min(card * 0.93, (378 - card) / (n - 1)) : card;
  return (
    <div className="clk-bench" data-hand="" data-lays={lays ? '' : undefined} data-spread={lays ? '' : undefined} style={{ top: hall.bench * s, '--hand': `${hall.hand * s}px`, '--t-card-w': `${card * s}px`, ...(phone && { '--tag': `${Math.min(11, free / 4.8) * s}px` }) } as CSSProperties}>
      <Hand fan={0} above={lays} className="clk-hand">{(c) => <Item id={c.id} card={board.cards[c.id]} i={board.you.hand.indexOf(c.id) + 6} box={{ w: card * s, h: (lays ? (phone ? 92 : 212) : phone ? hall.hand - 34 : 158) * s }} named={!lays && (phone ? 9 : 13) * s >= 8} called={lays} />}</Hand>
      <Gauge board={board} hall={hall} />
      <span ref={bind('zone:you.library')} className="clk-left" style={{ fontSize: Math.max(10, (phone ? 11 : 16) * s) }} {...says(`Your deck: ${board.you.library}`, SAID.deck.you)}><Crate n={board.you.library} />{!lays && <Drawn left={board.you.library} />}</span>
      <Controls className="clk-box-of-buttons">{all ? <MoveButton move={all} className="clk-all">Send all</MoveButton> : one ? <MoveButton move={one} className="clk-all">Send it</MoveButton> : board.active === 'you' && board.phase === 'building' ? <i className="clk-all" aria-hidden /> : null}</Controls>
    </div>
  );
}
