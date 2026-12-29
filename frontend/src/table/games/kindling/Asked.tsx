/** The three questions the game asks outside a turn: who begins, who comes to the front, which card to take. */
import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { say } from '../../audio';
import { MoveButton, usePlay } from '../../kit';
import { still } from '../../kit/motion';
import type { Move } from '../../types';
import { at, usePlan } from './layout';
import { Slip } from './Slip';
import type { KinBoard } from './types';
import { STEP } from './words';

const WORDS: Record<string, string> = { open: 'Who begins in front?', promote: 'Who comes to the front?' };

export function Asked({ board }: { board: KinBoard }) {
  const { table, hold, zone } = usePlay<KinBoard>();
  const plan = usePlan();
  if (board.deciding === 'take') return <Taking />;
  // It gives way to whoever is held or pointed at, who is shown standing there.
  if (!table.yours || !board.deciding || !(board.deciding in WORDS)) return null;
  return (
    <div className="kin-asks" data-of={board.deciding} data-say={STEP} data-holding={hold || zone('you.front').length ? '' : undefined} style={at(plan, plan.asks)}>
      <b>{WORDS[board.deciding]}{board.turn_of === 'foe' && board.attack_may_come && <small>They have not attacked yet</small>}</b>
    </div>
  );
}

/** Cards off the deck, one of which you may take. They lie where the hand lies, below all who stand on the table, and the hand has gone aside: what one takes is
 * for the two in front (on the wall they lay over both). They lie there until it is in your hand and the others go back (`Fx`, `take`). */
function Taking() {
  const { table, card, hold, aimed, bind, el } = usePlay<KinBoard>();
  const asked = useRef<readonly Move[]>([]);
  if (table.yours) asked.current = table.moves.filter((m) => m.kind === 'take' && m.source);
  const spread = useRef<HTMLDivElement>(null);
  const n = asked.current.length;
  useLayoutEffect(() => {
    const deck = el('zone:you.deck')?.getBoundingClientRect();
    if (!n || !deck?.width || !spread.current) return;
    [...spread.current.querySelectorAll<HTMLElement>('[data-look]')].forEach((slot, i) => {
      say('draw', { after: i * 0.06, gain: -2 });
      const to = slot.getBoundingClientRect();
      if (still() || !to.width) return;
      const from = `translate(${deck.x + deck.width / 2 - to.x - to.width / 2}px, ${deck.y + deck.height / 2 - to.y - to.height / 2}px) scale(${(deck.width / to.width).toFixed(2)})`;
      slot.firstElementChild?.animate([{ transform: `${from} rotate(-16deg)`, opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: 'none' }], { duration: 340, delay: i * 60, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'backwards' });
    });
  }, [n, el]);
  if (!n) return null;
  return (
    <div className="kin-asks" data-of="take" data-holding={hold ? '' : undefined} data-taken={table.yours ? undefined : ''} data-beside=".kin-being[data-front]" style={{ '--n': n } as CSSProperties}>
      <b>Take one</b>
      <div className="kin-spread" ref={spread}>
        {asked.current.map((m) => (
          <MoveButton key={m.id} move={m} twice className="kin-take">
            <span ref={bind(`thing:${m.source}`)} data-look={m.source!} data-own-way=""><Slip id={m.source!} card={card(m.source!)} size="hand" /></span>
            {aimed === m && <span className="kin-verb" data-on="">Take</span>}
          </MoveButton>
        ))}
      </div>
    </div>
  );
}
