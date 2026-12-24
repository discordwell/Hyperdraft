/**
 * The door is the house the match is played in, and the deck that is chosen lives there; theirs is at home beyond the window.
 * The decks to choose from are in the picture too: six baskets on your blanket with somebody in each, and six who look in over
 * the sill. The frame's buttons lie over them (`door.css`). When a match is asked for all of them run into their basket, and
 * the page is turned to the same room.
 */
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { turnsBehind } from '../../../../turning';
import { say } from '../../../audio';
import { still } from '../../../kit/motion';
import type { Deck } from '../../../types';
import { lands, moves } from '../act';
import { FIRST, LATER, SHOWN, bake, type Job } from '../bake';
import { wordOf } from '../Blow';
import { Butterfly, catsAhead, makeAhead, useLayoutOf } from '../Board';
import { decksOf, introAhead } from '../Door';
import { Cat, Drawing, Head, Painted, Unseen, bodyOf, catJob, dense, pxFor } from '../Drawn';
import type { Layout } from '../layout';
import { frameOf, type Face } from '../paint/cat';
import { coatOf } from '../paint/coats';
import { BOWL_BOX } from '../paint/signs';
import { PlainRoom } from '../Plain';
import { panOf } from '../scene';
import type { Who } from '../types';
import type { Act, Actor, Cast } from './cast';
import { covers, leaves as leavesCover, uncovers } from './cover';
import { HOMES, basketAt, chinAt, isLow, isShort, livesIn, placesOf, zOf, type Lies, type Spot } from './places';
import { follows, isAwake, lives } from './life';
import { bows, jumps, rests, type Way } from './runs';
import './door.css';

/** One deck goes and the next comes, all within a second; so long until the match may be there; and so long the house waits for one that does not come. */
const GONE_MS = 620, COMES_MS = 170, APART_MS = 42, BOW_MS = 380, STARTS_MS = 960, FORGOTTEN_MS = 2600;
const WORDS: Record<string, string> = { karen: 'Manager!', reginald: 'Quite so.', mayhem3: 'Kneel.', gary: 'I saw that.', greg: 'Greg.', zoomies: 'NYOOOM' };

export function DoorPicture({ you, foe, going = false, decks = [] }: { you: string; foe: string; going?: boolean; decks?: Deck[] }) {
  const box = useRef<HTMLDivElement>(null), at = useLayoutOf(box), px = dense(), cast = useRef<Cast>(new Set()).current;
  const chosen = useRef({ you, foe });
  chosen.current = { you, foe };
  const { leaves, again } = useLeaving(going, box);
  useLayoutEffect(() => {
    const door = box.current?.closest<HTMLElement>('.t-door');
    if (!door) return;
    for (const [name, value] of Object.entries(placesOf(at))) door.style.setProperty(`--${name}`, name === 's' ? String(value) : `${value.toFixed(1)}px`);
    door.dataset.plan = isLow(at) ? 'low' : !at.phone ? 'desk' : isShort(at) ? 'short' : 'phone';
  }, [at]);
  useEffect(() => {
    if (leaves || !box.current) return;
    const ends = [lives(cast, box.current, at, (a) => chosen.current[a.who]), follows(cast, box.current, at)];
    return () => ends.forEach((end) => end());
  }, [cast, at, leaves]);
  const { arrives, unseen } = useArriving(at, you, foe, decks);
  useAhead(at, you, foe, decks);
  return <Unseen.Provider value={unseen}>
    <div ref={box} className="cats cats-home" data-phone={at.phone ? '' : undefined} data-arriving={arrives ? '' : undefined} style={{ '--k': at.s } as CSSProperties}>
      <PlainRoom at={at} />
      <Painted rank={FIRST} job={{ what: 'room', at, px }} className="cats-room" style={{ left: 0, top: 0, width: at.W, height: at.H }} />
      <House key={`foe${again}`} at={at} who="foe" deck={foe} decks={decks} leaves={leaves} back={again > 0} cast={cast} />
      <Painted rank={FIRST} job={{ what: 'hedge', at, px }} className="cats-hedge" style={{ left: at.win.x, top: at.hedge.y - 34 * at.k * at.s, width: at.win.w, height: at.hedge.h + 34 * at.k * at.s, zIndex: 7 }} />
      <Butterfly at={at} />
      {at.curtains.map(({ x, y, w, h }, i) => <Painted key={i} job={{ what: 'curtain', w, h, px, flip: i === 1 }} className="cats-curtain" stirs style={{ left: x, top: y, width: w, height: h, zIndex: 12, transformOrigin: i ? '80% 0' : '20% 0' }} />)}
      {decks.map((d, i) => <Peek key={d.id} deck={d.id} who="foe" spot={chinAt(at, i, decks.length)} out={leaves || d.id === foe} cast={cast} />)}
      <House key={`you${again}`} at={at} who="you" deck={you} decks={decks} leaves={leaves} back={again > 0} cast={cast} />
      <Painted rank={FIRST} job={{ what: 'lap', at, px }} className="cats-lap" style={{ left: 0, top: at.lap.y - 60, width: at.W, height: at.H - at.lap.y + 60, zIndex: 26 }} />
      {decks.map((d, i) => <Basket key={d.id} deck={d.id} spot={basketAt(at, i, decks.length)} at={at} chosen={d.id === you} leaves={leaves} cast={cast} />)}
    </div>
  </Unseen.Provider>;
}

/** A match has been asked for: they run, and the page may turn once they are away, or as soon as somebody presses. `going` ends a moment before the page turns; when it does not turn, they come out again. */
function useLeaving(going: boolean, box: React.RefObject<HTMLElement>): { leaves: boolean; again: number } {
  const [leaves, set] = useState(false), [again, comes] = useState(0);
  useEffect(() => {
    if (going && !leaves && !still() && !document.hidden) {
      set(true);
      box.current?.closest<HTMLElement>('.t-door')?.setAttribute('data-leaves', '');
      turnsBehind(new Promise<void>((away) => {
        const now = () => {
          clearTimeout(timer);
          window.removeEventListener('pointerdown', now, true);
          window.removeEventListener('keydown', now, true);
          if (box.current) covers(box.current);
          away();
        };
        const timer = setTimeout(now, STARTS_MS);
        window.addEventListener('pointerdown', now, true);
        window.addEventListener('keydown', now, true);
      }));
      say('scurry', { after: 0.05, gain: 2, pan: -0.2 });
    }
    if (going || !leaves) return;
    const door = box.current?.closest('.t-door'), forgotten = setTimeout(() => {
      turnsBehind(null);
      uncovers();
      door?.removeAttribute('data-leaves');
      set(false);
      comes((n) => n + 1);
    }, FORGOTTEN_MS);
    return () => clearTimeout(forgotten);
  }, [going, leaves, box]);
  useEffect(() => () => {
    turnsBehind(null);
    leavesCover();
  }, []);
  return { leaves, again };
}

/** Whoever is at home when the door opens comes into sight with all the others, once everybody is painted (`data-arriving`: a page that is turned to waits for it too). */
function useArriving(at: Layout, you: string, foe: string, decks: readonly Deck[]): { arrives: boolean; unseen: boolean } {
  const [arrives, set] = useState(true), [unseen, seen] = useState(true);
  useEffect(() => {
    if (!arrives) return;
    let live = true;
    void Promise.all(allIn(at, you, foe, decks).map((job) => bake(job))).then(() => live && set(false));
    return () => {
      live = false;
    };
  }, [arrives, at, you, foe, decks]);
  useEffect(() => { // a moment after: the last picture may hang in the same drawing in which they are shown
    if (!arrives) seen(false);
  }, [arrives]);
  return { arrives, unseen };
}
const allIn = (at: Layout, you: string, foe: string, decks: readonly Deck[]): Job[] => {
  const px = dense(), n = decks.length, basket = pxFor(basketAt(at, 0, Math.max(1, n)).u);
  return [
    ...([['you', you], ['foe', foe]] as const).flatMap(([who, deck]): Job[] => [...livesIn(at, who, deck).map((l) => catJob(l.k, l.pose, l.u * at.s)), { what: 'bowl', fill: 0.75, sick: false, px: pxFor(at[who].bowl.w / 150) }]),
    ...decks.flatMap(({ id }, i) => (HOMES[id] ? [catJob(HOMES[id].head, 'sit', chinAt(at, i, n).u), catJob(HOMES[id].head, 'sit', peeksAt(basketAt(at, i, n)).u)] : [])),
    ...(n ? (['basket-back', 'basket-front'] as const).map((name) => ({ what: 'sign', name, px: basket }) as const) : []),
    ...at.curtains.map(({ w, h }, i) => ({ what: 'curtain', w, h, px, flip: i === 1 }) as const),
  ];
};
/** Whoever looks out of a basket, from its feet. */
const peeksAt = ({ u }: Spot): Spot => ({ x: 0, y: -60 * u, u: u * 1.55 });

/** What will be wanted: the match's own things, the pages of the introduction, and the cats of a deck that is pointed at. */
function useAhead(at: Layout, you: string, foe: string, decks: readonly Deck[]): void {
  useEffect(() => {
    makeAhead();
    introAhead();
  }, []);
  useEffect(() => { // as they run when a match is asked for, and as their heads stand on the shelves when it begins
    for (const [who, deck] of [['you', you], ['foe', foe]] as const) {
      const head = HOMES[deck]?.head;
      if (head) void bake(catJob(head, 'sit', at[who].head.u * at.s));
      for (const l of livesIn(at, who, deck)) if (who === 'you' || l.head) void bake(catJob(l.k, 'leap', l.u * at.s));
      for (const l of livesIn(at, who, deck)) if (l.head) for (const face of ['left', 'right'] as const) void bake({ what: 'face', key: l.k, pose: 'sit', face, px: pxFor(l.u * at.s) });
    }
  }, [at, you, foe]);
  useEffect(() => {
    let live = true;
    void decksOf().then((of) => live && catsAhead(of.get(you) ?? [], of.get(foe) ?? []));
    return () => {
      live = false;
    };
  }, [you, foe]);
  useEffect(() => {
    const pointed = (e: PointerEvent) => {
      const one = (e.target as Element | null)?.closest?.('.t-seat-deck'), row = one?.parentElement, deck = one && decks[[...row!.children].indexOf(one)];
      if (!deck) return;
      const who: Who = row!.closest('.t-seat') === document.querySelector('.t-door .t-seat') ? 'you' : 'foe';
      for (const l of livesIn(at, who, deck.id)) void bake(catJob(l.k, l.pose, l.u * at.s), e.type === 'pointerdown' ? SHOWN : LATER);
    };
    window.addEventListener('pointerover', pointed, { passive: true });
    window.addEventListener('pointerdown', pointed, { passive: true });
    return () => {
      window.removeEventListener('pointerover', pointed);
      window.removeEventListener('pointerdown', pointed);
    };
  }, [at, decks]);
}

/** The cats of one deck, from when they come until they are gone. */
interface Crowd { n: number; deck: string; comes: boolean; gone: boolean }

function House({ at, who, deck, decks, leaves, back, cast }: { at: Layout; who: Who; deck: string; decks: readonly Deck[]; leaves: boolean; back: boolean; cast: Cast }) {
  const [crowds, set] = useState<Crowd[]>([{ n: 0, deck, comes: back, gone: false }]), last = crowds[crowds.length - 1];
  if (last.deck !== deck) set([...crowds.slice(-2).map((c) => ({ ...c, gone: true })), { n: last.n + 1, deck, comes: !still(), gone: false }]);
  const went = crowds.some((c) => c.gone);
  useEffect(() => {
    if (!went) return;
    say('scurry', { gain: who === 'you' ? -1 : -5, pitch: who === 'you' ? 0 : 3, pan: who === 'you' ? -0.2 : 0 });
    const timer = setTimeout(() => set((all) => all.filter((c) => !c.gone)), still() ? 0 : GONE_MS);
    return () => clearTimeout(timer);
  }, [went, last.n, who]);
  const bowl = at[who].bowl, b = bowl.w / 150, own = useRef<HTMLDivElement>(null);
  const spotOf = (id: string): Spot => basketAt(at, Math.max(0, decks.findIndex((d) => d.id === id)), Math.max(1, decks.length));
  return (
    <div ref={own} className="cats-house" data-who={who} style={who === 'foe' ? { height: at.hedge.y + at.hedge.h * 0.75, width: at.W } : undefined}>
      <span className="cats-at" style={{ left: bowl.x, top: bowl.y, zIndex: who === 'you' ? 20 : 4 }}><Painted job={{ what: 'bowl', fill: leaves ? 0 : 0.75, sick: false, px: pxFor(b) }} style={{ left: BOWL_BOX[0] * b, top: BOWL_BOX[1] * b, width: BOWL_BOX[2] * b, height: BOWL_BOX[3] * b }} /></span>
      {crowds.flatMap((c) => livesIn(at, who, c.deck).map((l, i) => <Lives key={`${c.n}${l.k}`} l={l} nth={i} who={who} at={at} basket={who === 'you' ? spotOf(c.deck) : null} comes={c.comes} gone={c.gone} leaves={leaves && !c.gone} cast={cast} />))}
    </div>
  );
}

/** One of them. `basket`: where it comes out and goes in; without one it is behind the hedge. */
const Lives = memo(function Lives({ l, nth, who, at, basket, comes, gone, leaves, cast }: { l: Lies; nth: number; who: Who; at: Layout; basket: Spot | null; comes: boolean; gone: boolean; leaves: boolean; cast: Cast }) {
  const el = useRef<HTMLSpanElement>(null), actor = useRef<Actor>(), came = useRef(false), { s } = at, u = l.u * s, pan = panOf(l.x, at), theirs = who === 'foe';
  /** From its place to the basket, or down behind the hedge. */
  const away = useMemo((): Way => (basket ? { x: basket.x - l.x, y: basket.y - 50 * basket.u - l.y, size: 0.5 } : { x: 0, y: at.hedge.y + at.hedge.h - l.y + 96 * u, size: 1 }), [basket?.x, basket?.y, basket?.u, l, at, u]); // eslint-disable-line react-hooks/exhaustive-deps
  const shelf = at[who].head, toShelf: Way = { x: shelf.x - l.x, y: shelf.y - l.y, size: shelf.u / l.u };
  const airborne = (to: Way): Act => (basket ? { pose: 'leap', flip: to.x < 0 } : {});
  const [act, shows] = useState<Act | null>(() => (comes && !still() ? airborne({ ...away, x: -away.x }) : null)), [look, looks] = useState<Face | null>(null), [says, speaks] = useState(0);
  const pose = act?.pose ?? l.pose, flip = act?.flip ?? l.flip;
  useLayoutEffect(() => {
    if (!el.current) return;
    const [hx, hy] = frameOf(l.k, l.pose).head, z = u * (coatOf(l.k).size ?? 1);
    const one: Actor = { k: l.k, who, lies: l, x: l.x + (l.flip ? -hx : hx) * z, y: l.y + hy * z, flip: l.flip, awake: isAwake(l.pose), el: el.current, turn: 0, shows, looks };
    actor.current = one;
    const run = comes && !came.current && bows(el.current, undefined, { from: away, ms: basket ? BOW_MS + 60 * Math.abs(away.x / at.W) : 300, delay: COMES_MS + nth * APART_MS, high: basket ? 120 * at.k * s : 0, z: basket ? 31 : zOf(at, who, l.y), hides: 'before' });
    const there = () => {
      came.current = true;
      if (run && el.current) rests(el.current);
      cast.add(one);
      shows(null);
      if (!run) return;
      lands(el.current?.querySelector('.cats-cat'), l.head ? 0.5 : 0.25);
      if (nth % 2 === 0) say(l.at === 'couch' ? 'pad' : l.head ? 'thump' : 'pad', { pan, theirs, gain: theirs ? -7 : -3 });
      if (l.head) say('mew', { pan, theirs, gain: theirs ? -9 : -5, pitch: theirs ? 3 : -1, after: 0.05 });
    };
    if (run) run.finished.then(there, () => {});
    else there();
    return () => {
      cast.delete(one);
      one.turn++;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [l]);
  /** The head of the house does not go away: it leaps on its shelf and waits there for the match. */
  const off = gone || leaves, up = leaves && l.head;
  useLayoutEffect(() => {
    const one = actor.current, own = el.current;
    if (!off || !one || !own) return;
    cast.delete(one);
    one.turn++;
    looks(null);
    own.style.removeProperty('--looks');
    if (up) {
      shows(null);
      const [sits, leaps] = own.querySelectorAll('.cats-cat');
      return void jumps(own, sits, leaps, toShelf, zOf(at, who, l.y))?.finished.then(() => say('thump', { pan: panOf(at[who].head.x, at), theirs, gain: theirs ? -5 : -1 }), () => {});
    }
    if (basket) shows({ pose: 'leap', flip: away.x < 0 });
    bows(own, away, { ms: basket ? 330 : 230, delay: nth * (basket ? 26 : 14), high: basket ? 90 * at.k * s : 0, z: basket ? 31 : zOf(at, who, l.y), hides: 'after' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [off]);
  const pressed = useCallback(() => {
    if (!actor.current || !cast.has(actor.current)) return;
    speaks((n) => n + 1);
    const high = 20 * u;
    moves(el.current?.querySelector('.cats-cat'), [{ transform: 'scale(1.06, .9)' }, { transform: `translateY(${-high}px) scale(.96, 1.06)`, offset: 0.4, easing: 'ease-in' }, { transform: 'scale(1.06, .92)', offset: 0.78 }, { transform: 'none' }], 360, { easing: 'ease-out' });
    say('mew', { pan, theirs, pitch: Math.round((1 - (coatOf(l.k).size ?? 1)) * 14) + (theirs ? 3 : 0), gain: theirs ? -5 : 0 });
  }, [cast, l.k, pan, theirs, u]);
  useEffect(() => {
    if (!says) return;
    const timer = setTimeout(() => speaks(0), 1250);
    return () => clearTimeout(timer);
  }, [says]);
  const [bx, by, bw, bh] = bodyOf(l.k, l.pose, u, l.flip);
  return (
    <span ref={el} className="cats-at cats-lives" data-does={act?.does} data-head={l.head ? '' : undefined} style={{ left: l.x, top: l.y, '--z': zOf(at, who, l.at === 'couch' || l.at === 'back' ? l.y - 20 * at.k * s : l.y) } as CSSProperties}>
      {act?.walks
        ? <span className="cats-walks" data-flip={flip ? '' : undefined}>{(['walk1', 'walk2'] as const).map((step) => <Cat key={step} k={l.k} pose={step} u={u} flip={flip} live={false} />)}</span>
        : <Cat k={l.k} pose={pose} u={u} flip={flip} face={act ? act.face : look} first={l.head && !comes} glances={up} className={up ? 'cats-waits' : ''} />}
      {up && <Cat k={l.k} pose="leap" u={u} flip={toShelf.x < 0} live={false} className="cats-leaps" />}
      {!off && !act?.walks && <i className="cats-pressed" style={{ left: bx, top: by, width: bw, height: bh }} onPointerDown={pressed} />}
      {says > 0 && <b key={says} className="cats-says" style={{ top: by - 2 * u, fontSize: Math.max(theirs ? 15 : 19, 25 * at.k * s) }}>{WORDS[l.k] ?? wordOf(l.k)}</b>}
    </span>
  );
});

const NOWHERE = { x: 0, y: 0 };
/** The head of a deck's house, that looks out of its basket or in at the window until its deck is chosen: then it is at home (`out`). `in`: what it stands in. */
const Peek = memo(function Peek({ deck, who, spot, in: { x: ix, y: iy } = NOWHERE, out, cast }: { deck: string; who: Who; spot: Spot; in?: { x: number; y: number }; out: boolean; cast: Cast }) {
  const el = useRef<HTMLSpanElement>(null), [act, shows] = useState<Act | null>(null), [look, looks] = useState<Face | null>(null), k = HOMES[deck]?.head, { x, y, u } = spot;
  useLayoutEffect(() => {
    if (out || !k || !el.current) return;
    const one: Actor = { k, who, lies: null, x: ix + x, y: iy + y - 26 * u, flip: false, awake: true, el: el.current, turn: 0, shows, looks };
    cast.add(one);
    return () => {
      cast.delete(one);
      one.turn++;
      shows(null);
      looks(null);
    };
  }, [out, k, who, x, y, ix, iy, u, cast]);
  if (!k) return null;
  return (
    <span ref={el} className="cats-at cats-peek" data-out={out ? '' : undefined} data-does={act?.does} style={{ left: x, top: y, zIndex: who === 'foe' ? 9 : undefined, '--deep': `${72 * u}px` } as CSSProperties}>
      <span className="cats-at cats-peek-up"><span className="cats-nod"><Head k={k} u={u} face={act ? act.face : look} style={{ top: -24 * u }} /></span></span>
    </span>
  );
});

function Basket({ deck, spot, at, chosen, leaves, cast }: { deck: string; spot: Spot; at: Layout; chosen: boolean; leaves: boolean; cast: Cast }) {
  const el = useRef<HTMLSpanElement>(null), { x, y, u } = spot, was = useRef(chosen), w = at.basket.w;
  const wobbles = (delay: number) => moves(el.current?.firstElementChild, [0, -5, 4, -3, 0].map((n) => ({ transform: `rotate(${n}deg)` })), 380, { delay });
  useEffect(() => { // some come out of it, or go in
    if (was.current !== chosen) wobbles(chosen ? COMES_MS : 240);
    was.current = chosen;
  }, [chosen]);
  useLayoutEffect(() => {
    if (!leaves || !el.current) return;
    if (!chosen) return void bows(el.current, { x: 0, y: at.H - y + 140 * u, size: 1 }, { ms: 300, delay: 90 + 25 * Math.abs(x / at.W) * 8, z: 27 });
    wobbles(180);
    bows(el.current, { x: at.basket.x - x, y: at.basket.y - 0.058 * w - y, size: w / 176 / u }, { ms: 360, delay: 560, z: 27 }); // there it stands in the match (`Tools`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaves]);
  return (
    <span ref={el} className="cats-at cats-basketed" style={{ left: x, top: y }}>
      <span className="cats-at">
        <Drawing name="basket-back" u={u} />
        <Peek deck={deck} who="you" spot={peeksAt(spot)} in={spot} out={chosen || leaves} cast={cast} />
        <Drawing name="basket-front" u={u} />
        {chosen && leaves && <Drawing name="basket" u={u} className="cats-filled" />}
      </span>
    </span>
  );
}
