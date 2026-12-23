/** A match won: their deck lies open on the table. One card of it is in your hand when the next match begins. */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../../audio';
import { MagicFace } from '../../../magic';
import { draft, type Settled } from './api';
import { Cloth, Disc, PeopleDefs, Person } from '../car';
import { Slices } from './piles';
import type { PartProps } from './RunPage';
import { Theirs } from './Theirs';
import { Cards, fit, useCarried, useGlide, usePhone, useRoom } from './touch';
import { Window, countOf } from './Window';

export function Spoils({ run, does, show }: PartProps<Settled>) {
  const { name, cards } = run.spoils!;
  const watch = run.guest !== null;
  const [held, setHeld] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const own = useRef<HTMLDivElement>(null);
  const room = useRoom(own);
  const phone = usePhone();
  const size = phone ? { width: (room.w - 32) / 3, across: 3 } : fit(cards.length, room.w, room.h, 10, 240);
  useGlide(root, held ?? '', () => ({ how: 'down' }), run.cards);
  useEffect(() => { if (held) say('ready', { after: 0.35 }); }, [held]);
  const take = async (card: string | null) => {
    setBusy(true);
    if (card) say('gather');
    const next = await does(draft.take(run.id, card));
    if (next) show(next);
    else setBusy(false);
  };
  return (
    <Cards className="dr-spoils" cards={run.cards}
      onTap={(n) => (!watch && cards.includes(n) ? setHeld((was) => (was === n ? null : n)) : 'read')}
      onDrop={(n, place) => { if (!watch && cards.includes(n)) setHeld(place === 'mine' ? n : null); }}>
      <div ref={root} className="dr-car dr-spoils-in">
        <PeopleDefs />
        <Sky run={run} held={held} name={phone ? null : name} />
        <h1>{watch ? `${run.guest!.name ?? 'Your AI'} beat ${name} and takes a card: it starts the next match in its hand, an eighth card.`
          : `You beat ${name}. Take a card: it starts the next match in your hand, an eighth card.`}</h1>
        <div ref={own} className="dr-spread" style={{ '--w': `${size.width}px`, '--across': size.across } as CSSProperties}>
          <div className="dr-pack-cards">
            {cards.map((n) => (n === held ? <span key={n} className="dr-hole" /> : (
              <div key={n} className="dr-pack-card" data-card={n} data-glide={n} role="button" tabIndex={0} aria-label={n}><MagicFace id={n} card={run.cards[n]} size="large" /></div>
            )))}
          </div>
        </div>
        <Yours run={run} held={held} phone={phone}>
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

/** Your deck, with the card you hold up and the one you carry over it. */
function useYours(run: Settled, held: string | null) {
  const carried = useCarried();
  const over = carried?.over === 'mine' && carried.name !== held ? carried.name : null;
  return { over, names: [...new Set([...run.deck.spells, ...(held ? [held] : [])])] };
}

function Sky({ run, held, name }: { run: Settled; held: string | null; name: string | null }) {
  const { over, names } = useYours(run, held);
  const count = countOf(over ? [...new Set([...names, over])] : names, run.cards);
  return <><Cloth at={Object.values(count).join()} /><Window count={count} lit right={name && <span className="dr-bust"><Person name={name} /></span>} /></>;
}

function Yours({ run, held, phone, children }: { run: Settled; held: string | null; phone: boolean; children: React.ReactNode }) {
  const { over, names } = useYours(run, held);
  return (
    <div className="dr-mine" data-drop="mine" data-over={over ? '' : undefined}>
      <Slices names={names} cards={run.cards} fresh={held ? [held] : []} ghost={over} across={!phone} />
      {children}
    </div>
  );
}
