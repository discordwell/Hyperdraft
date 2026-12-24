/** Who is exiled does not die: it goes in one piece, a light about it, drawn out along a thread to where it lies from then on. That is under the card
 *  that holds it ("until this leaves the battlefield"), else its pile (the critic, 2026-12-24: a skull for Seam Rip, and then the dead came back). */
import type { MagicBoard } from './shape';

const SIDES = ['you', 'foe'] as const;
/** ms: until it lets go of its place, and until it is there. */
export const AWAY = { lifts: 130, over: 520 };

/** Who stood there before and lies in exile now, and the card that holds it, if one does. A token lies nowhere then; it went if what happened exiles. */
export function exiledOf(before: Pick<MagicBoard, 'you' | 'foe' | 'cards'>, now: MagicBoard, said: string): Map<string, string | null> {
  const out = new Map<string, string | null>(), stands = (board: Pick<MagicBoard, 'you' | 'foe'>) => SIDES.flatMap((who) => [...board[who].creatures, ...board[who].others]), here = stands(now);
  for (const id of stands(before)) {
    if (here.includes(id)) continue;
    const lies = SIDES.some((who) => now[who].exile.includes(id)), token = before.cards[id]?.token && /\bexiles?\b/i.test(said) && !/\bdies\b|\bdestroys?\b|\bdamage\b/i.test(said);
    if (lies || token) out.set(id, here.find((by) => now.cards[id]?.held_by && now.cards[by]?.name === now.cards[id].held_by) ?? null);
  }
  return out;
}

/** Where it will lie, though it may be on its way there just now. */
function restsAt(place: HTMLElement): DOMRect {
  const comes = (place.getAnimations?.() ?? []).map((a) => ({ a, at: a.currentTime }));
  for (const { a } of comes) a.currentTime = 1e5;
  const rect = place.getBoundingClientRect();
  for (const { a, at } of comes) a.currentTime = at;
  return rect;
}

const middle = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

/** `rest`: what the frame has laid of it; `place`: where it goes, or null for one that is not on the page: then it only rises. Says where that is. */
export function goesAway(rest: HTMLElement, place: HTMLElement | null, after: number): DOMRect | null {
  for (const a of rest.getAnimations?.() ?? []) {
    a.onfinish = a.oncancel = null;
    a.cancel();
  }
  const r = rest.getBoundingClientRect(), lying = place && restsAt(place), to = lying?.width ? lying : null, dx = to ? middle(to).x - middle(r).x : 0, dy = to ? middle(to).y - middle(r).y : -60, small = to ? Math.max(0.08, Math.min(0.5, (to.width * 0.7) / r.width)) : 0.9, lies = Math.atan2(dy, dx), turn = Math.abs(lies) > Math.PI / 2 ? lies - Math.sign(lies) * Math.PI : lies;
  /** `along`: how far it is drawn out in the line of its way. */
  const pose = (part: number, up: number, k: number, along: number, more: Keyframe): Keyframe => ({ transform: `translate(${dx * part}px, ${dy * part - up}px) rotate(${turn}rad) scale(${k * along}, ${k / along}) rotate(${-turn}rad)`, ...more });
  rest.dataset.flung = '';
  rest.style.zIndex = '45';
  rest.style.pointerEvents = 'none';
  const { lifts, over } = AWAY;
  rest.animate([
    pose(0, 0, 1, 1, { opacity: 1, filter: 'brightness(1)', easing: 'cubic-bezier(.2,.8,.3,1)' }),
    pose(0, 14, 1.06, 1, { opacity: 1, filter: 'brightness(1.7) drop-shadow(0 0 14px #fff6dc)', offset: lifts / over, easing: 'cubic-bezier(.55,0,.8,.5)' }),
    pose(to ? 0.45 : 0.5, 10, (1 + small) / 2, to ? 1.45 : 1, { opacity: 1, filter: 'brightness(1.35) drop-shadow(0 0 8px #fff6dc)', offset: 0.7, easing: 'cubic-bezier(.3,.3,.7,1)' }),
    pose(1, 0, small, 1, { opacity: to ? 0.75 : 0, filter: 'brightness(1) drop-shadow(0 0 0 #fff6dc00)' }),
  ], { duration: over, delay: after, fill: 'both' }).onfinish = () => rest.remove();
  return to;
}

/** The card or the pile it has got to takes it in. `fresh`: a pile that was not there before it. */
export function takesIn(place: HTMLElement | null, after: number, fresh: boolean): void {
  const there = after + AWAY.over;
  if (fresh) place?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.999 }, { opacity: 1 }], { duration: there - 40 });
  place?.animate([{ transform: 'none' }, { transform: 'scale(1.1)', offset: 0.4 }, { transform: 'none' }], { duration: 260, delay: there - 50, easing: 'ease-out', composite: 'add' });
}
