/** A door as it hangs in its doorway. Some have a front of their own, painted for that and taken apart (`scripts/scp-house/fronts.py`), and open as what they are: the bolts of a gate
 *  are shot back one after the other, the padlock of a shutter springs and drops, the lamps of an alarm begin to turn, the wheel of a vault spins, the ribbon round the files tears,
 *  of the doors within a door the smallest opens first, a grille folds up, men with shields step aside, a blindfold slips off its window, beams are drawn out from under their
 *  straps, a window of clockwork rolls away, a lid lifts from a slit, a blade falls. All fifteen have one (2026-12-29); another would hang there as its card is painted. */
import { Fragment, useEffect, type CSSProperties } from 'react';
import { say } from '../../audio';
import { Painting } from '../../kit';
import { still } from '../../kit/motion';
import { focusOf } from './Face';
import told from './fronts/fronts.json';
import { BOLTS, givesTo, SLAM_MS } from './tempo';
import type { Card } from './types';

const files = import.meta.glob<string>('./fronts/*.webp', { eager: true, query: '?url', import: 'default' }), file = (name: string) => files[`./fronts/${name}.webp`];
export type Front = 'night-desk' | 'front-desk' | 'low-alarm' | 'zero' | 'labyrinth' | 'hallway' | 'lattice' | 'team' | 'theater'
  | 'lastdoor' | 'vault' | 'choir' | 'rook' | 'siren' | 'guillotine';
const FRONTS: Readonly<Record<string, Front>> = {
  'szb-night-desk-anomaly': 'night-desk', 'site-19-intake-wing': 'front-desk', 'szb-low-alarm-anomaly': 'low-alarm',
  'containment-door-zero': 'zero', 'bureaucratic-labyrinth': 'labyrinth', 'recursive-hallway': 'hallway',
  'szb-silver-lattice-anomaly': 'lattice', 'mtf-doorbreaker': 'team', 'szb-blindfold-theater-anomaly': 'theater',
  'last-door-protocol': 'lastdoor', 'black-vault': 'vault', 'szb-camera-choir-anomaly': 'choir',
  'kbo-hero-commander-slate-rook': 'rook', 'szb-leaked-siren-anomaly': 'siren', 'szb-paper-guillotine-anomaly': 'guillotine',
};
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
    <div className="scp-on">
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

const FLOOR = 97, COUNTER = 86; // where the counter of the shutter is, down the door: there it falls to
const at = ([x0, x1, y0, y1]: number[], low = FLOOR) => ({ left: pct(x0), width: pct(x1 - x0), top: pct(y0), height: pct(y1 - y0), '--fall': ((low - y1) / (y1 - y0)).toFixed(2) }) as CSSProperties;
const Piece = ({ of, where, low, className, style }: { of: string; where: number[]; low?: number; className?: string; style?: Record<`--${string}`, string | number> }) =>
  <img className={className} src={file(of)} alt="" draggable={false} style={{ ...at(where, low), ...style }} />;

/** The doors within the door, on one leaf: each is cut out of the painting, turns on hinges of its own, and carries the smaller ones. `n`: how many are round it. */
function Within({ side, n = 0 }: { side: 'l' | 'r'; n?: number }) {
  const doors = told.hallway, [x0, x1, y0, y1] = n ? doors[n - 1] : [0, 100, 0, 100], next = doors[n], left = side === 'l', edge = left ? x0 : x1, laps = 0.12;
  const hole = next ? [[SEAM, next[2] + laps], [left ? next[0] + laps : next[1] - laps, next[2] + laps], [left ? next[0] + laps : next[1] - laps, next[3] - laps], [SEAM, next[3] - laps]] : [];
  const shape = [[edge, y0], [SEAM, y0], ...hole, [SEAM, y1], [edge, y1]].map(([x, y]) => `${pct(x)} ${pct(y)}`).join(', ');
  return (
    <div className={n ? 'scp-within' : undefined} style={{ transformOrigin: `${pct(2 * (left ? edge : edge - SEAM))} 50%`, '--n': n } as CSSProperties}>
      <img className="t-painting" src={file('hallway')} alt="" draggable={false} style={{ clipPath: `polygon(${shape})` }} />
      {next && <Within side={side} n={n + 1} />}
    </div>
  );
}

/** The shields on one leaf: the nearer to the seam (`--in`), the earlier they go, the upper before the lower, and past the outer ones. A lamp hangs on each upper outer one. */
function Shields({ side }: { side: 'l' | 'r' }) {
  const { across, down } = told.team, columns = side === 'l' ? [0, 1] : [3, 2];
  return (
    <>
      <i className="scp-behind-shields" />
      {[0, 1].flatMap((row) => columns.map((c, inner) => (
        <div key={`${row}${c}`} className="scp-shield" style={{ '--in': inner, '--row': row } as CSSProperties}>
          <img className="t-painting" src={file('team')} alt="" draggable={false} style={{ clipPath: `inset(${pct(down[row])} ${pct(100 - across[c + 1])} ${pct(100 - down[row + 1])} ${pct(across[c])} round 1.7%)` }} />
          {!row && !inner && <i className="scp-worklamp" />}
        </div>
      )))}
    </>
  );
}

/** A leaf with a front of its own: its paint, and what is on it. */
export function FrontLeaf({ front, door, side }: { front: Front; door: Card; side: 'l' | 'r' }) {
  if (front === 'hallway') return <Within side={side} />;
  if (front === 'team') return <Shields side={side} />;
  const which = side === 'l' ? 'left' : 'right', left = side === 'l';
  return (
    <>
      <DoorPainting door={door} />
      {front === 'low-alarm' ? <i className="scp-beacon" aria-hidden />
        : front === 'labyrinth' ? <div className="scp-on"><Piece className="scp-ribbon" of={`labyrinth-${which}`} where={told.labyrinth[which]} /></div>
        : front === 'theater' ? <div className="scp-on"><Piece className="scp-linen" of={`theater-${which}`} where={told.theater[which]} /></div>
        : front === 'choir' ? <div className="scp-on">{told.choir.down.flatMap((y, row) => told.choir.across.slice(left ? 0 : 2, left ? 2 : 4).map((x, c) => <i key={`${row}${c}`} className="scp-screen" style={{ ...at([...x, ...y]), '--i': (c === (left ? 1 : 0) ? 0 : 2) + ((row * 3) % 4) } as CSSProperties} />))}</div>
        : front === 'rook' ? <div className="scp-on">{(left ? [22, 41] : [60, 79]).map((x, i) => <i key={x} className="scp-muzzle" style={{ left: pct(x), top: pct((told.rook.slit[2] + told.rook.slit[3]) / 2), '--i': left ? i * 2 : 1 + i * 2 } as CSSProperties} />)}<Piece className="scp-lid" of="rook-lid" where={told.rook.lid} /></div>
        : front === 'siren' ? <div className="scp-on"><i className="scp-howls" style={at(told.siren[which])} /><Piece className="scp-horn" of={`siren-${which}`} where={told.siren[which]} /></div>
        : (front === 'front-desk' || front === 'night-desk') && <Rods of={told[front]} side={side} />}
    </>
  );
}

/** What lies over the seam. A padlock and a seal are there only once the door was seen shut (`had`); the wheel goes with the left leaf, plate and all, and the latch of the grille with the right one. */
export function OverSeam({ front, had }: { front: Front; had: boolean }) {
  if (front === 'zero') return <div className="scp-leaf scp-leaf-l scp-over" aria-hidden><div className="scp-on"><Piece of="zero-plate" where={told.zero.plate} /></div><div className="scp-on"><Piece className="scp-wheel" of="zero-wheel" where={told.zero.wheel} /></div></div>;
  if (front === 'lattice') return <div className="scp-leaf scp-leaf-r scp-over" aria-hidden><div className="scp-on"><Piece className="scp-latch" of="lattice-latch" where={told.lattice.latch} /></div></div>;
  if (front === 'vault') {
    const [x0, x1, y0, y1] = told.vault.window, inside = ([a, b, c, d]: number[]) => ({ left: pct((100 * (a - x0)) / (x1 - x0)), width: pct((100 * (b - a)) / (x1 - x0)), top: pct((100 * (c - y0)) / (y1 - y0)), height: pct((100 * (d - c)) / (y1 - y0)) });
    return (
      <div className="scp-leaf scp-leaf-l scp-over" aria-hidden>
        <div className="scp-on">
          <div className="scp-clockwork" style={at(told.vault.window)}>
            <img src={file('vault-window')} alt="" draggable={false} style={{ inset: 0, width: '100%', height: '100%' }} />
            {(['great', 'top', 'left', 'right'] as const).map((g) => <img key={g} className="scp-gear-wheel" data-great={g === 'great' ? '' : undefined} src={file(`vault-gear-${g}`)} alt="" draggable={false} style={inside(told.vault[g])} />)}
          </div>
        </div>
      </div>
    );
  }
  if (front === 'lastdoor') return (
    <div className="scp-across" aria-hidden>
      {told.lastdoor.map(({ beam, left, right }, i) => (
        <Fragment key={i}>
          <Piece className="scp-beam-of" of={`lastdoor-beam-${i}`} where={beam} style={{ '--way': i % 2 ? 1 : -1, '--i': i }} />
          <Piece className="scp-strap" of={`lastdoor-strap-${i}-left`} where={left} />
          <Piece className="scp-strap" of={`lastdoor-strap-${i}-right`} where={right} />
        </Fragment>
      ))}
    </div>
  );
  if (front === 'guillotine') return <div className="scp-across" aria-hidden><Piece className="scp-blade" of="guillotine-blade" where={told.guillotine.blade} /></div>;
  if (!had) return null;
  if (front === 'night-desk') return <div className="scp-hanging-lock" aria-hidden><Piece of="night-desk-hasp" where={told.lock.hasp} low={COUNTER} /><Piece of="night-desk-lock" where={told.lock.body} low={COUNTER} /></div>;
  return front === 'labyrinth' ? <div className="scp-hanging-lock" aria-hidden><Piece of="labyrinth-seal" where={told.labyrinth.seal} /></div> : null;
}

/** What is heard of the others as they open, `BOLTS.opens` before the leaves part; of an alarm only when it is forced, for else it is heard itself. */
const FORCED: Partial<Record<Front, string>> = { choir: 'screens-off', siren: 'sags' };
const HEARD: Partial<Record<Front, string>> = { lastdoor: 'beams', vault: 'clockwork', choir: 'sings', rook: 'slit-lid', guillotine: 'blade', zero: 'wheel', labyrinth: 'ribbon', hallway: 'doors-within', lattice: 'grille', team: 'shields', theater: 'linen' };

/** The bolts are heard as they arrive: shot back before the leaves part, or home after they have met. */
export function useBolts(front: Front | undefined, state: 'shut' | 'slams' | 'opens' | 'open', act: string | undefined, k: number, quiet: boolean) {
  useEffect(() => {
    const n = front === 'front-desk' || front === 'night-desk' ? told[front].length : 0, voice = front && ((act && FORCED[front]) || HEARD[front]);
    if ((!n && !voice) || quiet || still() || (state !== 'opens' && state !== 'slams')) return;
    const gives = act ? givesTo(act)[0] * k : BOLTS.opens;
    if (voice && state === 'opens') say(voice, { after: Math.max(0, gives - BOLTS.opens * (act ? k : 1)) / 1000 });
    for (let i = 0; i < n; i++) {
      const ms = state === 'slams' ? SLAM_MS + BOLTS.after + i * BOLTS.each + BOLTS.goes : gives - (n - 1 - i) * BOLTS.each * (act ? k : 1);
      say('bolt', { after: ms / 1000, gain: -2 * i, pan: 0 });
    }
    if (front === 'night-desk' && state === 'opens') say('padlock', { after: Math.max(0, gives - BOLTS.lock * (act ? k : 1)) / 1000 });
    // Once for each time it opens or shuts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
}
