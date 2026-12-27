// Viviston at the end of the way on the map, and how many of its lights are left. From act to act it is nearer (asked for so, 2026-12-24).
import type { CSSProperties, ReactNode } from 'react';
import { useMemo } from 'react';
import { createPortal } from 'react-dom';
import type { DesignBox } from '../../../../packages/shell/src/game.ts';
import { useTip } from '../../../../packages/shell/src/ui/Tip.tsx';
import type { CityHangs, Lying } from '../../client/berths.ts';
import { useSea } from '../../client/her-layer.tsx';
import { CHART } from '../../client/words.ts';
import type { Observation } from '../../rules/observe.ts';
import { inked } from '../dress.ts';
import { Icon } from '../icon.tsx';
import { Brought } from './brought.tsx';
import { BeforeCity } from './stands.tsx';
import { CITY, type Spot } from './draw.ts';
import type { Over } from './canvas.ts';
import { CityPicture, useBurning } from './picture.tsx';

type Props = { readonly box: DesignBox; readonly obs: Observation; readonly lights: number; /** What the way to the stop that is pointed at would leave, and how many of those come of what she lands there. */ readonly to: number | null; readonly landed: number | null; /** So many come on for what she carries. */ readonly brings: number; /** Where she will lie at the end of her way, once she is on it. */ readonly her: Lying | null; /** Where the one light is of the ship that ends the act. */ readonly stop: Spot | null; readonly at: CityHangs; /** The ways and what stands at them, on the page. */ readonly over: Over; readonly phone: boolean };
export function CityOnMap({ box, obs, lights, to, landed, brings, her, stop, at, over, phone }: Props): ReactNode {
  const { near, x, y, w, number } = at, { sheet } = useSea().under();
  // They go out here as they do in the bar.
  const lit = useBurning(lights), tip = useTip({ title: CHART.city(lit), line: CHART.helps(lit) }), left = x - w / 2, top = y - (w * CITY) / 2;
  // Only the large one has anything over it.
  const lies = useMemo((): Over | undefined => { const k = 1000 / w, on = <P extends { readonly x: number; readonly y: number }>(p: P): P => ({ ...p, x: (p.x - left) * k, y: (p.y - top) * k }); return near === 'near' ? { ways: over.ways.map((q) => q.map(on)), marks: over.marks.map((m) => ({ ...on(m), w: m.w * k, h: m.h * k })) } : undefined; }, [near, over, left, top, w]);
  const picture = (w: number, shown: number, style: CSSProperties): ReactNode => <CityPicture near={near} w={w} shown={shown} of={obs.lightsMax} drawn={obs.city} lit={lit} to={to ?? undefined} over={lies} style={style} />;
  return (
    <>
      {/* The large one lies behind her as well, in the sky: over her it hid her. */}
      {near === 'near'
        ? createPortal(picture(w * box.scale, 1, { position: 'absolute', left: left * box.scale + box.offset.x, top: top * box.scale + box.offset.y }), sheet)
        : <div className="lk-viviston" {...tip} style={{ left, top }}>{picture(w, box.scale, {})}</div>}
      <BeforeCity last={obs.last} at={at} stop={stop} shown={box.scale} of={obs.lightsMax} drawn={obs.city} lit={lit} />
      <div className="lk-viviston-says" data-act={obs.act} {...tip} style={phone ? { right: 16, top: number.y } : { left: number.x, top: number.y }}>
        <b className="lk-viviston-left">{/* a window with rays and a number was read by none of three (2026-12-26) */ inked ? CHART.lit(lit, to === null ? lit : to - (landed ?? 0)) : <><Icon id="light" size={phone ? 15 : 24} />{lit}</>}</b>
        {obs.act === 1 && lit > 0 && <span>{CHART.sum.is}</span>}
        <span className="lk-viviston-sum">{lit > 0 && <i>{CHART.sum.day}</i>}{brings > 0 && <i data-good="">{CHART.sum.brings(brings)}</i>}</span>
      </div>
      {her !== null && <Brought her={her} at={at} shown={box.scale} of={obs.lightsMax} drawn={obs.city} />}
    </>
  );
}
