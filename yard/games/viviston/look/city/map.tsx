// Viviston at the end of the way on the map, and under it how many of its lights are left.
import type { ReactNode } from 'react';
import { useTip } from '../../../../packages/shell/src/ui/Tip.tsx';
import type { Observation } from '../../rules/observe.ts';
import { useLights } from '../../client/move/arrive.tsx';
import { CHART } from '../../client/words.ts';
import { Icon } from '../icon.tsx';
import { CITY } from './draw.ts';
import { CityPicture } from './picture.tsx';

/** `x`, `y`: the middle of its room there, and `r`: half as high as that is. `to`: what the way to the stop that is pointed at would leave. */
export function CityOnMap({ obs, lights, to, shown, r, x, y, phone }: { readonly obs: Observation; readonly lights: number; readonly to: number | null; readonly shown: number; readonly r: number; readonly x: number; readonly y: number; readonly phone: boolean }): ReactNode {
  // They go out here as they do in the bar.
  const lit = useLights(lights), w = r * 2.35, tip = useTip({ title: CHART.city(lit), line: CHART.helps(lit) });
  return (
    <div className="lk-viviston" {...tip} style={{ left: x - w / 2, top: y - r, width: w }}>
      <CityPicture w={w} shown={shown} of={obs.lightsMax} drawn={obs.city} lit={lit} to={to ?? undefined} />
      <b><Icon id="light" size={phone ? 15 : 24} />{lit}</b>
    </div>
  );
}
