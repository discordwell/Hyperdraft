/** What comes off the loom, laid on the page. */
import { createContext, useContext, useLayoutEffect, useMemo, useRef, type CSSProperties } from 'react';
import { bake, useBaked, type Job } from './cloth/bake';
import type { Who } from '../../types';
import { FIELD, LAND, type Dye } from './cloth/dye';
import { BEAST, treeBox, type Beast } from './cloth/ground';
import { ribs } from './cloth/weave';
import type { Layout } from './layout';

/** Woven pixels in a unit. */
export const Grain = createContext(2);
export const useGrain = () => useContext(Grain);

/** `n` units, for a style. */
export const u = (n: number): string => `calc(var(--u) * ${Math.round(n * 100) / 100})`;

/** `solid`: nothing shows through it, and the browser leaves out what lies beneath. `dim`: paler and darker, as what is tapped; painted once, for the same reason as `Lights`. */
export function Sheet({ of, className = '', style, solid = false, dim = false }: { of: ImageBitmap | undefined; className?: string; style?: CSSProperties; solid?: boolean; dim?: boolean }) {
  const own = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const sheet = own.current;
    if (!sheet || !of || !of.width) return;
    sheet.width = of.width;
    sheet.height = of.height;
    const c = sheet.getContext('2d', { alpha: !solid });
    c?.drawImage(of, 0, 0);
    if (!c || !dim) return;
    for (const [how, colour] of [['saturation', 'rgb(128 128 128 / .5)'], ['source-over', 'rgb(0 0 0 / .17)']] as const) {
      c.globalCompositeOperation = how;
      c.fillStyle = colour;
      c.fillRect(0, 0, of.width, of.height);
    }
    c.globalCompositeOperation = 'destination-in'; // only it, and not the air round it
    c.drawImage(of, 0, 0);
  }, [of, solid, dim]);
  return <canvas ref={own} className={className} style={style} aria-hidden />;
}

/** How far a light reaches past what it lies behind, in units. */
const REACH = 28;
/** The lights that can lie behind a creature: how wide, in units, and in which colour, the widest first. */
const LIGHTS = {
  use: [[5, '#ffdf8daa'], [4, '#ffdf8daa'], [1.5, '#ffeeb8'], [1.5, '#ffeeb8']],
  spot: [[6.5, '#ff9a7a'], [5, '#ff9a7a'], [1.5, '#fff'], [1.5, '#fff']],
  aimed: [[3, '#dcb25c'], [10, '#ffcf6d'], [10, '#ffcf6d'], [2, '#fff'], [2, '#fff']],
} as const;

/** The light behind a woven thing that can act, be aimed at or is aimed at, painted once. As a `filter` it was reckoned anew for
 *  every picture in which anything moved, and one creature took half of the time each picture had. */
export const Lights = ({ of, style }: { of: ImageBitmap; style: CSSProperties }) => <span className="ty-lights" style={style}>{(Object.keys(LIGHTS) as (keyof typeof LIGHTS)[]).map((kind) => <Light key={kind} of={of} kind={kind} />)}</span>;

function Light({ of, kind }: { of: ImageBitmap; kind: keyof typeof LIGHTS }) {
  const own = useRef<HTMLCanvasElement>(null), k = useGrain(), wide = of.width / k, tall = of.height / k, w = Math.round(wide) + REACH * 2, h = Math.round(tall) + REACH * 2;
  useLayoutEffect(() => {
    const sheet = own.current;
    if (!sheet) return;
    sheet.width = w;
    sheet.height = h;
    const c = sheet.getContext('2d');
    if (!c) return;
    c.shadowOffsetX = w * 2; // only the shadow falls on the sheet
    for (const [far, colour] of LIGHTS[kind]) {
      c.shadowBlur = far * 2;
      c.shadowColor = colour;
      c.drawImage(of, REACH - w * 2, REACH, wide, tall);
    }
  }, [of, kind, w, h, wide, tall]);
  const share = (n: number, whole: number) => `${((n / whole) * 100).toFixed(2)}%`;
  return <canvas ref={own} data-for={kind} style={{ left: share(-REACH, wide), top: share(-REACH, tall), width: share(w, wide), height: share(h, tall) }} aria-hidden />;
}

function Woven({ job, className, style }: { job: Job; className?: string; style?: CSSProperties }) {
  const got = useBaked(job);
  return <Sheet of={got?.on} solid={job.what === 'ground'} className={`ty-sheet ${className ?? ''}`} style={{ ...style, opacity: got ? 1 : 0 }} />;
}

/** The cloth of a match: the door weaves it ahead. */
export function groundOf(l: Layout, dyes: Record<Who, Dye[]>): Job {
  const { W, H, phone } = l, k = Math.round(l.u * Math.min(2, typeof devicePixelRatio === 'number' ? devicePixelRatio : 1) * 100) / 100;
  return {
    what: 'ground',
    plan: {
      w: Math.round(W), h: Math.round(H), k, scale: phone ? 0.62 : 1, theirs: l.hem.foe, mine: l.hem.you, dyes, border: phone ? 5 : 11,
      beasts: [], // they stir, and are sheets of their own (`Beasts`)
    },
  };
}

const beastsOf = ({ phone, hem, W }: Layout): Beast[] => {
  const mid = (hem.foe.y + hem.foe.hang + hem.you.y + hem.you.hang) / 2;
  return phone ? [{ what: 'rabbit', x: 40, y: mid + 26, s: 0.5, flip: 1, dye: '#efe2c6' }, { what: 'rabbit', x: 350, y: mid + 20, s: 0.5, flip: -1, dye: '#c9a27a' }] : [
    { what: 'rabbit', x: 96, y: 398, s: 1, flip: 1, dye: '#efe2c6' }, { what: 'rabbit', x: W - 92, y: 402, s: 1, flip: -1, dye: '#c9a27a' },
    { what: 'bird', x: 214, y: 391, s: 0.84, flip: 1, dye: '#8fb4bd' }, { what: 'bird', x: W - 216, y: 385, s: 0.84, flip: -1, dye: '#e6c063' },
  ];
};
/** Rabbits and birds in the field between the two countries. */
export function Beasts({ l }: { l: Layout }) {
  const k = useGrain();
  return <>{beastsOf(l).map((beast, i) => <Woven key={i} job={{ what: 'beast', beast, k }} className={`ty-beast ty-${beast.what}`} style={{ left: u(beast.x - BEAST.x * beast.s), top: u(beast.y - BEAST.y * beast.s), width: u(BEAST.w * beast.s), height: u(BEAST.h * beast.s), '--flip': beast.flip } as CSSProperties} />)}</>;
}

/** The countries as they are dyed, plain until the flowers are in. `awaited`: the page is not turned to it before (the frame reads `data-arriving`). */
export function Ground({ l, dyes, awaited = false }: { l: Layout; dyes: Record<Who, Dye[]>; awaited?: boolean }) {
  const of = (who: Who) => LAND[dyes[who][0]].ground, { foe, you } = l.hem, a = `${(((foe.y + foe.hang * 0.6) / l.H) * 100).toFixed(1)}%`, b = `${(((you.y + you.hang * 0.6) / l.H) * 100).toFixed(1)}%`;
  const job = groundOf(l, dyes), here = useBaked(job) !== undefined;
  return (
    <>
      <div className="ty-ground" data-arriving={awaited && !here ? '' : undefined} style={{ background: `linear-gradient(${of('foe')} ${a}, ${FIELD.ground} ${a} ${b}, ${of('you')} ${b})` }} />
      <Woven job={job} className="ty-ground" />
    </>
  );
}

const treeOf = (h: number, dyes: Dye[], k: number, seed: number): Job => ({ what: 'tree', h, dyes, k, seed });
/** The tree `Tree` draws, woven before it is asked for. */
export const plant = (h: number, dyes: Dye[], seed: number): Promise<unknown> => bake(treeOf(h, dyes, 2, seed));

export function Tree({ x, y, h, dyes, seed }: { x: number; y: number; h: number; dyes: Dye[]; seed: number }) {
  const k = useGrain(), { w, up, foot } = treeBox(h);
  return <Woven job={treeOf(h, dyes, k, seed)} className={`ty-tree ${dyes[0] === 'B' ? 'ty-dark' : ''}`} style={{ left: u(x - w / 2), top: u(y - up), width: u(w), height: u(up + foot) }} />;
}

/** The end: the loser's half comes off the loom, from its edge to its hem, and the bare warp is left. */
export function Bare({ l, who }: { l: Layout; who: Who }) {
  const { y, hang } = l.hem[who], top = who === 'foe' ? 0 : y + hang, n = l.phone ? 60 : 150;
  const loose = useMemo(() => Array.from({ length: n }, (_, i) => {
    const end = `${(100 - 13 * Math.abs(Math.sin(i * 12.9) * 43758.5 % 1)).toFixed(1)}%`;
    return `${((i / n) * 100).toFixed(2)}% ${end}, ${(((i + 1) / n) * 100).toFixed(2)}% ${end}`;
  }).join(', '), [n]);
  return <div className="ty-bare" data-who={who} style={{ top: u(top), height: u(who === 'foe' ? y + hang : l.H - top) }}><i style={{ clipPath: `polygon(0 0, ${loose}, 100% 0)` }} /></div>;
}

/** The ribs of the warp over everything that is woven. */
export function Ribs() {
  const tile = useMemo(() => {
    try {
      return `url(${ribs(document.createElement('canvas'), 2).toDataURL()})`;
    } catch {
      return 'none'; // no canvas to draw on
    }
  }, []);
  return <div className="ty-ribs" style={{ backgroundImage: tile }} />;
}
