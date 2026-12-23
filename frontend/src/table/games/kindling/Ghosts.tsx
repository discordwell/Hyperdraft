/** The fallen hang over their candles as smoke. Either side may feed on any of them. */
import type { CSSProperties } from 'react';
import { Thing, usePlay } from '../../kit';
import type { Who } from '../../types';
import { measure, smoke, turned } from './figures';
import { at, u, usePlan } from './layout';
import { Bead, HauntSign } from './signs';
import type { KinBoard } from './types';

export function Ghosts({ who }: { who: Who }) {
  const { zone, card, table: { beat } } = usePlay<KinBoard>();
  const plan = usePlan();
  const { from, to, y, h } = plan.half[who].ghosts;
  const all = zone(`${who}.ghosts`);
  const step = all.length > 1 ? Math.min(Math.abs(to - from) / (all.length - 1), plan.wide ? 118 : 46) * Math.sign(to - from) : 0;
  return (
    <>
      {all.map(({ id, ghost }, i) => {
        const c = card(id);
        if (!c?.form) return null;
        const tall = h * (c.size === 'small' ? 0.78 : 1) * (all.length > 3 ? 0.8 : 1), wide = tall * measure(c.form).ghost;
        const { left, top } = at(plan, [from + step * i, y + (i % 2) * h * 0.24]);
        return (
          <span key={id} className="kin-ghost-at" style={{ top, left: `clamp(${u(wide / 2)}, ${left}, 100% - ${u(wide / 2)})` }}>
            <Thing id={id} ghost={ghost} className="kin-ghost" data-who={who} data-own-way={beat?.kind === 'fall' && beat.id === id ? '' : undefined} style={{ width: u(wide), height: u(tall), '--i': i } as CSSProperties}>
              <span className="kin-drifts"><img src={smoke(c.form)} alt="" draggable={false} data-turned={turned(c.form, plan.half[who].faces) ? '' : undefined} /></span>
              <span className="kin-ghost-gives">
                {(c.gives ?? c.ghost?.gives ?? []).map((l, k) => <Bead key={k} of={l} />)}
                {(c.haunt ?? undefined) && <HauntSign name={c.haunt!.name} words={c.haunt!.text} />}
              </span>
            </Thing>
          </span>
        );
      })}
    </>
  );
}
