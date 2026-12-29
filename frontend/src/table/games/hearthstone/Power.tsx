/**
 * A hero power that asks for no target. A mouse that points at it sees what it will do, and one click uses it, for Undo gives it back
 * (`atOnce`). For a finger, and where it turns a card up, it is taken up first: pressed once more it is used, and the big button says what it
 * does and does it. Aimed ones are drawn onto their target, and what has several ways lists them.
 */
import { useEffect, useRef, useState } from 'react';
import type { Play } from '../../here';
import { usePlay } from '../../kit';
import { loneOf } from '../../kit/acting';
import type { Move } from '../../types';
import { effects, type Sign } from './signs';
import { known, type Card, type Hearthstone } from './types';

const DOUBLE_MS = 350; // two clicks closer than this are one act
const STAYS_MS = 500; // longer than the second of two quick clicks on the button takes to come

export const chosenPower = ({ hold, by, sent, table, board }: Play<Hearthstone>): Move | null => (
  hold?.source === board.you.power && by !== 'drag' && !sent ? loneOf(table.moves, hold) : null);

const SAYS: Partial<Record<Sign, (n: string) => string>> = {
  spark: (n) => `Hit for ${n}`, body: () => 'Summon', sword: (n) => `${n} Attack`, shield: (n) => `+${n} Armor`, heart: (n) => `Heal ${n}`, card: (n) => (n === '1' ? 'Draw' : `Draw ${n}`),
};
/** What it does, in a word or two. */
function wordOf(power: Card): string {
  const [first] = effects(power.text), says = first && SAYS[first.sign];
  return says ? says(first.n ?? '') : power.name;
}

/** The second click on the power itself, for a mouse; a finger's is the frame's (`GameModule.again`). */
export function useSecondClick(): (() => void) | undefined {
  const play = usePlay<Hearthstone>(), move = play.by === 'click' ? chosenPower(play) : null, since = useRef(0);
  useEffect(() => { if (move) since.current = performance.now(); }, [move]);
  return move ? () => { if (performance.now() - since.current > DOUBLE_MS) play.make(move); } : undefined;
}

/** What it would do stands on the board for as long as this does. */
function Shows({ move }: { move: Move }) {
  const { rest } = usePlay();
  useEffect(() => {
    rest(move);
    return () => rest(null, move);
  }, [move, rest]);
  return null;
}

/** What a click on the power would do, on the board while the mouse is on it. */
export function useForeseen(): { over: { onPointerEnter: (e: { pointerType: string }) => void; onPointerLeave: () => void }; shows: JSX.Element | null } {
  const { table, board, hold, sent } = usePlay<Hearthstone>(), [on, setOn] = useState(false);
  const move = on && table.yours && !hold && !sent ? loneOf(table.moves, { source: board.you.power, picked: [] }) : null;
  return { over: { onPointerEnter: (e) => setOn(e.pointerType === 'mouse'), onPointerLeave: () => setOn(false) }, shows: move && !move.chance ? <Shows move={move} /> : null };
}

/** In the place of "End turn" while the power is chosen, and a moment longer: the second of two quick clicks on it must not end the turn. */
export function UsePower() {
  const play = usePlay<Hearthstone>(), { by, make, board } = play, move = chosenPower(play), power = play.card(board.you.power);
  const [used, setUsed] = useState(false);
  useEffect(() => {
    if (!used) return;
    const timer = setTimeout(setUsed, STAYS_MS, false);
    return () => clearTimeout(timer);
  }, [used]);
  if (!known(power) || !(move || used)) return null;
  return (
    <>
      {move && by === 'click' && <Shows move={move} />}
      <button type="button" className="t-button t-end hs-use" data-move={move?.id} onClick={() => { if (move) { setUsed(true); make(move); } }}>{move?.chance ? 'Use it' : wordOf(power)}</button>
    </>
  );
}
