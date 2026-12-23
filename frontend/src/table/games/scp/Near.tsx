/** What is yours: the cards in your hand, a match or a lamp for each action you have left, your money and your deck. */
import { useCallback, useEffect, useState, type CSSProperties } from 'react';
import { Controls, Hand, MoveButton, Painting, Pile, Stat, usePlay } from '../../kit';
import type { Move } from '../../types';
import { Face } from './Face';
import { Sign } from './marks';
import { box, spot, unit, type Rect, type Site } from './plan';
import { SAYS } from './words';
import type { Scp } from './types';
import { useCarry } from './useCarry';

const Match = ({ burnt }: { burnt?: boolean }) => (
  <svg className="scp-match" viewBox="0 0 14 112" aria-hidden>
    <path d="M4.4 12L9.4 12 9 112 5 112Z" fill="#e3c792" /><path d="M7.6 12L9.4 12 9 112 7.2 112Z" fill="#b8935a" />
    {burnt ? <path d="M4 40C5 28 2 18 6 4 11 12 9 28 9.6 42Z" fill="#1c1a19" /> : <><ellipse cx="7" cy="9" rx="5.2" ry="8.4" fill="#2f6d63" /><ellipse cx="5.6" cy="6.4" rx="1.8" ry="3.2" fill="#fff" opacity=".4" /></>}
  </svg>
);
const Flame = () => (
  <svg className="scp-flame" viewBox="0 0 40 76" aria-hidden>
    <defs><radialGradient id="scp-fg" cx=".5" cy=".62" r=".6"><stop offset="0" stopColor="#fffbe6" /><stop offset=".45" stopColor="#ffe27a" /><stop offset="1" stopColor="#ffab3d" /></radialGradient></defs>
    <path d="M20 2C24 20 37 34 35 53A15 17 0 0 1 5 53C4 38 15 26 20 2Z" fill="url(#scp-fg)" /><path d="M20 34C22 44 28 50 27 58A7 9 0 0 1 13 58C12 50 18 44 20 34Z" fill="#fffef4" />
  </svg>
);
const Box = () => (
  <svg className="scp-box" viewBox="0 0 112 58" preserveAspectRatio="none" aria-hidden>
    <path d="M1 3L111 0V54L1 58Z" fill="#efe8d2" /><path d="M1 40L111 37V54L1 58Z" fill="#6b4a3c" /><path d="M1 3L111 0V4L1 7Z" fill="#b9b096" />
    <circle cx="56" cy="21" r="12" fill="none" stroke="#2f6d63" strokeWidth="3" /><path d="M56 13C57 19 62 20 62 25A6 5 0 0 1 50 25C50 21 55 19 56 13Z" fill="#2f6d63" />
  </svg>
);

/** The place a point is over, and the move a match or a lamp makes there. */
function moveAt(moves: readonly Move[], under: Element | null): Move | null {
  const own = under?.closest<HTMLElement>('[data-move]')?.dataset.move;
  if (own) return moves.find((m) => m.id === own && m.why_not === null) ?? null;
  const place = under?.closest<HTMLElement>('[data-place]')?.dataset.place?.replace(/^door\//, 'cell/');
  return place ? moves.find((m) => m.source === null && m.placement === place && m.why_not === null && !m.targets.length) ?? null : null;
}

/** An action, to be carried to where it is spent. */
function Tokens({ s, onFlame }: { s: Site; onFlame: (at: { x: number; y: number } | null) => void }) {
  const play = usePlay<Scp>(), { board, table } = play, { actions, actions_each: each, side } = board.you, thieves = side === 'thieves';
  const free = table.yours && !board.run && !board.question && table.moves.some((m) => m.kind === 'gain' || m.kind === 'draw');
  const what = thieves ? 'A match is an action. Carry it to a cell to break in, to your money, or to your deck.' : 'A lamp is an action. Carry it to a curtain to heat what is behind it, to your money, or to your deck.';
  const [hint, setHint] = useState(false);
  const { at, take } = useCarry((under) => moveAt(table.moves, under), () => {
    setHint(true);
    play.note(what, 'zone:tokens');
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
  const then = play.preview?.change('you.actions')?.to, left = actions - (at ? 1 : 0), most = Math.max(actions, each);
  const at0: Rect = s.phone ? [6, 616, 66, 664] : [1424, 660, 1540, 772], cols = most > 4 ? 3 : 2, rows = Math.ceil(most / cols); // the lamps fit their box, however many
  const lamp = Math.min(s.phone ? 18 : 38, (at0[2] - at0[0]) / cols - (s.phone ? 3 : 8), (at0[3] - at0[1]) / rows - (s.phone ? 3 : 8));
  const spent = (i: number) => (!at && typeof then === 'number' && i >= then && i < left ? '' : undefined); // what the move you hold would cost
  return (
    <>
      <div
        ref={play.bind('zone:tokens')} className="scp-tokens" data-own-touch="" data-side={side} data-free={free ? '' : undefined} data-hint={hint ? '' : undefined}
        style={{ ...box(at0), '--cols': cols, '--lamp': unit(lamp) } as CSSProperties} onPointerDown={free ? take : undefined} role="img" data-say={what} aria-label={`Actions left: ${actions}`}
      >
        {Array.from({ length: most }, (_, i) => (thieves
          ? <span key={i} className="scp-token" data-spent={spent(i)} style={{ '--i': i, '--n': most } as CSSProperties}><Match burnt={i >= left} /></span>
          : <span key={i} className="scp-token scp-lamp" data-spent={spent(i)} data-on={i < left ? '' : undefined} style={{ '--i': i, '--n': most } as CSSProperties} />))}
        {thieves && <Box />}
      </div>
      {at && root && <div className="scp-carried" data-side={side} style={{ left: at.x - root.left, top: at.y - root.top }} aria-hidden>{thieves ? <><Flame /><Match /></> : <i />}</div>}
    </>
  );
}

function Purse({ s }: { s: Site }) {
  const { table } = usePlay<Scp>(), move = table.moves.find((m) => m.kind === 'gain');
  const inside = <span className="scp-money" data-say={SAYS.money('Your')}><Sign is="coin" /><Stat of="you.money" label="Your money" /></span>;
  return (
    <div className="scp-purse" style={s.phone ? box([74, 616, 146, 664]) : box([1556, 668, 1722, 768])} data-move={move?.id}>
      {move ? <MoveButton move={move} twice className="scp-bare">{inside}</MoveButton> : inside}
    </div>
  );
}

function Deck({ s }: { s: Site }) {
  const { board, table } = usePlay<Scp>(), move = table.moves.find((m) => m.kind === 'draw'), top = board.you.graveyard[board.you.graveyard.length - 1];
  return (
    <div className="scp-piles" style={s.phone ? box([150, 616, 208, 664]) : box([1424, 796, 1500, 870])}>
      <span data-move={move?.id} className="scp-deck" data-say={SAYS.deck('Your')}>
        {move ? <MoveButton move={move} twice className="scp-bare"><Sign is="deck" /><Stat of="you.library" floats={false} label="Your deck" /></MoveButton>
          : <Pile of="you.library" label="Your deck"><span className="scp-bare"><Sign is="deck" /><Stat of="you.library" floats={false} /></span></Pile>}
      </span>
      {board.you.side === 'thieves' && <Pile of="you.graveyard" label="Your discard pile"><span className="scp-bare" data-say={SAYS.gone}><Sign is="gone" />{board.you.graveyard.length}{top && <Painting className="scp-none" art={null} width={10} />}</span></Pile>}
    </div>
  );
}

/** On a card a finger has lifted, when it needs no target: only the cells are lit, and there it would be laid as a lie. */
function PlayIt({ id }: { id: string }) {
  const { hold, by, table } = usePlay<Scp>();
  const move = hold?.source === id && by === 'tap' ? table.moves.find((m) => m.source === id && m.kind === 'play' && m.placement === null && !m.targets.length && m.why_not === null) : undefined;
  return move ? <span className="scp-playit"><MoveButton move={move} className="scp-tape">Play it</MoveButton></span> : null;
}

/** A few words by the button: what ending the turn leaves unused, and how long the match can still last. */
function Reminder() {
  const { board, table } = usePlay<Scp>(), { actions, side } = board.you;
  if (!table.yours || board.run || board.question) return null;
  const rounds = board.last_turn - board.turn;
  const late = rounds < 5 ? (rounds === 0 ? 'Last round' : `${rounds} rounds left`) + (side === 'guards' ? ': then the thieves win' : ': then you win') : null;
  return <small className="scp-reminder">{late ?? (actions > 0 ? `${actions} ${side === 'thieves' ? (actions === 1 ? 'match' : 'matches') : actions === 1 ? 'action' : 'actions'} left` : '')}</small>;
}

export function Near({ s, onFlame, away }: { s: Site; onFlame: (at: { x: number; y: number } | null) => void; away: boolean }) {
  const { board } = usePlay<Scp>(), guards = board.you.side === 'guards';
  const flame = useCallback(onFlame, [onFlame]);
  return (
    <div className="scp-near" data-side={board.you.side}>
      {guards && <div className="scp-desk" style={s.phone ? { position: 'absolute', left: unit(-400), width: unit(1200), top: unit(611), height: unit(900) } : { position: 'absolute', left: unit(694), width: unit(4000), top: unit(642), height: unit(900) }} />}
      <Tokens s={s} onFlame={flame} />
      <Purse s={s} />
      {(!guards || s.phone) && <Deck s={s} />}
      <div className="scp-hand" style={s.phone ? spot(8, 670, { width: unit(374) }) : spot(708, 664, { width: unit(694) })}><Hand fan={s.phone ? 4 : 7}>{(c) => <><Face id={c.id} card={board.cards[c.id]} size="hand" /><PlayIt id={c.id} /></>}</Hand></div>
      {!away && (
        <div className="scp-controls" style={s.phone ? box([228, 616, 386, 664]) : guards ? box([1424, 796, 1716, 872]) : box([1508, 796, 1716, 872])}>
          <Controls />
          <Reminder />
        </div>
      )}
    </div>
  );
}
