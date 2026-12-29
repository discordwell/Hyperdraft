/** The deck, on the table in front of you: what is in it, what is not, its lands; and whom it plays next. */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { useTurning } from '../../../../turning';
import { playOf } from '../../../../routes';
import { say } from '../../../audio';
import { Slip } from '../../../Lesson';
import { COLOURS, Cost, MagicFace, NAMES, Pip, frameOf, type Colour } from '../../../magic';
import { draft, keep, type Lists, type PackCard, type Settled } from './api';
import { Cloth, Disc, Num, Pane, PeopleDefs, Person } from '../car';
import { Curve, Lines, Stacks, byCost, bySight, lengthOf } from './piles';
import type { PartProps } from './RunPage';
import { useOpening } from '../../../opening';
import { Four } from './Four';
import { Theirs } from './Theirs';
import { useStands } from './feel';
import type { Does } from './reading';
import { DeckSign, InHand, inHand, LandSign, OutOf, Sign, SpellSign, SwapSign, WandSign, some } from './signs';
import { Cards, asCard, asMeant, useCarried, useGlide, usePhone, useRoom } from './touch';
import { atDeck } from './tutorial';
import { WORDS } from './words';

const SPELLS = 23;
const LANDS: Readonly<Record<Colour, string>> = { W: 'Plains', U: 'Islands', B: 'Swamps', R: 'Mountains', G: 'Forests' };

const FEW = 6;
/** The lands for these spells, shared out by the mana signs on them. Of two colours the lesser has at least six, as in the deck that is laid
 * out for the person (`lands_for` in `src/ai/draft/drafter.py`): else the first card they add would take lands away from it. */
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
  const floor = Math.min(FEW, Math.floor(total / 2)), few = share.length === 2 && share.find(({ c }) => lands[c]! < floor);
  if (few) for (const { c } of share) lands[c] = c === few.c ? floor : total - floor;
  return lands;
}

const same = (a: Lists, b: Lists): boolean => [...a.spells].sort().join() === [...b.spells].sort().join() && COLOURS.every((c) => (a.lands[c] ?? 0) === (b.lands[c] ?? 0));

export function Build({ run, does, onSkip }: PartProps<Settled>) {
  const go = useTurning();
  const watch = run.guest !== null;
  /** How it lies, and before it how it lay before each thing the person did to it. */
  const [laid, setLaid] = useState<Lists[]>(() => [run.deck]);
  const deck = watch ? run.deck : laid[0];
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

  const lay = (next: Lists) => setLaid((was) => [next, ...was]);
  const undo = () => {
    say('back');
    setLaid((was) => was.slice(1));
  };
  /** With these spells, and the lands that go with them. */
  const having = (spells: string[]): Lists => ({ ...deck, spells, lands: deck.by_hand ? deck.lands : landsFor(spells, run.cards, run.least) });
  const turned = (name: string) => having(deck.spells.includes(name) ? deck.spells.filter((n) => n !== name) : [...deck.spells, name]);
  const turns = (name: string): Does => (still || name === run.prize ? null : deck.spells.includes(name) ? '−' : '+'); // what was won lies apart: it is in the hand already
  const move = (name: string) => {
    setShown(null);
    if (turns(name)) lay(turned(name));
  };
  const swap = !still && run.swap && deck.spells.includes(run.swap.out) && !deck.spells.includes(run.swap.in) ? run.swap : null;
  const swapped = swap && having([...deck.spells.filter((n) => n !== swap.out), swap.in]);
  const [trades, setTrades] = useState(false); // the mouse lies on the button that swaps the two
  const coming = shown && turns(shown) ? turned(shown).lands : trades && swapped ? swapped.lands : null;
  const land = (c: Colour, by: number) => {
    say('pane', { after: 0.04, gain: by > 0 ? 2 : 0 });
    lay({ ...deck, lands: { ...deck.lands, [c]: Math.max(0, (deck.lands[c] ?? 0) + by) }, by_hand: true });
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
      return { to: playOf(next.match), enter: () => keep(next) };
    });
  };
  useGlide(root, `${deck.spells.join()}|${phone}`, () => ({ how: 'down' }), run.cards);
  const foe = playing ? run.matches[run.matches.length - 1].name : run.next!.name;
  const word = playing ? `Back to ${foe}` : short > 0 ? <><DeckSign /> {size}/{run.least}</> : `Play ${foe}`;
  const many = deck.spells.length > SPELLS, laidOut = same(deck, run.suggested);

  const told = onSkip && !watch ? atDeck(run, { deck, short }) : null, lit = told?.lit ?? [];
  const trade = swap && swapped && (
    <button type="button" className="t-button t-main dr-trade" aria-label="Swap them" data-say={`${swap.in}, which you won, goes into the deck and ${swap.out} comes out. It would do more there.${more(deck.lands, swapped.lands).some(Boolean) ? ' The lands go with them.' : ''}`}
      onPointerEnter={(e) => setTrades(e.pointerType === 'mouse')} onPointerLeave={() => setTrades(false)}
      onClick={() => { setTrades(false); lay(swapped); }}><SwapSign /></button>
  );
  const count = (
    <header className="dr-count" data-drop="deck">
      <h2>
        <Sign sign={<DeckSign />} name={some(size, 'card')} says={`Your deck. It takes at least ${run.least} cards to play, lands and all.`}><span key={size} data-counts=""><Num of={size} /></span></Sign>
        <Sign sign={<SpellSign />} name={some(deck.spells.length, 'spell')} over={many}
          says={`The cards of your deck that are no lands. ${many ? `${SPELLS} is usual: with more, you lack the lands to pay for them more often.` : `${SPELLS} is usual.`}`}>{deck.spells.length}{many && <i>/{SPELLS}</i>}</Sign>
        <Sign sign={<LandSign />} name={some(lands, 'land')} says="The lands of your deck, all those in the window. Each turn a land pays 1 of what a card costs.">{lands}</Sign>
        {!still && laidOut && <Sign sign={<WandSign />} name="Laid out for you" says={`This deck was laid out for you: the best ${SPELLS} of your cards in two colours, and the lands for them. Change what you like.`} />}
      </h2>
      {phone ? trade : swap && (
        <div className="dr-swap">
          <div {...asCard(swap.out)} data-does="−"><MagicFace id={swap.out} card={run.cards[swap.out]} size="tiny" /></div><b>{swap.out}</b>
          {trade}
          <b>{swap.in}</b><div {...asCard(swap.in)} data-does="+"><MagicFace id={swap.in} card={run.cards[swap.in]} size="tiny" /></div>
        </div>
      )}
      {!still && laid.length > 1 && <button type="button" className="t-button dr-undo" aria-label="Undo" data-say="Takes back what you changed last." onClick={undo}>↶</button>}
      {!still && !laidOut && <button type="button" className="t-button dr-lays" aria-label="Lay it out for me" data-say={`The best ${SPELLS} of your cards in two colours, and the lands for them. Undo brings yours back.`} onClick={() => lay(run.suggested)}><WandSign /></button>}
    </header>
  );
  return (<>
    {told && <Slip done={null} of={0} say={told.say} ticked={busy !== null} onOver={onSkip!} />}
    <Cards className="dr-build" cards={run.cards} does={turns} note={(name) => (name === run.prize ? inHand(name) : undefined)} onTap={move} onShow={setShown} onDrop={(name, place) => {
      if (!still && (place === 'deck') !== deck.spells.includes(name)) move(name);
    }}>
      <div ref={root} className="dr-car dr-build-in">
        <PeopleDefs />
        <Cloth at={COLOURS.map((c) => deck.lands[c] ?? 0).join()} />
        <Lands lands={deck.lands} coming={coming} phone={!!phone} byHand={deck.by_hand} change={still ? undefined : land} />
        <Four run={run} next={foe} />
        {phone ? <>{count}<Two deck={deck.spells} rest={rest} cards={run.cards} side={phone === 'side'} marks={swap ? { [swap.out]: '−', [swap.in]: '+' } : undefined} lit={lit} /></>
          : <><Deck deck={deck} cards={run.cards} count={count} /><Rest names={rest} cards={run.cards} lit={lit} /></>}
        {run.prize && (
          <div className="dr-prize"><div {...asCard(run.prize)} data-glide={run.prize}><MagicFace id={run.prize} card={run.cards[run.prize]} size="hand" /></div><InHand card={run.prize} /></div>
        )}
        <div className="dr-foe">
          {watch ? <Theirs>Building</Theirs>
            : <button type="button" className="dr-go" data-meant={told?.go ? '' : undefined} disabled={busy !== null || (!playing && short > 0)} aria-label={!playing && short > 0 ? some(short, 'card more', 'cards more') : undefined}
              data-say={!playing && short > 0 ? `The deck needs ${some(short, 'more card')} before you can play it. Lands count too.` : undefined} onClick={play}><Disc green={busy === null && (playing || short <= 0)} /><span>{word}</span></button>}
          <span className="dr-bust"><Person name={foe} /></span>
        </div>
      </div>
    </Cards>
  </>);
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
function Lands({ lands, coming, phone, byHand, change }: { lands: Lists['lands']; coming: Lists['lands'] | null; phone: boolean; byHand?: boolean; change?: (c: Colour, by: number) => void }) {
  const changed = useMore(lands, coming);
  return (
    <div className="dr-window" data-window="">
      <div className="dr-lands" data-panes="">
        {COLOURS.map((c, k) => {
          const n = lands[c] ?? 0;
          return (
            <div key={c} className="dr-land" data-say={`${n ? some(n, NAMES[c], LANDS[c]) : `No ${NAMES[c]}`} in your deck. ${c === 'U' ? 'An' : 'A'} ${NAMES[c]} pays 1 ${WORDS[c]} of what a card costs, every turn.${change && !byHand ? ' Until you press + or −, the lands follow the colours of your cards.' : ''}`} style={phone ? undefined : { flexGrow: Math.max(1, n) }}>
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
const LINE = { least: 21.5, side: 26, most: 34, gap: 2 }, HEAD = 25;
const NAME = 165; // px: a line less wide than that leaves no room for its name
/** On a phone: the deck and under it (on its side: beside it) what stays out, a line for each card. All of it is in sight where that leaves a finger room; else it is pushed up. */
function Two({ deck, rest, cards, side, marks, lit }: { deck: readonly string[]; rest: readonly string[]; cards: Record<string, PackCard>; side: boolean; marks?: Record<string, Does>; lit: readonly string[] }) {
  const own = useRef<HTMLDivElement>(null);
  const room = useRoom(own);
  const over = useOver('deck', deck), out = useOver('rest', rest);
  const [ours, others] = useMemo(() => [[...deck, ...(over ? [over] : [])].sort(byCost(cards)), [...rest].sort(bySight(cards))], [deck, rest, over, cards]);
  const columns = side && room.w < 4 * NAME ? 1 : 2, tall = (all: string[]) => Math.max(1, Math.ceil(all.length / columns));
  const [rows, heads] = side ? [Math.max(tall(ours), tall(others)), HEAD] : [tall(ours) + tall(others), 2 * HEAD];
  const high = Math.max(side ? LINE.side : LINE.least, Math.min(LINE.most, Math.floor(((room.h - heads) / rows - LINE.gap) * 10) / 10));
  return (
    <div ref={own} className="dr-two" style={{ '--line': `${high}px`, '--between': `${LINE.gap}px`, '--head-deck': `${HEAD}px`, '--head-rest': `${HEAD}px` } as CSSProperties}>
      <section data-drop="deck" data-over={over ? '' : undefined}><div className="dr-half"><b>Your deck</b><Curve names={ours} cards={cards} /></div><Lines names={ours} cards={cards} columns={columns} ghost={over} marks={marks} /></section>
      <section data-drop="rest" data-over={out ? '' : undefined}><h3><b>Left out</b><OutOf count={rest.length} /></h3><Lines names={others} cards={cards} columns={columns} marks={marks} lit={lit} /></section>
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
function Rest({ names, cards, lit }: { names: string[]; cards: Record<string, PackCard>; lit: readonly string[] }) {
  const own = useRef<HTMLDivElement>(null);
  const room = useRoom(own);
  const sorted = [...names].sort(bySight(cards));
  const each = Math.ceil(sorted.length / COLUMNS);
  const width = Math.min(190, (room.w - (COLUMNS - 1) * 8) / COLUMNS);
  const step = Math.max(width * 0.1, Math.min(width * 0.165, (room.h - 30 - width * 1.4) / Math.max(1, each - 1)));
  /** The last of a pile lies open. Where it would reach under the button that begins the match, the whole pile ends above it. */
  const cut = (pile: number) => room.h > 0 && (pile - 1) * step + width * 1.4 > room.h;
  return (
    <section className="dr-rest" data-drop="rest">
      <h3><OutOf count={names.length} /></h3>
      <div ref={own} className="dr-rest-cards" style={{ '--cw': `${width}px`, '--step': `${step}px` } as CSSProperties}>
        {Array.from({ length: COLUMNS }, (_, k) => (
          <div key={k} className="dr-stack-cards">
            {sorted.slice(k * each, (k + 1) * each).map((n, i, pile) => (
              <div key={n} {...asCard(n)} {...asMeant(lit, n)} className="dr-card" data-glide={n} data-cut={cut(pile.length) ? '' : undefined} style={{ '--i': i, '--open': `${Math.max(26, room.h - i * step)}px` } as CSSProperties}>
                <MagicFace id={n} card={cards[n]} size="hand" />{i < pile.length - 1 && <span className="dr-title" data-frame={frameOf(cards[n])} style={lengthOf(n, cards[n])} aria-hidden><b>{n}</b><Cost of={cards[n].cost} /></span>}
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
