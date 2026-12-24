/** The door of this world: a morning over far hills, whose clouds drift, and the decks as whoever leads them, who stand there and breathe. */
import { useEffect, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { say } from '../../audio';
import type { Cue } from '../../audio/types';
import { still } from '../../kit/motion';
import type { Deck } from '../../types';
import { Picture, ahead, landOf, picture } from './art';
import { STUFFS } from './board';
import { isPhone } from './scene/places';
import { SKY, paintCloud, paintRidges, paintSky } from './scene/sky.js';
import { prepare } from './scene/stage';
import words from './words.json';

/** Who stands behind the figure on a deck's picture, and how the first of them is heard in the land. */
const COMPANY: Record<string, [string, string, Omit<Cue, 'after'>]> = {
  builder: ['Village Watchtower', 'Iron Golem', { voice: 'slam', gain: -5 }],
  miner: ['Ender Dragon', 'stuff diamond', { voice: 'roar', gain: -6, pitch: 5 }],
  raider: ['Ravager', 'Creeper', { voice: 'rise', gain: -1 }],
  compleated: ['Vorinclex, Voice of Hunger', 'Phyrexian Walker', { voice: 'rise', gain: 1 }],
  horrors: ['Lost Soul', 'Cave Dweller', { voice: 'rise', gain: -1 }],
};

/** What the first moment of a match shows, whatever is dealt: the land, what you own and can craft, and the two first pages. */
const FIRST = (phone: boolean) => [
  landOf(phone),
  ...[...STUFFS.map((s) => `stuff ${s}`), 'Torch', 'Wall', 'Iron Sword', 'Bed', 'figure miner', 'figure raider foe', 'Zombie', 'Creeper'].map(picture),
];

/** Where the clouds are when the door opens, in parts of the window; how wide, and in how many seconds the wind takes them across it. The near ones are faster. */
const CLOUDS = [{ x: 0.56, y: 0.07, wide: 230, seed: 2, s: 170 }, { x: 0.7, y: 0.24, wide: 280, seed: 5, s: 120 }, { x: 0.3, y: 0.03, wide: 200, seed: 1, s: 210 }, { x: 0.06, y: 0.3, wide: 250, seed: 7, s: 135 }] as const;

/** Behind the door: a morning in this world, and clouds that drift behind its hills. While a deck is being chosen, what its cards show is fetched. */
export function Morning({ you, foe }: { you: string; foe: string }) {
  const own = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const paint = () => {
      const { innerWidth: w, innerHeight: h } = window, small = isPhone(w), px = small ? 3 : 4;
      const [sky, hills, ...clouds] = [...own.current!.querySelectorAll('canvas')];
      if (!sky.getContext('2d')) return;
      const land = { px, horizon: h * 0.9 };
      paintSky(sky, w, h, SKY.morning, { ...land, at: [w * 0.86, h * 0.13], r: small ? 20 : 34, clouds: [] });
      paintRidges(hills, w, h, SKY.morning, land);
      clouds.forEach((cloud, i) => {
        const { x, y, wide, seed, s } = CLOUDS[i];
        paintCloud(cloud, wide, seed, SKY.morning, px);
        const across = cloud.width * px, starts = w * x + across;
        Object.assign(cloud.style, { top: `${Math.round((h * y) / px) * px}px`, width: `${across}px`, height: `${cloud.height * px}px`, animationDuration: `${s}s`, animationDelay: `${((-starts / (w + across)) * s).toFixed(2)}s` } satisfies CSSProperties);
        cloud.style.setProperty('--at', `${Math.round(w * x)}px`); // where it stands if nothing may move
      });
    };
    paint();
    prepare(isPhone(window.innerWidth));
    ahead(FIRST(isPhone(window.innerWidth)));
    window.addEventListener('resize', paint);
    return () => window.removeEventListener('resize', paint);
  }, []);
  useEffect(() => { // the door itself comes first
    const timer = setTimeout(() => ahead([...Object.values(COMPANY).flatMap(([a, b]) => [a, b]), ...[you, foe].flatMap((deck) => (words.decks as Record<string, string[]>)[deck] ?? [])].map(picture)), 600);
    return () => clearTimeout(timer);
  }, [you, foe]);
  return <div ref={own} className="mc-door"><canvas /><canvas className="mc-hills" />{CLOUDS.map(({ seed }) => <canvas key={seed} className="mc-cloud" />)}</div>;
}

const LANDS_MS = 250;
/** A deck, as whoever leads it. Where another one is chosen it comes forward, as it comes down onto the land, and its company behind it. */
export function DeckFace({ deck: { id } }: { deck: Deck }) {
  const own = useRef<HTMLSpanElement>(null), was = useRef(id), [far, near, heard] = COMPANY[id] ?? [];
  useLayoutEffect(() => {
    if (was.current === id) return;
    was.current = id;
    say('land', { after: LANDS_MS / 1000, gain: 1 });
    if (heard) say(heard.voice, { ...heard, after: LANDS_MS / 1000 + 0.06 });
    if (still()) return;
    const all = [...own.current!.querySelectorAll<HTMLElement>('.mc-picture')], leads = all.pop();
    leads?.animate?.([
      { transform: 'translateY(-26%) scale(.74)', opacity: 0, easing: 'ease-in' }, { opacity: 1, offset: 0.2, easing: 'ease-in' }, { transform: 'none', offset: LANDS_MS / 430 },
      { transform: 'scale(1.07, .91)', offset: (LANDS_MS + 60) / 430, easing: 'ease-out' }, { transform: 'none' },
    ], { duration: 430 });
    all.forEach((one, i) => one.animate?.([{ transform: 'translateY(34%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: 170 + i * 90, easing: 'cubic-bezier(.2, .8, .3, 1.15)', fill: 'backwards' }));
  }, [id, heard]);
  return <span ref={own} className="mc-deck" data-deck={id}>{[far, near].map((of) => of && <Picture key={of} of={of} className="mc-company" />)}<Picture of={`figure ${id}`} /></span>;
}
