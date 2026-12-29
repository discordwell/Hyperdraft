/** The needle a spell is aimed with: its point is where you point, and the card hangs from the thread. Over the hand the card lies in it whole, as any other
 * that is taken up; it comes on the thread as it leaves the hand (somebody who came from Hearthstone, 2026-12-29: it seemed to fall out of the window). */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { usePlay } from '../../kit';
import { awayBy, still } from '../../kit/motion';
import type { MagicBoard } from '../../magic';
import { INK } from './cloth/dye';
import { Face } from './Face';

const EYE = 78, KNOT = 104; // units from the point to the eye, and to the card
const LEAN = 34;
const HANGS = 171; // units from the point to the middle of the card on its thread
const LEAVES = 105; // px over the hand until it hangs
const HOME_MS = 240;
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
  /** Where the middle of the card is in the window, how it leans and how large it is: from there it goes home. */
  const lies = useRef<{ id: string; x: number; y: number; turn: number; wide: number } | null>(null);
  on.current = aim;
  const free = hold && !hold.picked.length && by !== 'tap' && board.you.hand.includes(hold.source ?? '') ? hold.source : null;
  // Let go of, it stays where it was stuck in until the answer is there: the spell goes on from there.
  const id = sent && free === held.current ? free : [...asked.spots.keys()].some((s) => s.startsWith('thing:')) ? free : null;
  held.current = id;
  useEffect(() => {
    const box = own.current, home = box?.parentElement, hung = box?.querySelector<HTMLElement>('.ty-hung'), needle = box?.querySelector('svg');
    if (!box || !home || !hung || !needle || id === null || sent) return;
    const at = el(`thing:${id}`)?.getBoundingClientRect(), row = el('hand'), wide = hung.offsetWidth, u = wide / 104, first = pointer.current;
    let frame = 0, last = first.x, turn = 0, speed = 0, off = [0, 0];
    // From where it lay in the hand it comes to the pointer, as large as it was.
    const card = at?.width ? { x: at.left + at.width / 2 - first.x, y: at.top + at.height / 2 - first.y, k: at.width / wide, out: 0 } : { x: 0, y: HANGS * u, k: 1, out: 1 }, whole = card.k, soon = still() ? 1 : 0.3;
    const swing = () => {
      const { x, y, touch } = pointer.current, r = home.getBoundingClientRect(), top = row?.getBoundingClientRect().top ?? Infinity;
      const out = on.current ? 1 : Math.max(0, Math.min(1, (top - y) / LEAVES));
      card.out += (out - card.out) * soon;
      speed = (speed - (x - last) * 0.3 * card.out - turn * 0.07) * 0.88;
      last = x;
      turn = Math.max(-LEAN, Math.min(LEAN, turn + speed));
      const point = touch ? overFinger(x, y, (on.current && el(on.current)?.getBoundingClientRect()) || null) : [x, y];
      off = touch ? off.map((is, i) => is + (point[i] - [x, y][i] - is) * 0.4) : [0, 0];
      const lifted = touch ? -hung.offsetHeight * whole * 0.42 : 0, k = whole + (1 - whole) * card.out;
      card.x -= card.x * soon;
      card.y += (lifted + (HANGS * u - lifted) * card.out - card.y) * soon;
      card.k += (k - card.k) * soon;
      const lean = (turn - 7 * card.out) * (Math.PI / 180), px = x + off[0], py = y + off[1];
      box.style.transform = `translate(${px - r.left}px, ${py - r.top}px) rotate(${(turn - 7 * card.out).toFixed(2)}deg)`;
      hung.style.transform = `translate(${card.x.toFixed(1)}px, ${card.y.toFixed(1)}px) translate(-50%, -50%) scale(${card.k.toFixed(3)})`;
      needle.style.opacity = String(Math.max(0, card.out * 1.6 - 0.6));
      lies.current = { id, x: px + card.x * Math.cos(lean) - card.y * Math.sin(lean), y: py + card.x * Math.sin(lean) + card.y * Math.cos(lean), turn: turn - 7 * card.out, wide: wide * card.k };
      frame = requestAnimationFrame(swing);
    };
    swing();
    return () => cancelAnimationFrame(frame);
  }, [id, sent, pointer, el]);
  // Put back, it goes home from where it was.
  useLayoutEffect(() => {
    const was = lies.current, home = was && id === null ? el(`thing:${was.id}`) : null;
    if (id !== null) return;
    lies.current = null;
    if (!was || !home || !board.you.hand.includes(was.id) || still() || typeof home.animate !== 'function') return;
    const to = home.getBoundingClientRect(), grown = was.wide / home.offsetWidth, { x, y } = awayBy(home, was.x - to.left - to.width / 2, was.y - to.top - to.height / 2, grown);
    home.animate([{ translate: `${x}px ${y}px`, scale: String(grown), rotate: `${was.turn}deg`, zIndex: 60 }, { translate: '0 0', scale: '1', rotate: '0deg', zIndex: 60 }], { duration: HOME_MS, easing: 'cubic-bezier(.35, 0, .2, 1)' });
    // Asked as it goes, and of nothing else.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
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
