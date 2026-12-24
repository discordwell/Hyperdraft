/** Pictures outside a match, built from the same sea, boats and plates: the door, and the two of the introduction. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import { fetchHulls, hullOf, hullUrl } from './scene/hulls';
import { measure } from './scene/layout';
import { grainOf, seaOf } from './scene/paint';
import { Guard, Loss, Plate } from './signs';

const Hull = ({ of, x, y, w, foe = false, dark = false }: { of: string; x: number; y: number; w: number; foe?: boolean; dark?: boolean }) => (
  <img className="dp-pic-hull" decoding="sync" data-dark={dark ? '' : undefined} src={hullUrl(hullOf({ art: `${of}.png` }))} alt="" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, transform: `translate(-50%, -50%)${foe ? ' scaleX(-1)' : ''}` }} />
);
const At = ({ x, y, children }: { x: number; y: number; children: React.ReactNode }) => <span className="dp-pic-at" style={{ left: `${x}%`, top: `${y}%` }}>{children}</span>;

/** The Flagship of each fleet (`src/cards/depths/fleets/cards.py`). */
const FLAGSHIPS: Record<string, string> = { wolfpack: 'shadow_vector', silent: 'pressure_hull_veteran', carrier: 'wolf_at_the_door', deep: 'coelacanth_class' };

/** The door is the sea itself, painted before your eyes: your Flagship rides in it, and the shadow of theirs goes by. It is there when the match opens. */
export function DoorSea({ you, foe }: { you: string; foe: string }) {
  const own = useRef<HTMLSpanElement>(null);
  const [begun, setBegun] = useState(false);
  useEffect(() => {
    let live = true;
    const m = measure(window.innerWidth, window.innerHeight);
    const sea = seaOf(m, 0, grainOf(m));
    void sea.begun.then((canvas) => {
      if (!live) return;
      own.current?.prepend(canvas);
      setBegun(true);
    });
    void sea.done.then(() => fetchHulls()); // the match and the introduction find them there
    return () => { live = false; };
  }, []);
  useLayoutEffect(() => { // both lie in open water: yours under your decks, theirs beside what is said of theirs (2026-12-24: one had its tower under a deck, the other was cut off by the row)
    const door = own.current?.closest('.t-door');
    if (!door) return;
    const lay = () => {
      const at = (q: string) => [...door.querySelectorAll(q)].map((e) => e.getBoundingClientRect()), base = own.current!.getBoundingClientRect();
      const [decks] = at('.t-seat-decks'), [, theirs] = at('.t-seat-now'), foot = at('.t-door-foot > *'), words = at('.t-seat-words > *');
      if (!decks?.width || !theirs?.width || !foot.length) return;
      const low = Math.max(...at('.t-seat-decks').map((r) => r.bottom)) + 16, end = Math.min(...foot.map((r) => r.left)) - 40, room = base.bottom - low - 12;
      const right = Math.max(...words.map((r) => r.right), ...at('.t-seat-deck').map((r) => r.right)) + 28, free = base.right - right - 20;
      const set = (of: string, x: number, y: number, w: number, h: number) => Object.entries({ x: x - base.left, y: y - base.top, w, h }).forEach(([k, n]) => own.current!.style.setProperty(`--${of}-${k}`, `${Math.round(n)}px`));
      set('mine', (Math.max(decks.left - 40, base.left + 20) + end) / 2, low + room / 2, end - Math.max(decks.left - 40, base.left + 20), room);
      set('theirs', right + free / 2, theirs.top + theirs.height * 0.72, free, theirs.height * 0.8);
    };
    lay();
    const seen = new ResizeObserver(lay);
    seen.observe(door);
    return () => seen.disconnect();
  }, [you, foe]);
  const was = useRef({ you, foe });
  useEffect(() => { // the one that is chosen comes up, as it goes into the water of a match
    const comes = was.current.you !== you ? 'you' : was.current.foe !== foe ? 'foe' : null;
    was.current = { you, foe };
    if (comes) say(comes === 'you' ? 'slides' : 'shadow', { pan: comes === 'you' ? -0.5 : 0.6 });
  }, [you, foe]);
  const fit = (deck: string) => ({ '--thin': (({ w, h }) => (w / h).toFixed(2))(hullOf({ art: `${FLAGSHIPS[deck]}.png` })) }) as CSSProperties;
  return (
    <span ref={own} className="dp-door" data-arriving={begun ? undefined : ''}>
      <span key={`you ${you}`} className="dp-door-boat" style={fit(you)}><img className="dp-pic-hull" decoding="sync" src={hullUrl(hullOf({ art: `${FLAGSHIPS[you]}.png` }))} alt="" /></span>
      <span key={`foe ${foe}`} className="dp-door-boat" data-dark="" style={fit(foe)}><img className="dp-pic-hull" decoding="sync" data-dark="" src={hullUrl(hullOf({ art: `${FLAGSHIPS[foe]}.png` }))} alt="" /></span>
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
      <At x={81} y={52}><Guard who="can" /></At>
    </div>
  );
}
