/** Pictures outside a match: the door, a deck's head, and the two of the introduction. */
import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Deck } from '../../types';
import { Cat, Drawing, Painted, pxFor } from './Drawn';
import { BOWL_BOX } from './paint/signs';
import type { PoseName } from './paint/poses';
import type { Mood } from './paint/cat';
import { Num } from './Drawn';
import { Tag, Ticket, Token } from './Signs';
import { PLACES } from './types';
import rules from './rules.json';

/** A picture drawn for `w` by `h` that fills the box it is given. */
function Scene({ w, h, cover = false, className = '', children }: { w: number; h: number; cover?: boolean; className?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), [z, fit] = useState(0);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => fit((cover ? Math.max : Math.min)(el.clientWidth / w, el.clientHeight / h));
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [w, h, cover]);
  return (
    <div ref={box} className={`cats-scene ${className}`}>
      {z > 0 && <div style={{ position: 'absolute', left: '50%', top: '50%', width: w, height: h, transform: `translate(-50%, -50%) scale(${z})` }}>{children}</div>}
    </div>
  );
}

const Sat = ({ k, x, y, u, pose = 'sit', mood, flip, live = 2 }: { k: string; x: number; y: number; u: number; pose?: PoseName; mood?: Mood; flip?: boolean; live?: 0 | 1 | 2 }) => (
  <Cat k={k} pose={pose} mood={mood} u={u} flip={flip} live={live} style={{ left: x, top: y }} />
);

function BowlAt({ x, y, w, fill, sick = false }: { x: number; y: number; w: number; fill: number; sick?: boolean }) {
  const u = w / 150;
  return (
    <span className="cats-at" style={{ left: x, top: y }}>
      <Painted job={{ what: 'bowl', fill, sick, px: pxFor(u) }} style={{ left: BOWL_BOX[0] * u, top: BOWL_BOX[1] * u, width: BOWL_BOX[2] * u, height: BOWL_BOX[3] * u }} />
    </span>
  );
}

/** The odd thing first: whoever leads names the place, and the winner takes both. */
export function TrickPicture() {
  return (
    <Scene w={640} h={360} className="cats-intro">
      <div className="cats-intro-sill" />
      <Sat k="brigadier" x={130} y={296} u={1.5} />
      <Tag r={26} won style={{ left: 130, top: 222 }}>11</Tag>
      <Sat k="biscuit" x={510} y={296} u={1.5} flip mood="back" />
      <Tag r={26} style={{ left: 510, top: 222 }}>7</Tag>
      <div className="cats-intro-token"><Token place="sunbeam" size={120} /></div>
      <div className="cats-intro-ways">
        {PLACES.map((p) => (
          <span key={p}><Token place={p} size={52} /><Num size={24}>{p === 'couch' ? `+${rules.couch}` : rules[p]}</Num><small>{p === 'couch' ? 'for all your cats' : 'points a cat'}</small></span>
        ))}
      </div>
    </Scene>
  );
}

const EATS: [string, number, number, PoseName, boolean][] = [['cinnamon', 92, 262, 'eat', false], ['snuggles', 292, 262, 'eat', true], ['dinners', 150, 206, 'eatfront', false], ['kevin', 236, 206, 'eatfront', false]];
const ILL: [string, number, number, PoseName, boolean][] = [['cinnamon', 392, 276, 'sprawl', false], ['snuggles', 566, 282, 'belly', true], ['dinners', 410, 196, 'curl', false], ['kevin', 556, 200, 'sprawl', true], ['toby', 478, 320, 'belly', false]];

/** What the bowl holds, and what one more does. */
export function HousePicture() {
  return (
    <Scene w={640} h={360} className="cats-intro">
      <div className="cats-intro-floor" />
      {EATS.slice(2).map(([k, x, y, p, f]) => <Sat key={k} k={k} x={x} y={y} u={0.98} pose={p} flip={f} live={1} />)}
      <BowlAt x={192} y={262} w={132} fill={1} />
      {EATS.slice(0, 2).map(([k, x, y, p, f]) => <Sat key={k} k={k} x={x} y={y} u={0.98} pose={p} flip={f} live={1} />)}
      <span className="cats-plate cats-intro-plate" style={{ left: 192, top: 90, '--h': '58px' } as CSSProperties}><Num size={40}>{rules.holds * rules.bowl}</Num></span>
      {ILL.slice(2, 4).map(([k, x, y, p, f]) => <Sat key={k} k={k} x={x} y={y} u={0.9} pose={p} flip={f} mood="sick" live={1} />)}
      <BowlAt x={478} y={262} w={132} fill={1.5} sick />
      {[ILL[0], ILL[1], ILL[4]].map(([k, x, y, p, f]) => <Sat key={k} k={k} x={x} y={y} u={0.9} pose={p} flip={f} mood="sick" live={1} />)}
      <span className="cats-plate cats-intro-plate" data-sick="" style={{ left: 478, top: 90, '--h': '58px' } as CSSProperties}><Num size={40}>{(rules.holds + 1) * rules.sick}</Num></span>
      <span className="cats-intro-one"><Ticket by={1} /></span>
    </Scene>
  );
}

export function DoorPicture() {
  return (
    <Scene w={900} h={520} cover className="cats-door">
      <Drawing name="sunbeam" u={2.2} style={{ left: 690, top: 130 }} />
      <div className="cats-intro-sill" />
      <Sat k="primadonna" x={170} y={430} u={2.1} />
      <Sat k="eduardo" x={360} y={438} u={1.9} />
      <Sat k="pomf" x={560} y={432} u={2.2} />
      <Sat k="unobserved" x={760} y={436} u={2} />
    </Scene>
  );
}

export function DeckFace({ deck }: { deck: Deck }) {
  const head = deck.art?.split(':')[1] ?? 'karen';
  return <Scene w={150} h={150} className="cats-deck"><Sat k={head} x={75} y={140} u={1.14} live={2} /></Scene>;
}
