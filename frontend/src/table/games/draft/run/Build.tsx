/** The deck, on the table in front of you: what is in it, what is not, its lands; and whom it plays next. */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { useTurning } from '../../../../turning';
import { playOf } from '../../../../routes';
import { say } from '../../../audio';
import { COLOURS, Cost, MagicFace, NAMES, Pip, frameOf, type Colour } from '../../../magic';
import { draft, type Lists, type PackCard, type Settled } from './api';
import { Cloth, Disc, Num, Pane, PeopleDefs, Person } from '../car';
import { Stacks, bySight } from './piles';
import type { PartProps } from './RunPage';
import { useOpening } from '../../../opening';
import { Four } from './Four';
import { Theirs } from './Theirs';
import { useStands } from './feel';
import { Cards, useCarried, useGlide, usePhone, useRoom } from './touch';

const SPELLS = 23;

/** The lands for these spells, shared out by the mana signs on them. */
export function landsFor(spells: string[], cards: Record<string, PackCard>, least: number): Lists['lands'] {
  const need = Object.fromEntries(COLOURS.map((c) => [c, 0])) as Record<Colour, number>;
  for (const name of spells) {
    for (const [, sign] of cards[name]?.cost?.matchAll(/\{([^}]+)\}/g) ?? []) {
      const of = sign.split('/').filter((c): c is Colour => c in need);
      of.forEach((c) => { need[c] += 1 / of.length; });
    }
  }
  const all = COLOURS.reduce((sum, c) => sum + need[c], 0);
  const total = Math.max(15, least - spells.length);
  if (!all) return {};
  const share = COLOURS.filter((c) => need[c]).map((c) => ({ c, exact: (need[c] / all) * total }));
  const lands = Object.fromEntries(share.map(({ c, exact }) => [c, Math.floor(exact)])) as Partial<Record<Colour, number>>;
  let over = total - share.reduce((sum, { exact }) => sum + Math.floor(exact), 0);
  for (const { c } of [...share].sort((a, b) => (b.exact % 1) - (a.exact % 1))) if (over-- > 0) lands[c]! += 1;
  return lands;
}

const same = (a: Lists, b: Lists): boolean => [...a.spells].sort().join() === [...b.spells].sort().join() && COLOURS.every((c) => (a.lands[c] ?? 0) === (b.lands[c] ?? 0));

export function Build({ run, does, show }: PartProps<Settled>) {
  const go = useTurning();
  const watch = run.guest !== null;
  const [laid, setDeck] = useState<Lists>(run.deck);
  const deck = watch ? run.deck : laid;
  const [byHand, setByHand] = useState(false);
  const { busy, open } = useOpening();
  const root = useRef<HTMLDivElement>(null);
  const phone = usePhone();
  const playing = run.phase === 'play';
  const still = playing || watch; // nothing here is the person's to change
  const rest = run.pool.filter((n) => !deck.spells.includes(n));
  const lands = COLOURS.reduce((sum, c) => sum + (deck.lands[c] ?? 0), 0);
  const size = deck.spells.length + lands;
  const short = run.least - size;
  const full = useRef(short <= 0);
  useEffect(() => { // the fortieth card
    if (short <= 0 && !full.current) say('ready', { after: 0.3 });
    full.current = short <= 0;
  }, [short]);

  const kept = useRef(run.deck);
  useEffect(() => {
    if (still || same(deck, kept.current)) return;
    const timer = setTimeout(() => {
      void does(draft.build(run.id, deck)).then((next) => next && (kept.current = deck));
    }, 500);
    return () => clearTimeout(timer);
  }, [deck, still, does, run.id]);

  const spells = useCallback((next: string[]) => setDeck((was) => ({ spells: next, lands: byHand ? was.lands : landsFor(next, run.cards, run.least) })), [byHand, run.cards, run.least]);
  const move = (name: string) => {
    if (still || name === run.prize) return 'read' as const; // what was won lies apart: it is in the hand already
    spells(deck.spells.includes(name) ? deck.spells.filter((n) => n !== name) : [...deck.spells, name]);
  };
  const land = (c: Colour, by: number) => {
    say('pane', { after: 0.04, gain: by > 0 ? 2 : 0 });
    setByHand(true);
    setDeck((was) => ({ ...was, lands: { ...was.lands, [c]: Math.max(0, (was.lands[c] ?? 0) + by) } }));
  };
  const stands = useStands(run.id);
  const play = () => {
    if (!stands()) return;
    if (playing) return go(playOf(run.matches[run.matches.length - 1].match));
    open('match', async () => {
      const saved = same(deck, kept.current) ? run : await does(draft.build(run.id, deck));
      const next = saved && await does(draft.play(run.id)); // what went wrong is said there
      if (!next) throw new Error('No match was dealt');
      kept.current = deck;
      return { to: playOf(next.match), enter: () => show(next) };
    });
  };
  useGlide(root, `${deck.spells.join()}|${phone}`, () => ({ how: 'down' }), run.cards);
  const foe = playing ? run.matches[run.matches.length - 1].name : run.next!.name;
  const swap = !still && run.swap && deck.spells.includes(run.swap.out) && !deck.spells.includes(run.swap.in) ? run.swap : null;
  const word = playing ? `Back to ${foe}` : short > 0 ? `${short} short of ${run.least}` : `Play ${foe}`;

  return (
    <Cards className="dr-build" cards={run.cards} onTap={move} onDrop={(name, place) => {
      if (!still && (place === 'deck') !== deck.spells.includes(name)) move(name);
    }}>
      <div ref={root} className="dr-car dr-build-in">
        <PeopleDefs />
        <Cloth at={COLOURS.map((c) => deck.lands[c] ?? 0).join()} />
        <Lands lands={deck.lands} phone={phone} change={still ? undefined : land} />
        <Four run={run} next={foe} />
        <Deck deck={deck} cards={run.cards} phone={phone} count={
          <h2><b key={size} data-counts=""><Num of={size} /></b><span>cards: {deck.spells.length} spells, {lands} lands</span>
            {!still && !same(deck, run.suggested) && <button type="button" className="t-button" onClick={() => { setByHand(false); setDeck(run.suggested); }}>Lay it out for me</button>}
            {!still && deck.spells.length > SPELLS && <em>{SPELLS} spells is the usual number</em>}</h2>
        } />
        <Rest names={rest} cards={run.cards} phone={phone} />
        {run.prize && (
          <div className="dr-prize"><div data-card={run.prize} data-glide={run.prize} role="button" tabIndex={0} aria-label={run.prize}><MagicFace id={run.prize} card={run.cards[run.prize]} size="hand" /></div><span><b>{run.prize}</b> starts in your hand</span></div>
        )}
        {swap && (
          <div className="dr-swap">
            <div data-card={swap.in}><MagicFace id={swap.in} card={run.cards[swap.in]} size="tiny" /></div>
            <span><b>{swap.in}</b> for {swap.out}?</span>
            <button type="button" className="t-button t-main" onClick={() => spells([...deck.spells.filter((n) => n !== swap.out), swap.in])}>Swap</button>
          </div>
        )}
        <div className="dr-foe">
          {watch ? <Theirs>Building</Theirs>
            : <button type="button" className="dr-go" disabled={busy !== null || (!playing && short > 0)} onClick={play}><Disc green={busy === null && (playing || short <= 0)} /><span>{word}</span></button>}
          <span className="dr-bust"><Person name={foe} /></span>
        </div>
      </div>
    </Cards>
  );
}

/** The window is the lands of the deck: a pane for each, its number on the glass, one more or one fewer beneath it. */
function Lands({ lands, phone, change }: { lands: Lists['lands']; phone: boolean; change?: (c: Colour, by: number) => void }) {
  return (
    <div className="dr-window" data-window="">
      <div className="dr-lands" data-panes="">
        {COLOURS.map((c) => {
          const n = lands[c] ?? 0;
          return (
            <div key={c} className="dr-land" style={phone ? undefined : { flexGrow: Math.max(1, n) }}>
              {Array.from({ length: phone ? 1 : Math.max(1, n) }, (_, i) => <Pane key={i} of={n ? c : null} />)}
              <div className="dr-land-is">
                <Pip of={c} /><b key={n} data-counts="">{n > 0 && <Num of={n} rim="#14243c" />}</b>
                {change && <button type="button" aria-label={`One ${NAMES[c]} fewer`} disabled={!n} onClick={() => change(c, -1)}>−</button>}
                {change && <button type="button" aria-label={`One more ${NAMES[c]}`} onClick={() => change(c, 1)}>+</button>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Deck({ deck, cards, phone, count }: { deck: Lists; cards: Record<string, PackCard>; phone: boolean; count: React.ReactNode }) {
  const own = useRef<HTMLDivElement>(null);
  const room = useRoom(own);
  const carried = useCarried();
  const over = carried?.over === 'deck' && !deck.spells.includes(carried.name) ? carried.name : null;
  const width = phone ? (room.w - 20) / 6 : Math.min(206, (room.w - 60) / 6);
  return (
    <section className="dr-deck" data-drop="deck" data-over={over ? '' : undefined}>
      <header>{count}</header>
      <div ref={own} className="dr-deck-cards"><Stacks names={deck.spells} cards={cards} ghost={over} width={width} height={room.h - (phone ? 34 : width * 1.24)} /></div>
    </section>
  );
}

/** What stays out, by colour: tap one and it is in. */
function Rest({ names, cards, phone }: { names: string[]; cards: Record<string, PackCard>; phone: boolean }) {
  const own = useRef<HTMLDivElement>(null);
  const room = useRoom(own);
  const sorted = [...names].sort(bySight(cards));
  const columns = phone ? 6 : 2;
  const each = Math.ceil(sorted.length / columns);
  const width = Math.min(190, (room.w - (columns - 1) * 8) / columns);
  const step = Math.max(width * 0.1, Math.min(width * (phone ? 0.5 : 0.165), (room.h - 30 - width * 1.4) / Math.max(1, each - 1)));
  return (
    <section className="dr-rest" data-drop="rest">
      <h3>Not in it: <b>{names.length}</b></h3>
      <div ref={own} className="dr-rest-cards" style={{ '--cw': `${width}px`, '--step': `${step}px` } as CSSProperties}>
        {Array.from({ length: columns }, (_, k) => (
          <div key={k} className="dr-stack-cards">
            {sorted.slice(k * each, (k + 1) * each).map((n, i, pile) => (
              <div key={n} className="dr-card" data-card={n} data-glide={n} role="button" tabIndex={0} aria-label={n} style={{ '--i': i } as CSSProperties}>
                <MagicFace id={n} card={cards[n]} size="hand" />{!phone && i < pile.length - 1 && <span className="dr-title" data-frame={frameOf(cards[n])} aria-hidden><b>{n}</b><Cost of={cards[n].cost} /></span>}
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
