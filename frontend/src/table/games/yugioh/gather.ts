/** One that is made of others: they rise from where they lie, go round the place it will stand on, faster and closer, and are drawn into it. */
import { say } from '../../audio';
import { fromNow, still } from '../../kit/motion';
import { chips } from './grit';
import { paintingOf } from './paintings';
import type { Tone } from './Slab';
import { STONE } from './stone';

interface Goes { art: string | undefined; from: DOMRect; tone: Tone }
/** Parts of the time there is: the last has risen, and they begin to go in. */
const RISEN = 0.42, IN = 0.8, EVERY = 14;

/** `to`: the middle of its place on the page; `w`: how large each is drawn; `room`: how far from there they go round. */
export function gathers(cards: readonly Goes[], to: { x: number; y: number }, { w, room }: { w: number; room: number }, ms: number): void {
  const over = document.querySelector('.yg-court'), base = over?.getBoundingClientRect();
  if (!over || !base || !cards.length || still()) return;
  const h = Math.round(w * 1.28);
  cards.forEach(({ art, from, tone }, i) => {
    const on = document.createElement('canvas'), pen = (Object.assign(on, { width: Math.round(w), height: h, className: 'yg-burning' }), on.getContext('2d')), painting = art ? paintingOf(art) : null;
    if (!pen) return;
    pen.fillStyle = (STONE[tone] ?? STONE.you)[0];
    pen.fillRect(0, 0, w, h);
    if (painting) {
      const edge = w * 0.05, [pw, ph] = [w - 2 * edge, h - 2 * edge], k = Math.max(pw / painting.naturalWidth, ph / painting.naturalHeight), [cw, ch] = [pw / k, ph / k];
      pen.drawImage(painting, (painting.naturalWidth - cw) / 2, (painting.naturalHeight - ch) * 0.3, cw, ch, edge, edge, pw, ph);
    }
    Object.assign(on.style, { left: `${to.x - base.left - w / 2}px`, top: `${to.y - base.top - h / 2}px` });
    over.append(on);
    const x0 = from.left + from.width / 2 - to.x, y0 = from.top + from.height / 2 - to.y, begins = (i / cards.length) * RISEN * 0.55, turn = (i / cards.length) * Math.PI * 2 - Math.PI / 2;
    const goes = fromNow(on.animate(Array.from({ length: EVERY + 1 }, (_, k): Keyframe => {
      const t = k / EVERY, rises = Math.min(1, Math.max(0, (t - begins) / (RISEN - begins))), out = 1 - (1 - rises) ** 3, falls = Math.max(0, (t - IN) / (1 - IN)), a = turn + 2.1 * t + 5 * Math.max(0, t - RISEN) ** 2 * 3, r = room * (1 - falls ** 1.4);
      const x = x0 * (1 - out) + Math.cos(a) * r * out, y = y0 * (1 - out) + Math.sin(a) * r * 0.62 * out;
      return { offset: t, transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(Math.cos(a) * 10).toFixed(1)}deg) scale(${((0.35 + 0.65 * out) * (1 - falls * 0.86)).toFixed(3)})`, opacity: t < begins ? 0 : falls > 0.9 ? 0 : 1 };
    }), { duration: ms, fill: 'both' }));
    goes.onfinish = goes.oncancel = () => on.remove();
    say('flung', { after: (begins * ms) / 1000, gain: 3 + i, pan: 0.4 - i * 0.15 });
  });
  setTimeout(() => chips(to.x - base.left, to.y - base.top, [0, -1], 0.7, ['#fffdf2', '#dcb8ff', '#a566f2', '#6a27b8']), ms * 0.97);
}
