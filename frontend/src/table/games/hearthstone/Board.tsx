/** The board: a wall with three windows, two hearths, a table before it with your hand on it, and the kiln. */
import { useEffect, useLayoutEffect, useRef, useState, type AnimationEvent, type CSSProperties, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import type { BoardProps } from '../../module';
import { say } from '../../audio';
import { Choice, Controls, Hand, MoveButton, Place, Thing, usePlay } from '../../kit';
import { bake } from './bake';
import { Blows } from './Blows';
import { Now, useDoing } from './doing';
import { Held, readJob } from './Face';
import { Gem } from './Gem';
import { useFlicker } from './flicker';
import { Kiln, Stones, at } from './Hearth';
import { layout, type Layout } from './layout';
import { Wall } from './Light';
import { Lit, Pane, Scale, useScale } from './Pane';
import { UsePower } from './Power';
import { useRefused } from './refused';
import { useSetIn } from './setIn';
import { Effects, Mark } from './signs';
import { aside, disc, field, scaleOf, standing } from './stage';
import { useStood } from './stood';
import { useTurnPanes } from './TurnPane';
import { Hero, Minion, Piles } from './Units';
import { doesOf, known, type Answer, type Hearthstone, type Side } from './types';

/** Your cards. Each says by its light whether it can be played now; one that a burn would make possible wakes. */
function HandCard({ id, nth }: { id: string; nth?: number }) {
  const { card: find, table, preview, board } = usePlay<Hearthstone>();
  const found = find(id), card = known(found) ? found : null;
  useEffect(() => { if (card) void bake(readJob(card), true); }, [card?.art]); // it comes up as glass, not as a painting whose glass is still being cut
  if (!card) return null;
  const plays = table.moves.some((m) => m.source === id && (m.kind === 'play' || m.kind === 'pick') && m.why_not === null);
  const then = preview?.board as Hearthstone | undefined, cost = then?.cards[id]?.cost, mana = then?.you?.mana;
  const could = typeof cost === 'number' && typeof mana === 'number' && card.trap === null && then!.active === 'you' && then!.you.hand.includes?.(id) ? cost <= mana : null;
  return (
    <span
      className={`hs-held ${nth === undefined ? '' : 'hs-down'}`} style={{ '--nth': nth } as CSSProperties} data-own={id} data-lit={could ?? plays ? '' : undefined} data-wakes={could && !plays ? '' : undefined}
      data-far={!plays && board.active === 'you' && card.trap === null && card.cost > board.you.mana ? '' : undefined}
    >
      <Held id={id} card={card} does={doesOf(board, null, id)} />
    </span>
  );
}

/** How long a card of the opening is let down until it touches (`hs-lowered`). */
const DOWN_MS = 410;

/** The cards of a first hand are let down one by one, each once its glass is cut or a second has gone, and each is heard as it touches. */
function useLetDown() {
  const [late, setLate] = useState(false);
  useEffect(() => { const timer = setTimeout(setLate, 1000, true); return () => clearTimeout(timer); }, []);
  return {
    'data-late': late ? '' : undefined,
    onAnimationStart: ({ animationName, target }: AnimationEvent) => {
      const box = animationName.startsWith('hs-lowered') && (target as HTMLElement).getBoundingClientRect();
      if (box) say('dealt', { after: DOWN_MS / 1000, pan: ((box.left + box.width / 2) / innerWidth - 0.5) * 0.9 });
    },
  };
}

/** Before the first turn: your cards large, with their words. One tap puts a card aside, another takes it back. */
function Opening({ board }: { board: Hearthstone }) {
  const { zone, card } = usePlay<Hearthstone>(), down = useLetDown();
  // The tutorial's first hand stands there with its names alone: Glow, Ember, Melt and Retainers were on it before anybody had said one of them (a player, 2026-12-29). Rested on, a card says all.
  const [first, setFirst] = useState(false);
  useLayoutEffect(() => setFirst(!!document.querySelector('.t-lesson')), []);
  return (
    <div className="hs-opening" style={{ '--n': board.you.hand.length } as CSSProperties} {...down}>
      {zone('you.hand').map(({ id }, i) => {
        const c = card(id);
        return known(c) && (
          <Thing key={id} id={id} className="hs-dealt hs-down" data-says={first ? 'name' : 'name text'} style={{ '--nth': i } as CSSProperties} data-lit={board.put_back.includes(id) ? undefined : ''} data-back={board.put_back.includes(id) ? '' : undefined} data-long={c.text.length > 90 ? '' : undefined}>
            <Held id={id} card={c} />
            <span className="hs-scroll"><b>{c.name}</b>{!first && c.text}</span>
          </Thing>
        );
      })}
    </div>
  );
}

/** What it does with whoever is chosen now: that this is as it is played, and what it cost, is known. */
const bare = (words: string | undefined) => words?.replace(/^When played: /, '').replace(/ Costs \d.*$/, '');

function Ask({ board, l }: { board: Hearthstone; l: Layout }) {
  const { table, el, hold, sent, card, asked } = usePlay<Hearthstone>();
  const { ask } = board, picks = table.moves.filter((m) => m.kind === 'pick'), none = picks.find((m) => m.source === null && m.targets.length === 0);
  // Cards that lie nowhere on the board (the dead) are held out to be chosen from, over everything that lies there.
  const [away, setAway] = useState(false);
  useLayoutEffect(() => setAway(picks.some((m) => m.targets.length > 0 && el(`thing:${m.targets[0]}`) === null)), [picks, el]);
  // Glow, Ember and Melt stand on the first hand, and that a card can be held to be told what they mean nothing said (four players on phones, 2026-12-29).
  const rests = typeof matchMedia === 'function' && matchMedia('(hover: hover)').matches;
  if (board.phase === 'mulligan') return table.yours ? <div className="hs-ask">{rests ? 'Click a card to swap it, rest on it to read it' : 'Tap a card to swap it, hold it to read it'}</div> : null;
  const asks = hold?.source ? card(hold.source) : undefined;
  const low = board.foe.hearth.some((id) => (ask ? picks.some((m) => m.targets.includes(id)) : asked.spots.has(`thing:${id}`))) ? '' : undefined; // off their stones when one of them is to be chosen
  // At a desk it lay over stones, yours or theirs, with half the window empty: it stands there then, or over the free beds of your hearth (a player of the tutorial, 2026-12-29).
  const wide = !l.phone && !l.broad, free = wide && !board.foe.minions.length, beds = wide && !free && board.you.hearth.length <= 4 ? '' : undefined;
  const at = { 'data-low': low, 'data-beds': beds, style: free ? { top: `calc(${l.half.foe.y + l.half.foe.h / 2} * var(--u))`, translate: '-50% -50%' } : undefined };
  if (hold?.picked.length && !sent && asks) return <div className="hs-ask" {...at}><span><b className="hs-whose">{asks.name}: choose a target</b><b>Choose a target</b><small>{hold.picked[0] === 'place:hearth' ? asks.ember : bare(asks.in_play)}</small></span></div>;
  if (ask?.by !== 'you') return null;
  const over = away && el('root');
  if (over) return createPortal(<div className="hs-lie"><Choice moves={picks} title={ask.what} /></div>, over);
  return <div className="hs-ask" {...at}>{ask.what}{none && <MoveButton move={none} />}</div>;
}

/** Which traps could spring at the move being weighed, and what each would do to the card that makes it. */
function Springs({ answers, l }: { answers: Answer[]; l: Layout }) {
  const size = l.phone ? 40 : aside(l) ? Math.round(38 / l.u) : 58;
  return (
    <div className="hs-springs" aria-label="What is shown is how it goes if no trap springs">
      <b>If a trap<br />springs</b>
      {answers.map(({ name, art, text, does, hero }) => (
        <span key={name} aria-label={`${name}: ${does === 'dies' ? 'it dies' : does === 'back' ? 'it goes back to the hand' : does ? `\u2212${does}` : ''}`}>
          <Pane art={art} shape="round" edge="cool" size={[size, size]} />
          {does === null && !hero && <em data-else=""><Effects text={text} most={1} /></em>}
          {(does !== null || hero > 0) && <em>{does === 'dies' ? <Mark sign="skull" /> : does === 'back' ? <Mark sign="back" /> : does !== null && `\u2212${does}`}{hero > 0 && <i><Mark sign="heart" />{`\u2212${hero}`}</i>}</em>}
          <small>{name}</small>
        </span>
      ))}
    </div>
  );
}

function End({ board, l }: { board: Hearthstone; l: Layout }) {
  return (
    <span className="hs-disc" data-sun={board.active}>
      <Lit job={disc(l, useScale())} />
    </span>
  );
}

/** What the large diamond of a side means: what is left of this turn's mana, or what its next turn will bring. */
export function manaSays(side: Side, who: 'you' | 'foe', now: boolean): string {
  const their = who === 'you' ? 'your' : 'their';
  const from = `1 for each stone in ${their} hearth, ${side.late_fire ? '' : 'and '}1 for its own fire${side.late_fire ? `, and ${side.late_fire} more in the first turn for going second` : ''}.`;
  if (now) return `It pays for cards and the hero power. What is left when the turn ends is lost.\n${from}${side.dim_now > 0 ? ' Dimmed stones give none.' : ''}`;
  const but = side.dim_next > 0 ? ' Dimmed stones give none.' : side.next_turn_draw_takes > 0 ? ` The draw takes ${side.next_turn_draw_takes === 1 ? 'one stone' : `${side.next_turn_draw_takes} stones`} back first.` : '';
  return `${from}${but}`;
}

interface Left { of: string; mana: number; next: number }
/** Your mana with a stone taken back, this turn's and the next one's: told from the moment it is taken up, for once it is over the hand its price is what one looks at; and with
 * a mouse as soon as one points at it. Eight of twelve newcomers taught themselves to take a card back as soon as it was cheap: what that costs in the turns to come has to be
 * seen before it is done (2026-12-29). */
function useLeft({ you }: Hearthstone): Left | null {
  const { hold, sent, table, looking } = usePlay<Hearthstone>(), [left, setLeft] = useState<Left | null>(null), of = sent ? null : hold ? hold.source : looking?.id;
  const move = of != null && you.hearth.includes(of) ? table.moves.find((m) => m.kind === 'take' && m.source === of && m.why_not === null) : undefined;
  useEffect(() => {
    if (!move) return;
    let live = true;
    void table.look(move).then((seen) => live && seen.ok && setLeft({ of: move.id, mana: seen.board.you.mana, next: seen.board.you.mana_next_turn }));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [move?.id]);
  return move && left?.of === move.id ? left : null;
}

/** Dust in the light, over whose turn it is: where each begins, its size, how far it drifts and in how many seconds. */
const MOTES = [[6, 18, 4, 260, 120, 23], [21, 62, 3, 180, -90, 31], [36, 34, 5, 300, 70, 27], [52, 74, 4, 240, -110, 29], [68, 30, 5, 190, 90, 25], [84, 58, 4, 160, -110, 33]] as const;
function Motes() {
  const own = useRef<HTMLSpanElement>(null);
  useFlicker((s) => MOTES.forEach(([, , , dx, dy, long], i) => {
    const mote = own.current!.children[i] as HTMLElement, way = (s / long + i * 0.37) % 1;
    mote.style.transform = `translate(calc(${(dx * way).toFixed(2)} * var(--u)), calc(${(dy * way).toFixed(2)} * var(--u)))`;
    mote.style.opacity = (Math.min(1, way * 7, (1 - way) * 7) * (0.6 + 0.3 * Math.sin(s * 0.8 + i * 2))).toFixed(2);
  }));
  return <span ref={own} className="hs-motes" aria-hidden>{MOTES.map(([x, y, r]) => <i key={x} style={{ '--x': `${x}%`, '--y': `${y}%`, '--r': r } as CSSProperties} />)}</span>;
}

/** Your hand. In a match that begins with its first turn (a lesson, whose hand was kept already) it is let down first. */
function InHand({ board, table, phone, kept }: BoardProps<Hearthstone> & { phone: boolean; kept: boolean }) {
  const [first, setFirst] = useState(() => (kept && !table.steps.some((s) => s.by === 'you' && s.kind !== 'done') ? board.you.hand : [])), down = useLetDown();
  useEffect(() => { const timer = setTimeout(setFirst, 6000, []); return () => clearTimeout(timer); }, []);
  const nth = (id: string) => (first.includes(id) ? first.indexOf(id) : undefined);
  return <div style={{ display: 'contents' }} {...down}><Hand fan={phone ? 10 : 5}>{(c) => <HandCard id={c.id} nth={nth(c.id)} />}</Hand></div>;
}

/** Everything on the board, once it is known how large the board is. */
function Stage({ board, table, l, box }: BoardProps<Hearthstone> & { l: Layout; box: RefObject<HTMLElement> }) {
  useSetIn(box);
  useTurnPanes(l);
  const { zone, preview, sent, table: { coming } } = usePlay<Hearthstone>();
  const doing = useDoing(), left = useLeft(board), refused = useRefused(), stood = useStood(zone('you.minions'));
  const { window: w, half, pane } = l, k = scaleOf(l), mulligan = board.phase === 'mulligan';
  const [kept] = useState(() => table.steps.some((s) => s.by === 'you' && s.kind === 'done')); // the first hand was not chosen here: it lies in the hand from the start
  const then = preview?.board as Hearthstone | undefined;
  const turns = (who: 'you' | 'foe') => board.active === who && !mulligan; // while the first hands are chosen it is nobody's turn yet
  const mana = (who: 'you' | 'foe') => `${who}.${turns(who) ? 'mana' : 'mana_next_turn'}`;
  const heroArt = (who: 'you' | 'foe') => { const hero = board.cards[board[who].hero]; return known(hero) ? hero.art : null; };
  const row = (who: 'you' | 'foe') => `${board[who].minions.length} of ${board[who].minions_max} minions`;
  const inner = (whose: 'you' | 'foe'): CSSProperties => ({ top: `${((half[whose].y - w.y) / w.h) * 100}%`, height: `${(half[whose].h / w.h) * 100}%` });
  return (
    <Now.Provider value={doing}><Scale.Provider value={k}>
      <Wall l={l} board={board} />
      {(['foe', 'you'] as const).map((who) => <Hero key={who} who={who} side={board[who]} layout={l} />)}
      <Place name="table" exact asks className="hs-window" style={at(w)} label="The table: play a card here">
        <Place theirs="table" className="hs-half" data-who="foe" style={inner('foe')} label={`Their side: ${row('foe')}`} data-say="Point one of your minions at one of these, or at their hero, and it attacks."><Lit className="hs-field" job={field(l, 'foe', k, heroArt('foe'))} />{board.active === 'foe' && <Motes />}
          <i className="hs-dim" aria-hidden /><div className="hs-row">{zone('foe.minions').map((m) => <Minion key={m.id} {...m} who="foe" size={pane} />)}</div>
        </Place>
        <div className="hs-half" data-who="you" style={inner('you')} aria-label={`Your side: ${row('you')}`} data-say="Drag a card here to play it."><Lit className="hs-field" job={field(l, 'you', k, heroArt('you'))} />{board.active === 'you' && <Motes />}
          <i className="hs-dim" aria-hidden /><div className="hs-row">{stood.map((m) => <Minion key={m.id} {...m} who="you" size={pane} />)}</div>
        </div>
        <i className="hs-bar" data-seam="" style={{ top: `${((half.you.y - w.y) / w.h) * 100}%` }} />
      </Place>
      {(['foe', 'you'] as const).map((who) => <Stones key={who} who={who} side={board[who]} layout={l} />)}
      {(['foe', 'you'] as const).map((who) => (
        <span key={who} className="hs-mana" data-who={who} style={at(l.mana[who])} data-next={turns(who) ? undefined : ''} data-poor={who === 'you' && refused?.by === 'mana' ? refused.n % 2 : undefined} data-say={manaSays(board[who], who, turns(who))}
          aria-label={`${who === 'you' ? 'Your' : 'Their'} mana ${turns(who) ? `left: ${board[who].mana}` : `next turn: ${board[who].mana_next_turn}`}`}>
          <Gem kind="mana" of={mana(who)} floats={false} would={who === 'you' ? left?.mana : null} />
        </span>
      ))}
      {turns('you') && (
        <span className="hs-mana hs-next" data-who="you" data-next="" style={at({ x: l.mana.you.x + l.mana.you.w * 0.63, y: l.mana.you.y + l.mana.you.h * 0.6, w: l.mana.you.w * 0.56, h: l.mana.you.h * 0.56 })}
          data-say={manaSays(board.you, 'you', false)} aria-label={`Your mana next turn: ${board.you.mana_next_turn}`}>
          <Gem kind="mana" of="you.mana_next_turn" floats={false} would={left?.next} />
        </span>
      )}
      {(['foe', 'you'] as const).map((who) => <Piles key={who} who={who} side={board[who]} layout={l} />)}
      <Kiln side={board.you} layout={l} refused={refused?.by === 'kiln' ? refused : null} />
      {mulligan && !kept ? <Opening board={board} /> : (
        <Place name="hand" exact className="hs-hand" style={at(l.hand)} label="Your hand">
          <InHand board={board} table={table} phone={l.phone} kept={kept} />
        </Place>
      )}
      <div className="hs-controls" style={at(l.controls)} data-nothing={table.yours && table.moves.some((m) => m.kind === 'end') && !table.moves.some((m) => m.source !== null && m.why_not === null) ? '' : undefined}><End board={board} l={l} /><Controls><UsePower /></Controls></div>
      <Ask board={board} l={l} />
      <Blows l={l} />
      {then?.answers && !sent && !coming && <Springs answers={then.answers} l={l} />}
    </Scale.Provider></Now.Provider>
  );
}

export function Table({ board, table }: BoardProps<Hearthstone>) {
  const { hold, aim, by, points, pointer } = usePlay<Hearthstone>();
  const own = useRef<HTMLDivElement>(null);
  const [l, setLayout] = useState<Layout | null>(null), [stands, setStands] = useState(false);
  useLayoutEffect(() => {
    const box = own.current;
    if (!box) return;
    const measure = () => setLayout((was) => {
      if (!box.clientWidth || !box.clientHeight) return was ?? layout(1728, 894);
      const now = layout(box.clientWidth, box.clientHeight);
      return JSON.stringify(now) === JSON.stringify(was) ? was : now;
    });
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(box);
    return () => watch.disconnect();
  }, []);
  // On the table itself, so that a card held over the board is cut to the same measure.
  useLayoutEffect(() => {
    const table = own.current?.closest<HTMLElement>('.t-table');
    if (l) for (const [name, value] of [['--u', `${l.u}px`], ['--t-card-w', `${l.card[0] * l.u}px`], ['--pane-w', String(l.pane[0])]]) table?.style.setProperty(name, value);
  }, [l]);
  // Until the wall, the window, the hearths and the two stand there, nothing is let down before them, and the page waits.
  useEffect(() => {
    if (!l || stands) return;
    let live = true;
    const art = (who: 'you' | 'foe') => { const hero = board.cards[board[who].hero]; return known(hero) ? hero.art : null; };
    const timer = setTimeout(setStands, 1500, true); // on a slow machine the rest comes as it is ready
    void Promise.all(standing(l, { you: art('you'), foe: art('foe') }).map((job) => bake(job))).then(() => live && setStands(true));
    return () => { live = false; clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [l]);
  return (
    <div ref={own} className="hs" data-arriving={stands ? undefined : ''} data-own-blow="" data-own-light="" data-own-spent="" data-phone={l?.phone ? '' : undefined} data-broad={l?.broad ? '' : undefined} data-sun={board.active} data-phase={board.phase} data-aim={hold && aim === 'place:hearth' ? 'hearth' : undefined}
      data-finger={points && by === 'drag' && pointer.current.touch ? '' : undefined}>
      {l && <Stage board={board} table={table} l={l} box={own} />}
    </div>
  );
}
