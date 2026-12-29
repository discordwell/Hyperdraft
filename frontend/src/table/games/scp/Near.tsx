/** What is yours: the cards in your hand, a match or a lamp for each action you have left, your money and your deck. */
import { useCallback, useEffect, useState, type CSSProperties, type MouseEvent } from 'react';
import { Controls, Hand, MoveButton, Painting, Pile, Stat, usePlay } from '../../kit';
import { Carried, Left, Match, type LetGo } from './Carried';
import { Doom } from './Doom';
import { Face } from './Face';
import { lineEnd } from './House';
import { Sign } from './marks';
import { Offers, offers } from './Offers';
import { box, rowOf, sideways, unit, type Rect, type Row, type Site } from './plan';
import { SAYS, span, tooLate } from './words';
import { known, moveAt, refusedUnder, type Scp } from './types';
import { useCarry } from './useCarry';

const Box = () => (
  <svg className="scp-box" viewBox="0 0 112 58" preserveAspectRatio="none" aria-hidden>
    <path d="M1 3L111 0V54L1 58Z" fill="#efe8d2" /><path d="M1 40L111 37V54L1 58Z" fill="#6b4a3c" /><path d="M1 3L111 0V4L1 7Z" fill="#b9b096" />
    <circle cx="56" cy="21" r="12" fill="none" stroke="#2f6d63" strokeWidth="3" /><path d="M56 13C57 19 62 20 62 25A6 5 0 0 1 50 25C50 21 55 19 56 13Z" fill="#2f6d63" />
  </svg>
);

/** An action, to be carried to where it is spent. */
function Tokens({ s, row, onFlame }: { s: Site; row: Row; onFlame: (at: { x: number; y: number } | null) => void }) {
  const play = usePlay<Scp>(), { board, table } = play, { actions, actions_each: each, actions_next: next = 0, side } = board.you, thieves = side === 'thieves';
  const free = table.yours && !board.run && !board.question && table.moves.some((m) => m.kind === 'gain' || m.kind === 'draw');
  const what = next ? SAYS.actionsNext('Your', next) : `Actions left: ${actions}. ${thieves ? 'Carry a match to a cell to break in, to your money, or to your deck.' : 'Carry a lamp to a curtain to heat what is behind it, to your money, or to your deck.'}`;
  const [hint, setHint] = useState(false), [gone, setGone] = useState<LetGo | null>(null);
  const { at, take } = useCarry((under) => moveAt(table.moves, under), () => {
    setHint(true);
    play.note(what, 'zone:tokens');
  }, (last, move) => {
    const no = move ? null : refusedUnder(table.moves, document.elementFromPoint(last.x, last.y));
    if (no) play.note(no.why, no.place);
    const board = play.el('zone:board')?.getBoundingClientRect(), box = play.el('zone:tokens')?.getBoundingClientRect();
    if (board && box) setGone((g) => ({ key: (g?.key ?? 0) + 1, x: last.x - board.left - s.x - row.x, y: last.y - board.top - s.y - row.y, home: move ? null : { x: box.left + box.width / 2 - last.x, y: box.top + box.height / 3 - last.y } }));
  });
  useEffect(() => {
    if (!hint) return;
    const timer = setTimeout(() => setHint(false), 2600);
    return () => clearTimeout(timer);
  }, [hint]);
  const root = play.el('zone:board')?.getBoundingClientRect();
  const flame = at && root ? { x: (at.x - root.left - s.x) / s.u, y: (at.y - root.top - s.y) / s.u - (s.phone ? 26 : 46) } : null;
  const fx = flame?.x, fy = flame?.y;
  useEffect(() => onFlame(fx === undefined || !thieves ? null : { x: fx, y: fy! }), [fx, fy, onFlame, thieves]);
  const then = play.preview?.change('you.actions')?.to, left = actions - (at ? 1 : 0), most = Math.max(actions, each, next);
  const [x0, y0, x1, y1] = row.tokens, small = x1 - x0 < 100, cols = most > 4 ? 3 : 2, rows = Math.ceil(most / cols); // the lamps fit their box, however many
  const lamp = Math.min(small ? 18 : 38, (x1 - x0) / cols - (small ? 3 : 8), (y1 - y0) / rows - (small ? 3 : 8)), own = { '--u': `${s.u}px` } as CSSProperties;
  const spent = (i: number) => (!at && typeof then === 'number' && i >= then && i < left ? '' : undefined); // what the move you hold would cost
  return (
    <>
      <div
        ref={play.bind('zone:tokens')} className="scp-tokens" data-asks="" /* what is told of the money lay over what it costs */ data-own-touch="" data-side={side} data-free={free ? '' : undefined} data-hint={hint ? '' : undefined}
        style={{ ...box(row.tokens), '--cols': cols, '--lamp': unit(lamp) } as CSSProperties} onPointerDown={free ? take : undefined} role="img" data-say={what} aria-label={next ? what : `Actions left: ${actions}`}
      >
        {Array.from({ length: most }, (_, i) => (thieves
          ? <span key={i} className="scp-token" data-spent={spent(i)} data-waits={i < next ? '' : undefined} style={{ '--i': i, '--n': most } as CSSProperties}><Match burnt={i >= Math.max(left, next)} /></span>
          : <span key={i} className="scp-token scp-lamp" data-spent={spent(i)} data-on={i < left ? '' : undefined} data-waits={i < next ? '' : undefined} style={{ '--i': i, '--n': most } as CSSProperties} />))}
        {thieves && <Box />}
      </div>
      {at && root && <div style={own}><Carried thieves={thieves} at={{ x: at.x - root.left - s.x - row.x, y: at.y - root.top - s.y - row.y }} over={!!play.aimed} /></div>}
      {gone && !at && <div style={own}><Left key={gone.key} thieves={thieves} gone={gone} /></div>}
    </>
  );
}

/** A press on your money or your deck puts back what you hold, and does no more: whoever was asked what a card goes for pressed the deck, and had drawn from it (2026-12-29). */
function usePutsBack() {
  const { hold, drop } = usePlay<Scp>();
  return hold?.source ? { onClickCapture: (e: MouseEvent) => { e.stopPropagation(); drop(); } } : undefined;
}

function Purse({ at }: { at: Rect }) {
  const { board, table, preview, aimed } = usePlay<Scp>(), back = usePutsBack(), move = table.moves.find((m) => m.kind === 'gain'), own = aimed?.kind === 'play' ? board.cards[aimed.source ?? ''] : undefined;
  // A break-in that opens the curtain at once may bring money or cost more: then nothing was said, and the price of the card is certain (2026-12-29).
  const pays = known(own) && !!own.cost && preview?.move === aimed && preview?.change('you.money')?.unsure ? own.cost : 0, now = board.you.money;
  const inside = <span className="scp-money" data-say={SAYS.money('Your', board.you.money, move && Number(/\d+/.exec(move.label)?.[0]))}><Sign is="coin" />{pays ? <span className="t-stat" data-change="bad"><span className="t-now">{now}</span><span className="t-then">{now - pays}</span></span> : <Stat of="you.money" label="Your money" />}</span>;
  return (
    <div className="scp-purse" style={box(at)} data-move={move?.id} {...back}>
      {move ? <MoveButton move={move} twice className="scp-bare">{inside}</MoveButton> : inside}
    </div>
  );
}

function Deck({ at }: { at: Rect }) {
  const { board, table, bind } = usePlay<Scp>(), back = usePutsBack(), move = table.moves.find((m) => m.kind === 'draw');
  return (
    <div {...back} ref={move ? bind('zone:you.library') : undefined /* else the pile is it */} data-move={move?.id} className="scp-own-pile" data-say={SAYS.deck('Your', board.you.library)} style={box(at)}>
      {move ? <MoveButton move={move} twice className="scp-bare"><Sign is="deck" /><Stat of="you.library" floats={false} label="Your deck" /></MoveButton>
        : <Pile of="you.library" label="Your deck"><span className="scp-bare"><Sign is="deck" /><Stat of="you.library" floats={false} /></span></Pile>}
    </div>
  );
}

function Gone({ at }: { at: Rect }) {
  const { board, table, hold, aimed } = usePlay<Scp>(), n = board.you.graveyard.length, id = hold?.source;
  const job = !!id && board.cards[id]?.kind === 'job' && table.moves.some((m) => m.source === id && m.kind === 'play' && m.placement === null && !m.targets.length && m.why_not === null); // where a job goes once it is done
  return <div className="scp-own-pile" data-awaits={job ? (aimed?.source === id && aimed?.kind === 'play' ? 'now' : '') : undefined} style={box(at)} data-say={SAYS.gone('Your', n)}><Pile of="you.graveyard" label="Your thrown-away cards"><span className="scp-bare" data-own-touch="" data-say={SAYS.gone('Your', n)}><Sign is="gone" />{n}{n > 0 && <Painting className="scp-none" art={null} width={10} />}</span></Pile></div>;
}

/** On a card a finger has lifted, when it needs no target: only the cells are lit, and there it would be laid as a lie. */
function PlayIt({ id }: { id: string }) {
  const { hold, by, table } = usePlay<Scp>(), up = hold?.source === id && by === 'tap';
  // It came up all the same where another card can take it (The Broken Auction), and nothing said why it cannot be played itself (2026-12-29).
  const why = up && !table.moves.some((m) => m.source === id && m.kind !== 'use' && m.why_not === null) ? table.moves.find((m) => m.source === id && m.why_not !== null)?.why_not : undefined;
  const move = up ? table.moves.find((m) => m.source === id && m.kind === 'play' && m.placement === null && !m.targets.length && m.why_not === null) : undefined;
  if (why) return <span className="scp-playit"><span className="scp-tape scp-why">{why}</span></span>;
  return move ? <span className="scp-playit"><MoveButton move={move} className="scp-tape">Play it</MoveButton></span> : null;
}

/** On a card of the hand that the move you mean takes out of it: what for. It is sold, burnt or thrown away (2026-12-24: an arrow that says "back" stood on it). */
function Fated({ id }: { id: string }) {
  const { preview, board, gathered } = usePlay<Scp>(), move = preview?.move;
  if (gathered.has(id)) return <span className="scp-fated" data-is="gone"><Sign is="gone" /></span>;
  if (!preview || !move || move.source === id || !preview.fate(id)?.to?.endsWith('.graveyard')) return null;
  const is = move.kind === 'use' ? 'coin' : move.kind === 'drop' ? 'gone' : 'burn', to = preview.change('you.money')?.to;
  return <span className="scp-fated" data-is={is}><Sign is={is} />{is === 'coin' && typeof to === 'number' && `+${to - board.you.money}`}</span>;
}

/** The nights there still are, once they are few: then the match is over. */
function Late() {
  const { board, table } = usePlay<Scp>(), rounds = board.last_turn - board.turn;
  return table.yours && rounds < 5 ? <span className="scp-late" data-say={SAYS.rounds(rounds, board.you.side === 'guards')}><Sign is="glass" />{rounds}</span> : null;
}

/** The guards can burn cards in their own turn too, and more than you hold: said where you end yours (2026-12-27: two of three new players lost by it unwarned). */
function Night() {
  const { board, table } = usePlay<Scp>(), { night, you } = board;
  return table.yours && night && night.burns > you.hand_size ? <span className="scp-night" data-say={SAYS.night(night.burns, night.by, you.hand_size, tooLate(board.cards, you.hand))}><Sign is="burn" />{span([0, night.burns])}<em><Sign is="skull" />?</em></span> : null;
}

/** `away`: they are in the corridor, and what can be pressed is there. `over`: the match is, and nothing can. */
export function Near({ s, onFlame, away, over }: { s: Site; onFlame: (at: { x: number; y: number } | null) => void; away: boolean; over: boolean }) {
  const { board, table } = usePlay<Scp>(), guards = board.you.side === 'guards', asked = offers(board) !== null, burnedOut = over && !guards && table.over?.cause === 'burned out';
  const flame = useCallback(onFlame, [onFlame]), row = rowOf(s, !guards), free = row.hand[0] - (guards ? 684 : lineEnd(board, board.you)) * s.u - 6, more = sideways(s) ? Math.max(0, Math.min(88, free, (board.you.hand.length - 8) * 26)) : 0, // eleven cards were strips of 17 px there: they have the room that the crew and their things leave, and no more, for those are pressed (2026-12-29)
    [x, y, width] = [row.hand[0] - more, row.hand[1], row.hand[2] + more], own = { '--u': `${row.u}px` };
  return (
    <div className="scp-near" data-side={board.you.side} data-thumb={row.u === s.u && !s.phone ? undefined : ''}>
      {guards && <div className="scp-desk" style={s.phone ? { position: 'absolute', left: unit(-400), width: unit(1200), top: unit(611), height: unit(900) } : { position: 'absolute', left: unit(694), width: unit(4000), top: unit(642), height: unit(900) }} />}
      <div style={{ position: 'absolute', left: row.x, top: row.y, ...own } as CSSProperties}>
        <Tokens s={s} row={row} onFlame={flame} />
        <Purse at={row.purse} />
        {(!guards || s.phone) && <Deck at={row.deck} />}
        {row.gone && <Gone at={row.gone} />}
        {!away && (
          <div className="scp-controls" data-waits={board.run || over ? '' : undefined} style={box(row.controls)}>
            <Controls />
            <div className="scp-by-end"><Late /><Night /></div>
          </div>
        )}
      </div>
      <div className="scp-hand" data-low={asked ? '' : undefined} data-rests={sideways(s) && !table.yours && !table.busy ? '' : undefined} style={{ position: 'absolute', left: x, top: y, width, ...own } as CSSProperties}><Hand fan={s.phone ? 4 : 7}>{(c) => <><Face id={c.id} card={board.cards[c.id]} size="hand" short={!board.cards[c.id]?.door && (board.cards[c.id]?.cost ?? 0) > board.you.money} /><PlayIt id={c.id} /><Fated id={c.id} /></>}</Hand></div>
      {burnedOut && <div className="scp-hand scp-no-hand" style={{ position: 'absolute', left: x, top: y, width, ...own } as CSSProperties}><Doom n={1} still /></div>}
      <Offers s={s} row={row} />
    </div>
  );
}
