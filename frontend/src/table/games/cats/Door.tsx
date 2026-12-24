/** Pictures outside a match: the door, a deck's head, and the two of the introduction. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { say } from '../../audio';
import type { Deck } from '../../types';
import { FIRST, LATER, bake } from './bake';
import { catsAhead, makeAhead } from './Board';
import { Cat, Drawing, Num, Painted, catJob, dense, pxFor } from './Drawn';
import { useStirring } from './idle';
import { layoutOf, windowBox } from './layout';
import type { Mood } from './paint/cat';
import type { PoseName } from './paint/poses';
import { BOWL_BOX, type Sign } from './paint/signs';
import { PlainRoom } from './Plain';
import rules from './rules.json';
import { Patch, Tag, Token } from './Signs';
import type { Breed } from './types';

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
  <Cat k={k} pose={pose} mood={mood} u={u} flip={flip} first style={{ left: x, top: y }} />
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

// On a phone the picture is nearly square: a higher room, and everything in it larger.
const SMALL = typeof window !== 'undefined' && window.innerWidth < 700, HIGH = SMALL ? 1400 : 894, ROOM = layoutOf(1728, HIGH), BIG = SMALL ? 1.5 : 1;


/** The odd thing first, in the room itself: two cats meet on the sill, and both lie down where the one who led said, in the house of the winner. */
export function TrickPicture() {
  const { you, stand } = ROOM, sun = you.touch.sunbeam, beam = { x: 800, y: sun.y + sun.h * 0.72 }, sill = stand.you.y;
  const each = (x: number, y: number, n: string | number, words: string, couch = false) => (
    <span className="cats-intro-each" data-couch={couch ? '' : undefined} style={{ left: x, top: y, scale: `${BIG}` }}><Num size={64}>{n}</Num> {words}</span>
  );
  const meets = (k: string, x: number, tag: number, to: number, won: boolean) => (
    <span className="cats-at cats-intro-meet" style={{ left: x, top: sill, '--to-x': `${to - x}px`, '--to-y': `${beam.y - sill}px` } as CSSProperties}>
      <Cat k={k} pose="sit" mood={won ? 'up' : 'back'} u={2.5 * BIG} first /><Tag r={54 * BIG} won={won} style={{ left: 0, top: -115 * BIG }}>{tag}</Tag>
    </span>
  );
  return (
    <Scene w={1728} h={HIGH} cover className="cats-intro">
      <PlainRoom at={ROOM} />
      <Painted rank={FIRST} job={{ what: 'room', at: ROOM, px: 0.75 }} className="cats-room" style={{ left: 0, top: 0, width: ROOM.W, height: ROOM.H }} />
      <Painted rank={FIRST} job={{ what: 'hedge', at: ROOM, px: 0.75 }} className="cats-hedge" style={{ left: ROOM.win.x, top: ROOM.hedge.y - 34, width: ROOM.win.w, height: ROOM.hedge.h + 34 }} />
      <div className="cats-place" data-stake="" style={{ left: sun.x, top: sun.y, width: sun.w, height: sun.h }} />
      <BowlAt x={you.bowl.x} y={you.bowl.y} w={you.bowl.w * BIG} fill={0.5} />
      {each(you.bowl.x, you.bowl.y + 60 * BIG, rules.bowl, 'a cat')}
      {each(800, sun.y + sun.h + 30 * BIG, rules.sunbeam, 'a cat')}
      {each(you.couch.x + you.couch.w / 2 - (BIG - 1) * 60, you.couch.y - 96, `+${rules.couch}`, 'for your cats', true)}
      <div className="cats-intro-token" style={{ left: 640 - 95 * BIG, top: sill - 210 * BIG }}><Token place="sunbeam" size={190 * BIG} /></div>
      <span className="cats-at cats-intro-home" style={{ left: beam.x - 130 * BIG, top: beam.y }}><Cat k="delilah" pose="curl" u={1.9 * BIG} first /></span>
      <span className="cats-at cats-intro-home" style={{ left: beam.x + 150 * BIG, top: beam.y + 12 }}><Cat k="brigadier" pose="stretch" u={1.7 * BIG} first /></span>
      {meets('delilah', stand.foe.x + 40, 7, beam.x - 130 * BIG, false)}
      {meets('brigadier', stand.you.x - 20, 11, beam.x + 150 * BIG, true)}
    </Scene>
  );
}

const ROUND: [string, number, number, PoseName, PoseName, boolean][] = [
  ['landlord', 252, 214, 'eatfront', 'curl', false], ['ottoman', 392, 214, 'eatfront', 'sprawl', true], ['biscuit', 178, 274, 'eat', 'belly', false], ['pomf', 462, 274, 'eat', 'sprawl', true],
];

const IN_ROUND = 1.35, KIND_U = SMALL ? 0.94 : 0.86, PATCH = SMALL ? 66 : 50;

const KIND: Record<Breed, string> = { sleek: `Leads: ${rules.leads} better`, fluffy: 'Loses: goes home', scrappy: 'Leads: smaller wins', sneaky: 'Leads unseen' };

/** The four patches, each on a cat that does what its kind does: it leads better, it goes home, the small one wins, nobody sees it. */
function Kinds({ w, h }: { w: number; h: number }) {
  const floor = h - (SMALL ? 46 : 42), u = KIND_U, mid = SMALL ? w * 0.62 : w * 0.56;
  const sits = (k: string, x: number, n: number, won: boolean, size = u) => (
    <span className="cats-at" style={{ left: x, top: floor }}><Cat k={k} pose="sit" mood={won ? 'up' : 'back'} u={size} first /><Tag r={21 * size + 2} won={won} style={{ left: 0, top: -46 * size }}>{n}</Tag></span>
  );
  const kind = (of: Breed, children: ReactNode) => (
    <div className="cats-kinds" data-kind={of} style={{ width: w, height: h }}>
      <i style={{ top: floor - 16 }} />
      {children}
      <Patch of={of} size={PATCH} style={{ position: 'absolute', left: 8, top: 8 }} />
      <b>{KIND[of]}</b>
    </div>
  );
  return (
    <div className="cats-intro-kinds" data-small={SMALL ? '' : undefined}>
      {kind('sleek', sits('brigadier', mid, 9 + rules.leads, true))}
      {kind('fluffy', <>
        <Drawing name="couch" u={u} style={{ left: mid, top: floor - 2 }} />
        <span className="cats-at cats-intro-walks" style={{ left: mid - 34, top: floor }}><Cat k="biscuit" pose="leap" u={u * 0.84} first /></span>
        <span className="cats-at cats-intro-lies" style={{ left: mid, top: floor - 24 * u }}><Cat k="biscuit" pose="curl" u={u * 0.72} first /></span>
      </>)}
      {kind('scrappy', <>{sits('brigadier', mid + w * 0.2, 9, false, u * 0.92)}{sits('earl', mid - w * 0.16, 5, true, u * 0.92)}</>)}
      {kind('sneaky', <><Drawing name="blanket" u={u} style={{ left: mid, top: floor }} /><Tag r={21 * u + 2} style={{ left: mid, top: floor - 44 * u }}>?</Tag></>)}
    </div>
  );
}

/** The pages of the introduction, painted while the person is still at the door: a page that is turned to stands there whole. */
function introAhead() {
  for (const what of ['room', 'hedge'] as const) void bake({ what, at: ROOM, px: 0.75 }, LATER);
  const cat = (k: string, u: number, pose: PoseName = 'sit', mood: Mood = 'up') => void bake(catJob(k, pose, u, mood), LATER);
  const sign = (name: Sign, u: number, n?: number) => void bake({ what: 'sign', name, px: pxFor(u), ...(n === undefined ? {} : { n }) }, LATER);
  cat('delilah', 2.5 * BIG, 'sit', 'back');
  cat('brigadier', 2.5 * BIG);
  cat('delilah', 1.9 * BIG, 'curl');
  cat('brigadier', 1.7 * BIG, 'stretch');
  sign('sunbeam', (190 * BIG) / 118);
  for (const [k, , , well, ill] of ROUND) {
    cat(k, IN_ROUND, well);
    cat(k, IN_ROUND, ill, 'sick');
  }
  cat('eduardo', IN_ROUND, 'belly', 'sick');
  for (const [fill, sick] of [[1, false], [1.5, true]] as const) void bake({ what: 'bowl', fill, sick, px: pxFor(186 / 150) }, LATER);
  cat('brigadier', KIND_U);
  cat('brigadier', KIND_U * 0.92, 'sit', 'back');
  cat('earl', KIND_U * 0.92);
  cat('biscuit', KIND_U * 0.84, 'leap');
  cat('biscuit', KIND_U * 0.72, 'curl');
  sign('couch', KIND_U);
  sign('blanket', KIND_U);
  for (const of of ['sleek', 'fluffy', 'scrappy', 'sneaky'] as const) sign(of, PATCH / 100, of === 'sleek' ? rules.leads : undefined);
}

/** What each patch says; and what the bowl holds, and what one cat more does to everybody there. */
export function HousePicture() {
  const W = 640, H = SMALL ? 522 : 340, row = SMALL ? 162 : 176, z = SMALL ? 0.68 : 0.57;
  const back = ROUND.slice(0, 2), front = ROUND.slice(2);
  const well = ([k, x, y, pose, , flip]: (typeof ROUND)[number]) => <Sat key={k} k={k} x={x} y={y} u={IN_ROUND} pose={pose} flip={flip} />;
  const ill = ([k, x, y, , pose, flip]: (typeof ROUND)[number]) => <Sat key={k} k={k} x={x} y={y} u={IN_ROUND} pose={pose} flip={flip} mood="sick" />;
  const side = (left: number, children: ReactNode) => <div style={{ position: 'absolute', left, top: H - 340 * z, width: W, height: 340, transform: `scale(${z})`, transformOrigin: '0 0' }}>{children}</div>;
  return (
    <Scene w={W} h={H} cover className="cats-intro">
      <div className="cats-intro-floor" />
      {side(-322 * z + 136, <>{back.map(well)}<BowlAt x={322} y={262} w={186} fill={1} />{front.map(well)}</>)}
      {side(-322 * z + 456, <>{back.map(ill)}<BowlAt x={322} y={262} w={186} fill={1.5} sick />{front.map(ill)}<Sat k="eduardo" x={330} y={330} u={IN_ROUND} pose="belly" mood="sick" /></>)}
      <Plate n={rules.holds * rules.bowl} x={274} y={H - 128} h={SMALL ? 60 : 48} />
      <Plate n={(rules.holds + 1) * rules.sick} x={592} y={H - 128} h={SMALL ? 60 : 48} sick />
      <Kinds w={SMALL ? W / 2 : W / 4} h={row} />
    </Scene>
  );
}

interface Told { cards: { key: { name: string }; art: string }[]; decks: { name: string; cards: { key: { name: string } }[] }[] }

/** Which cats a deck holds, as its page in the wiki tells it; asked once. Without an answer nothing is painted ahead. */
let told: Promise<Map<string, string[]>> | undefined;
const decks = () => (told ??= fetch('/api/wiki/cats').then((r) => r.json() as Promise<Told>).then(({ cards, decks }) => {
  const key = new Map(cards.map((c) => [c.key.name, c.art.slice(c.art.indexOf(':') + 1)]));
  return new Map(decks.map((d) => [d.name, d.cards.flatMap((c) => key.get(c.key.name) ?? [])]));
}).catch(() => new Map<string, string[]>()));

const doorAt = () => { const { w, h } = windowBox(); return layoutOf(w, h); };
const PAINT_MS = 900; // nobody waits longer than this for a room

/** Painted while the shelf still stands, so that its box opens into the room and not into plain dark blue (2026-12-23); the heads of the decks come right behind. */
export function doorAhead(): Promise<unknown> {
  const at = doorAt(), room = (at.phone ? ['room'] as const : ['room', 'lap'] as const).map((what) => bake({ what, at, px: dense() }, FIRST));
  for (const u of [SMALLER, LARGE]) for (const head of Object.keys(FOND)) void bake(catJob(head, 'sit', u));
  return Promise.race([Promise.all(room), new Promise((then) => setTimeout(then, PAINT_MS))]);
}

/** The door opens on the room itself, at dusk; it is painted here, and so are the cats of the two decks, and all is there when the match begins. */
export function DoorPicture({ you, foe }: { you: string; foe: string }) {
  const [at] = useState(doorAt);
  useEffect(() => {
    for (const head of Object.keys(FOND)) void bake(catJob(head, 'sit', LARGE), LATER); // whoever is picked next is there at once
    makeAhead();
    introAhead();
  }, []);
  useEffect(() => {
    let live = true;
    void decks().then((of) => live && catsAhead(of.get(you) ?? [], of.get(foe) ?? []));
    return () => {
      live = false;
    };
  }, [you, foe]);
  return (
    <div className="cats-door">
      <Painted rank={FIRST} job={{ what: 'room', at, px: dense() }} late={1} />
      {!at.phone && <Painted rank={FIRST} job={{ what: 'lap', at, px: dense() }} className="cats-door-lap" style={{ aspectRatio: `${at.W} / ${at.H - at.lap.y + 60}` }} />}
    </div>
  );
}

/** The head of the deck's house beside what it is fond of. */
const FOND: Record<string, [sign: Sign, x: number, y: number, u: number] | undefined> = {
  karen: ['couch', 75, 128, 1.16], reginald: ['sunbeam', 112, 44, 0.62], mayhem3: ['bowl', 118, 136, 0.56], gary: ['blanket', 26, 138, 0.62], greg: ['yarn-off', 122, 126, 0.42], zoomies: ['clock', 122, 118, 0.56],
};

/** How large the cat of a deck is, and that of the chosen one. */
const SMALLER = 1.02, LARGE = 1.37;

export function DeckFace({ deck }: { deck: Deck }) {
  const box = useRef<HTMLDivElement>(null), [tall, setTall] = useState(false); // the one that is chosen has a picture higher than it is wide: a larger cat
  useLayoutEffect(() => setTall(!!box.current && box.current.clientHeight > box.current.clientWidth * 1.2), []);
  const head = deck.art?.split(':')[1] ?? 'karen', chosen = useRef(head);
  useEffect(() => { // another cat hops into the large picture, and says so
    if (tall && chosen.current !== head) say('lift', { after: 0.09 });
    chosen.current = head;
  }, [head, tall]);
  const fond = FOND[head], behind = head === 'karen' || head === 'reginald', z = tall ? LARGE / SMALLER : 1, high = tall ? 210 : 150, floor = high - (tall ? 24 : 16);
  const thing = fond && <Drawing name={fond[0]} n={fond[0] === 'clock' ? 3 : undefined} u={fond[3] * z} style={{ left: 75 + (fond[1] - 75) * (tall ? 1.14 : 1), top: floor + (fond[2] - 134) * z }} />;
  return <div ref={box} className="cats-portrait"><Scene key={head} w={150} h={high} className="cats-deck" of={head}>{behind && thing}<Cat k={head} pose="sit" u={SMALLER * z} first style={{ left: 72, top: floor }} />{!behind && thing}</Scene></div>;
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
