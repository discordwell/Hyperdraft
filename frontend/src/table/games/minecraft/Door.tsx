/**
 * The door is the land the match is played on (2026-12-24), lying where it lies then, in a light that goes slowly round. Whoever leads the
 * two decks stands at its edge, large; the leaders one can choose stand on their side's own squares; what is written is written on boards
 * on the stone in front. `door.css` lays it out, `leaves.ts` takes it into the match.
 */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import type { Cue } from '../../audio/types';
import { still } from '../../kit/motion';
import type { Deck } from '../../types';
import { ahead, drawn, landOf, landStands, paintingOf, picture } from './art';
import { BUILT, builder, builtOf } from './blocks';
import { STUFFS } from './board';
import farDesk from './land-far.webp';
import farPhone from './land-far-phone.webp';
import farWide from './land-far-wide.webp';
import { arrived, leaves, leftBehind } from './leaves';
import { LIGHTS, goesRound, useLight, useLights, type Light } from './light';
import type { Kind } from './scene/land.js';
import { isPhone, kindHere } from './scene/places';
import { SKY, paintCloud, paintSky } from './scene/sky.js';
import { prepare } from './scene/stage';
import words from './words.json';
import './door.css';

/** How whoever leads a deck is heard in the land. */
const HEARD: Record<string, Omit<Cue, 'after'>> = {
  builder: { voice: 'slam', gain: -5 }, miner: { voice: 'roar', gain: -6, pitch: 5 }, raider: { voice: 'rise', gain: -1 }, compleated: { voice: 'rise', gain: 1 }, horrors: { voice: 'rise', gain: -1 },
};

/** What the first moment of a match shows, whatever is dealt: the land, what you own and can craft, and the two first pages. */
const FIRST = (kind: Kind) => [
  landOf(kind),
  ...[...STUFFS.map((s) => `stuff ${s}`), 'Torch', 'Wall', 'Iron Sword', 'Bed', 'figure miner', 'figure raider foe', 'Zombie', 'Creeper'].map(picture),
];

/** A picture of whoever leads a deck, as they stand on that side in that light. */
const leader = (deck: string, yours: boolean, light: Light, size: '' | '-large' = '-large') => `/minecraft/door/${deck}${yours ? '' : '-foe'}-${light}${size}.webp`;

/** Where the clouds are when the door opens, in parts of the window; how wide, and in how many seconds the wind takes them across it. The near ones are faster. */
const CLOUDS = [{ x: 0.03, y: 0.06, wide: 230, seed: 2, s: 190 }, { x: 0.74, y: 0.1, wide: 280, seed: 5, s: 140 }, { x: 0.3, y: 0.015, wide: 200, seed: 1, s: 230 }] as const;
/** Where the sun of the day and of the evening stands, and the moon, in parts of the window. */
const STANDS: Record<'desk' | 'phone', Record<Light, readonly [number, number]>> = {
  desk: { day: [0.775, 0.085], dusk: [0.8, 0.15], night: [0.235, 0.12] }, phone: { day: [0.86, 0.183], dusk: [0.8, 0.2], night: [0.14, 0.18] },
};
/** Who looks out of the dark, in parts of the painting of the land, and whose eyes they are. The first two come with the dusk. */
const EYES = {
  desk: [[83.8, 59.2, 'red'], [21.6, 17.6, 'red'], [67.3, 61.6, 'violet'], [51.7, 61.6, 'red'], [73.4, 16.4, 'violet'], [87.6, 17.6, 'red']],
  phone: [[74.2, 14.2, 'red'], [77.6, 50.4, 'red'], [64.4, 12.9, 'violet'], [49.2, 24.4, 'red']],
} as const;

/** The name of the game in blocks, as the words on the last page: whole squares, eight to a block. */
function paintName(canvas: HTMLCanvasElement, name: string) {
  const built = builtOf(name, false), g = canvas.getContext('2d'), w = window.innerWidth, sharp = Math.min(3, window.devicePixelRatio || 1), phone = isPhone(w);
  if (!built || !g) return;
  const room = phone ? Math.min(w - 32, 420) : 7.6 * Math.min(w / 15.25, (window.innerHeight - 40) / 8.25), step = sharp < 2 && phone ? 1 : 4;
  const b = Math.max(step, Math.floor((room / built.wide) * sharp / step) * step);
  [canvas.width, canvas.height] = [built.wide * b + b / 4, Math.round(built.high * b + (b * 5) / 8)];
  Object.assign(canvas.style, { width: `${canvas.width / sharp}px`, height: `${canvas.height / sharp}px` });
  builder(built, 'none', b, false, [])?.(g, BUILT);
}

/** One thing in every light there is, the later over the earlier. */
function Lit({ of, className, onLoad }: { of: (light: Light) => string; className: string; onLoad?: () => void }) {
  const light = useLight(), lights = useLights();
  return <span className={`mc-lit ${className}`} data-light={light}>{lights.map((l) => <img key={l} data-of={l} {...drawn(of(l))} onLoad={onLoad} alt="" draggable={false} />)}</span>;
}

/** Behind the door: the sky, the land and who looks out of it. On a slow line the land stands there in large blocks (they are in the code) until its picture has come. While a deck is being chosen, what a match shows first is fetched. */
export function Land({ you, foe, going = false }: { you: string; foe: string; going?: boolean }) {
  const own = useRef<HTMLDivElement>(null), light = useLight(), lights = useLights(), kind = kindHere(), phone = kind === 'phone', [near, setNear] = useState(false);
  const comes = () => { landStands(); setNear(true); };
  useEffect(goesRound, []);
  useEffect(() => {
    const paint = () => {
      const { innerWidth: w, innerHeight: h } = window, small = isPhone(w), px = small ? 3 : 4, all = (of: string) => own.current!.querySelectorAll<HTMLCanvasElement>(of);
      all('.mc-door-sky > canvas').forEach((sky) => {
        const of = sky.dataset.of as Light, [x, y] = STANDS[small ? 'phone' : 'desk'][of];
        if (sky.getContext('2d')) paintSky(sky, w, h, SKY[of], { px, horizon: h * (small ? 0.24 : 0.33), at: [w * x, h * y], r: small ? 13 : 30, far: small ? 0.6 : 1, clouds: [] });
      });
      if (lights.length > 1) return; // the rest stands since the day
      all('.mc-cloud').forEach((cloud, i) => {
        const { x, y, wide, seed, s } = CLOUDS[i];
        if (!cloud.getContext('2d')) return;
        paintCloud(cloud, small ? wide * 0.6 : wide, seed, SKY.morning, px);
        const across = cloud.width * px, starts = w * x + across;
        Object.assign(cloud.style, { top: `${Math.round((h * y) / px) * px}px`, width: `${across}px`, height: `${cloud.height * px}px`, animationDuration: `${s}s`, animationDelay: `${((-starts / (w + across)) * s).toFixed(2)}s` } satisfies CSSProperties);
        cloud.style.setProperty('--at', `${Math.round(w * x)}px`); // where it stands if nothing may move
      });
      all('.mc-door-name').forEach((name) => paintName(name, 'Minecraft'));
    };
    paint();
    window.addEventListener('resize', paint);
    return () => window.removeEventListener('resize', paint);
  }, [lights]);
  useEffect(() => prepare(kindHere()), []);
  useEffect(() => { // the door itself comes first, then what a match begins with, then who else could be chosen
    let on = true;
    const own = [...document.querySelectorAll<HTMLImageElement>('.t-door img')].map((image) => image.decode?.().catch(() => {}));
    void Promise.all(own).then(() => on && ahead([
      ...FIRST(kindHere()),
      ...Object.keys(HEARD).flatMap((deck) => [leader(deck, true, light), leader(deck, false, light)]),
      ...[you, foe].flatMap((deck) => (words.decks as Record<string, string[]>)[deck] ?? []).map(picture),
    ]));
    return () => { on = false; };
  }, [you, foe, light]);
  const went = useRef(false);
  useEffect(() => {
    if (going) leaves(own.current!.closest<HTMLElement>('.t-table')!);
    else if (went.current && document.querySelector('.t-door [role=alert]')) arrived(); // the match did not come, and the door says so
    else if (went.current) leftBehind();
    went.current = going;
  }, [going]);
  useEffect(() => leftBehind, []); // the page turns while they still go
  return (
    <div ref={own} className="mc-door" data-light={light} data-wide={kind === 'wide' ? '' : undefined}>
      <span className="mc-lit mc-door-sky" data-light={light}>{lights.map((l) => <canvas key={l} data-of={l} />)}</span>
      {CLOUDS.map(({ seed }) => <canvas key={seed} className="mc-cloud" />)}
      <div className="mc-door-land">
        {!near && <img className="mc-door-far" src={{ desk: farDesk, wide: farWide, phone: farPhone }[kind]} alt="" draggable={false} />}
        {kind === 'desk' && <img {...drawn('/minecraft/land.webp')} onLoad={() => setNear(true)} alt="" draggable={false} />}
        <Lit of={(l) => paintingOf(kind, l)} className="mc-door-ground" onLoad={comes} />
        {EYES[phone ? 'phone' : 'desk'].map(([left, top, of], i) => <i key={i} className="mc-eyes" data-of={of} data-first={i < 2 ? '' : undefined} style={{ left: `${left}%`, top: `${top}%`, animationDelay: `${-i * 1.7}s` }} />)}
      </div>
      <canvas className="mc-door-name" />
    </div>
  );
}

const LANDS_MS = 250;
/** Whoever leads the chosen deck, large, on the land and in its light. Another one comes down onto it. */
export function Leader({ deck: { id }, yours }: { deck: Deck; yours: boolean }) {
  const own = useRef<HTMLSpanElement>(null), was = useRef(id), heard = HEARD[id];
  useLayoutEffect(() => {
    if (was.current === id) return;
    was.current = id;
    const pan = yours ? -0.3 : 0.3;
    say('land', { after: LANDS_MS / 1000, gain: 1, pan });
    if (heard) say(heard.voice, { ...heard, after: LANDS_MS / 1000 + 0.06, pan });
    if (still()) return;
    own.current!.animate?.([
      { transform: 'translateY(-26%) scale(.74)', opacity: 0, easing: 'ease-in' }, { opacity: 1, offset: 0.2, easing: 'ease-in' }, { transform: 'none', offset: LANDS_MS / 430 },
      { transform: 'scale(1.07, .91)', offset: (LANDS_MS + 60) / 430, easing: 'ease-out' }, { transform: 'none' },
    ], { duration: 430 });
  }, [id, heard, yours]);
  return <span className="mc-leader" data-deck={id}><i className="mc-shadow" /><span ref={own} className="mc-leader-on"><Lit key={id} of={(l) => leader(id, yours, l)} className="mc-leader-lit" /></span></span>;
}

/** One who can be chosen, small, in the colours of the side they stand on (`door.css`). Whoever is chosen has gone forward, and their square waits for them. */
export function Stander({ deck: { id } }: { deck: Deck }) {
  const light = useLight(), lights = useLights();
  return (
    <span className="mc-stander">
      <i className="mc-shadow" />
      <span className="mc-lit" data-light={light}>{LIGHTS.filter((l) => lights.includes(l)).map((l) => <i key={l} data-of={l} style={{ '--you': `url(${leader(id, true, l, '')})`, '--foe': `url(${leader(id, false, l, '')})` } as CSSProperties} />)}</span>
    </span>
  );
}
