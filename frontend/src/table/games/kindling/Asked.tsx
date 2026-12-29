/** The three questions the game asks outside a turn: who begins, who comes to the front, which card to take. */
import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import { MoveButton, Painting, usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { toReader } from '../../kit/sides';
import type { Move } from '../../types';
import { at, usePlan } from './layout';
import { signs } from './signs';
import { Slip } from './Slip';
import type { KinBoard } from './types';
import { STEP } from './words';

const WORDS = { open: 'Who begins in front?', promote: 'Who comes to the front?' };

export function Asked({ board }: { board: KinBoard }) {
  const { table, hold, zone } = usePlay<KinBoard>();
  const plan = usePlan();
  if (board.deciding === 'take') return <Taking />;
  if (table.yours && board.deciding === 'open') return <Bill />;
  // It gives way to whoever is held or pointed at, who is shown standing there.
  if (!table.yours || board.deciding !== 'promote') return null;
  return (
    <div className="kin-asks" data-of={board.deciding} data-say={STEP} data-holding={hold || zone('you.front').length ? '' : undefined} style={at(plan, plan.asks)}>
      <b>{WORDS.promote}{board.turn_of === 'foe' && board.attack_may_come && <small>They have not attacked yet</small>}</b>
    </div>
  );
}

/** Who may begin, each with what it does in words, as on a playbill: this is the one quiet moment in which one reads, and nobody can choose without knowing what they do
 * (for all games, decided by the coordinator, 29 December 2026). It hangs over your own half, where nobody stands yet, and gives way to whoever is held or looked at, who is
 * shown standing there with what it can become. It names the answers, so it is answered by touching one of them: a finger on a line was told of the candles behind it,
 * and nobody was chosen (a new player, 2026-12-29). What lies behind the bill is not touched through it. */
function Bill() {
  const { table, card, hold, looking, board, zone } = usePlay<KinBoard>(), [on, setOn] = useState(false); // on a line of it: what is shown of him then does not take it away
  const all = table.moves.filter((m) => m.kind === 'open' && m.source), names = all.map((m) => card(m.source!)?.name), who = all.filter((_, i) => names.indexOf(names[i]) === i);
  const away = !!hold || (!on && (zone('you.front').length > 0 || !!(looking?.id && board.you.hand?.includes(looking.id))));
  // "gets its lights" stood there before anything had said what lights are (a new player, 2026-12-29): the first time they are named all five are drawn beside the word (three of them read as if it were those).
  const texts = who.map((m) => toReader(card(m.source!)) ?? ''), first = texts.findIndex((t) => LIGHTS.test(t));
  return (
    <div className="kin-asks kin-bill" data-of="open" data-own-touch="" data-holding={away ? '' : undefined} style={{ '--n': who.length } as CSSProperties}>
      <b>{WORDS.open}</b>
      <ul>{who.map((m, i) => { const c = card(m.source!); return <li key={m.id} onPointerEnter={() => setOn(true)} onPointerLeave={() => setOn(false)} onFocus={() => setOn(true)} onBlur={() => setOn(false)}>
        <MoveButton move={m} className="kin-bill-who"><Painting art={c?.art} width={120} /><span><b>{c?.name}</b> {signs(i === first ? texts[i].replace(LIGHTS, '$& 1 ember 1 rain 1 leaf 1 sun 1 moon') : texts[i])}</span></MoveButton></li>; })}</ul>
    </div>
  );
}
const LIGHTS = /(?<!\d )\blights?\b/;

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
