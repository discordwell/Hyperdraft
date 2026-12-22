/** Pictures outside a match: the door, a deck's head, and the two of the introduction. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Deck } from '../../types';
import { FIRST } from './bake';
import { makeAhead, windowBox } from './Board';
import { Cat, Drawing, Num, Painted, dense, pxFor } from './Drawn';
import { useStirring } from './idle';
import { layoutOf } from './layout';
import type { Mood } from './paint/cat';
import type { PoseName } from './paint/poses';
import { BOWL_BOX, type Sign } from './paint/signs';
import { PlainRoom } from './Plain';
import rules from './rules.json';
import { Tag, Token } from './Signs';

/** A picture drawn for `w` by `h` that fills the box it is given. */
function Scene({ w, h, cover = false, className = '', of, children }: { w: number; h: number; cover?: boolean; className?: string; of?: string; children: ReactNode }) {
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
  useStirring(box);
  return (
    <div ref={box} className={`cats-scene ${className}`} data-of={of}>
      {z > 0 && <div style={{ position: 'absolute', left: '50%', top: '50%', width: w, height: h, transform: `translate(-50%, -50%) scale(${z})` }}>{children}</div>}
    </div>
  );
}

const Sat = ({ k, x, y, u, pose = 'sit', mood, flip }: { k: string; x: number; y: number; u: number; pose?: PoseName; mood?: Mood; flip?: boolean }) => (
  <Cat k={k} pose={pose} mood={mood} u={u} flip={flip} style={{ left: x, top: y }} />
);

function BowlAt({ x, y, w, fill, sick = false }: { x: number; y: number; w: number; fill: number; sick?: boolean }) {
  const u = w / 150;
  return (
    <span className="cats-at" style={{ left: x, top: y }}>
      <Painted job={{ what: 'bowl', fill, sick, px: pxFor(u) }} style={{ left: BOWL_BOX[0] * u, top: BOWL_BOX[1] * u, width: BOWL_BOX[2] * u, height: BOWL_BOX[3] * u }} />
    </span>
  );
}

const Plate = ({ n, x, y, h, sick, className = '' }: { n: number; x: number; y: number; h: number; sick?: boolean; className?: string }) => (
  <span className={`cats-plate cats-intro-plate ${className}`} data-sick={sick ? '' : undefined} style={{ left: x, top: y, '--h': `${h}px` } as CSSProperties}><Num size={h * 0.68}>{n}</Num></span>
);

const ROOM = layoutOf(1728, 894), BEAM = { x: 800, y: 660 };

/** The odd thing first, in the room itself: two cats meet on the sill, and both lie down where the one who led said, in the house of the winner. */
export function TrickPicture() {
  const { you, stand } = ROOM;
  return (
    <Scene w={1728} h={894} cover className="cats-intro">
      <PlainRoom at={ROOM} />
      <Painted rank={FIRST} job={{ what: 'room', at: ROOM, px: 0.75 }} className="cats-room" style={{ left: 0, top: 0, width: ROOM.W, height: ROOM.H }} />
      <Painted rank={FIRST} job={{ what: 'hedge', at: ROOM, px: 0.75 }} className="cats-hedge" style={{ left: ROOM.win.x, top: ROOM.hedge.y - 34, width: ROOM.win.w, height: ROOM.hedge.h + 34 }} />
      <div className="cats-place" data-stake="" style={{ left: you.touch.sunbeam.x, top: you.touch.sunbeam.y, width: you.touch.sunbeam.w, height: you.touch.sunbeam.h }} />
      <BowlAt x={you.bowl.x} y={you.bowl.y} w={you.bowl.w} fill={0.5} />
      <span className="cats-intro-each" style={{ left: you.bowl.x, top: you.bowl.y + 88 }}><Num size={64}>{rules.bowl}</Num> a cat</span>
      <span className="cats-intro-each" style={{ left: BEAM.x, top: BEAM.y + 104 }}><Num size={64}>{rules.sunbeam}</Num> a cat</span>
      <span className="cats-intro-each" data-couch="" style={{ left: you.couch.x + you.couch.w / 2, top: you.couch.y - 96 }}><Num size={64}>{`+${rules.couch}`}</Num> for your cats</span>
      <div className="cats-intro-token"><Token place="sunbeam" size={190} /></div>
      <span className="cats-at cats-intro-home" style={{ left: BEAM.x - 130, top: BEAM.y }}><Cat k="biscuit" pose="curl" u={1.9} /></span>
      <span className="cats-at cats-intro-home" style={{ left: BEAM.x + 150, top: BEAM.y + 12 }}><Cat k="brigadier" pose="stretch" u={1.7} /></span>
      <span className="cats-at cats-intro-meet" style={{ left: stand.foe.x + 40, top: stand.foe.y, '--to-x': '420px', '--to-y': '220px' } as CSSProperties}><Cat k="biscuit" pose="sit" mood="back" u={2.5} /><Tag r={54} style={{ left: 0, top: -112 }}>7</Tag></span>
      <span className="cats-at cats-intro-meet" style={{ left: stand.you.x - 20, top: stand.you.y, '--to-x': '-30px', '--to-y': '230px' } as CSSProperties}><Cat k="brigadier" pose="sit" u={2.5} /><Tag r={54} won style={{ left: 0, top: -122 }}>11</Tag></span>
    </Scene>
  );
}

const ROUND: [string, number, number, PoseName, PoseName, boolean][] = [
  ['dinners', 252, 214, 'eatfront', 'curl', false], ['toby', 392, 214, 'eatfront', 'sprawl', true], ['cinnamon', 178, 274, 'eat', 'belly', false], ['snuggles', 462, 274, 'eat', 'sprawl', true],
];

/** What the bowl holds, and what one cat more does to everybody there. */
export function HousePicture() {
  const back = ROUND.slice(0, 2), front = ROUND.slice(2);
  const well = ([k, x, y, pose, , flip]: (typeof ROUND)[number]) => <Sat key={k} k={k} x={x} y={y} u={1.35} pose={pose} flip={flip} />;
  const ill = ([k, x, y, , pose, flip]: (typeof ROUND)[number]) => <Sat key={k} k={k} x={x} y={y} u={1.35} pose={pose} flip={flip} mood="sick" />;
  return (
    <Scene w={640} h={340} cover className="cats-intro">
      <div className="cats-intro-floor" />
      <div className="cats-intro-well">
        {back.map(well)}<BowlAt x={322} y={262} w={186} fill={1} />{front.map(well)}
        <Plate n={rules.holds * rules.bowl} x={322} y={62} h={76} />
      </div>
      <span className="cats-at cats-intro-comes" style={{ left: 330, top: 326 }}><Cat k="kevin" pose="leap" u={1.35} flip /></span>
      <div className="cats-intro-ill">
        {back.map(ill)}<BowlAt x={322} y={262} w={186} fill={1.5} sick />{front.map(ill)}<Sat k="kevin" x={330} y={330} u={1.35} pose="belly" mood="sick" />
        <Plate n={(rules.holds + 1) * rules.sick} x={322} y={62} h={76} sick />
      </div>
    </Scene>
  );
}

/** The door opens on the room itself, at dusk; painted here, it is there when the match begins. */
export function DoorPicture() {
  const [at] = useState(() => { const { w, h } = windowBox(); return layoutOf(w, h); });
  useEffect(makeAhead, []);
  return <div className="cats-door"><Painted rank={FIRST} job={{ what: 'room', at, px: dense() }} late={1} /></div>;
}

/** The head of the deck's house beside what it is fond of. */
const FOND: Record<string, [sign: Sign, x: number, y: number, u: number] | undefined> = {
  karen: ['couch', 75, 128, 1.16], reginald: ['sunbeam', 112, 44, 0.62], mayhem3: ['bowl', 118, 136, 0.56], gary: ['blanket', 26, 138, 0.62], greg: ['yarn-off', 122, 126, 0.42], zoomies: ['clock', 122, 118, 0.56],
};

export function DeckFace({ deck }: { deck: Deck }) {
  const head = deck.art?.split(':')[1] ?? 'karen', fond = FOND[head], behind = head === 'karen' || head === 'reginald';
  const thing = fond && <Drawing name={fond[0]} n={fond[0] === 'clock' ? 3 : undefined} u={fond[3]} style={{ left: fond[1], top: fond[2] }} />;
  return <Scene w={150} h={150} className="cats-deck" of={head}>{behind && thing}<Cat k={head} pose="sit" u={1.02} first style={{ left: 72, top: 134 }} />{!behind && thing}</Scene>;
}

/** A cat's picture in the wiki, painted once it comes into sight. Where there is little room, only the face. */
export function CatPicture({ art, width }: { art: string; width: number }) {
  const box = useRef<HTMLSpanElement>(null), [seen, see] = useState(typeof IntersectionObserver === 'undefined'), small = width < 100;
  useEffect(() => {
    if (!box.current || seen) return;
    const watch = new IntersectionObserver(([e]) => e.isIntersecting && see(true), { rootMargin: '300px' });
    watch.observe(box.current);
    return () => watch.disconnect();
  }, [seen]);
  const k = art.slice(art.indexOf(':') + 1);
  return (
    <span ref={box} className="cats-art">
      {seen && <Scene w={small ? 100 : 170} h={small ? 66 : 146} cover={small} className="cats-deck"><Cat k={k} pose="sit" u={1.06} live={false} style={small ? { left: 50, top: 128 } : { left: 82, top: 138 }} /></Scene>}
    </span>
  );
}
