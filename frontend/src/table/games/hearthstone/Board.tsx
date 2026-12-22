/** The board: a wall with three windows, two hearths, a table before it with your hand on it, and the kiln. */
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import type { BoardProps } from '../../module';
import { Choice, Controls, Hand, MoveButton, Place, Thing, usePlay } from '../../kit';
import { useBaked } from './bake';
import { Blows } from './Blows';
import { Held } from './Face';
import { Gem } from './Gem';
import { Kiln, Stones, at } from './Hearth';
import { layout, openings, type Layout } from './layout';
import { Light } from './Light';
import { Lit, Picture, Scale, useScale } from './Pane';
import { Shards } from './Shards';
import { Hero, Minion, Piles } from './Units';
import { known, type Hearthstone } from './types';

const DESK = layout(1728, 894);

function Wall({ l }: { l: Layout }) {
  const k = l.phone ? Math.min(2, l.u * 1.6) : Math.min(1.25, l.u);
  const got = useBaked({ what: 'room', w: l.W, h: l.H, k, openings: openings(l), table: l.table, phone: l.phone });
  return <Picture of={got?.on} className="hs-wall" />;
}

/** Your cards. Each says by its light whether it can be played now; one that a burn would make possible wakes. */
function HandCard({ id }: { id: string }) {
  const { card: find, table, preview, board } = usePlay<Hearthstone>();
  const card = find(id);
  if (!known(card)) return null;
  const plays = table.moves.some((m) => m.source === id && m.kind === 'play' && m.why_not === null);
  const then = preview?.board as Hearthstone | undefined, cost = then?.cards[id]?.cost, mana = then?.you?.mana;
  const could = typeof cost === 'number' && typeof mana === 'number' && card.trap === null && then!.active === 'you' && then!.you.hand.includes?.(id) ? cost <= mana : null;
  return (
    <span
      className="hs-held" data-lit={could ?? plays ? '' : undefined} data-wakes={could && !plays ? '' : undefined}
      data-far={!plays && board.active === 'you' && card.trap === null && card.cost > board.you.mana ? '' : undefined}
    >
      <Held id={id} card={card} />
    </span>
  );
}

/** Before the first turn: your cards large, with their words, and each can go back. */
function Opening({ board }: { board: Hearthstone }) {
  const { zone, card } = usePlay<Hearthstone>();
  return (
    <div className="hs-opening" style={{ '--n': board.you.hand.length } as CSSProperties}>
      {zone('you.hand').map(({ id }) => {
        const c = card(id);
        return known(c) && (
          <Thing key={id} id={id} className="hs-dealt" data-lit={board.put_back.includes(id) ? undefined : ''} data-back={board.put_back.includes(id) ? '' : undefined}>
            <Held id={id} card={c} />
            <span className="hs-scroll"><b>{c.name}</b>{c.text}</span>
          </Thing>
        );
      })}
    </div>
  );
}

function Ask({ board }: { board: Hearthstone }) {
  const { table, el, hold, sent, card } = usePlay<Hearthstone>();
  const { ask } = board, picks = table.moves.filter((m) => m.kind === 'pick'), none = picks.find((m) => m.targets.length === 0);
  // Cards that lie nowhere on the board (the dead) are held out to be chosen from.
  const [away, setAway] = useState(false);
  useLayoutEffect(() => setAway(picks.some((m) => m.targets.length > 0 && el(`thing:${m.targets[0]}`) === null)), [picks, el]);
  if (board.phase === 'mulligan') return <div className="hs-ask">Tap the cards you do not want</div>;
  if (hold?.picked.length && !sent) return <div className="hs-ask">{hold.source && card(hold.source)?.name}: choose a target</div>;
  if (ask?.by !== 'you') return null;
  if (away) return <div className="hs-lie"><Choice moves={picks} title={ask.what} /></div>;
  return <div className="hs-ask">{ask.what}{none && <MoveButton move={none} />}</div>;
}

function End({ board, l }: { board: Hearthstone; l: Layout }) {
  const k = useScale(), size = l.phone ? 96 : 164;
  return (
    <span className="hs-disc" data-sun={board.active}>
      <Lit job={{ what: 'disc', w: Math.round(size * k) }} />
    </span>
  );
}

export function Table({ board, table }: BoardProps<Hearthstone>) {
  const { zone, preview, hold, aim } = usePlay<Hearthstone>();
  const own = useRef<HTMLDivElement>(null);
  const [l, setLayout] = useState(DESK);
  useLayoutEffect(() => {
    const box = own.current;
    if (!box) return;
    const measure = () => box.clientWidth > 0 && box.clientHeight > 0 && setLayout((was) => {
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
    for (const [name, value] of [['--u', `${l.u}px`], ['--t-card-w', `${l.card[0] * l.u}px`], ['--pane-w', String(l.pane[0])]]) table?.style.setProperty(name, value);
  }, [l]);
  const dpr = typeof devicePixelRatio === 'number' ? Math.min(2, devicePixelRatio) : 1, k = Math.round(l.u * dpr * 100) / 100;
  const mulligan = board.phase === 'mulligan';
  const { window: w, half, pane } = l;
  const mana = (who: 'you' | 'foe') => `${who}.${board.active === who ? 'mana' : 'mana_next_turn'}`;
  const field = (whose: 'you' | 'foe') => (
    <Lit
      className="hs-field" job={{ what: 'field', whose, w: half[whose].w, h: half[whose].h, k, rise: whose === 'foe' ? w.rise : 0, quarry: l.quarry }}
    />
  );
  const inner = (whose: 'you' | 'foe'): CSSProperties => ({ top: `${((half[whose].y - w.y) / w.h) * 100}%`, height: `${(half[whose].h / w.h) * 100}%` });
  return (
    <Scale.Provider value={k}>
      <div ref={own} className="hs" data-phone={l.phone ? '' : undefined} data-sun={board.active} data-phase={board.phase} data-aim={hold && aim === 'place:hearth' ? 'hearth' : undefined}>
        <Wall l={l} />
        <Light l={l} board={board} />
        {(['foe', 'you'] as const).map((who) => <Hero key={who} who={who} side={board[who]} layout={l} />)}
        <Place name="table" className="hs-window" style={at(w)} label="The window">
          <Place theirs="table" className="hs-half" data-who="foe" style={inner('foe')} label="Their side">{field('foe')}
            <div className="hs-row">{zone('foe.minions').map((m) => <Minion key={m.id} {...m} who="foe" size={pane} />)}</div>
          </Place>
          <div className="hs-half" data-who="you" style={inner('you')}>{field('you')}
            <div className="hs-row">{zone('you.minions').map((m) => <Minion key={m.id} {...m} who="you" size={pane} />)}</div>
          </div>
          <i className="hs-bar" style={{ top: `${((half.you.y - w.y) / w.h) * 100}%` }} />
        </Place>
        {(['foe', 'you'] as const).map((who) => <Stones key={who} who={who} side={board[who]} trough={l.trough[who]} />)}
        {(['foe', 'you'] as const).map((who) => (
          <span key={who} className="hs-mana" data-who={who} style={at(l.mana[who])} title={board.active === who ? 'Mana left' : 'Mana next turn'}>
            <Gem kind="mana" of={mana(who)} floats={false} label={board.active === who ? 'Mana left' : 'Mana next turn'} />
          </span>
        ))}
        {(['foe', 'you'] as const).map((who) => <Piles key={who} who={who} side={board[who]} layout={l} />)}
        <Kiln side={board.you} layout={l} />
        {mulligan ? <Opening board={board} /> : (
          <Place name="hand" exact className="hs-hand" style={at(l.hand)} label="Your hand">
            <Hand fan={l.phone ? 10 : 5}>{(c) => <HandCard id={c.id} />}</Hand>
          </Place>
        )}
        <div className="hs-controls" style={at(l.controls)} data-nothing={table.yours && !table.moves.some((m) => m.source !== null && m.why_not === null) ? '' : undefined}><End board={board} l={l} /><Controls /></div>
        <Ask board={board} />
        <Shards />
        <Blows l={l} />
        {preview && !preview.sure && <span className="hs-unsure">Something face down could change this</span>}
      </div>
    </Scale.Provider>
  );
}
