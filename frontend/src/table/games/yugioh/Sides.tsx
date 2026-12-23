/** What belongs to a side and is no card in play: life painted on the floor, the deck, the graveyard, and their hand. */
import { useState, type CSSProperties } from 'react';
import { Pile, Sheet, Skull, Stat, Thing, usePlay } from '../../kit';
import { Face } from './Face';
import { useFight } from './Field';
import { useLoss } from './Fight';
import { flat, laid, solid, type Block, type Court, type Rect } from './layout';
import { artWidth } from './paintings';
import { fallen } from './Ruin';
import { MOMENTS, Sign, Spiral, inOrder } from './signs';
import { Chip, Stone, Top, boxStyle, useCourt } from './Slab';
import type { DuelBoard, Side, Unseen } from './types';

/** What the other side's monsters can take from this life as the table stands, and with the move that is looked at; while one of
 * them attacks, what is still to come after it. */
function Danger({ side }: { side: Side }) {
  const { board, preview } = usePlay<DuelBoard>(), fight = useFight(), n = board[side].can_lose, change = preview?.change(`${side}.can_lose`);
  const struck = !!fight && !board[side].monsters.includes(fight.a), then = typeof change?.to === 'number' ? change.to : n;
  if (struck ? !then || side === 'foe' : !n && !change) return null;
  const left = preview?.change(`${side}.life`)?.to, all = then >= (typeof left === 'number' ? left : board[side].life);
  const when = struck ? 'still to come' : side === 'you' && board.active === 'you' ? 'next turn' : 'this turn';
  const words = `${side === 'you' ? 'Their' : 'Your'} monsters can take ${struck ? `${then} more` : n} from ${side === 'you' ? 'you' : 'them'} ${struck ? 'this turn' : when} as they stand, if nothing answers`;
  return (
    <Chip tone="attack" solid={all} className={`yg-danger ${struck ? 'yg-more' : ''}`} title={words}>
      {all ? <Skull className="yg-sign" /> : <Sign name="blade" />}{struck ? <b>{then}</b> : <Stat of={`${side}.can_lose`} good={side === 'you' ? 'down' : 'up'} floats={false} label={words} />}<small>{when}</small>
    </Chip>
  );
}

export function Life({ side }: { side: Side }) {
  const court = useCourt(), { board, table } = usePlay<DuelBoard>(), loss = useLoss(side);
  const quad = flat(court, court.life[side]), left = Math.min(quad[0][0], quad[3][0]), top = quad[0][1];
  const w = Math.round(Math.max(quad[1][0], quad[2][0]) - left), h = Math.round(quad[2][1] - top), life = board[side].life;
  const beat = table.beat as { what?: string; who?: Side } | null, digits = String(life).length, gone = fallen(board, table.over) === side;
  return (
    <div className="yg-life" data-side={side} data-low={life <= 2000 ? '' : undefined} data-gone-out={gone ? '' : undefined} data-hurt={beat?.what === 'hurt' && beat.who === side ? '' : undefined} style={{ left, top, width: w, height: h }}>
      <span className="yg-life-floor" style={{ width: w, height: h, transform: laid(w, h, quad.map(([x, y]) => [x - left, y - top])), fontSize: `${w / Math.max(2.32, digits * 0.585)}px` }}>
        {gone ? <><b>{life}</b><b aria-hidden>{life}</b></> : <Stat of={`${side}.life`} label={side === 'you' ? 'Your life' : 'Their life'} />}
      </span>
      {!(loss && side === 'foe') && <Danger side={side} />}
      {loss && <span className="yg-loss" data-open={loss.open ? '' : undefined} data-good={loss.by > 0 ? '' : undefined}>{loss.by === 0 ? '?' : `${loss.by > 0 ? '+' : '-'}${Math.abs(loss.by)}`}</span>}
      {board[side].unhurt && <span className="yg-spared" title="No battle damage this turn"><Sign name="shield" /></span>}
    </div>
  );
}

/** A block whose foot is this rectangle of the page. */
function blockAt(court: Court, r: Rect, h: number): Block {
  const a = court.zAt(r.top), b = court.zAt(r.top + r.height), z = (a + b) / 2, left = court.xAt(r.left, z), right = court.xAt(r.left + r.width, z);
  return { x: (left + right) / 2, y: 0, z, w: right - left, h, d: b - a };
}

const LOW = 5; // from here on a side may see its last card coming

function Deck({ side }: { side: Side }) {
  const court = useCourt(), { board, bind } = usePlay<DuelBoard>(), n = board[side].deck, [open, setOpen] = useState(false);
  const s = solid(court, blockAt(court, court.deck[side], 6 + n * 1.5)), theirs = side === 'foe' ? board.unseen.reduce((sum, c) => sum + c.left, 0) : 0;
  const words = n === 0 ? 'No card left: whoever must draw now loses' : `${n} left in ${side === 'you' ? 'your' : 'their'} deck. Whoever must draw from an empty deck loses.`;
  return (
    <>
      <button type="button" ref={bind(`zone:${side}.deck`)} className="yg-pile yg-deck" data-side={side} data-low={n <= LOW ? '' : undefined} style={boxStyle(s)} title={words} aria-label={words}
        aria-disabled={side === 'you' || undefined} onClick={() => side === 'foe' && setOpen(true)}>
        <Stone of={s} className="yg-stone"><Spiral /></Stone>
        <span className="yg-count">{n}</span>
        {n <= LOW && <span className="yg-lasts">{n === 0 ? 'Empty' : 'Last cards'}</span>}
      </button>
      {open && <Sheet title="Their cards you have not seen" count={theirs} onClose={() => setOpen(false)}><Unknown cards={board.unseen} /></Sheet>}
    </>
  );
}

/** Their deck list less what has shown itself, by what it answers: what a face-down card may still be. */
function Unknown({ cards }: { cards: Unseen[] }) {
  const lies = cards.filter((c) => c.kind !== 'monster');
  const groups: [string, Unseen[]][] = [
    ['Answer an attack', lies.filter((c) => c.answers.includes('attack'))],
    ['Answer a summon', lies.filter((c) => c.answers.includes('summon') && !c.answers.includes('attack'))],
    ['Answer something else', lies.filter((c) => c.answers.length > 0 && !c.answers.includes('attack') && !c.answers.includes('summon'))],
    ['Answer nothing', lies.filter((c) => c.answers.length === 0)],
    ['Monsters', cards.filter((c) => c.kind === 'monster')],
  ];
  return (
    <div className="yg-unknown">
      {groups.filter(([, own]) => own.length).map(([name, own]) => (
        <section key={name}>
          <h3>{name}<span>{own.reduce((n, c) => n + c.left, 0)}</span></h3>
          <div>
            {own.map((c) => (
              <figure key={c.name} tabIndex={0} title={c.text}>
                <span className="yg-tile" data-tone={c.kind === 'monster' ? 'foe' : c.kind}><Top card={{ ...c, yours: false }} width={120} />{c.left > 1 && <b>×{c.left}</b>}
                  {c.answers.length > 0 && <i>{inOrder(c.answers).slice(0, 3).map((m) => <Sign key={m} name={MOMENTS[m].sign} />)}</i>}</span>
                <figcaption>{c.name}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function Lying({ side, of, at, label }: { side: Side; of: 'grave' | 'banished' | 'extra'; at: Rect; label: string }) {
  const court = useCourt(), { board, table } = usePlay<DuelBoard>(), zone = board[side][of], n = Array.isArray(zone) ? zone.length : 0;
  const top = Array.isArray(zone) ? zone[zone.length - 1] : undefined, s = solid(court, blockAt(court, at, 0)), card = top ? board.cards[top] : undefined;
  // One that can come out of there by itself stands up on the pile.
  const rises = !Array.isArray(zone) || side === 'foe' ? [] : [...new Set(table.moves.filter((m) => m.why_not === null && m.source && zone.includes(m.source)).map((m) => m.source!))];
  return (
    <div className="yg-pile" data-of={of} data-side={side} data-none={n ? undefined : ''} style={boxStyle(s)}>
      <Pile of={`${side}.${of}`} label={label}>
        <span className="yg-lying" data-tone={card && card.kind !== 'monster' ? card.kind : side} style={{ width: s.size[0], height: s.size[1], transform: s.lay }}>{card ? <Top card={card} width={artWidth(court.phone)} /> : <Sign name={of === 'grave' ? 'broken' : of === 'extra' ? 'deck' : 'no'} />}</span>
      </Pile>
      {rises.map((id, i) => <Thing key={id} id={id} className="yg-rises" style={{ left: `${i * 22}%` }}><Face id={id} card={board.cards[id]} size="tiny" /></Thing>)}
    </div>
  );
}

export function Piles({ side }: { side: Side }) {
  const court = useCourt(), { board } = usePlay<DuelBoard>(), whose = side === 'you' ? 'Your' : 'Their', own = board[side];
  const extra = court.gone[side], next: Rect = { ...extra, left: extra.left - extra.width - 10 * court.s };
  return (
    <>
      <Deck side={side} />
      <Lying side={side} of="grave" at={court.grave[side]} label={`${whose} graveyard`} />
      {own.banished.length > 0 && extra.width > 0 && <Lying side={side} of="banished" at={extra} label={`${whose} banished cards`} />}
      {side === 'you' && Array.isArray(own.extra) && own.extra.length > 0 && extra.width > 0 && <Lying side={side} of="extra" at={next} label="Your extra deck" />}
    </>
  );
}

/** Their hand from behind; a card you have seen go there shows its face. */
export function Theirs() {
  const court = useCourt(), { board, bind } = usePlay<DuelBoard>(), { hand, hand_size: n } = board.foe, r = court.theirs, tall = r.height, wide = tall * 0.78;
  const size = typeof n === 'number' ? n : hand.length, step = size > 1 ? Math.min(wide + 5 * court.s, (r.width - wide) / (size - 1)) : 0, from = court.phone ? 0 : r.width - wide - step * (size - 1);
  return (
    <div ref={bind('zone:foe.hand')} className="yg-theirs" style={{ ...r }} role="group" aria-label={`Their hand: ${size}`}>
      {Array.from({ length: size }, (_, i) => {
        const at: CSSProperties = { left: from + i * step, width: wide, height: tall }, id = hand[i];
        return id ? <Thing key={id} id={id} className="yg-theirs-card" style={at}><Face id={id} card={board.cards[id]} size="tiny" /></Thing>
          : <span key={`?${i}`} className="yg-theirs-card yg-stone" data-tone="foe" style={at}><Spiral /></span>;
      })}
    </div>
  );
}
