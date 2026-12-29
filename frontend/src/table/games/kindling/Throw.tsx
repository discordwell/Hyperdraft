/** What flies through the room beside the strikes (`Strike.tsx`): a light on its way to its cup, scraps of paper, sparks, dust. */
import type { CSSProperties } from 'react';
import { Burst, COLOURS, LightSign } from './signs';
import type { Light as Lit } from './types';

export interface Point {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const px = (n: number) => `${n.toFixed(1)}px`;
/** Not random: the same blow looks the same for both who watch it. */
export const jitter = (i: number, k: number) => {
  const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return s - Math.floor(s) - 0.5;
};

/** From the start of an attack to where it lands, in ms: as long as the beat that tells of it, so that the wound is seen as the blow arrives. */
export const landing = (beatMs: number) => Math.min(560, Math.max(240, beatMs));
export function Light({ of, from, to, i, unit, delay, goes = false }: { of: Lit; from: { x: number; y: number }; to: { x: number; y: number }; i: number; unit: number; delay: number; goes?: boolean }) {
  return (
    <span className="kin-flying-light" data-goes={goes ? '' : undefined} style={{ '--x0': px(from.x), '--y0': px(from.y), '--x1': px(to.x), '--y1': px(to.y), '--s': px(46 * unit), '--l': COLOURS[of], animationDelay: `${delay + i * 80}ms` } as CSSProperties}>
      <LightSign of={of} />
    </span>
  );
}

/** What a charm does goes there as light, and is there when it is done. */
export function Comet({ from, to, size, colour, ms, delay }: { from: { x: number; y: number }; to: { x: number; y: number }; size: number; colour: string; ms: number; delay: number }) {
  const [x, y] = [to.x - from.x, to.y - from.y];
  return (
    <span className="kin-comet" style={{ left: px(from.x), top: px(from.y), '--dx': px(x), '--dy': px(y), '--s': px(size), '--l': colour, animationDuration: `${ms}ms`, animationDelay: `${delay}ms` } as CSSProperties}>
      <i style={{ rotate: `${(Math.atan2(y, x) * 180) / Math.PI}deg` }} />
    </span>
  );
}

/** Sharp and white where a blow lands: larger the harder it is. */
export function Crack({ x, y, size, turn, colour }: { x: number; y: number; size: number; turn: number; colour: string }) {
  return (
    <span className="kin-crack" style={{ left: px(x), top: px(y), '--s': px(size), rotate: `${turn}deg`, color: colour } as CSSProperties}>
      <svg viewBox="0 0 100 100"><path d={RAYS} fill="currentColor" /><path d={RAYS} fill="#fffef4" transform="translate(50 50) scale(.72) translate(-50 -50)" /></svg>
    </span>
  );
}
const RAYS = `${Array.from({ length: 18 }, (_, i) => {
  const r = i % 2 ? 12 + (i % 3) * 2 : [50, 34, 46, 30, 50, 38, 44, 31, 48][i >> 1];
  const a = (i / 18) * Math.PI * 2;
  return `${i ? 'L' : 'M'}${(50 + r * Math.cos(a)).toFixed(1)} ${(50 + r * Math.sin(a)).toFixed(1)}`;
}).join('')}Z`;

/** What a blow took, on the star that was held against it while it was aimed. It is there for `ms` and then it is gone, before what comes next. */
export function Wound({ n, x, y, size, ms, after = 0 }: { n: number; x: number; y: number; size: number; ms: number; after?: number }) {
  return (
    <span className="kin-wound" style={{ left: px(x), top: px(y), '--s': px(size), animationDuration: `${ms.toFixed(0)}ms`, animationDelay: `${after}ms` } as CSSProperties}>
      <Burst /><b>{n}</b>
    </span>
  );
}

const TORN = ['8% 0, 100% 22%, 78% 100%, 0 70%', '0 12%, 62% 0, 100% 64%, 34% 100%', '20% 0, 100% 40%, 60% 100%, 0 84%, 10% 40%'];
/** Bits of paper torn off, away from the blow, up and down again onto the cloth. */
export function Scraps({ x, y, floor, d, n, reach, size, colours, delay = 0 }: { x: number; y: number; floor: number; d: number; n: number; reach: number; size: number; colours: readonly string[]; delay?: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const far = reach * (0.35 + 0.65 * (jitter(i, 11) + 0.5)) * (i % 5 === 4 ? -0.5 : 1);
        const up = reach * (0.25 + 0.75 * (jitter(i, 12) + 0.5));
        return <i key={i} className="kin-scrap" style={{
          left: px(x), top: px(y), '--x': px(d * far), '--up': px(-up), '--down': px(Math.max(0, floor - y) + jitter(i, 13) * size), '--s': px(size * (0.6 + (jitter(i, 14) + 0.5) * 0.8)), '--r': `${(jitter(i, 15) * 1100).toFixed(0)}deg`,
          background: colours[i % colours.length], clipPath: `polygon(${TORN[i % TORN.length]})`, animationDuration: `${(560 + (jitter(i, 16) + 0.5) * 320).toFixed(0)}ms`, animationDelay: `${delay.toFixed(0)}ms`,
        } as CSSProperties} />;
      })}
    </>
  );
}

/** Sparks that rise: from what burns, grows or is healed. */
export function Sparks({ x, y, w, h, n, size, colours, delay = 0, over = 260 }: { x: number; y: number; w: number; h: number; n: number; size: number; colours: readonly string[]; delay?: number; over?: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <i key={i} className="kin-spark" style={{
          left: px(x + jitter(i, 21) * w), top: px(y + jitter(i, 22) * h * 0.3), '--x': px(jitter(i, 23) * w * 0.5), '--y': px(-h * (0.45 + (jitter(i, 24) + 0.5) * 0.7)), '--s': px(size * (0.55 + (jitter(i, 25) + 0.5) * 0.9)),
          '--l': colours[i % colours.length], animationDelay: `${(delay + (i / n) * over).toFixed(0)}ms`,
        } as CSSProperties} />
      ))}
    </>
  );
}

/** What comes down on the cloth drives the dust out to both sides. */
export function Dust({ x, y, w, delay }: { x: number; y: number; w: number; delay: number }) {
  return <>{[-1, 1, -0.55, 0.55, -0.8, 0.8].map((d, i) => <i key={i} className="kin-dust" style={{ left: px(x + d * w * 0.3), top: px(y), '--x': px(d * w * 0.62), '--y': px(-w * (0.03 + (i % 3) * 0.05)), '--s': px(w * (i > 1 ? 0.26 : 0.4)), animationDelay: `${delay}ms` } as CSSProperties} />)}</>;
}
