/** The needle a spell is aimed with: its point is where you point, and the card hangs from the thread. */
import { useEffect, useRef } from 'react';
import { usePlay } from '../../kit';
import type { MagicBoard } from '../../magic';
import { INK } from './cloth/dye';
import { Face } from './Face';

const EYE = 78, KNOT = 104; // units from the point to the eye, and to the card
const LEAN = 34;
const ABOVE = 44, IN = 8; // px: over a finger the point stands higher, to be seen; and it never stands on anybody but whom the spell would go to

/** Where the point is while a finger lies at x, y: above it, and always in whom is aimed at, who may lie under the finger itself. */
export function overFinger(x: number, y: number, aimed: Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'> | null): [number, number] {
  if (!aimed) return [x, y - ABOVE];
  const within = (at: number, from: number, to: number) => Math.max(from + IN, Math.min(to - IN, at));
  return [within(x, aimed.left, aimed.right), within(y - ABOVE, aimed.top, aimed.bottom)];
}

export function Needle() {
  const { board, hold, by, asked, aim, sent, pointer, card, el } = usePlay<MagicBoard>();
  const own = useRef<HTMLDivElement>(null), held = useRef<string | null>(null), on = useRef(aim);
  on.current = aim;
  const free = hold && !hold.picked.length && by !== 'tap' && board.you.hand.includes(hold.source ?? '') ? hold.source : null;
  // Let go of, it stays where it was stuck in until the answer is there: the spell goes on from there.
  const id = sent && free === held.current ? free : [...asked.spots.keys()].some((s) => s.startsWith('thing:')) ? free : null;
  held.current = id;
  useEffect(() => {
    const box = own.current, home = box?.parentElement;
    if (!box || !home || id === null || sent) return;
    let frame = 0, last = pointer.current.x, turn = 0, speed = 0, off = [0, -ABOVE];
    const swing = () => {
      const { x, y, touch } = pointer.current, r = home.getBoundingClientRect();
      speed = (speed - (x - last) * 0.3 - turn * 0.07) * 0.88;
      last = x;
      turn = Math.max(-LEAN, Math.min(LEAN, turn + speed));
      const at = touch ? overFinger(x, y, (on.current && el(on.current)?.getBoundingClientRect()) || null) : [x, y];
      off = touch ? off.map((is, i) => is + (at[i] - [x, y][i] - is) * 0.4) : [0, 0];
      box.style.transform = `translate(${x - r.left + off[0]}px, ${y - r.top + off[1]}px) rotate(${(turn - 7).toFixed(2)}deg)`;
      frame = requestAnimationFrame(swing);
    };
    swing();
    return () => cancelAnimationFrame(frame);
  }, [id, sent, pointer, el]);
  if (id === null) return null;
  const thread = `M0 ${EYE - 9}C14 ${EYE + 14} -10 ${KNOT - 14} 0 ${KNOT}`;
  return (
    <div ref={own} className="ty-needle" data-aimed={aim ? '' : undefined} data-sent={sent ? '' : undefined}>
      <svg viewBox={`-30 0 60 ${KNOT}`} aria-hidden>
        <path d={thread} fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" /><path d={thread} fill="none" stroke="#e8655f" strokeWidth="2.400" strokeLinecap="round" />
        <path d={`M0 0C2.500 ${EYE * 0.3} 4.600 ${EYE * 0.7} 4.200 ${EYE - 6}a4.200 7 0 0 1-8.400 0C-4.600 ${EYE * 0.7}-2.500 ${EYE * 0.3} 0 0z`} fill="#f4efe2" stroke={INK} strokeWidth="1.800" /><ellipse cx="0" cy={EYE - 9} rx="1.500" ry="5" fill={INK} />
      </svg>
      <div className="ty-hung" data-hangs={id}><Face id={id} card={card(id)} size="hand" /></div>
    </div>
  );
}
