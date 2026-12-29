/** The turn on its cord: a bead for each step, the one it is at lit. A flag above a bead stops you there in your own turn,
 *  one below it in theirs; a press puts it up or takes it down. */
import type { Move, Who } from '../../types';
import { MoveButton, usePlay } from '../../kit';
import { setSeasoned } from '../../seasoned';
import { MOON, type MagicBoard } from '../../magic';

interface Bead {
  step: string;
  /** Other steps shown at this bead. */
  with?: string;
  large?: boolean;
  name: string;
  sign: string;
}

export const BEADS: readonly Bead[] = [
  { step: 'upkeep', large: true, name: 'Untap and upkeep', sign: 'M12 7.2a4.8 4.8 0 1 0 0 9.6 4.8 4.8 0 0 0 0-9.6ZM12 .8l1.9 4.6h-3.8ZM12 23.2l1.9-4.6h-3.8ZM.8 12l4.6-1.9v3.8ZM23.2 12l-4.6-1.9v3.8ZM4.1 4.1l4.6 1.9L6 8.7ZM19.9 19.9l-4.6-1.9 2.7-2.7ZM19.9 4.1 18 8.7 15.3 6ZM4.1 19.9 6 15.3 8.7 18Z' },
  { step: 'draw', name: 'Draw', sign: '' },
  { step: 'main1', large: true, name: 'First main phase', sign: 'M7.5 3h9v3l-2.3.600v10.8l2.3.600v3h-9v-3l2.3-.600V6.6L7.5 6Z' },
  { step: 'begin', name: 'Beginning of combat', sign: '' },
  { step: 'attackers', large: true, name: 'Attack', sign: 'M3 2.5l3.5.700 5.5 6 5.5-6 3.5-.700-.700 3.5L14.7 12l4 4.3 1.5-1.2 1.3 1.4-5.1 5-1.3-1.4 1.2-1.4L12 14.6l-4.3 4.1 1.2 1.4-1.3 1.4-5.1-5 1.3-1.4 1.5 1.2 4-4.3L3.7 6Z' },
  { step: 'blockers', name: 'Blocks', sign: '' },
  { step: 'damage', with: 'end_combat', name: 'Damage', sign: '' },
  { step: 'main2', large: true, name: 'Second main phase', sign: 'M4 3h7v3l-1.8.600v10.8l1.8.600v3H4v-3l1.8-.600V6.6L4 6ZM13 3h7v3l-1.8.600v10.8l1.8.600v3h-7v-3l1.8-.600V6.6L13 6Z' },
  { step: 'end', with: 'cleanup', large: true, name: 'End of turn', sign: MOON },
];

/** On a phone held sideways, in place of the cord: the step it is at, large enough to be read, with a flag where you stop there. A touch opens the cord, as large as fingers. */
export function StepSign() {
  const { board } = usePlay<MagicBoard>(), at = Math.max(0, BEADS.findIndex((b) => b.step === board.step || b.with === board.step)), bead = BEADS[at];
  const sign = bead.sign || BEADS[bead.step === 'draw' ? 0 : BEADS.findIndex((b) => b.step === 'attackers')].sign;
  return <span className="mg-step" data-who={board.active} role="img" aria-label={bead.name}><svg viewBox="0 0 24 24" aria-hidden><path d={sign} fill="currentColor" /></svg>{board.stops?.[board.active].includes(bead.step) && <i className="mg-flag" data-who={board.active} data-up="" />}</span>;
}

/** What a step says of itself: its name, and in one sentence whether one is asked there. (A filmer, 2026-12-29: two sentences about a red and a blue flag were a riddle.) */
const askedAt = (name: string, whose: readonly Who[]): string => (
  whose.length ? `${name}. ${whose.length > 1 ? 'You are' : `In ${whose[0] === 'you' ? 'your' : 'their'} turn you are`} asked here if you could do something.` : name);

/** `still`: only to look at. `tells`: hears what a flag that was pressed does from now on. */
export function Cord({ still = false, tells }: { still?: boolean; tells?: (words: string) => void }) {
  const { board, table } = usePlay<MagicBoard>();
  const stops = new Map(still ? [] : table.moves.filter((m) => m.kind === 'stop').map((m) => [m.placement, m]));
  const flag = (who: Who, bead: Bead, move: Move | undefined) => {
    const up = board.stops?.[who].includes(bead.step);
    const words = `${up ? 'You stop here' : 'Stop here'} in ${who === 'you' ? 'your' : 'their'} turn`;
    if (!move) return up ? <i className="mg-flag" data-who={who} data-up="" title={words} /> : null;
    const button = <MoveButton key={who} move={move} className="mg-flag"><span title={words} data-who={who} data-up={up ? '' : undefined} aria-label={words} /></MoveButton>;
    return tells ? <span key={who} className="mg-mast" data-who={who} onClick={() => tells(`${bead.name}: you ${up ? 'do not stop' : 'stop'} there in ${who === 'you' ? 'your' : 'their'} turn`)}>{button}</span> : button;
  };
  return (
    <div className="mg-cord" data-beside=".mg-cord" /* what a step says stands over the whole row, and not on it */ data-who={board.active} role="group" aria-label="The steps of the turn, and where you stop" onClick={(e) => (e.target as Element).closest('.mg-flag') && setSeasoned('mtg', true)}>
      {BEADS.map((b) => (
        <span key={b.step} className="mg-bead" data-large={b.large ? '' : undefined} data-on={board.step === b.step || board.step === b.with ? '' : undefined}>
          {flag('you', b, stops.get(`you:${b.step}`))}
          <span className="mg-bead-in" title={askedAt(b.name, (['you', 'foe'] as const).filter((who) => board.stops?.[who].includes(b.step)))}>{b.large && <svg viewBox="0 0 24 24" aria-hidden><path d={b.sign} /></svg>}</span>
          {flag('foe', b, stops.get(`foe:${b.step}`))}
        </span>
      ))}
    </div>
  );
}
