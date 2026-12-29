/** A door that is broken: cracks run out from where it was struck, what is in the middle falls inwards in pieces, and a jagged edge stays, for the door still
 *  stands there afterwards (a film, 2026-12-29: it slid open whole, like one that somebody had the key to). All of it hangs on `--gives` of the scene. */
import type { CSSProperties } from 'react';
import { Painting } from '../../kit';
import { focusOf } from './Face';
import type { Card } from './types';

/** Where it is struck, and the edge of the hole round it, in hundredths of the doorway. It goes down to the floor: they walk through it. */
const HIT = [50, 47] as const;
const EDGE = [[50, 7], [62, 14], [71, 9], [81, 22], [76, 35], [88, 47], [79, 61], [87, 76], [82, 100], [62, 100], [41, 100], [17, 100], [13, 79], [22, 63], [11, 48], [23, 34], [18, 20], [31, 10], [40, 16]] as const;
const at = (points: readonly (readonly [number, number])[]) => points.map(([x, y]) => `${x}% ${y}%`).join(', ');
const RIM = `polygon(evenodd, 0 0, 100% 0, 100% 100%, 0 100%, 0 0, ${at([...EDGE, EDGE[0]])}, 0 0)`;
/** Each piece: its shape, the way it flies from the blow, how far it turns, and when: the nearest to the blow first. */
const PIECES = EDGE.map((from, i) => {
  const to = EDGE[(i + 1) % EDGE.length], x = (HIT[0] + from[0] + to[0]) / 3, y = (HIT[1] + from[1] + to[1]) / 3, dx = x - HIT[0], dy = y - HIT[1];
  return {
    clip: `polygon(${at([HIT, from, to])})`, origin: `${x}% ${y}%`,
    style: { '--dx': `${(dx * 1.5).toFixed(1)}%`, '--dy': `${(dy * 0.7 + 34).toFixed(1)}%`, '--rx': `${((i * 67) % 150) - 60}deg`, '--ry': `${((i * 101) % 170) - 85}deg`, '--late': i % 4 } as CSSProperties,
  };
});
/** From the blow to the edge, bent once on the way. */
const CRACKS = EDGE.map(([x, y], i) => `M${HIT[0]} ${HIT[1]}L${(HIT[0] + (x - HIT[0]) * 0.55 + (i % 2 ? 2.6 : -2.6)).toFixed(1)} ${(HIT[1] + (y - HIT[1]) * 0.5 + (i % 3 ? 2 : -2)).toFixed(1)} ${x} ${y}`);

export function Shatter({ door }: { door: Card }) {
  const painted = <Painting art={door.art} width={700} focus={focusOf(door)} />;
  return (
    <div className="scp-shatter" aria-hidden>
      <div className="scp-rim" style={{ clipPath: RIM }}>{painted}</div>
      {PIECES.map((p, i) => <div key={i} className="scp-shard" style={{ clipPath: p.clip, transformOrigin: p.origin, ...p.style }}>{painted}</div>)}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">{CRACKS.map((d, i) => <path key={i} d={d} pathLength={1} style={{ '--i': i % 5 } as CSSProperties} />)}</svg>
    </div>
  );
}
