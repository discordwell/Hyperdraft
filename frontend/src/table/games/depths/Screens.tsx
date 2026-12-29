/** Pictures outside a match, built from the same sea, boats and plates: the door, and the two of the introduction. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import { areDown, goDown, leaveDown } from './descent';
import { fetchHulls, hullOf, hullUrl } from './scene/hulls';
import { beginsAt, bothIn, measure } from './scene/layout';
import { grainOf, seaOf } from './scene/paint';
import { Guard, Loss, Plate } from './signs';

const Hull = ({ of, x, y, w, foe = false, dark = false }: { of: string; x: number; y: number; w: number; foe?: boolean; dark?: boolean }) => (
  <img className="dp-pic-hull" decoding="sync" data-dark={dark ? '' : undefined} src={hullUrl(hullOf({ art: `${of}.png` }))} alt="" style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, transform: `translate(-50%, -50%)${foe ? ' scaleX(-1)' : ''}` }} />
);
const At = ({ x, y, children }: { x: number; y: number; children: React.ReactNode }) => <span className="dp-pic-at" style={{ left: `${x}%`, top: `${y}%` }}>{children}</span>;

/** The Flagship of each fleet (`src/cards/depths/fleets/cards.py`). */
const FLAGSHIPS: Record<string, string> = { wolfpack: 'shadow_vector', silent: 'pressure_hull_veteran', carrier: 'wolf_at_the_door', deep: 'coelacanth_class' };

const flagshipOf = (deck: string) => hullOf({ art: `${FLAGSHIPS[deck]}.png` });
const thin = (deck: string) => (({ w, h }) => w / h)(flagshipOf(deck));

/** One of your fleet goes by at the Surface while one chooses: after the first second not one pixel of the door had moved (2026-12-29). */
const PASSES: Record<string, string> = { wolfpack: 'coastal_raider', silent: 'diesel_whisper', carrier: 'fleet_carrier_hiryu', deep: 'steam_pinnace' };
/** The door is the sea itself, painted before your eyes: your Flagship rides in it, and the shadow of theirs goes by. Once a match is asked for
 * both go down to where they lie when it opens (`descent.ts`). */
export function DoorSea({ you, foe, going = false }: { you: string; foe: string; going?: boolean }) {
  const own = useRef<HTMLSpanElement>(null);
  const [begun, setBegun] = useState(false), by = hullOf({ art: PASSES[you] ?? PASSES.carrier }), [{ water }] = useState(() => measure(window.innerWidth, window.innerHeight));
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
  useLayoutEffect(() => { // both lie in open water, wherever the page leaves it (2026-12-24: one had its tower under a deck, the other was cut off by the row)
    const door = own.current?.closest('.t-door');
    if (!door) return;
    const lay = () => {
      const page = own.current!.getBoundingClientRect(), { water } = measure(page.width, page.height), foot = door.querySelector('.t-door-foot'); // none in the wiki, where the sea stands small and alone (2026-12-24)
      const things = `.t-door-head > *, .t-seat, .t-door-foot${foot && getComputedStyle(foot).position === 'sticky' ? '' : ' > *'}`;
      const taken = [...door.querySelectorAll(things)].map((e) => e.getBoundingClientRect()).filter((r) => r.width).map((r) => ({ x: r.left - page.left, y: r.top - page.top, w: r.width, h: r.height }));
      const lies = bothIn({ w: page.width, h: page.height, water, taken }, thin(you), thin(foe));
      Object.entries(lies).forEach(([of, at]) => Object.entries(at).forEach(([k, n]) => own.current!.style.setProperty(`--${of}-${k}`, `${Math.round(n)}px`)));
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
  const went = useRef(false);
  useEffect(() => {
    const m = measure(window.innerWidth, window.innerHeight);
    if (going) goDown(own.current!, [beginsAt(m, 'you', flagshipOf(you)), beginsAt(m, 'foe', flagshipOf(foe))]);
    else if (went.current && document.querySelector('.t-door [role=alert]')) areDown(); // the match did not come, and the door says so
    else if (went.current) leaveDown();
    went.current = going;
  }, [going, you, foe]);
  return (
    <span ref={own} className="dp-door" data-arriving={begun ? undefined : ''} style={{ '--water': `${water}px` } as CSSProperties}>
      <i className="dp-door-rays" aria-hidden /><i className="dp-door-swell" aria-hidden />
      <span key={`by ${you}`} className="dp-door-by" aria-hidden><img decoding="async" src={hullUrl(by)} alt="" style={{ marginTop: `${-100 * by.line * (by.h / by.w)}%` }} /></span>
      <span key={`you ${you}`} className="dp-door-boat"><img className="dp-pic-hull" decoding="sync" src={hullUrl(flagshipOf(you))} alt="" /></span>
      <span key={`foe ${foe}`} className="dp-door-boat" data-dark=""><img className="dp-pic-hull" decoding="sync" data-dark="" src={hullUrl(flagshipOf(foe))} alt="" /></span>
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
