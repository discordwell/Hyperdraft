/** The deck, on the table in front of you: what is in it, what is not, its lands; and whom it plays next. */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useTurning } from '../../../../turning';
import { playOf } from '../../../../routes';
import { say } from '../../../audio';
import { COLOURS, Cost, MagicFace, NAMES, Pip, frameOf, type Colour } from '../../../magic';
import { draft, type Lists, type PackCard, type Settled } from './api';
import { Cloth, Disc, Num, Pane, PeopleDefs, Person } from '../car';
import { Curve, Lines, Stacks, byCost, bySight } from './piles';
import type { PartProps } from './RunPage';
import { useOpening } from '../../../opening';
import { Four } from './Four';
import { Theirs } from './Theirs';
import { useStands } from './feel';
import type { Does } from './reading';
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
  /** How it lies, and before it how it lay before each thing the person did to it. `byHand`: the lands are theirs, and no longer shared out. */
  const [laid, setLaid] = useState<{ deck: Lists; byHand: boolean }[]>(() => [{ deck: run.deck, byHand: false }]);
  const { deck, byHand } = watch ? { deck: run.deck, byHand: false } : laid[0];
  const [shown, setShown] = useState<string | null>(null);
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

  const lay = (next: Lists, hand = byHand) => setLaid((was) => [{ deck: next, byHand: hand }, ...was]);
  const undo = () => {
    say('back');
    setLaid((was) => was.slice(1));
  };
  /** With these spells, and the lands that go with them. */
  const having = (spells: string[]): Lists => ({ spells, lands: byHand ? deck.lands : landsFor(spells, run.cards, run.least) });
  const turned = (name: string) => having(deck.spells.includes(name) ? deck.spells.filter((n) => n !== name) : [...deck.spells, name]);
  const turns = (name: string): Does => (still || name === run.prize ? null : deck.spells.includes(name) ? '−' : '+'); // what was won lies apart: it is in the hand already
  const move = (name: string) => {
    setShown(null);
    if (turns(name)) lay(turned(name));
  };
  const coming = shown && turns(shown) ? turned(shown).lands : null;
  const land = (c: Colour, by: number) => {
    say('pane', { after: 0.04, gain: by > 0 ? 2 : 0 });
    lay({ ...deck, lands: { ...deck.lands, [c]: Math.max(0, (deck.lands[c] ?? 0) + by) } }, true);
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

  const count = (
    <header className="dr-count" data-drop="deck">
      <h2><b key={size} data-counts=""><Num of={size} /></b><span>cards: {deck.spells.length} spells, {lands} lands</span>
        {!still && deck.spells.length > SPELLS && <em>{SPELLS} spells is the usual number</em>}</h2>
      {!still && laid.length > 1 && <button type="button" className="t-button dr-undo" aria-label="Undo" onClick={undo}>↶</button>}
      {!still && !same(deck, run.suggested) && <button type="button" className="t-button" onClick={() => lay(run.suggested, false)}>Lay it out for me</button>}
    </header>
  );

  return (
    <Cards className="dr-build" cards={run.cards} does={turns} onTap={move} onShow={setShown} onDrop={(name, place) => {
      if (!still && (place === 'deck') !== deck.spells.includes(name)) move(name);
    }}>
      <div ref={root} className="dr-car dr-build-in">
        <PeopleDefs />
        <Cloth at={COLOURS.map((c) => deck.lands[c] ?? 0).join()} />
        <Lands lands={deck.lands} coming={coming} phone={!!phone} change={still ? undefined : land} />
        <Four run={run} next={foe} />
        {phone ? <>{count}<Two deck={deck.spells} rest={rest} cards={run.cards} side={phone === 'side'} /></>
          : <><Deck deck={deck} cards={run.cards} count={count} /><Rest names={rest} cards={run.cards} /></>}
        {run.prize && (
          <div className="dr-prize"><div data-card={run.prize} data-glide={run.prize} role="button" tabIndex={0} aria-label={run.prize}><MagicFace id={run.prize} card={run.cards[run.prize]} size="hand" /></div><span><b>{run.prize}</b> starts in your hand</span></div>
        )}
        {swap && (
          <div className="dr-swap">
            <div data-card={swap.in}><MagicFace id={swap.in} card={run.cards[swap.in]} size="tiny" /></div>
            <span><b>{swap.in}</b> for {swap.out}?</span>
            <button type="button" className="t-button t-main" onClick={() => lay(having([...deck.spells.filter((n) => n !== swap.out), swap.in]))}>Swap</button>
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

/** How many of each land `to` has more than `from`. */
const more = (from: Lists['lands'], to: Lists['lands']) => COLOURS.map((c) => (to[c] ?? 0) - (from[c] ?? 0));
const TOLD_MS = 1600;
/** What the next tap would change of the lands; and after it, for a moment, what it has changed. */
function useMore(lands: Lists['lands'], coming: Lists['lands'] | null): number[] {
  const [was, setWas] = useState(lands);
  useEffect(() => {
    if (was === lands || coming) return;
    const timer = setTimeout(() => setWas(lands), TOLD_MS);
    return () => clearTimeout(timer);
  }, [was, lands, coming]);
  return coming ? more(lands, coming) : more(was, lands);
}

/** The window is the lands of the deck: a pane for each, its number on the glass, one more or one fewer beneath it. */
function Lands({ lands, coming, phone, change }: { lands: Lists['lands']; coming: Lists['lands'] | null; phone: boolean; change?: (c: Colour, by: number) => void }) {
  const changed = useMore(lands, coming);
  return (
    <div className="dr-window" data-window="">
      <div className="dr-lands" data-panes="">
        {COLOURS.map((c, k) => {
          const n = lands[c] ?? 0;
          return (
            <div key={c} className="dr-land" style={phone ? undefined : { flexGrow: Math.max(1, n) }}>
              {Array.from({ length: phone ? 1 : Math.max(1, n) }, (_, i) => <Pane key={i} of={n ? c : null} />)}
              <div className="dr-land-is">
                <Pip of={c} /><b key={n} data-counts="">{n > 0 && <Num of={n} rim="#14243c" />}</b>
                {changed[k] !== 0 && <i className="dr-more" data-fewer={changed[k] < 0 ? '' : undefined}>{changed[k] > 0 ? '+' : '−'}{Math.abs(changed[k])}</i>}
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

/** Whether a card is held over this place, and is not there yet. */
function useOver(place: 'deck' | 'rest', names: readonly string[]): string | null {
  const carried = useCarried();
  return carried?.over === place && !names.includes(carried.name) ? carried.name : null;
}

/** px: a line may be so high, and stands so far from the next; the heads of the two lists. */
const LINE = { least: 21.5, side: 26, most: 34, gap: 2 }, HEADS = { deck: 25, rest: 25 };
const NAME = 165; // px: a line less wide than that leaves no room for its name
/** On a phone: the deck and under it (on its side: beside it) what stays out, a line for each card. All of it is in sight where that leaves a finger room; else it is pushed up. */
function Two({ deck, rest, cards, side }: { deck: readonly string[]; rest: readonly string[]; cards: Record<string, PackCard>; side: boolean }) {
  const own = useRef<HTMLDivElement>(null);
  const room = useRoom(own);
  const over = useOver('deck', deck), out = useOver('rest', rest);
  const [ours, others] = useMemo(() => [[...deck, ...(over ? [over] : [])].sort(byCost(cards)), [...rest].sort(bySight(cards))], [deck, rest, over, cards]);
  const columns = side && room.w < 4 * NAME ? 1 : 2, tall = (all: string[]) => Math.max(1, Math.ceil(all.length / columns));
  const [rows, heads] = side ? [Math.max(tall(ours), tall(others)), Math.max(HEADS.deck, HEADS.rest)] : [tall(ours) + tall(others), HEADS.deck + HEADS.rest];
  const high = Math.max(side ? LINE.side : LINE.least, Math.min(LINE.most, Math.floor(((room.h - heads) / rows - LINE.gap) * 10) / 10));
  return (
    <div ref={own} className="dr-two" style={{ '--line': `${high}px`, '--between': `${LINE.gap}px`, '--head-deck': `${HEADS.deck}px`, '--head-rest': `${HEADS.rest}px` } as CSSProperties}>
      <section data-drop="deck" data-over={over ? '' : undefined}><Curve names={ours} cards={cards} /><Lines names={ours} cards={cards} columns={columns} ghost={over} /></section>
      <section data-drop="rest" data-over={out ? '' : undefined}><h3>Not in it: <b>{rest.length}</b></h3><Lines names={others} cards={cards} columns={columns} /></section>
    </div>
  );
}

function Deck({ deck, cards, count }: { deck: Lists; cards: Record<string, PackCard>; count: ReactNode }) {
  const own = useRef<HTMLDivElement>(null);
  const room = useRoom(own);
  const over = useOver('deck', deck.spells);
  const width = Math.min(206, (room.w - 60) / 6);
  return (
    <section className="dr-deck" data-drop="deck" data-over={over ? '' : undefined}>
      {count}
      <div ref={own} className="dr-deck-cards"><Stacks names={deck.spells} cards={cards} ghost={over} width={width} height={room.h - width * 1.24} /></div>
    </section>
  );
}

const COLUMNS = 2;
/** What stays out, by colour: tap one and it is in. */
function Rest({ names, cards }: { names: string[]; cards: Record<string, PackCard> }) {
  const own = useRef<HTMLDivElement>(null);
  const room = useRoom(own);
  const sorted = [...names].sort(bySight(cards));
  const each = Math.ceil(sorted.length / COLUMNS);
  const width = Math.min(190, (room.w - (COLUMNS - 1) * 8) / COLUMNS);
  const step = Math.max(width * 0.1, Math.min(width * 0.165, (room.h - 30 - width * 1.4) / Math.max(1, each - 1)));
  return (
    <section className="dr-rest" data-drop="rest">
      <h3>Not in it: <b>{names.length}</b></h3>
      <div ref={own} className="dr-rest-cards" style={{ '--cw': `${width}px`, '--step': `${step}px` } as CSSProperties}>
        {Array.from({ length: COLUMNS }, (_, k) => (
          <div key={k} className="dr-stack-cards">
            {sorted.slice(k * each, (k + 1) * each).map((n, i, pile) => (
              <div key={n} className="dr-card" data-card={n} data-glide={n} role="button" tabIndex={0} aria-label={n} style={{ '--i': i } as CSSProperties}>
                <MagicFace id={n} card={cards[n]} size="hand" />{i < pile.length - 1 && <span className="dr-title" data-frame={frameOf(cards[n])} aria-hidden><b>{n}</b><Cost of={cards[n].cost} /></span>}
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
