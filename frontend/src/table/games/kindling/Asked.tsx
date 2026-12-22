/** The three questions the game asks outside a turn: who begins, who comes to the front, which card to take. */
import { MoveButton, usePlay } from '../../kit';
import { at, usePlan } from './layout';
import { Slip } from './Slip';
import type { KinBoard } from './types';

const WORDS: Record<string, string> = { open: 'Who begins in front?', promote: 'Who comes to the front?', take: 'Take one' };

export function Asked({ board }: { board: KinBoard }) {
  const { table, card, hold } = usePlay<KinBoard>();
  const plan = usePlan();
  const [x, y] = plan.half.you.front;
  if (!table.yours || !board.deciding || !(board.deciding in WORDS)) return null;
  const taking = board.deciding === 'take' ? table.moves.filter((m) => m.kind === 'take') : [];
  return (
    // Whoever is asked for will stand where the question lies.
    <div className="kin-asks" data-of={board.deciding} data-holding={hold ? '' : undefined} style={board.deciding === 'take' ? undefined : at(plan, [x + (plan.wide ? 40 : 0), y])}>
      <b>{WORDS[board.deciding]}{board.turn_of === 'foe' && board.attack_may_come && <small>They have not attacked yet</small>}</b>
      {taking.length > 0 && (
        <div className="kin-spread">
          {taking.map((m) => (
            <MoveButton key={m.id} move={m} twice className="kin-take">
              <span data-look={m.source ?? undefined}><Slip id={m.source!} card={card(m.source!)} size="hand" /></span>
            </MoveButton>
          ))}
        </div>
      )}
    </div>
  );
}
