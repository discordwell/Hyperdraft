/**
 * What moves by itself while one thinks: leaves on the wind, light on the brook, the flames of the torches. The page draws it over the land and only moves and fades it, so that it
 * costs the land no picture: one takes up to 0.4 s without a graphics card, where the land rests as soon as nothing happens and was a photograph (29 December 2026).
 */
import { memo, type CSSProperties } from 'react';
import type { Places } from './scene/places';
import './stirs.css';

const LANES = [0, 1, 2] as const;
/** Out of step with each other: how long each takes, s, and how far it is on its way as the match begins. */
const of = (i: number, least: number, more: number) => ({ '--takes': `${(least + ((i * 7) % 5) * (more / 5)).toFixed(1)}s`, '--on': `${(-((i * 37) % 23) * 0.7).toFixed(1)}s` });

export const Stirs = memo(function Stirs({ places, torches, night }: { places: Places; torches: string; night: boolean }) {
  const { cam, L, w, foot } = places, at = (lane: number, u: number, v: number) => cam.project(L.spot(lane, u, v));
  const lit = torches.split(',').map((t) => t === '1');
  return (
    <div className="mc-stirs" data-night={night ? '' : undefined} aria-hidden>
      {LANES.flatMap((lane) => [0, 1, 2].map((k) => { // on the brook, in the middle of each lane
        const [x, y] = at(lane, 0.5 + (k - 1) * 0.012, 0.2 + k * 0.3);
        return <i key={`w${lane}${k}`} className="mc-glint" style={{ left: x, top: y, ...of(lane * 3 + k, 2.2, 1.8) } as CSSProperties} />;
      }))}
      {LANES.map((lane) => {
        if (!lit[lane]) return null;
        const p = places.torch(lane), [x, y] = cam.project([p[0], p[1] + 0.95, p[2]]);
        return <i key={`t${lane}`} className="mc-flicker" style={{ left: x, top: y, ...of(lane, 1.1, 0.8) } as CSSProperties} />;
      })}
      {[0, 1, 2, 3, 4].map((i) => <i key={`l${i}`} className="mc-leaf" style={{ left: w * (0.12 + i * 0.17), top: foot * (0.1 + ((i * 3) % 5) * 0.07), '--far': `${Math.round(w * 0.2)}px`, '--down': `${Math.round(foot * 0.34)}px`, ...of(i, 11, 9) } as CSSProperties} />)}
    </div>
  );
});
