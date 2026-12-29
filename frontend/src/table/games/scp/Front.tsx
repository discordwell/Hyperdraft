/** The door: the house near by, at night (2026-12-25). One cell is lit and the saint stands in it. At its sill stands who leads the guards, in the
 *  drain below it who leads the thieves, each on the side of the page where that deck is picked. The house is baked (`scripts/scp-house`,
 *  "doorDesk" and "doorPhone" of plan.json), the people are cut out of their paintings (`cut.py` there); all is laid in the plan's units, `door.css`. */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { useCovered } from '../../../turning';
import { say } from '../../audio';
import { Painting } from '../../kit';
import { still } from '../../kit/motion';
import type { Deck } from '../../types';
import { SMALL, personOf } from './Face';
import { deckAhead, fetchAhead, useHouseAhead } from './ahead';
import { Cloth } from './Reveal';
import { closeFore, leaveFore, openFore, sewFore } from './fore';

const files = import.meta.glob<string>('./front/*.webp', { eager: true, query: '?url', import: 'default' });
const front = (name: string) => files[`./front/${name}.webp`];

interface Leader { src: string; /** Where the head is across the picture, in hundredths. */ head: number; /** Looks to the right in their picture. */ right?: true; tall: number; /** Of their height, what stands above the sill. */ over?: number; /** From the middle of the cell to where they begin: with their width it ends before 444, where the decks' names stand. */ from?: number; /** Kneels, and not in the water. */ up?: number; voice: string; gain: number }
const thief = (painting: string) => personOf(`hero-${painting}.png`)!;
/** Who leads each deck, by its id, and what one hears of them. */
export const GUARDS: Record<string, Leader> = {
  corridor: { src: front('vela'), head: 54, tall: 392, over: 0.985, from: 74, voice: 'door-set', gain: 0 },
  blackfiles: { src: front('vale'), head: 32, tall: 404, over: 0.81, from: 42, voice: 'trap', gain: -9 },
  nightshift: { src: front('rem'), head: 39, right: true, tall: 436, over: 0.905, from: 70, voice: 'heat', gain: 2 },
  secondchance: { src: front('salt'), head: 67, right: true, tall: 404, over: 0.985, from: 104, voice: 'coin', gain: 0 },
};
const THIEVES: Record<string, Leader> = {
  graves: { src: thief('agent-felicity-graves'), head: 47, tall: 280, up: 20, voice: 'taken', gain: -3 },
  redrite: { src: thief('sister-redline'), head: 39, right: true, tall: 300, voice: 'rite', gain: 0 },
  wreckers: { src: thief('captain-ferro-kane'), head: 34, tall: 300, voice: 'pry', gain: 0 },
  serpent: { src: thief('serpent-speaker-ilya'), head: 15, tall: 306, voice: 'rush', gain: 0 },
};

/** Who leads this deck, cut out, for the last page too. */
export const leaderOf = (deck: string | undefined): Leader | undefined => (deck ? GUARDS[deck] ?? THIEVES[deck] : undefined);

/** A page higher than it is wide has the plan of the phone (`door.css` asks the same). */
const HIGH = '(max-aspect-ratio: 1/1)';
const Two = ({ is, className }: { is: (form: 'desk' | 'phone') => string; className: string }) => (
  <picture className={className}><source media={HIGH} srcSet={front(is('phone'))} /><img src={front(is('desk'))} alt="" draggable={false} /></picture>
);

const first = () => [front(`house-${typeof matchMedia === 'function' && matchMedia(HIGH).matches ? 'phone' : 'desk'}`), front('saint')];
if (typeof window !== 'undefined' && !/^\/play\//.test(window.location.pathname)) first().forEach((src) => void fetchAhead(src)); // on the way to the door
/** The shelf stands until the house does, but not for long. */
export const paintsFront = () => Promise.race([Promise.all(first().map((src) => fetchAhead(src))), new Promise((late) => setTimeout(late, 700))]);

/** The light goes for the first time a second and a half after the page has come up, before the eyes of whoever has come (2026-12-24: after eight
 *  nobody was looking any more), and then every eight seconds. It is quite dark after so long, and all that is moved is moved then. */
const FIRST_MS = 1500, EACH_MS = 8250, DARK_MS = 130;
const PLACES = 4; // where she stands: each time nearer, and the fourth time back where she was

interface Scene { guard: string; thief: string; guards: 'left' | 'right' }
const sceneOf = (you: string, foe: string): Scene => (you in GUARDS ? { guard: you, thief: foe, guards: 'left' } : { guard: foe, thief: you, guards: 'right' });
const same = (a: Scene, b: Scene) => a.guard === b.guard && a.guards === b.guards;

interface Night { scene: Scene; /** How often the light went, and how often somebody came into the drain. */ gone: number; came: number; near: number }
const meets = (n: Night, scene: Scene): Night => ({ ...n, scene, came: n.came + Number(scene.thief !== n.scene.thief || scene.guards !== n.scene.guards) });

/** Who stands there, and how near she is. Whoever is chosen at the sill has come while it was dark; a thief strikes a light of their own. */
function useNight(wanted: Scene, seen: boolean) {
  const [night, setNight] = useState<Night>({ scene: wanted, gone: 0, came: 0, near: 0 }), asked = useRef(wanted), dark = useRef<ReturnType<typeof setTimeout>>();
  asked.current = wanted;
  const goes = useCallback(() => {
    clearTimeout(dark.current);
    setNight((n) => ({ ...n, gone: n.gone + 1 }));
    dark.current = setTimeout(() => setNight((n) => ({ ...meets(n, asked.current), near: (n.near + 1) % PLACES })), DARK_MS);
  }, []);
  const { guard, thief: who, guards } = wanted;
  useEffect(() => {
    const now = { guard, thief: who, guards };
    if (still() || same(night.scene, now)) setNight((n) => meets(n, now));
    else goes();
  }, [guard, who, guards]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!seen || still()) return;
    let timer = setTimeout(function next() { if (document.hidden) timer = setTimeout(next, EACH_MS); else goes(); }, night.gone ? EACH_MS : FIRST_MS);
    return () => clearTimeout(timer);
  }, [seen, night.gone, goes]);
  useEffect(() => () => clearTimeout(dark.current), []);
  return night;
}

/** Whoever is newly chosen is heard; and whoever stays with a deck a moment will play it, or against it. */
function useChosen(ids: readonly string[]) {
  const was = useRef(ids), both = ids.join(' ');
  useEffect(() => {
    const now = both.split(' ');
    now.forEach((id, i) => {
      const leader = GUARDS[id] ?? THIEVES[id];
      if (!leader || was.current[i] === id) return;
      say(id in THIEVES ? 'strike' : 'lamp', { gain: -3 });
      say(leader.voice, { gain: leader.gain, after: 0.1 });
    });
    was.current = now;
    const timer = setTimeout(() => now.forEach((id) => deckAhead(id, [SMALL])), 1200);
    return () => clearTimeout(timer);
  }, [both]);
}

/** The saint is of concrete and never moves. When a match is asked for, the great curtain closes. */
export function DoorPicture({ you, foe, going = false }: { you: string; foe: string; going?: boolean }) {
  const went = useRef(false), seen = !useCovered(), { scene, gone, came, near } = useNight(sceneOf(you, foe), seen);
  useHouseAhead();
  useChosen([you, foe]);
  useEffect(() => {
    const timer = setTimeout(() => { sewFore(); for (const one of Object.values(GUARDS)) void fetchAhead(one.src); }, 900); // after what the page needs itself
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (going) closeFore([leaderOf(you), leaderOf(foe)]);
    else if (went.current && document.querySelector('.t-door [role=alert]')) openFore(); // the match did not come, and the door says so
    else if (went.current) leaveFore();
    went.current = going;
  }, [going]); // eslint-disable-line react-hooks/exhaustive-deps
  const guard = GUARDS[scene.guard], thief = THIEVES[scene.thief], below = scene.guards === 'left' ? 'right' : 'left';
  const facing = (one: Leader, side: 'left' | 'right') => (!!one.right === (side === 'left') ? undefined : '');
  return (
    <div className="scp-front" data-guards={scene.guards} data-near={near} data-gone={gone ? (gone % 2 ? 'odd' : 'even') : undefined}>
      <div className="scp-front-in">
        <Two className="scp-front-house" is={(form) => `house-${form}`} />
        <div className="scp-front-cell">
          <img className="scp-front-saint" src={front('saint')} alt="" draggable={false} />
          <i className="scp-front-l"><Cloth power={1.3} folds={5} seed={1} small={160} /></i><i className="scp-front-r"><Cloth power={1.15} folds={5} seed={4} small={160} /></i>
        </div>
        {guard && <img key={scene.guard} className="scp-front-guard" src={guard.src} alt="" draggable={false} data-turned={facing(guard, scene.guards)} style={{ '--tall': guard.tall, '--over': guard.over, '--from': guard.from } as CSSProperties} />}
        <i className="scp-front-dark" />
        {thief && <span key={came} className="scp-front-thief" data-side={below} data-struck={came ? '' : undefined}>
          <Two className="scp-front-fire" is={(form) => `fire-${form}-${below}`} />
          <img src={thief.src} alt="" draggable={false} data-turned={facing(thief, below)} style={{ '--tall': thief.tall, '--up': thief.up } as CSSProperties} />
        </span>}
      </div>
    </div>
  );
}

/** A deck lies in a room of the house: the painting of who leads it. On a phone the room is too small for that, and has the head alone, in a light one can see it by (2026-12-29:
 *  six of the eight were nearly black). */
export function DeckPicture({ deck }: { deck: Deck }) {
  const leader = leaderOf(deck.id);
  return (
    <div className="scp-deckface" data-side={deck.side ?? undefined}>
      <Painting art={deck.art} width={160} focus="50% 22%" />
      {leader && <span className="scp-deckhead"><img src={leader.src} alt="" draggable={false} style={{ '--head': `-${leader.head}%` } as CSSProperties} /></span>}
    </div>
  );
}
