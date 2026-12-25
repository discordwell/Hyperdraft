/** Painted things on the page: a sheet, a sign, a number, and a cat put together from its sheets so that it can move. */
import { createContext, memo, useContext, useLayoutEffect, useRef, type CSSProperties } from 'react';
import { still } from '../../kit/motion';
import { moves } from './act';
import { FIRST, STEPS, useBaked, type Baked, type Job } from './bake';
import { PlainCat, PlainHead } from './Plain';
import { HEADBOX, frameOf, type Face, type Mood } from './paint/cat';
import type { PoseName } from './paint/poses';
import { SIGN_BOX, type Sign } from './paint/signs';
import type { Box } from './paint/tools';

/** Pixels of the screen to one of the page, as far as it is worth painting. */
export const dense = () => Math.min(2, typeof devicePixelRatio === 'number' ? devicePixelRatio : 1);
export const pxFor = (size: number) => STEPS.find((p) => p >= size * dense() * 0.92) ?? 4;

/** So long it takes until a round has its light. */
const DUSK_MS = 1100;
type Picture = CanvasImageSource & { width: number; height: number };

/** A picture takes no touch: what it lies on does. `stirs`: it may move when its turn comes (idle.ts). `late`: how far the afternoon has gone, from 0 to 1 when the sun goes down. `awaited`: the page is not turned to it before it is painted (the frame reads `data-arriving`). The light is painted onto the picture: laid over the page it would be mixed anew with every move of a tail. A later light comes slowly: the sheet as it was fades off the new one. */
export function Sheet({ of, late, stirs, awaited, className, style }: { of: Picture | undefined; late?: number; stirs?: boolean; awaited?: boolean; className?: string; style?: CSSProperties }) {
  const own = useRef<HTMLCanvasElement>(null), shows = useRef<Picture>(), goes = useRef<HTMLCanvasElement | null>(null);
  useLayoutEffect(() => {
    const c = own.current;
    if (!c || !of) return;
    const was = late !== undefined && shows.current === of && !still() ? (c.cloneNode() as HTMLCanvasElement) : null;
    shows.current = of;
    was?.getContext('2d')?.drawImage(c, 0, 0);
    goes.current?.remove();
    c.width = of.width;
    c.height = of.height;
    const g = c.getContext('2d');
    if (!g) return;
    g.drawImage(of, 0, 0);
    if (late) {
      const light = g.createLinearGradient(c.width * 0.6, 0, c.width * 0.4, c.height);
      for (const [at, colour] of [[0, '#ffa866'], [0.55, '#d6829c'], [1, '#7a6ab8']] as const) light.addColorStop(at, colour);
      g.globalCompositeOperation = 'destination-over'; // on black, and cut out again: the light must not colour a shadow, nor what is empty
      g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = 'multiply';
      g.globalAlpha = late;
      g.fillStyle = light;
      g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = 'destination-in';
      g.globalAlpha = 1;
      g.drawImage(of, 0, 0);
    }
    if (!was) return;
    was.classList.remove('cats-came');
    delete was.dataset.mayStir;
    c.after(was);
    goes.current = was;
    const fades = moves(was, [{ opacity: 1 }, { opacity: 0 }], DUSK_MS, { easing: 'linear', fill: 'forwards' }), gone = () => was.remove();
    if (fades) fades.finished.then(gone, gone);
    else gone();
  }, [of, late]);
  return <canvas ref={own} className={className} data-may-stir={stirs && of ? '' : undefined} data-arriving={awaited && !of ? '' : undefined} style={{ pointerEvents: 'none', ...style }} aria-hidden />;
}

/** Nobody sees it yet (the door, until all who live there are painted). */
export const Unseen = createContext(false);
/** The painter was not ready when it was first wanted: then it comes in, and does not jump there. What was painted unseen is simply there. */
function useCame(there: boolean): boolean {
  const waited = useRef(!there), unseen = useContext(Unseen);
  if (unseen) waited.current = false;
  return there && waited.current;
}

const at = ([x, y, w, h]: Box, u: number): CSSProperties => ({ left: x * u, top: y * u, width: w * u, height: h * u });

/** One of the small painted things, its origin where `style` puts the element. */
export function Drawing({ name, u, n, className = '', style }: { name: Sign; u: number; n?: number; className?: string; style?: CSSProperties }) {
  const of = useBaked({ what: 'sign', name, px: pxFor(u), ...(n === undefined ? {} : { n }) })?.out.body, came = useCame(!!of);
  return <span className={`cats-at ${className}`} style={style}><Sheet of={of} className={came ? 'cats-came' : undefined} style={at(SIGN_BOX[name], u)} /></span>;
}

export function Painted({ job, rank, late, stirs, className = '', style }: { job: Job; rank?: number; late?: number; stirs?: boolean; className?: string; style?: CSSProperties }) {
  const of = useBaked(job, rank)?.out.body, came = useCame(!!of);
  return <Sheet of={of} late={late} stirs={stirs} awaited={rank === FIRST} className={came ? `${className} cats-came` : className} style={style} />;
}

export interface CatProps {
  /** The coat: the cat's key. */
  k: string;
  pose: PoseName;
  mood?: Mood;
  /** Pixels to a unit; a sitting cat is 110 units high. */
  u: number;
  flip?: boolean;
  /** It may stir, when its turn comes. */
  live?: boolean;
  /** For a while its face is another one, on the head it has. */
  face?: Face | null;
  /** Painted before the others. */
  first?: boolean;
  /** It has the faces with it that look to the left and to the right, for a style to show (`cats-glance`). */
  glances?: boolean;
  className?: string;
  style?: CSSProperties;
}

/** The picture a cat needs, to have it painted before it is wanted. */
export const catJob = (k: string, pose: PoseName, u: number, mood: Mood = 'up') => ({ what: 'cat', key: k, pose, mood, px: pxFor(u) }) as const;

type Canvas = Baked['open'] | undefined;
/** The face it makes, once that is painted; until then the one it had. */
function Made({ k, pose, face, u, plain, className = '', style }: { k: string; pose: PoseName; face: Face; u: number; plain: Canvas; className?: string; style: CSSProperties }) {
  return <Sheet of={useBaked({ what: 'face', key: k, pose, face, px: pxFor(u) })?.out.body ?? plain} className={`cats-face ${className}`} style={style} />;
}

/** A cat, its feet where `style` puts the element. */
export const Cat = memo(function Cat({ k, pose, mood = 'up', u, flip = false, live = true, face = null, first = false, glances = false, className = '', style }: CatProps) {
  const hung = useBaked(catJob(k, pose, u, mood), first ? FIRST : undefined), baked = hung?.out, came = useCame(!!baked);
  const f = hung ? frameOf(hung.job.key, hung.job.pose, hung.job.mood) : frameOf(k, pose, mood), z = u * f.size;
  const [hx, hy, turn, size] = f.head, [x, y] = f.box;
  const tail = <Sheet key="tail" of={baked?.tail} className="cats-tail" style={{ ...at(f.box, z), transformOrigin: `${(f.tail.x - x) * z}px ${(f.tail.y - y) * z}px` }} />;
  const body = <Sheet key="body" of={baked?.body} className="cats-body" style={{ ...at(f.box, z), transformOrigin: `${-x * z}px ${-y * z}px` }} />;
  return (
    <span
      className={`cats-at cats-cat ${className}`} data-may-stir={live && baked ? '' : undefined} data-still={f.tail.still ? '' : undefined} data-flip={flip ? '' : undefined} data-arriving={first && !baked ? '' : undefined}
      style={style}
    >
      {!baked && <PlainCat k={k} f={f} z={z} />}
      <span className="cats-whole" data-ready={baked ? '' : undefined} data-came={came ? '' : undefined}>
        {f.shadow && <i className="cats-shadow" style={at([f.shadow[0] - f.shadow[2], f.shadow[1] - f.shadow[3], f.shadow[2] * 2, f.shadow[3] * 2], z)} />}
        {f.tail.front ? [body, tail] : [tail, body]}
        <span className="cats-head" style={{ left: hx * z, top: hy * z, transform: `rotate(${turn}rad)` }}>
          <span className="cats-nod">
            {face ? <Made k={k} pose={pose} face={face} u={u} plain={baked?.open} style={at(HEADBOX, z * size)} /> : <Sheet of={baked?.open} className="cats-face" style={at(HEADBOX, z * size)} />}
            {glances && (['left', 'right'] as const).map((to) => <Made key={to} k={k} pose={pose} face={to} u={u} plain={baked?.open} className={`cats-glance cats-${to}`} style={at(HEADBOX, z * size)} />)}
            {f.blinks && !face && baked?.shut && <Sheet of={baked.shut} className="cats-face cats-shut" style={at(HEADBOX, z * size)} />}
          </span>
        </span>
      </span>
    </span>
  );
});

/** Only the head of a cat, `u` pixels to a unit whatever its size, its middle where `style` puts the element. */
export function Head({ k, u, face = null, className = '', style }: { k: string; u: number; face?: Face | null; className?: string; style?: CSSProperties }) {
  const baked = useBaked(catJob(k, 'sit', u))?.out;
  return (
    <span className={`cats-at ${className}`} style={style}>
      {baked ? (face ? <Made k={k} pose="sit" face={face} u={u} plain={baked.open} style={at(HEADBOX, u)} /> : <Sheet of={baked.open} className="cats-face" style={at(HEADBOX, u)} />) : <PlainHead k={k} z={u} />}
    </span>
  );
}

/** How far a cat reaches past its body (`bodyOf`) at each side: the tip of a tail, a whisker. */
const FRINGE = 14;
export const fringeOf = (k: string, pose: PoseName, u: number): number => FRINGE * u * frameOf(k, pose).size;

/** The part of the page a cat covers, from its feet: x, y, width, height. */
export function bodyOf(k: string, pose: PoseName, u: number, flip = false): Box {
  const f = frameOf(k, pose), z = u * f.size, up = pose === 'sit' ? 26 : 12;
  const x = (f.box[0] + FRINGE) * z, w = (f.box[2] - 2 * FRINGE) * z;
  return [flip ? -x - w : x, (f.box[1] - up + 8) * z, w, (-f.box[1] + up - 4) * z];
}

/** Where the collar tag of a cat hangs, in pixels from its feet; a cat that lies has it at its chest. */
export function tagAt(k: string, pose: PoseName, u: number): [number, number] {
  const f = frameOf(k, pose), z = u * f.size;
  return f.tag ? [f.tag[0] * z, f.tag[1] * z] : [f.head[0] * z, (f.head[1] + 34) * z];
}

// ---- numbers, as the brush writes them
const LINES: Record<string, [number, string]> = {
  0: [62, 'M31 13C19 13 12 31 12 50S19 87 31 87S50 69 50 50S43 13 31 13Z'],
  1: [46, 'M10 30L28 15V87M12 87H43'],
  2: [60, 'M12 31C13 18 21 13 31 13C41 13 47 20 47 28C47 44 24 62 13 86H50'],
  3: [58, 'M12 23C17 15 24 13 29 13C38 13 44 19 44 28C44 39 36 45 26 46C38 46 47 54 47 66C47 79 38 87 28 87C20 87 15 84 11 79'],
  4: [62, 'M36 14L10 63H54M39 40V88'],
  5: [59, 'M46 15H19L16 46C21 41 26 40 32 40C42 40 48 49 48 61C48 77 41 87 29 87C22 87 15 84 11 80'],
  6: [60, 'M45 17C28 20 13 45 13 66C13 80 20 88 30 88S48 80 48 67S41 47 31 47S14 55 13 66'],
  7: [56, 'M10 16H48L23 88'],
  8: [60, 'M30 48C20 43 16 36 16 28C16 19 22 13 30 13S44 19 44 28C44 36 40 43 30 48C18 53 12 60 12 69C12 81 20 88 30 88S48 81 48 69C48 60 42 53 30 48Z'],
  9: [60, 'M15 84C32 81 47 56 47 35C47 21 40 13 30 13S12 21 12 34S19 54 29 54S46 46 47 35'],
  '+': [58, 'M10 54H48M29 35V73'],
  '-': [50, 'M8 54H42'],
  '/': [40, 'M30 14L8 90'],
  '?': [52, 'M10 28C12 18 18 13 25 13C35 13 42 19 42 28C42 43 26 44 25 62M25 85V87'],
  '=': [54, 'M9 42H45M9 66H45'],
  '±': [58, 'M10 45H48M29 26V64M10 82H48'],
  '…': [66, 'M13 84V86M33 84V86M53 84V86'],
  '~': [76, 'M9 58C14 44 24 44 30 51S44 60 50 45'],
};

/** A number in the painter's own hand, as high as `size` pixels. Read aloud as text. */
export function Num({ children, size, className = '' }: { children: string | number; size: number | string; className?: string }) {
  const text = String(children).replace('−', '-');
  let x = 0;
  const glyphs = [...text].map((c, i) => {
    const [w, d] = LINES[c] ?? [24, ''];
    const g = <path key={i} d={d} transform={`translate(${x} 0)`} />;
    x += w;
    return g;
  });
  const high = typeof size === 'number' ? `${size}px` : size;
  return (
    <svg className={`cats-num ${className}`} viewBox={`0 0 ${x || 1} 100`} style={{ height: high, width: `calc(${high} * ${(x || 1) / 100})` }} role="img" aria-label={text}>
      {glyphs}
    </svg>
  );
}
