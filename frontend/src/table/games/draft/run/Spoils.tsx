/** A match won: their deck lies open on the table. One card of it is in your hand when the next match begins. */
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../../audio';
import { MagicFace, Pip } from '../../../magic';
import { draft, type Settled } from './api';
import { Cloth, Disc, PeopleDefs, Person } from '../car';
import { Slices, pays, unpaid } from './piles';
import type { PartProps } from './RunPage';
import { comesForward, edgeOf, goesTo } from './feel';
import { Theirs } from './Theirs';
import { InHand } from './signs';
import { Cards, asCard, fit, takeAlong, useCarried, useGlide, usePhone, useRoom } from './touch';
import { Window, countOf } from './Window';
import { coloursOf } from './words';

const BACK_MS = 420; // so long what is not taken is on its way home; the next page is drawn while the heap goes the last of it
const DRAWN_MS = 90;
const SEEN_MS = 880; // so long the card one takes comes to the front and stands there, before it goes to its place in the hand

/** Where the beaten one sits; on a phone they are not to be seen, but that is the corner they are in. */
const seatOf = (root: HTMLElement | null): DOMRect => root?.querySelector('.dr-window .dr-bust')?.getBoundingClientRect() ?? new DOMRect(innerWidth - 60, 30, 44, 62);

export function Spoils({ run, does, show }: PartProps<Settled>) {
  const { name } = run.spoils!, { lands } = run.deck;
  // What your lands pay for comes first, and the rest is pale (the critic, 2026-12-24: 23 cards lay there alike, and 22 of them he could not pay).
  const cards = useMemo(() => [...run.spoils!.cards].sort((a, b) => Number(pays(run.cards[b], lands)) - Number(pays(run.cards[a], lands))), [run.spoils, run.cards, lands]);
  const watch = run.guest !== null;
  const [held, setHeld] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const own = useRef<HTMLDivElement>(null);
  const room = useRoom(own);
  const phone = usePhone();
  const across = phone === 'side' ? 4 : 3;
  const size = phone ? { width: (room.w - 16 - 8 * (across - 1)) / across, across } : fit(cards.length, room.w, room.h, 10, 240);
  useGlide(root, held ?? '', () => ({ how: 'over', at: seatOf(root.current), opens: true }), run.cards);
  useEffect(() => { if (held) say('ready', { after: 0.35 }); }, [held]);
  // What is left of their deck goes back to them, and the card that was taken goes on with you.
  const take = async (card: string | null) => {
    setBusy(true);
    const lies = [...own.current?.querySelectorAll<HTMLElement>('.dr-pack-card') ?? []], began = performance.now();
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
  return (
    <Cards className="dr-spoils" cards={run.cards} why={(n) => { const none = cards.includes(n) ? unpaid(run.cards[n], lands).join('') : ''; return none ? `You can take it, but no land in your deck pays ${coloursOf(none, 'or')}.` : undefined; }}
      does={(n) => (watch || !cards.includes(n) ? null : n === held ? '−' : '+')} onTap={(n) => setHeld((was) => (was === n ? null : n))}
      onDrop={(n, place) => { if (!watch && cards.includes(n)) setHeld(place === 'mine' ? n : null); }}>
      <div ref={root} className="dr-car dr-spoils-in">
        <PeopleDefs />
        <Sky run={run} held={held} name={phone ? null : name} />
        <h1>{watch ? `${run.guest!.name ?? 'Your AI'} beat ${name}` : `You beat ${name}`}</h1>
        <div ref={own} className="dr-spread" style={{ '--w': `${size.width}px`, '--across': size.across } as CSSProperties}>
          <div className="dr-pack-cards">
            {cards.map((n) => (n === held ? <span key={n} className="dr-hole" /> : (
              <div key={n} {...asCard(n)} className="dr-pack-card" data-pale={pays(run.cards[n], lands) ? undefined : ''} data-glide={n}><MagicFace id={n} card={run.cards[n]} size="large" />{unpaid(run.cards[n], lands).length > 0 && <span className="dr-unpaid" aria-hidden>{unpaid(run.cards[n], lands).map((c) => <Pip key={c} of={c} />)}</span>}</div>
            )))}
          </div>
        </div>
        <Yours run={run} held={held} phone={!!phone}>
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

function Yours({ run, held, phone, children }: { run: Settled; held: string | null; phone: boolean; children: React.ReactNode }) {
  const { over, first, was, names } = useYours(run, held);
  const glides = !over && !!first && (first === held || !run.spoils!.cards.includes(first)); // carried it is with the pointer, and of a copy only one can slide
  return (
    <div className="dr-mine" data-drop="mine" data-over={over ? '' : undefined}>
      <Slices names={names} cards={run.cards} fresh={was ? [was] : []} across={!phone} />
      <div className="dr-first" data-new={held && !over ? '' : undefined} data-ghost={over ? '' : undefined}>
        {first ? <div key={first} {...asCard(first)} data-glide={glides ? first : undefined}><MagicFace id={first} card={run.cards[first]} size="large" /></div> : <span className="dr-hole" />}
        <InHand card={first && first !== run.prize ? first : 'The card you take here'} instead={was ?? run.prize} />
      </div>
      {children}
    </div>
  );
}
