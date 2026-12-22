/** A match won: their deck lies open on the table, and one card of it is yours. */
import { useRef, useState, type CSSProperties } from 'react';
import { MagicFace } from '../../../magic';
import { draft, type Settled } from './api';
import { Colours, Stacks } from './piles';
import type { PartProps } from './RunPage';
import { Cards, fit, useCarried, useGlide, usePhone, useRoom } from './touch';

export function Spoils({ run, does, show }: PartProps<Settled>) {
  const { name, cards } = run.spoils!;
  const [held, setHeld] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const own = useRef<HTMLDivElement>(null);
  const room = useRoom(own);
  const phone = usePhone();
  const size = phone ? { width: (room.w - 16) / 3, across: 3 } : fit(cards.length, room.w, room.h, 10, 240);
  useGlide(root, held ?? '', () => null);
  const take = async (card: string | null) => {
    setBusy(true);
    const next = await does(draft.take(run.id, card));
    if (next) show(next);
    else setBusy(false);
  };
  return (
    <Cards className="dr-spoils" cards={run.cards}
      onTap={(n) => (cards.includes(n) ? setHeld((was) => (was === n ? null : n)) : 'read')}
      onDrop={(n, place) => { if (cards.includes(n)) setHeld(place === 'mine' ? n : null); }}>
      <div ref={root} className="dr-spoils-in">
        <h1>You beat {name}. One card of that deck is yours.</h1>
        <div ref={own} className="dr-spread" style={{ '--w': `${size.width}px`, '--across': size.across } as CSSProperties}>
          <div className="dr-pack-cards">
            {cards.map((n) => (n === held ? <span key={n} className="dr-hole" /> : (
              <div key={n} className="dr-pack-card" data-card={n} data-glide={n} role="button" tabIndex={0} aria-label={n}><MagicFace id={n} card={run.cards[n]} size="large" /></div>
            )))}
          </div>
        </div>
        <Yours run={run} held={held} phone={phone}>
          <button type="button" className="t-button" disabled={busy} onClick={() => void take(null)}>Take none</button>
          <button type="button" className="t-button t-main dr-pass" disabled={!held || busy} onClick={() => void take(held)}>{held ? `Take ${held}` : 'Take one'}</button>
        </Yours>
      </div>
    </Cards>
  );
}

function Yours({ run, held, phone, children }: { run: Settled; held: string | null; phone: boolean; children: React.ReactNode }) {
  const own = useRef<HTMLDivElement>(null);
  const room = useRoom(own);
  const carried = useCarried();
  const over = carried?.over === 'mine' && carried.name !== held ? carried.name : null;
  const names = [...run.deck.spells, ...(held && !run.deck.spells.includes(held) ? [held] : [])];
  return (
    <div className="dr-mine" data-drop="mine" data-over={over ? '' : undefined}>
      <Colours names={names} cards={run.cards} more={over} />
      <div ref={own} className="dr-mine-cards">
        <Stacks names={names} cards={run.cards} fresh={held ? [held] : []} ghost={over} width={phone ? (room.w - 20) / 6 : Math.min(150, (room.w - 50) / 6)} height={room.h} />
      </div>
      <div className="dr-side">{children}</div>
    </div>
  );
}
