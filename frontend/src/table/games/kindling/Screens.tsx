/** The two pictures before a first match. */
import { measure, paper, shadow, smoke } from './figures';
import { Bead, Candle, Cup, Flame, Wisp } from './signs';
import { TINTS } from './Wall';
import type { Light } from './types';

const Shade = ({ form, wants }: { form: string; wants: [Light, boolean][] }) => (
  <span className="kin-s-shadow" style={{ aspectRatio: String(measure(form).shadow?.r ?? 1), color: TINTS[wants[wants.length - 1][0]] }}>
    <i style={{ WebkitMaskImage: `url(${shadow(form)})`, maskImage: `url(${shadow(form)})` }} />
    <span>{wants.map(([l, full], i) => <Cup key={i} of={l} empty={!full} />)}</span>
  </span>
);

export const Shadows = () => (
  <div className="kin-screen">
    <Shade form="skyfork" wants={[['ember', true], ['ember', false]]} />
    <img className="kin-s-kin" src={paper('sizzle')} alt="" />
    <span className="kin-s-card"><Bead of="rain" /></span>
    <Shade form="stormchaser" wants={[['ember', true], ['rain', false]]} />
  </div>
);

export const Lights = () => (
  <div className="kin-screen" data-of="candles">
    <span className="kin-s-candles">
      {[96, 120, 104, 130, 110, 90].map((h, i) => (
        <span key={i} className="kin-candle" data-state={i < 2 ? 'out' : 'burns'} style={{ width: 24, height: h + 12 }}><Candle h={h} w={12} i={i} cold={false} /><i className="kin-halo" /><Flame />{i < 2 && <Wisp />}</span>
      ))}
    </span>
    <img className="kin-s-ghost" src={smoke('stormchaser')} alt="" />
  </div>
);
