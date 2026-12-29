/** What flies through the room: what an attack throws, a light on its way to its cup, scraps of paper, sparks, dust. */
import type { CSSProperties } from 'react';
import type { Thrown } from './blows';
import { Burst, COLOURS, LightSign } from './signs';
import { Shape } from './sprites';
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
const RAINBOW = Object.values(COLOURS);

/** From the start of an attack to where it lands, in ms: as long as the beat that tells of it, so that the wound is seen as the blow arrives. */
export const landing = (beatMs: number) => Math.min(560, Math.max(240, beatMs));
const LARGE = 1.45; // what is thrown, against the size it is written with

/** One thing thrown: `n` paper shapes, each with its way, its turn and its moment. */
export function Throw({ t, from, to, unit, d, lands }: { t: Thrown; from: Point; to: Point; unit: number; d: number; lands: number; f?: number }) {
  const n = t.n ?? 1;
  const size = (t.size ?? 60) * unit * (t.act === 'at' || t.act === 'close' || t.act === 'sweep' || t.act === 'wash' ? 1.15 : t.act === 'beam' ? 1 : LARGE);
  const spread = (t.spread ?? 60) * unit;
  const arc = (t.arc ?? 30) * unit;
  if (t.act === 'beam') {
    return <>{Array.from({ length: n }, (_, i) => <Bolt key={i} from={from} to={{ ...to, x: to.x + jitter(i, 5) * to.w * 0.4, y: to.y + jitter(i, 6) * to.h * 0.5 }} w={size} i={i} delay={lands - 90 + i * 70} colour={t.colour ?? '#fff'} />)}</>;
  }
  return (
    <>
      {Array.from({ length: t.act === 'close' ? 2 : n }, (_, i) => {
        const a = jitter(i, 1) * spread;
        const b = jitter(i, 2) * spread * 0.8;
        const s = size * (n > 1 ? 1 + jitter(i, 3) * 0.5 : 1);
        const colour = t.colour || RAINBOW[i % RAINBOW.length];
        const turn = jitter(i, 4) * 200;
        let start = { x: from.x, y: from.y };
        let end = { x: to.x + a - d * to.w * 0.22, y: to.y + b }; // where it meets them, on their near side
        // The first of many arrives with the blow, the last a little after it.
        let ms = Math.max(200, lands * 0.62);
        let delay = lands - ms + (i / n) * 130;
        let bend = arc * (0.7 + jitter(i, 7));
        let r0 = turn;
        let r1 = turn + 160 * d;
        if (t.sprite === 'thorn' || t.sprite === 'needle') {
          r0 = r1 = (Math.atan2(end.y - start.y, end.x - start.x) * 180) / Math.PI;
          if (t.act === 'rise') r0 = r1 = -90 + jitter(i, 4) * 40;
        }
        if (t.sprite === 'puff' || t.sprite === 'note' || t.sprite === 'zz' || t.sprite === 'web') { r0 = 0; r1 = jitter(i, 4) * 40; }
        if (t.act === 'fall') { start = { x: end.x - d * spread * 0.12, y: to.y - to.h * 1.3 - Math.abs(b) }; ms = lands * 0.6; bend = 0; delay = lands * 0.3 + (i / n) * 260; if (t.sprite === 'drop' || t.sprite === 'sun') r0 = r1 = 0; }
        if (t.act === 'rise') { end = { x: to.x + a, y: to.y + to.h * 0.1 + b * 0.4 }; start = { x: to.x + a * 0.8, y: to.y + to.h * 0.75 }; bend = 0; delay = lands * 0.45 + (i / n) * 180; if (t.sprite === 'ember' || t.sprite === 'root') { r0 = 0; r1 = jitter(i, 4) * 24; } }
        if (t.act === 'back') { start = { x: to.x + a * 0.4, y: to.y + b * 0.4 }; end = { x: from.x, y: from.y }; delay = lands - 40 + i * 34; if (t.sprite === 'drop') r1 = r0 = 0; }
        if (t.act === 'burst') {
          const w = (i / n) * Math.PI * 2 + jitter(i, 4);
          const far = t.sprite === 'ring' ? 0 : to.h * 0.55 + 40 * unit;
          start = { x: to.x, y: to.y };
          end = { x: to.x + Math.cos(w) * far, y: to.y + Math.sin(w) * far };
          delay = lands - 20 + (t.sprite === 'ring' ? i * 90 : 0);
          bend = 0;
        }
        if (t.act === 'wash') { start = { x: from.x + (to.x - from.x) * 0.3, y: to.y + b * 0.5 + (t.sprite === 'wave' ? 30 * unit : 0) }; end = { x: to.x + (to.x - from.x) * 0.4, y: to.y + b * 0.5 }; ms = lands * 1.3; bend = 0; r0 = r1 = 0; delay = lands * 0.35 + i * 22; }
        if (t.act === 'at' || t.act === 'close' || t.act === 'sweep') { start = end = { x: to.x, y: to.y + (n > 1 ? jitter(i, 3) * 30 * unit : 0) }; delay = lands - 70 + (t.act === 'close' ? 0 : i * 110); ms = 260; if (t.shut && i) end = { ...end, x: end.x + s * 0.05 }; } // tooth beside tooth
        const style = {
          '--x0': px(start.x), '--y0': px(start.y), '--x1': px(end.x), '--y1': px(end.y), '--xm': px((start.x + end.x) / 2), '--ym': px((start.y + end.y) / 2 - bend),
          '--r0': `${r0.toFixed(0)}deg`, '--r1': `${r1.toFixed(0)}deg`, '--s': px(s), '--d': d, ...(t.shut && { '--shut': t.shut }), '--flip': (t.act === 'at' && i % 2 ? -1 : 1) * d,
          animationDelay: `${delay.toFixed(0)}ms`, animationDuration: `${ms}ms`,
        } as CSSProperties;
        return <span key={i} className="kin-thrown" data-act={t.act} data-half={t.act === 'close' ? i : undefined} style={style}><Shape of={t.sprite} colour={colour} /></span>;
      })}
    </>
  );
}

function Bolt({ from, to, w, i, delay, colour }: { from: Point; to: Point; w: number; i: number; delay: number; colour: string }) {
  const n = 7;
  const nx = -(to.y - from.y);
  const ny = to.x - from.x;
  const points = Array.from({ length: n + 1 }, (_, k) => {
    const s = k / n;
    const off = k === 0 || k === n ? 0 : jitter(k, i + 20) * 0.26;
    return `${(from.x + (to.x - from.x) * s + nx * off).toFixed(1)} ${(from.y + (to.y - from.y) * s + ny * off).toFixed(1)}`;
  });
  const d = `M${points.join('L')}`;
  return (
    <svg className="kin-bolt" style={{ animationDelay: `${delay.toFixed(0)}ms` }} aria-hidden>
      <path d={d} pathLength={1} stroke={colour} strokeWidth={w} /><path d={d} pathLength={1} stroke="#fffdf0" strokeWidth={w * 0.4} />
    </svg>
  );
}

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
