// Viviston at the end of the way on the map, and how many of its lights are left. From act to act it is nearer (asked for so, 2026-12-24).
import type { ReactNode } from 'react';
import { useTip } from '../../../../packages/shell/src/ui/Tip.tsx';
import type { CityHangs } from '../../client/berths.ts';
import type { Observation } from '../../rules/observe.ts';
import { CHART } from '../../client/words.ts';
import { Icon } from '../icon.tsx';
import { CITY } from './draw.ts';
import { CityPicture, useBurning } from './picture.tsx';

/** `to`: what the way to the stop that is pointed at would leave. */
export function CityOnMap({ obs, lights, to, shown, at: { near, x, y, w, number }, phone }: { readonly obs: Observation; readonly lights: number; readonly to: number | null; readonly shown: number; readonly at: CityHangs; readonly phone: boolean }): ReactNode {
  // They go out here as they do in the bar.
  const lit = useBurning(lights), tip = useTip({ title: CHART.city(lit), line: CHART.helps(lit) });
  return (
    <>
      {/* Behind the last stops it is no thing to point at, or it would answer for all the sky between them. */}
      <div className="lk-viviston" data-near={near} {...(near === 'near' ? {} : tip)} style={{ left: x - w / 2, top: y - (w * CITY) / 2 }}><CityPicture near={near} w={w} shown={shown} of={obs.lightsMax} drawn={obs.city} lit={lit} to={to ?? undefined} /></div>
      <b className="lk-viviston-left" {...tip} style={{ left: number.x, top: number.y }}><Icon id="light" size={phone ? 15 : 24} />{lit}</b>
    </>
  );
}
