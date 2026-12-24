// Viviston at the end of the way on the map, and how many of its lights are left. From act to act it is nearer (asked for so, 2026-12-24).
import type { CSSProperties, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { DesignBox } from '../../../../packages/shell/src/game.ts';
import { useTip } from '../../../../packages/shell/src/ui/Tip.tsx';
import type { CityHangs } from '../../client/berths.ts';
import { useSea } from '../../client/her-layer.tsx';
import type { At } from '../../client/orbit.ts';
import { CHART } from '../../client/words.ts';
import type { Observation } from '../../rules/observe.ts';
import { Icon } from '../icon.tsx';
import { CITY } from './draw.ts';
import { CityPicture, useBurning } from './picture.tsx';

type Props = { readonly box: DesignBox; readonly obs: Observation; readonly lights: number; /** What the way to the stop that is pointed at would leave. */ readonly to: number | null; /** Where she will lie at the end of her way, once she is on it. */ readonly her: At | null; readonly at: CityHangs; readonly phone: boolean };
export function CityOnMap({ box, obs, lights, to, her, at: { near, x, y, w, number }, phone }: Props): ReactNode {
  const { sheet } = useSea().under();
  // They go out here as they do in the bar.
  const lit = useBurning(lights), tip = useTip({ title: CHART.city(lit), line: CHART.helps(lit) }), left = x - w / 2, top = y - (w * CITY) / 2;
  const from = her === null ? undefined : { x: ((her.x - left) * 1000) / w, y: ((her.y - top) * 1000) / w };
  const picture = (w: number, shown: number, style: CSSProperties): ReactNode => <CityPicture near={near} w={w} shown={shown} of={obs.lightsMax} drawn={obs.city} lit={lit} to={to ?? undefined} from={from} style={style} />;
  return (
    <>
      {/* The large one lies behind her as well, in the sky: over her it hid her. */}
      {near === 'near'
        ? createPortal(picture(w * box.scale, 1, { position: 'absolute', left: left * box.scale + box.offset.x, top: top * box.scale + box.offset.y }), sheet)
        : <div className="lk-viviston" {...tip} style={{ left, top }}>{picture(w, box.scale, {})}</div>}
      <b className="lk-viviston-left" {...tip} style={{ left: number.x, top: number.y }}><Icon id="light" size={phone ? 15 : 24} />{lit}</b>
    </>
  );
}
