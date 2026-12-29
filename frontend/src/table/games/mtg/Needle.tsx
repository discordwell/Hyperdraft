/** The needle a spell is aimed with: its point is where you point, and the card hangs from the thread. Over the hand the card lies in it whole, as any other
 * that is taken up; it comes on the thread as it leaves the hand (somebody who came from Hearthstone, 2026-12-29: it seemed to fall out of the window). Over
 * whom it is aimed at it swings aside: what will come of it stands there (two players, the same day: the card lay on the numbers). */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { usePlay } from '../../kit';
import { awayBy, still } from '../../kit/motion';
import type { MagicBoard } from '../../magic';
import { INK } from './cloth/dye';
import { Face } from './Face';

const EYE = 78; // units from the point to the eye
const LEAN = 34;
const HANGS = 171; // units from the point to the middle of the card on its thread
const LEAVES = 105; // px over the hand until it hangs
const HOME_MS = 240;
const TURNS = 62; // degrees the needle leans to its card at most
const spin = (x: number, y: number, degrees: number): [number, number] => { const a = degrees * (Math.PI / 180); return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; };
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
    const box = own.current, home = box?.parentElement, hung = box?.querySelector<HTMLElement>('.ty-hung'), svg = box?.querySelector(':scope > svg'), needle = svg?.querySelector('g'), threads = svg?.querySelectorAll('[data-thread]');
    if (!home || !hung || !svg || !needle || !threads || id === null || sent) return;
    const lay = el(`thing:${id}`)?.getBoundingClientRect(), row = el('hand'), wide = hung.offsetWidth, high = hung.offsetHeight, u = wide / 104, first = pointer.current, soon = still() ? 1 : 0.3;
    let frame = 0, last = first.x, turn = 0, speed = 0, lean = 0, off = [0, 0], over: string | null = null, side = 1;
    // From where it lay in the hand it comes to the pointer, as large as it was.
    const at = lay?.width ? { x: lay.left + lay.width / 2, y: lay.top + lay.height / 2, k: lay.width / wide, out: 0 } : { x: first.x, y: first.y + HANGS * u, k: 1, out: 1 };
    // Over the hand it is as large as one that is lifted there, however large it was read before it was pulled: taken back it was a poster without words, cut off at the strip (a filmer, 2026-12-29).
    const whole = Math.min(at.k, ((el(`thing:${id}`)?.offsetWidth ?? wide) * 1.3) / wide);
    const swing = () => {
      const { x, y, touch } = pointer.current, r = home.getBoundingClientRect(), top = row?.getBoundingClientRect().top ?? Infinity, aimed = (on.current && el(on.current)?.getBoundingClientRect()) || null;
      const out = aimed ? 1 : Math.max(0, Math.min(1, (top - y) / LEAVES));
      at.out += (out - at.out) * soon;
      speed = (speed - (x - last) * 0.3 * at.out - turn * 0.07) * 0.88;
      last = x;
      turn = Math.max(-LEAN, Math.min(LEAN, turn + speed));
      const point = touch ? overFinger(x, y, aimed) : [x, y];
      off = touch ? off.map((is, i) => is + (point[i] - [x, y][i] - is) * 0.4) : [0, 0];
      const px = x + off[0], py = y + off[1], [hx, hy] = spin(0, HANGS * u, turn - 7), room = wide / 2 + 12 * u;
      if (over !== on.current) {
        over = on.current;
        if (aimed) { // on the side where it hides least of the others, else on the one it comes from
          const others = [...home.querySelectorAll('.ty-fig')].filter((e) => !on.current!.endsWith(`:${(e as HTMLElement).dataset.thing}`)).map((e) => e.getBoundingClientRect());
          const bad = (to: number) => { const mid = to > 0 ? aimed.right + room : aimed.left - room; return (mid + room > r.right || mid - room < r.left ? 1e6 : 0) + others.reduce((sum, o) => sum + (o.top < aimed.bottom && o.bottom > aimed.top ? Math.max(0, Math.min(o.right, mid + wide / 2) - Math.max(o.left, mid - wide / 2)) : 0), 0) + ((at.x - aimed.left - aimed.width / 2) * to < 0 ? wide * 0.1 : 0); };
          side = bad(1) <= bad(-1) ? 1 : -1;
        }
      }
      const hangs = aimed ? [side > 0 ? aimed.right + room : aimed.left - room, Math.max(aimed.top + high * 0.42, Math.min(aimed.bottom - high * 0.3, py + 30 * u))] : [px + hx, py + hy], held = [x, y - (touch ? high * whole * 0.42 : 0)];
      const goal = [0, 1].map((i) => held[i] + (hangs[i] - held[i]) * at.out), tilt = (turn - 7) * at.out * (aimed ? 0.5 : 1);
      at.x += (goal[0] - at.x) * (aimed ? soon : Math.max(soon, at.out * 0.8));
      at.y += (goal[1] - at.y) * (aimed ? soon : Math.max(soon, at.out * 0.8));
      at.k += (whole + (1 - whole) * at.out - at.k) * soon;
      lean += ((aimed ? Math.max(-TURNS, Math.min(TURNS, Math.atan2(px - at.x, at.y - py) * (180 / Math.PI))) : turn - 7) - lean) * soon;
      const X = (v: number) => (v - r.left).toFixed(1), Y = (v: number) => (v - r.top).toFixed(1), [ex, ey] = spin(0, (EYE - 9) * u, lean), [sx, sy] = spin(0, (EYE + 24) * u, lean), [kx, ky] = spin(0, -(high / 2 - 3 * u) * at.k, tilt), [lx, ly] = spin(0, -(high / 2 + 26 * u) * at.k, tilt);
      for (const one of threads) one.setAttribute('d', `M${X(px + ex)} ${Y(py + ey)}C${X(px + sx)} ${Y(py + sy)} ${X(at.x + lx)} ${Y(at.y + ly)} ${X(at.x + kx)} ${Y(at.y + ky)}`);
      needle.setAttribute('transform', `translate(${X(px)} ${Y(py)}) rotate(${lean.toFixed(2)}) scale(${u.toFixed(3)})`);
      (svg as SVGElement).style.opacity = String(Math.max(0, at.out * 1.6 - 0.6));
      hung.style.transform = `translate(${X(at.x)}px, ${Y(at.y)}px) translate(-50%, -50%) rotate(${tilt.toFixed(2)}deg) scale(${at.k.toFixed(3)})`;
      lies.current = { id, x: at.x, y: at.y, turn: tilt, wide: wide * at.k };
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
  return (
    <div ref={own} className="ty-needle" data-aimed={aim ? '' : undefined} data-sent={sent ? '' : undefined}>
      <div className="ty-hung" data-hangs={id}><Face id={id} card={card(id)} size="hand" /></div>
      <svg aria-hidden>
        <path data-thread="" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" /><path data-thread="" fill="none" stroke="#e8655f" strokeWidth="2.400" strokeLinecap="round" />
        <g>
          <path d={`M0 0C2.500 ${EYE * 0.3} 4.600 ${EYE * 0.7} 4.200 ${EYE - 6}a4.200 7 0 0 1-8.400 0C-4.600 ${EYE * 0.7}-2.500 ${EYE * 0.3} 0 0z`} fill="#f4efe2" stroke={INK} strokeWidth="1.800" /><ellipse cx="0" cy={EYE - 9} rx="1.500" ry="5" fill={INK} />
        </g>
      </svg>
    </div>
  );
}
