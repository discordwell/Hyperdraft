/** What belongs to a side and is no card in play: life painted on the floor, the deck, the graveyard, and their hand. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { Pile, Sheet, Skull, Stat, Thing, usePlay } from '../../kit';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { Face } from './Face';
import { useFight, useMeant } from './Field';
import { useLoss } from './Fight';
import { jolt } from './grit';
import { flat, laid, solid, type Block, type Court, type Rect } from './layout';
import { artWidth } from './first';
import { fallen } from './Ruin';
import { MOMENTS, Sign, Spiral, inOrder } from './signs';
import { Chip, Stone, Top, boxStyle, useCourt } from './Slab';
import { lying, useWait } from './wait';
import type { DuelBoard, Side, Unseen } from './types';

/** What the other side's monsters can take from this life as the table stands, and with the move that is looked at; while you are asked
 * about an attack of theirs, what is still to come after it. While somebody strikes it is silent: the blow has the word. */
function Danger({ side }: { side: Side }) {
  const { board, preview, aimed, sent } = usePlay<DuelBoard>(), fight = useFight(), n = board[side].can_lose, change = preview?.change(`${side}.can_lose`);
  const struck = !!fight && !board[side].monsters.includes(fight.a), then = typeof change?.to === 'number' ? change.to : n;
  const late = useRef(false);
  if (fight || preview) late.current = !!fight;
  if (fight && (!aimed || sent || !fight.t) && board.moment?.asked !== 'you') return null;
  if (struck ? !then || side === 'foe' : !n && !change) return null;
  const left = preview?.change(`${side}.life`)?.to, all = then >= (typeof left === 'number' ? left : board[side].life);
  const [whose, from, answer] = side === 'you' ? ['Their', 'you', 'you answer'] : ['Your', 'them', 'they answer'], much = struck ? then : n;
  // owner 2026-12-23: "an icon with numbers is all you need". No word stands beside it, on a desk either.
  const say = `${whose} monsters here can take ${struck ? `${much} more` : much} from ${from} ${side === 'you' && board.active === 'you' ? 'on their next turn' : 'this turn'}. New ones, and what ${answer}, are not counted.${all && !change ? ` That is all the life ${side === 'you' ? 'you' : 'they'} have.` : ''}`;
  return (
    <Chip tone="attack" solid={all} className={`yg-danger ${struck ? 'yg-more' : ''} ${late.current && !struck ? 'yg-late' : ''}`} label={`${whose} attack: ${much}`} say={say}>
      {all ? <Skull className="yg-sign" /> : <Sign name="blade" />}{struck ? <b>{then}</b> : <Stat of={`${side}.can_lose`} good={side === 'you' ? 'down' : 'up'} floats={false} />}
    </Chip>
  );
}

const COUNTS = 460, STAYS = 1050;

/** Life runs down to what is left, and what was taken is said by a slab that comes down on it. */
function useTaken(side: Side, digits: RefObject<HTMLElement>): { by: number; n: number } | null {
  const { phone } = useCourt(), { board, table } = usePlay<DuelBoard>(), life = board[side].life, was = useRef({ life, shown: life }), n = table.step?.n ?? 0, stood = useRef(n), [taken, setTaken] = useState<{ by: number; n: number } | null>(null);
  useLayoutEffect(() => {
    const by = life - was.current.life, from = was.current.shown, told = !table.lookingBack && table.step?.kind !== 'undo' && (n === stood.current || n === stood.current + 1); // from the last page to the turn that cost the match, and back, nobody is healed or hurt
    was.current.life = life;
    const now = digits.current?.querySelector('.t-now');
    const hard = Math.min(1, -by / 2400);
    if (by && told) {
      if (by > 0) say('heal');
      else if (side === 'you') say('hurt', { gain: (hard - 1) * 6, pan: -0.4 });
      if (!life && !(table.beats[table.beats.length - 2] as { rams?: boolean } | undefined)?.rams) say('slam', { gain: side === 'you' ? -4 : 0, pan: -0.5 }); // one that rams it is heard by itself
      else if (life && Math.abs(by) >= 300) say('counts', { after: 0.06, pan: -0.5 });
    }
    if (!by || !told || !now || still()) {
      was.current.shown = life;
      return;
    }
    setTaken((last) => ({ by, n: (last?.n ?? 0) + 1 }));
    let frame = 0;
    const began = performance.now(), ms = Math.min(COUNTS, 200 + Math.abs(by) * 0.13);
    const count = () => {
      const t = Math.min(1, (performance.now() - began) / ms);
      now.textContent = String(was.current.shown = t === 1 ? life : Math.round((from + (life - from) * (1 - (1 - t) ** 2)) / 10) * 10);
      if (t < 1) frame = requestAnimationFrame(count);
    };
    if (life) count();
    else was.current.shown = 0; // the last of it runs out as the frame counts it: said here as well, it was 0, and 500, and 0
    const box = digits.current!;
    if (by < 0 && typeof box.animate === 'function') {
      const way = (side === 'you' ? 1 : -1) * (phone ? 0.5 : 1);
      if (!life) box.animate([{ translate: '0 0', scale: '1' }, { translate: `0 ${way * 14}px`, scale: '.94', offset: 0.1 }, { translate: `0 ${way * 14}px`, scale: '.94' }], { duration: 600, easing: 'ease-out' }); // it is driven in, and stays so until the floor breaks
      else box.animate([{ translate: '0 0', scale: '1' }, { translate: `0 ${way * (6 + hard * 16)}px`, scale: '.94', offset: 0.18 }, { translate: `0 ${way * (3 + hard * 8)}px`, scale: '.97', offset: 0.36 }, { translate: `0 ${-way * 2}px`, scale: '1.01', offset: 0.7 }, { translate: '0 0', scale: '1' }], { duration: 240 + hard * 160, easing: 'ease-out' });
      jolt([0, Math.sign(way)], side === 'you' ? 3 + hard * 9 : 2 + hard * 5);
    }
    return () => cancelAnimationFrame(frame);
  }, [life]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { stood.current = n; });
  useEffect(() => {
    if (!taken) return;
    const end = setTimeout(() => setTaken(null), STAYS);
    return () => clearTimeout(end);
  }, [taken]);
  return taken;
}

/** What falls on you is felt over your whole side. */
export function Felt() {
  const { board } = usePlay<DuelBoard>(), life = board.you.life, was = useRef(life), own = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const by = was.current - life;
    was.current = life;
    if (by > 0 && !still() && typeof own.current?.animate === 'function') own.current.animate([{ opacity: 0 }, { opacity: Math.min(1, 0.35 + by / 2600), offset: 0.12 }, { opacity: 0 }], { duration: 380 + Math.min(300, by * 0.12), easing: 'ease-out' });
  }, [life]);
  return <div ref={own} className="yg-felt" aria-hidden />;
}

export function Life({ side }: { side: Side }) {
  const court = useCourt(), { board, table } = usePlay<DuelBoard>(), loss = useLoss(side);
  const own = useRef<HTMLDivElement>(null), taken = useTaken(side, own);
  const quad = flat(court, court.life[side]), left = Math.min(quad[0][0], quad[3][0]), top = quad[0][1];
  const w = Math.round(Math.max(quad[1][0], quad[2][0]) - left), h = Math.round(quad[2][1] - top), life = board[side].life;
  const digits = String(life).length, gone = fallen(board, table.over) === side, box = useRef<HTMLDivElement>(null), was = useRef({ x: 0, y: 0, w: 0, court: '' }), staged = court.staged === side;
  useLayoutEffect(() => { // out into the middle, and home again
    const from = was.current, now = { x: left + w / 2, y: top + h / 2, w, court: `${court.W} ${court.H}` };
    was.current = now;
    if (!from.w || from.court !== now.court || (from.x === now.x && from.y === now.y) || still() || typeof box.current?.animate !== 'function') return;
    box.current.animate([{ translate: `${from.x - now.x}px ${from.y - now.y}px`, scale: String(from.w / now.w) }, { translate: '0 0', scale: '1' }], { duration: 260, easing: 'cubic-bezier(.3, 0, .15, 1)' });
  });
  return (
    <div ref={box} className="yg-life" data-staged={staged ? '' : undefined} data-side={side} data-low={life <= 2000 ? '' : undefined} data-gone-out={gone ? '' : undefined} style={{ left, top, width: w, height: h }}>
      <span ref={own} className="yg-life-floor" data-weighed="" data-asks="" aria-label={`${side === 'you' ? 'Your' : 'Their'} life: ${life}`} data-say={side === 'you' ? 'At 0 you lose.' : 'At 0 they lose.'} style={{ width: w, height: h, transform: laid(w, h, quad.map(([x, y]) => [x - left, y - top])), fontSize: `${w / Math.max(2.32, digits * 0.585)}px` }}>
        {gone ? <><b>{life}</b><b aria-hidden>{life}</b></> : <Stat of={`${side}.life`} floats={false} />}
      </span>
      {taken && !gone && <span key={taken.n} className="yg-loss yg-taken" data-good={taken.by > 0 ? '' : undefined} style={{ '--hard': Math.min(1, Math.abs(taken.by) / 2400) } as CSSProperties}>{taken.by > 0 ? '+' : '-'}{Math.abs(taken.by)}</span>}
      {!((loss || taken) && side === 'foe') && <Danger side={side} />}
      {loss && !taken && <span className="yg-loss" data-open={loss.open ? '' : undefined} data-good={loss.by > 0 ? '' : undefined}>{loss.by === 0 ? '?' : `${loss.by > 0 ? '+' : '-'}${Math.abs(loss.by)}`}</span>}
      {board[side].unhurt && (
        <Chip tone="guard" className="yg-spared" label={side === 'you' ? 'Your side is spared' : 'Their side is spared'} say={`Battle takes no life from ${side === 'you' ? 'you' : 'them'} this turn${board[side].safe ? ', and destroys no monster here' : ''}.`}><Sign name="spared" /></Chip>
      )}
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
  const words = `Whoever must draw from an empty deck loses.${side === 'foe' ? ' Touch it for the cards of theirs that you have not seen.' : ''}`;
  return (
    <>
      <button type="button" ref={bind(`zone:${side}.deck`)} className="yg-pile yg-deck" data-side={side} data-low={n <= LOW ? '' : undefined} style={boxStyle(s)} data-say={words} aria-label={`${side === 'you' ? 'Your' : 'Their'} deck: ${n}`}
        aria-disabled={side === 'you' || undefined} onClick={() => side === 'foe' && setOpen(true)}>
        <Stone of={s} className="yg-stone"><Spiral /></Stone>
        <span className="yg-count">{n}</span>
      </button>
      {open && <Sheet title="Their cards you have not seen" count={theirs} onClose={() => setOpen(false)} from={`zone:${side}.deck`}><Unknown cards={board.unseen} /></Sheet>}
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

/** What a pile is, beside its number: its picture tells of its top card. */
const PILES = {
  grave: { sign: 'grave', say: 'Some cards bring back what lies here.' },
  banished: { sign: 'banished', say: 'Out of the match for good.' },
  extra: { sign: 'deck', say: 'They wait outside your deck until one of your cards brings them.' },
} as const;

/** The number of a pile, told by itself; touched, it opens the pile it lies on. */
function Count({ of, label, n }: { of: keyof typeof PILES; label: string; n: number }) {
  return <span className="yg-count" data-own-touch="" aria-label={`${label}: ${n}`} data-say={PILES[of].say}><Sign name={PILES[of].sign} />{n}</span>;
}

/** Yours that can come out of a pile by themselves: each stands up on it. */
function useRises(of: keyof typeof PILES | null): string[] {
  const { board, table } = usePlay<DuelBoard>(), zone = of && board.you[of];
  return Array.isArray(zone) ? [...new Set(table.moves.filter((m) => m.why_not === null && m.source && zone.includes(m.source)).map((m) => m.source!))] : [];
}

/** How long one flies to its pile, ms. */
const ARRIVES = 320;
/** What lies there, once it does: the pile grows when the card has come, and not as it sets out. */
function useArrived(zone: readonly string[]): readonly string[] {
  const { table } = usePlay<DuelBoard>(), [had, setHad] = useState(zone), waits = zone.length > had.length && !table.lookingBack && !still();
  useEffect(() => {
    if (!waits) return setHad(zone);
    const there = setTimeout(() => setHad(zone), ARRIVES);
    return () => clearTimeout(there);
  }, [zone, waits]);
  return waits ? had : zone;
}
const NONE: readonly string[] = [];

function Lying({ side, of, at, label }: { side: Side; of: keyof typeof PILES; at: Rect; label: string }) {
  const court = useCourt(), { board } = usePlay<DuelBoard>(), all = board[side][of], zone = useArrived(Array.isArray(all) ? all : NONE), n = zone.length;
  const top = zone[zone.length - 1], s = solid(court, blockAt(court, at, 0)), card = top ? board.cards[top] : undefined, { sign, say } = PILES[of];
  const rises = useRises(side === 'you' ? of : null), meant = useMeant();
  return (
    <div className="yg-pile" data-of={of} data-side={side} data-none={n ? undefined : ''} data-say={n ? undefined : say} style={boxStyle(s)}>
      <Pile of={`${side}.${of}`} label={label}>
        <span className="yg-lying" data-tone={card && card.kind !== 'monster' ? card.kind : side} style={{ width: s.size[0], height: s.size[1], transform: s.lay }}>{card ? <Top card={card} width={artWidth(court.phone)} /> : <Sign name={sign} />}</span>
        {n > 0 && <Count of={of} label={label} n={n} />}
      </Pile>
      {rises.map((id, i) => <Thing key={id} id={id} data-meant={meant} className="yg-rises" style={{ left: `${i * 22}%` }}><Face id={id} card={board.cards[id]} size="tiny" /></Thing>)}
    </div>
  );
}

export function Piles({ side }: { side: Side }) {
  const court = useCourt(), { board } = usePlay<DuelBoard>(), whose = side === 'you' ? 'Your' : 'Their', own = board[side];
  const extra = court.gone[side], next: Rect = { ...extra, left: extra.left - extra.width - 10 * court.s }, { left, top, width, height } = court.grave[side];
  const others = [{ of: 'banished', label: `${whose} banished cards` }, ...(side === 'you' ? [{ of: 'extra', label: 'Your extra deck' } as const] : [])] as const;
  const stands = useRises(side === 'you' ? 'grave' : null).length > 0; // on the pile, where the numbers hang else
  const rest = others.flatMap((o) => { const zone = own[o.of]; return Array.isArray(zone) && zone.length ? [{ ...o, n: zone.length }] : []; });
  return (
    <>
      <Deck side={side} />
      <Lying side={side} of="grave" at={court.grave[side]} label={`${whose} graveyard`} />
      {extra.width > 0 ? rest.map((o) => <Lying key={o.of} side={side} {...o} at={o.of === 'extra' ? next : extra} />)
        : rest.length > 0 && ( // on a phone there is no room for more piles: their numbers stand at the head of the graveyard
          <span className="yg-heads" data-beside={stands ? '' : undefined} style={stands ? { left, top: top + height } : { left: left + width, top }}>
            {rest.map(({ of, label, n }) => <Pile key={of} of={`${side}.${of}`} label={label}><Count of={of} label={label} n={n} /></Pile>)}
          </span>
        )}
    </>
  );
}

/** Their hand from behind; a card you have seen go there shows its face. */
export function Theirs() {
  const court = useCourt(), { board, bind } = usePlay<DuelBoard>(), { hand, hand_size: n } = board.foe, r = court.theirs, tall = r.height, wide = tall * 0.78;
  const wait = useWait(), meant = useMeant(), stirs = wait?.side === 'foe' && !wait.decided && !lying(board, 'foe').length; // it can only come out of there
  const size = typeof n === 'number' ? n : hand.length, step = size > 1 ? Math.min(wide + 5 * court.s, (r.width - wide) / (size - 1)) : 0, from = court.phone ? 0 : r.width - wide - step * (size - 1);
  return (
    <div ref={bind('zone:foe.hand')} className="yg-theirs" data-stirs={stirs ? '' : undefined} style={{ ...r }} role="group" aria-label={`Their hand: ${size}`} data-say="You see only the cards that were shown to you.">
      {Array.from({ length: size }, (_, i) => {
        const at: CSSProperties = { left: from + i * step, width: wide, height: tall }, id = hand[i];
        return id ? <Thing key={id} id={id} data-meant={meant} className="yg-theirs-card" style={at}><Face id={id} card={board.cards[id]} size="tiny" /></Thing>
          : <span key={`?${i}`} className="yg-theirs-card yg-stone" data-tone="foe" style={at}><Spiral /></span>;
      })}
    </div>
  );
}
