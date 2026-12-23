/** Pictures outside a match, built from the same sea, boats and plates: the door, and the two of the introduction. */
import { useEffect, useRef, useState } from 'react';
import { fetchHulls, hullOf, hullUrl } from './scene/hulls';
import { measure } from './scene/layout';
import { grainOf, seaOf } from './scene/paint';
import { Guard, Loss, Plate } from './signs';

const Hull = ({ of, x, y, w, foe = false, dark = false }: { of: string; x: number; y: number; w: number; foe?: boolean; dark?: boolean }) => (
  <img className="dp-pic-hull" decoding="sync" data-dark={dark ? '' : undefined} src={hullUrl(hullOf({ art: `${of}.png` }))} alt="" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, transform: `translate(-50%, -50%)${foe ? ' scaleX(-1)' : ''}` }} />
);
const At = ({ x, y, children }: { x: number; y: number; children: React.ReactNode }) => <span className="dp-pic-at" style={{ left: `${x}%`, top: `${y}%` }}>{children}</span>;

/** The door is the sea itself: one boat in it, and the shadow of another. What is painted here is there when the match opens. */
export function DoorSea() {
  const own = useRef<HTMLSpanElement>(null);
  const [dry, setDry] = useState(false);
  useEffect(() => {
    let live = true;
    const m = measure(window.innerWidth, window.innerHeight);
    void seaOf(m, 0, grainOf(m)).then((sea) => {
      const copy = document.createElement('canvas');
      copy.width = sea.width;
      copy.height = sea.height;
      copy.getContext('2d')?.drawImage(sea, 0, 0);
      if (!live) return;
      own.current?.prepend(copy);
      setDry(true);
      fetchHulls(); // the match and the introduction find them there
    });
    return () => { live = false; };
  }, []);
  return (
    <span ref={own} className="dp-door" data-arriving={dry ? undefined : ''}>
      <Hull of="shadow_vector" x={20} y={88} w={30} />
      <Hull of="type_xxi_phantom" x={74} y={76} w={30} foe dark />
    </span>
  );
}

export function Hidden() {
  return (
    <div className="dp-pic" aria-hidden>
      <i className="dp-pic-ring" style={{ left: '30%', top: '52%' }} />
      <Hull of="stalker_sub" x={24} y={50} w={34} />
      <Hull of="coelacanth_class" x={76} y={34} w={38} foe />
      <Hull of="type_xxi_phantom" x={74} y={80} w={34} foe dark />
      <At x={74} y={82}><Plate is="sonar">2</Plate></At>
    </div>
  );
}

export function Path() {
  return (
    <div className="dp-pic" aria-hidden>
      <svg className="dp-pic-path" viewBox="0 0 100 60" preserveAspectRatio="none"><path d="M36 14 Q 58 18 70 48" /></svg>
      <Hull of="type_vii_veteran" x={21} y={22} w={34} />
      <Hull of="salvage_diver" x={66} y={46} w={27} foe />
      <Hull of="coelacanth_class" x={78} y={82} w={38} foe />
      <At x={24} y={38}><Plate is="power">5</Plate></At>
      <At x={46} y={62}><Loss n={2} /><Plate is="power">3</Plate></At>
      <At x={81} y={52}><Guard /></At>
    </div>
  );
}
