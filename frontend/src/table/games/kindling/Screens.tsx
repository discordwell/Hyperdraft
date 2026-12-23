/** The two pictures before a first match: small plays that run by themselves. One card is burnt and a creature becomes what it
 * was fed; one creature falls and takes candles with it. Without motion they stand still at the moment that says most. */
import type { CSSProperties, ReactNode } from 'react';
import { Painting } from '../../kit';
import { measure, paper, shadow, smoke } from './figures';
import { Bead, Burst, Candle, Cup, Flame, Wisp } from './signs';
import { TINTS } from './Wall';
import type { Light } from './types';
import dusk from './room/desk.dusk.webp';
import lit from './room/desk.mine.webp';

const q = (n: number) => `calc(${n} * var(--u))`;
/** Its middle and its foot, in a picture of 600 by 400. */
const foot = (x: number, y: number, h: number, r = 1): CSSProperties => ({ left: q(x - (h * r) / 2), top: q(y - h), width: q(h * r), height: q(h) });

function Scene({ of, children }: { of: string; children: ReactNode }) {
  return (
    <div className="kin-scene" data-of={of} aria-hidden>
      <img src={dusk} alt="" /><img src={lit} alt="" />
      <div className="kin-stage">{children}</div>
    </div>
  );
}

const Shade = ({ form, name, x, wants, turns = false }: { form: string; name: string; x: number; wants: [Light, Light]; turns?: boolean }) => (
  <>
    <i className="kin-s-shade" data-turns={turns ? '' : undefined}
      style={{ ...foot(x, 262, 205, measure(form).shadow?.r ?? 1), background: TINTS[wants[1]], WebkitMaskImage: `url(${shadow(form)})`, maskImage: `url(${shadow(form)})` }} />
    <span className="kin-s-wants" style={{ left: q(x), top: q(26) }}>
      <span><Cup of={wants[0]} /><span className="kin-s-last"><Cup of={wants[1]} empty />{turns && <span><Cup of={wants[1]} /></span>}</span></span>
      <b>{name}</b>
    </span>
  </>
);

export const Shadows = () => (
  <Scene of="shadows">
    <Shade form="skyfork" name="Skyfork" x={150} wants={['ember', 'ember']} />
    <Shade form="stormchaser" name="Stormchaser" x={440} wants={['ember', 'rain']} turns />
    <img className="kin-s-small" src={paper('sizzle')} alt="" style={foot(292, 352, 140, measure('sizzle').r)} />
    <img className="kin-s-grown" src={paper('stormchaser')} alt="" style={foot(292, 356, 215, measure('stormchaser').r)} />
    <span className="kin-s-cups" style={{ left: q(292), top: q(362) }}><Cup of="ember" /><span className="kin-s-fed"><Cup of="rain" /></span></span>
    <span className="kin-s-card"><span className="kin-slip"><span className="kin-photo"><Painting art="card/beyond/ravnica/trygon_predator.png" width={280} /></span><span className="kin-beads"><Bead of="rain" /></span></span><i /></span>
  </Scene>
);

export const Lights = () => (
  <Scene of="candles">
    {[118, 146, 128, 158, 136, 112].map((h, i) => (
      <span key={i} className="kin-candle" data-state="burns" data-goes={i < 2 ? '' : undefined} style={{ left: q(62 + i * 42), top: q(300), width: q(28), height: q(h + 14), '--i': i } as CSSProperties}>
        <Candle h={h} w={14} i={i} cold={false} /><i className="kin-halo" /><Flame />{i < 2 && <Wisp />}
      </span>
    ))}
    <img className="kin-s-falls" src={paper('stormchaser')} alt="" style={foot(440, 356, 215, measure('stormchaser').r)} />
    <span className="kin-s-hit"><Burst /></span>
    <span className="kin-s-ghost" style={foot(440, 330, 190, measure('stormchaser').ghost)}><img src={smoke('stormchaser')} alt="" /><span><Bead of="ember" /><Bead of="rain" /></span></span>
  </Scene>
);
