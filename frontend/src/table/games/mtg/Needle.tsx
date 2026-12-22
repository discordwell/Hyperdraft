/** The needle a spell is aimed with: its point is where you point, and the card hangs from the thread. */
import { useEffect, useRef } from 'react';
import { usePlay } from '../../kit';
import type { MagicBoard } from '../../magic';
import { INK } from './cloth/dye';
import { Face } from './Face';

const EYE = 78, KNOT = 104; // units from the point to the eye, and to the card
const LEAN = 34;

export function Needle() {
  const { board, hold, by, asked, aim, pointer, card } = usePlay<MagicBoard>();
  const own = useRef<HTMLDivElement>(null);
  const id = hold && !hold.picked.length && by !== 'tap' && board.you.hand.includes(hold.source ?? '') && [...asked.spots.keys()].some((s) => s.startsWith('thing:')) ? hold.source : null;
  useEffect(() => {
    const box = own.current, home = box?.parentElement;
    if (!box || !home || id === null) return;
    let frame = 0, last = pointer.current.x, turn = 0, speed = 0;
    const swing = () => {
      const { x, y, touch } = pointer.current, r = home.getBoundingClientRect();
      speed = (speed - (x - last) * 0.3 - turn * 0.07) * 0.88;
      last = x;
      turn = Math.max(-LEAN, Math.min(LEAN, turn + speed));
      box.style.transform = `translate(${x - r.left}px, ${y - r.top - (touch ? 44 : 0)}px) rotate(${(turn - 7).toFixed(2)}deg)`;
      frame = requestAnimationFrame(swing);
    };
    swing();
    return () => cancelAnimationFrame(frame);
  }, [id, pointer]);
  if (id === null) return null;
  const thread = `M0 ${EYE - 9}C14 ${EYE + 14} -10 ${KNOT - 14} 0 ${KNOT}`;
  return (
    <div ref={own} className="ty-needle" data-aimed={aim ? '' : undefined}>
      <svg viewBox={`-30 0 60 ${KNOT}`} aria-hidden>
        <path d={thread} fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" /><path d={thread} fill="none" stroke="#e8655f" strokeWidth="2.400" strokeLinecap="round" />
        <path d={`M0 0C2.500 ${EYE * 0.3} 4.600 ${EYE * 0.7} 4.200 ${EYE - 6}a4.200 7 0 0 1-8.400 0C-4.600 ${EYE * 0.7}-2.500 ${EYE * 0.3} 0 0z`} fill="#f4efe2" stroke={INK} strokeWidth="1.800" /><ellipse cx="0" cy={EYE - 9} rx="1.500" ry="5" fill={INK} />
      </svg>
      <div className="ty-hung"><Face id={id} card={card(id)} size="hand" /></div>
    </div>
  );
}
