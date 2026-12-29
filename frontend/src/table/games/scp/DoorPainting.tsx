/** A door as it hangs in its doorway. Three have a front of their own, painted for that and taken apart (`scripts/scp-house/fronts.py`), and open as what they are: the bolts of a gate
 *  are shot back one after the other, the padlock of a shutter springs and drops, the lamps of an alarm begin to turn. The others hang there as their card is painted. */
import { Fragment, useEffect, type CSSProperties } from 'react';
import { say } from '../../audio';
import { Painting } from '../../kit';
import { still } from '../../kit/motion';
import { focusOf } from './Face';
import told from './fronts/fronts.json';
import { BOLTS, givesTo, SLAM_MS } from './tempo';
import type { Card } from './types';

const files = import.meta.glob<string>('./fronts/*.webp', { eager: true, query: '?url', import: 'default' }), file = (name: string) => files[`./fronts/${name}.webp`];
export type Front = 'night-desk' | 'front-desk' | 'low-alarm';
const FRONTS: Readonly<Record<string, Front>> = { 'szb-night-desk-anomaly': 'night-desk', 'site-19-intake-wing': 'front-desk', 'szb-low-alarm-anomaly': 'low-alarm' };
export const frontOf = (door: Pick<Card, 'art'> | undefined): Front | undefined => FRONTS[door?.art?.split('/').pop()?.replace(/\.\w+$/, '') ?? ''];
export const frontFiles = (front: Front): string[] => Object.entries(files).flatMap(([path, src]) => (path.startsWith(`./fronts/${front}`) ? [src] : []));

export function DoorPainting({ door }: { door: Card }) {
  const front = frontOf(door);
  return front ? <img className="t-painting" src={file(front)} alt="" draggable={false} /> : <Painting art={door.art} width={700} focus={focusOf(door)} />;
}

interface Rod { x: number[]; y: number[]; left: number[]; right: number[] }
const SEAM = 50;
const pct = (n: number) => `${n.toFixed(2)}%`;
/** The bolts on one leaf. A rod runs through two clamps, one on each leaf: it is seen left of the first, from there to the seam, from the seam to the second, and beyond it, and
 *  moves behind all four at once. Shot back it ends before the seam, and nothing is cut in two when the leaves part. Measured on the whole door, in hundredths. */
function Rods({ of, side }: { of: readonly Rod[]; side: 'l' | 'r' }) {
  return (
    <div className="scp-rods">
      {of.map(({ x: [x0, x1], y: [y0, y1], left, right }, i) => {
        const long = x1 - x0, back = x1 - SEAM + 0.7, sees = side === 'l' ? [[x0 - back, left[0]], [left[1], SEAM]] : [[SEAM, right[0]], [right[1], x1]];
        return (
          <Fragment key={i}>
            {sees.map(([a, b], k) => (
              <span key={k} className="scp-rod" style={{ left: pct(a), width: pct(b - a), top: pct(y0), height: pct(y1 - y0), '--i': i, '--n': of.length } as CSSProperties}>
                <img src={file(`${of === told['night-desk'] ? 'night-desk' : 'front-desk'}-rod-${i}`)} alt="" draggable={false} style={{ width: pct((long / (b - a)) * 100), left: pct(((x0 - a) / (b - a)) * 100), '--back': pct((-back / long) * 100) } as CSSProperties} />
              </span>
            ))}
          </Fragment>
        );
      })}
    </div>
  );
}

/** What is on a leaf besides its paint. */
export function OnLeaf({ front, side }: { front: Front; side: 'l' | 'r' }) {
  return front === 'low-alarm' ? <i className="scp-beacon" aria-hidden /> : <Rods of={told[front]} side={side} />;
}

const COUNTER = 86; // where the counter of the shutter is, down the door: there it falls to
const at = ([x0, x1, y0, y1]: number[]) => ({ left: pct(x0), width: pct(x1 - x0), top: pct(y0), height: pct(y1 - y0), '--fall': ((COUNTER - y1) / (y1 - y0)).toFixed(2) }) as CSSProperties;
/** It hangs over the seam, and is there only once the shutter was seen shut. */
export const Padlock = () => <div className="scp-hanging-lock" aria-hidden><img src={file('night-desk-hasp')} alt="" style={at(told.lock.hasp)} /><img src={file('night-desk-lock')} alt="" style={at(told.lock.body)} /></div>;

/** The bolts are heard as they arrive: shot back before the leaves part, or home after they have met. */
export function useBolts(front: Front | undefined, state: 'shut' | 'slams' | 'opens' | 'open', act: string | undefined, k: number, quiet: boolean) {
  useEffect(() => {
    const n = front === 'front-desk' || front === 'night-desk' ? told[front].length : 0;
    if (!n || quiet || still() || (state !== 'opens' && state !== 'slams')) return;
    const gives = act ? givesTo(act)[0] * k : BOLTS.opens;
    for (let i = 0; i < n; i++) {
      const ms = state === 'slams' ? SLAM_MS + BOLTS.after + i * BOLTS.each + BOLTS.goes : gives - (n - 1 - i) * BOLTS.each * (act ? k : 1);
      say('bolt', { after: ms / 1000, gain: -2 * i, pan: 0 });
    }
    if (front === 'night-desk' && state === 'opens') say('padlock', { after: Math.max(0, gives - BOLTS.lock * (act ? k : 1)) / 1000 });
    // Once for each time it opens or shuts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
}
