/**
 * What the cats of the door do while somebody looks at it: a tail, a blink, a yawn, a wash, and now and then one of them gets
 * up and goes to the bowl. Three at the most have something to do at once, and nobody while the page is in the background or
 * where less movement is wanted. And those near the pointer look after it.
 */
import { still } from '../../../kit/motion';
import { lands } from '../act';
import { LATER, bake } from '../bake';
import { catJob } from '../Drawn';
import type { Layout } from '../layout';
import { coatOf } from '../paint/coats';
import { POSE } from '../paint/poses';
import type { Actor, Cast } from './cast';
import { eatsAt, zOf, HOMES } from './places';
import { bows, goes, type Way } from './runs';

const AT_ONCE = 3, WALKS_MS = 9000, STIRS_MS = 2400;
const sleep = (ms: number) => new Promise<void>((then) => setTimeout(then, ms));
const any = <T,>(of: readonly T[]): T | undefined => of[Math.floor(Math.random() * of.length)];
const done = (run: Animation | null) => run?.finished.then(() => true, () => false) ?? Promise.resolve(false);
const whole = (a: Actor) => a.el.querySelector('.cats-cat');
type Mine = () => boolean;

async function stirs({ el }: Pick<Actor, 'el'>): Promise<void> {
  const one = el.matches('[data-may-stir]') ? el : el.querySelector('[data-may-stir]');
  one?.setAttribute('data-stirs', '');
  await sleep(STIRS_MS);
  one?.removeAttribute('data-stirs');
}

async function yawns(a: Actor): Promise<void> {
  a.shows({ face: 'yawn', does: 'yawns' });
  await sleep(1500);
}

async function washes(a: Actor, at: Layout, mine: Mine): Promise<void> {
  await bake(catJob(a.k, 'wash', a.lies!.u * at.s), LATER);
  if (!mine()) return;
  a.shows({ pose: 'wash', does: 'washes' });
  lands(whole(a), 0);
  await sleep(2900);
  if (mine()) lands(whole(a), 0);
}

/** Down from where it lies, over the floor to the bowl, a few bites, and back. */
async function dines(a: Actor, at: Layout, deck: string, mine: Mine): Promise<void> {
  const l = a.lies!, spot = eatsAt(at, a.who, HOMES[deck]?.bowl.length ?? 0), up = l.at === 'couch' || l.at === 'back', { couch, u } = at[a.who], { s } = at;
  await Promise.all((['walk1', 'walk2', spot.pose, 'leap'] as const).map((pose) => bake(catJob(a.k, pose, l.u * s), LATER)));
  if (!mine()) return;
  const size = u / l.u, floor: Way = up ? { x: 0, y: couch.y + 12 * at.k * s - l.y, size } : { x: 0, y: 0, size: 1 }, bowl: Way = { x: spot.x - l.x, y: spot.y - l.y, size: spot.u / l.u };
  const ms = Math.abs(bowl.x) / ((a.who === 'you' ? 0.2 : 0.1) * at.k * s), z = [zOf(at, a.who, l.y + floor.y), zOf(at, a.who, spot.y)] as const, left = bowl.x < 0;
  const hop = async (to: Way) => {
    a.shows({ pose: 'leap', flip: left });
    return done(bows(a.el, to, { ms: 280, high: 26 * at.k * s, z: z[0] }));
  };
  if (up && !(await hop(floor) && mine())) return;
  a.shows({ walks: true, flip: left });
  if (!(await done(goes(a.el, bowl, ms, [z[0], z[1]]))) || !mine()) return;
  a.shows({ pose: spot.pose, flip: spot.flip });
  await stirs(a);
  if (!mine()) return;
  a.shows({ walks: true, flip: !left });
  if (!(await done(goes(a.el, floor, ms, [z[1], z[0]]))) || !mine()) return;
  if (up && !(await hop({ x: 0, y: 0, size: 1 }) && mine())) return;
  a.el.getAnimations?.().forEach((run) => run.cancel());
}

/** Whoever has patches would have others while it washes. */
const mayWash = ({ lies, k }: Actor) => !!lies && (lies.pose === 'sit' || lies.pose === 'loaf') && !coatOf(k).blots;
const mayWalk = ({ lies }: Actor) => !!lies && !lies.head && lies.at !== 'bowl' && lies.at !== 'shelf' && lies.pose !== 'curl';

/** Begins it; what comes back ends it. */
export function lives(cast: Cast, room: HTMLElement, at: Layout, deckOf: (a: Actor) => string): () => void {
  if (still()) return () => {};
  const busy = new Set<Actor | Element>();
  let timer: ReturnType<typeof setTimeout> | undefined, walk = performance.now() + 2600;
  const has = async (a: Actor, does: (mine: Mine) => Promise<void>) => {
    const turn = ++a.turn;
    busy.add(a);
    await does(() => a.turn === turn && cast.has(a));
    if (a.turn === turn && cast.has(a)) a.shows(null);
    busy.delete(a);
  };
  const next = () => {
    timer = setTimeout(next, 350 + 700 * Math.random());
    if (busy.size >= AT_ONCE) return;
    const free = [...cast].filter((a) => !busy.has(a)), home = free.filter((a) => a.lies), now = performance.now(), dice = Math.random();
    if (now > walk) {
      const who = any(home.filter((a) => a.who === (Math.random() < 0.75 ? 'you' : 'foe') && mayWalk(a)));
      if (who) {
        walk = now + WALKS_MS;
        return void has(who, (mine) => dines(who, at, deckOf(who), mine));
      }
    }
    const washer = dice < 0.18 && any(home.filter(mayWash)), yawner = dice < 0.42 && any(free);
    if (washer) return void has(washer, (mine) => washes(washer, at, mine));
    if (yawner) return void has(yawner, () => yawns(yawner));
    const thing = dice > 0.88 && any([...room.querySelectorAll('.cats-curtain, .cats-butterfly')]);
    if (thing) return void stirs({ el: thing as HTMLElement });
    const one = any(home);
    if (one) void has(one, () => stirs(one));
  };
  const wakes = () => {
    clearTimeout(timer);
    if (!document.hidden) timer = setTimeout(next, 500);
  };
  document.addEventListener('visibilitychange', wakes);
  wakes();
  return () => {
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', wakes);
  };
}

const LOOK = 4; // so many look
const LOOKS_MS = 90; // no oftener than this: the head follows by itself (`door.css`), and a pointer on its way costs next to nothing
const LOST_MS = 2600; // where nothing moves any more, they look away again
/** Those near the pointer turn their eyes and a little of their head to it. */
export function follows(cast: Cast, room: HTMLElement, at: Layout): () => void {
  if (still()) return () => {};
  let px = 0, py = 0, due: ReturnType<typeof setTimeout> | undefined, lost: ReturnType<typeof setTimeout> | undefined, had = new Set<Actor>();
  const turned = new Map<Actor, string>();
  const away = (a: Actor) => {
    turned.delete(a);
    a.looks(null);
    a.el.style.removeProperty('--looks');
  };
  const steps = (n: number) => Math.max(-3, Math.min(3, Math.round(n * 3))) / 3;
  const look = () => {
    due = undefined;
    const box = room.getBoundingClientRect(), x = px - box.left, y = py - box.top, k = at.k * at.s, far = 460 * k;
    const near = [...cast].filter((a) => a.awake).map((a) => ({ a, dx: x - a.x, dy: y - a.y })).map((n) => ({ ...n, d: Math.hypot(n.dx, n.dy) })).filter((n) => n.d < far).sort((m, n) => m.d - n.d).slice(0, LOOK);
    const now = new Set(near.map(({ a }) => a));
    for (const a of had) if (!now.has(a)) away(a);
    for (const { a, dx, dy } of near) {
      const across = steps(dx / (200 * k)) * (a.flip ? -1 : 1), down = steps(dy / (240 * k)), to = `translate(${(across * 2.4 * k).toFixed(1)}px, ${(down * 2.2 * k).toFixed(1)}px) rotate(${(across * 5).toFixed(1)}deg)`;
      if (turned.get(a) === to) continue;
      turned.set(a, to);
      a.looks(across < 0 ? 'left' : across > 0 ? 'right' : null);
      a.el.style.setProperty('--looks', to);
    }
    had = now;
  };
  const moved = (e: PointerEvent) => {
    [px, py] = [e.clientX, e.clientY];
    due ??= setTimeout(look, LOOKS_MS);
    clearTimeout(lost);
    lost = setTimeout(() => {
      had.forEach(away);
      had = new Set();
    }, LOST_MS);
  };
  window.addEventListener('pointermove', moved, { passive: true });
  window.addEventListener('pointerdown', moved, { passive: true });
  return () => {
    clearTimeout(due);
    clearTimeout(lost);
    window.removeEventListener('pointermove', moved);
    window.removeEventListener('pointerdown', moved);
  };
}

export const isAwake = (pose: keyof typeof POSE): boolean => !POSE[pose].sleep && !POSE[pose].down && !POSE[pose].happy;
