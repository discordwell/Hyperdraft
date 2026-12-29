/** A match won: their deck lies open on the table. One card of it is in your hand when the next match begins. */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../../audio';
import { Anew, Pip } from '../../../magic';
import { draft, type Settled } from './api';
import { Cloth, Disc, PeopleDefs, Person } from '../car';
import { Lines, Slices, byCost, pays, unpaid } from './piles';
import type { PartProps } from './RunPage';
import { comesForward, edgeOf, goesTo } from './feel';
import { Theirs } from './Theirs';
import { InHand, LandSign } from './signs';
import { GAP, Own, Tile, tiled } from './Tiles';
import { Cards, asCard, fit, takeAlong, useCarried, useGlide, usePhone, useRoom } from './touch';
import { Window, countOf } from './Window';
import { coloursOf } from './words';

const BACK_MS = 420; // so long what is not taken is on its way home; the next page is drawn while the heap goes the last of it
const MOST_TALL = 1.62; // so much higher than wide a card may be
const DRAWN_MS = 90;
const SEEN_MS = 880; // so long the card one takes comes to the front and stands there, before it goes to its place in the hand

/** Where the beaten one sits; on a phone they are not to be seen, but that is the corner they are in. */
const seatOf = (root: HTMLElement | null): DOMRect => root?.querySelector('.dr-window .dr-bust')?.getBoundingClientRect() ?? new DOMRect(innerWidth - 60, 30, 44, 62);

export function Spoils({ run, does, show }: PartProps<Settled>) {
  const { name } = run.spoils!, { lands } = run.deck;
  // What your lands pay for lies there as cards, large enough to be read, and the rest beside it by name: 23 small ones, twenty of them grey with a red stroke, looked like a page of what one may not have (2026-12-29).
  const { cards } = run.spoils!, [fits, rest] = useMemo(() => {
    const can = cards.filter((n) => pays(run.cards[n], lands));
    return can.length ? [can, cards.filter((n) => !can.includes(n)).sort(byCost(run.cards))] : [cards, []];
  }, [cards, run.cards, lands]);
  const watch = run.guest !== null;
  const [held, setHeld] = useState<string | null>(null);
  const [touched, setTouched] = useState<string | null>(null); // on a phone, as on the page of the pick: the card a finger has touched stands large beside the others, and the next one with one more touch
  const [busy, setBusy] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const own = useRef<HTMLDivElement>(null);
  const room = useRoom(own);
  const phone = usePhone();
  const looked = !phone || busy ? null : touched ?? (held || watch ? null : fits[0]); // '': one's own list
  const names = !phone ? 1 : room.w < 480 ? 2 : 3; // side by side: three on a phone held upright cut the names
  const size = fit(fits.length, room.w, room.h, 12, 290), high = Math.max(room.h * 0.7, room.h - (rest.length ? 34 + 21 * Math.ceil(rest.length / names) : 0)), tiles = tiled(fits.length, room.w - 16, high, 1.1);
  const rows = Math.max(1, Math.ceil(fits.length / size.across)), tall = Math.round(Math.max(size.width * 1.3934, Math.min(size.width * MOST_TALL, (room.h - 12 * (rows - 1)) / rows)));
  useGlide(root, held ?? '', () => ({ how: 'over', at: seatOf(root.current), opens: true }), run.cards);
  useEffect(() => { if (held) say('ready', { after: 0.35 }); }, [held]);
  // What is left of their deck goes back to them, and the card that was taken goes on with you.
  const take = async (card: string | null) => {
    setBusy(true);
    const lies = [...root.current?.querySelectorAll<HTMLElement>('.dr-pack-card, .dr-tile:not([data-taken]), .dr-others .dr-line') ?? []], began = performance.now();
    const go = goesTo(lies, own.current!.getBoundingClientRect(), seatOf(root.current), BACK_MS, root.current?.querySelector('.dr-window .dr-person'));
    const won = card ? root.current?.querySelector<HTMLElement>('.dr-first > [data-card]') : null, front = won && comesForward(won, edgeOf(run.cards[card!]), SEEN_MS);
    const next = await does(draft.take(run.id, card));
    if (!next) {
      [...go, ...(front ? [front] : [])].forEach((a) => a.cancel());
      return setBusy(false);
    }
    const lasts = front ? SEEN_MS : go.length ? BACK_MS - DRAWN_MS : 0;
    await new Promise((r) => { setTimeout(r, Math.max(0, lasts - (performance.now() - began))); });
    if (card) takeAlong(card, front ? won!.getBoundingClientRect() : null);
    show(next);
  };
  const colours = [...new Set(rest.flatMap((n) => unpaid(run.cards[n], lands)))];
  const others = rest.length > 0 && (
    <section className="dr-others" aria-label="No land of yours pays for these">
      <h2 data-say={`You can take one of these, but no land in your deck pays ${coloursOf(colours.join(''), 'or')}.`}><LandSign />{colours.map((c) => <Pip key={c} of={c} />)}</h2>
      <Lines names={rest} cards={run.cards} columns={names} ghost={held /* it is where one holds it up, and glides there */} />
    </section>
  );
  return (
    <Cards className="dr-spoils" cards={run.cards} why={(n) => { const none = cards.includes(n) ? unpaid(run.cards[n], lands).join('') : ''; return none ? `You can take it, but no land in your deck pays ${coloursOf(none, 'or')}.` : undefined; }}
      does={(n) => (watch || !cards.includes(n) ? null : n === held ? '−' : '+')} looked={touched} onLook={phone ? setTouched : undefined} onTap={(n) => { setTouched(null); setHeld((was) => (was === n ? null : n)); }}
      onDrop={(n, place) => { if (!watch && cards.includes(n)) setHeld(place === 'mine' ? n : null); }}>
      <div ref={root} className="dr-car dr-spoils-in">
        <PeopleDefs />
        <Sky run={run} held={held} name={phone ? null : name} />
        <h1>{watch ? `${run.guest!.name ?? 'Your AI'} beat ${name}` : `You beat ${name}, and one of these cards is yours`}</h1>
        <div ref={own} className="dr-spread" style={{ '--w': `${size.width}px`, '--h': `${tall}px`, '--across': phone ? tiles.across : size.across, '--rows': tiles.rows, '--gap': `${GAP}px`, '--grown': size.width ? Math.max(1.06, Math.min(1.42, 330 / size.width)) : 1 } as CSSProperties}>
          {phone ? <div className="dr-tiles" style={{ height: high }}>{fits.map((n) => <Tile key={n} name={n} card={run.cards[n]} taken={n === held} looked={n === looked} />)}</div>
            : <div className="dr-pack-cards">{fits.map((n, i) => (n === held ? <span key={n} className="dr-hole" /> : (
              <div key={n} {...asCard(n)} className="dr-pack-card" data-grows="" data-glide={n} style={{ '--ox': size.across > 1 ? (i % size.across) / (size.across - 1) : 0.5, '--oy': Math.ceil(fits.length / size.across) > 1 ? Math.floor(i / size.across) / (Math.ceil(fits.length / size.across) - 1) : 0.5 } as CSSProperties}>
                <Anew id={n} card={run.cards[n]} size="large" />
              </div>
            )))}</div>}
          {phone && others}
        </div>
        {!phone && others}
        <Yours run={run} held={held} phone={!!phone} looked={looked} onList={() => setTouched('')}>
          {watch ? <Theirs>Choosing</Theirs> : (
            <>
              <button type="button" className="dr-go" data-small="" disabled={busy} onClick={() => void take(null)}><Disc /><span>Take none</span></button>
              <button type="button" className="dr-go" disabled={!held || busy} onClick={() => void take(held)}><Disc green={held !== null && !busy} /><span>{held ? 'Take it' : 'Take one'}</span></button>
            </>
          )}
        </Yours>
      </div>
    </Cards>
  );
}

/** What is yours: the card that starts in your hand, and the deck. The one you hold up, or carry over it, lies in the place of the one you won last,
 * and that one goes to the deck's cards. */
function useYours(run: Settled, held: string | null) {
  const carried = useCarried();
  const over = carried?.over === 'mine' && carried.name !== held && run.spoils!.cards.includes(carried.name) ? carried.name : null;
  const first = over ?? held ?? run.prize, was = first === run.prize ? null : run.prize;
  return { over, first, was, names: [...new Set([...run.deck.spells, ...(was ? [was] : [])])] };
}

function Sky({ run, held, name }: { run: Settled; held: string | null; name: string | null }) {
  const { first, names } = useYours(run, held);
  const count = countOf([...new Set([...names, ...(first ? [first] : [])])], run.cards);
  return <><Cloth at={Object.values(count).join()} /><Window count={count} lit right={name && <span className="dr-bust"><Person name={name} /></span>} /></>;
}

function Yours({ run, held, phone, looked, onList, children }: { run: Settled; held: string | null; phone: boolean; looked: string | null; onList: () => void; children: React.ReactNode }) {
  const { over, first, was, names } = useYours(run, held);
  const glides = !over && !!first && (first === held || !run.spoils!.cards.includes(first)); // carried it is with the pointer, and of a copy only one can slide
  return (
    <div className="dr-mine" data-drop="mine" data-over={over ? '' : undefined}>
      {phone ? <Own run={run} pack={run.spoils!.cards} names={names} mine={held ? [held] : []} taken={was ? [was] : []} over={null} looked={over ? null : looked} onList={onList} /> : <Slices names={names} cards={run.cards} fresh={was ? [was] : []} across />}
      <div className="dr-first" data-new={held && !over ? '' : undefined} data-ghost={over ? '' : undefined}>
        {first ? <div key={first} {...asCard(first)} data-glide={glides ? first : undefined}><Anew id={first} card={run.cards[first]} size="large" /></div> : <span className="dr-hole" />}
        <InHand card={first && first !== run.prize ? first : 'The card you take here'} instead={was ?? run.prize} />
      </div>
      {children}
    </div>
  );
}
