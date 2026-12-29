/** What the guards have built, and how it goes up before their own eyes: a door on its hinges, a card behind its curtain. The other side sees none of it: to them a door and a
 *  card come as they always did, whatever they are (`Sent.tsx`). */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { FrontLeaf, frontOf, OverSeam, type Front } from './DoorPainting';
import fronts from './fronts/fronts.json';
import { POWER } from './lamps';
import { box, doorway, type Rect, type Site } from './plan';
import { Cloth } from './Reveal';
import { BUILDS } from './tempo';
import { known, type Card, type Scp } from './types';

/** Its two leaves as they look in the corridor, small: together across the way when it is shut, in the wall on both sides when it is not. */
export function HouseFront({ door }: { door: Card }) {
  const front = frontOf(door);
  return front ? <span className="scp-house-front" style={{ '--n': fronts.house.indexOf(front) } as CSSProperties} aria-hidden><i /><i /></span> : null;
}

/** True for so long after `is` has become something new by a move of your own of this `kind`: not where a match is opened, looked back at, or for whoever wants no movement. */
export function useJust(is: string | null | undefined, kind: 'lay' | 'door', ms: number): boolean {
  const { table } = usePlay<Scp>(), { step, lookingBack } = table, [now, set] = useState({ is, on: false });
  if (now.is !== is) set({ is, on: !!is && step?.by === 'you' && step.kind === kind && !lookingBack && !still() });
  useEffect(() => {
    if (!now.on) return;
    const timer = setTimeout(() => set((was) => (was === now ? { ...was, on: false } : was)), ms);
    return () => clearTimeout(timer);
  }, [now, ms]);
  return now.on && now.is === is;
}

/** What is heard as it goes up, besides its hinges: what holds it. The others are bolted. */
const HOLDS: Partial<Record<Front, string>> = { zero: 'wheel', hallway: 'doors-within', lattice: 'grille', team: 'shields', lastdoor: 'beams', vault: 'clockwork', choir: 'sings', rook: 'slit-lid' };

/** A door that has just been hung: it stands there for half a second as it will in the corridor, swings shut on its hinges, what holds it goes home in its own way, and then its leaves
 *  go into the wall, where they wait until somebody pays for them. */
export function Hangs({ id, slot, s }: { id: string; slot: Rect; s: Site }) {
  const { board } = usePlay<Scp>(), own = useRef<HTMLDivElement>(null), door = board.cards[id], front = known(door) ? frontOf(door) : undefined;
  const [dx0, dy0, dx1, dy1] = doorway(s), wide = s.phone ? 100 : 212, k = wide / (dx1 - dx0), high = (dy1 - dy0) * k, x = Math.max(wide / 2 + 3, (slot[0] + slot[2]) / 2), y = (slot[1] + slot[3]) / 2;
  const at: Rect = [x - wide / 2, y - high * 0.62, x + wide / 2, y + high * 0.38];
  useLayoutEffect(() => {
    if (!front || !own.current?.animate) return;
    // In the corridor a door that slams has half a second for what holds it; here it has less.
    for (const a of own.current.getAnimations({ subtree: true })) Object.assign(a, { playbackRate: BUILDS.quicker, currentTime: -(BUILDS.flies + BUILDS.up / 2) * BUILDS.quicker });
    const flat = `translate(${(((slot[0] + slot[2]) / 2 - x) * s.u).toFixed(1)}px, ${((0.12 * high) * s.u).toFixed(1)}px) scale(${((slot[2] - slot[0]) / wide).toFixed(3)}, ${((slot[3] - slot[1]) / high).toFixed(3)})`;
    own.current.animate([
      { transform: flat, opacity: 0 }, { opacity: 1, offset: 0.06 }, { transform: 'none', offset: BUILDS.up / BUILDS.door, easing: 'linear' },
      { transform: 'none', offset: 1 - BUILDS.down / BUILDS.door, easing: 'cubic-bezier(.5, 0, .7, .6)' }, { opacity: 1, offset: 0.97 }, { transform: flat, opacity: 0 },
    ], { duration: BUILDS.door, delay: BUILDS.flies, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'both' });
    say(HOLDS[front] ?? 'bolt', { after: (BUILDS.flies + BUILDS.up + 90) / 1000, gain: -5 });
    // Once, as it goes up.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!front || !known(door)) return null;
  return (
    <div ref={own} className="scp-hangs" style={box(at)} aria-hidden>
      <div className="scp-leaves" data-front={front} data-slam="" data-hung="" style={{ '--u': `${(s.u * k).toFixed(4)}px` } as CSSProperties}>
        {(['l', 'r'] as const).map((side) => <div key={side} className={`scp-leaf scp-leaf-${side}`}><FrontLeaf front={front} door={door} side={side} /></div>)}
        <OverSeam front={front} had />
      </div>
    </div>
  );
}

/** The cloth that falls over a card you have just laid, and is drawn aside again for you alone. A monster stirs behind it. */
export function Falls({ place, monster }: { place: number; monster: boolean }) {
  useEffect(() => {
    const pan = (place - 2) * 0.3;
    if (monster) say('stirs', { after: (BUILDS.flies + BUILDS.stirs) / 1000, pan });
    else say('propped', { after: (BUILDS.flies + BUILDS.aside) / 1000, pan });
    // Once, as it is laid.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <span className="scp-falls-over" data-monster={monster ? '' : undefined} style={{ '--laid': `${BUILDS.laid}ms` } as CSSProperties} aria-hidden><Cloth power={POWER[0]} seed={place + 1} /></span>;
}
