/** What the frame draws over a board: the held card, the line to what it is aimed at, the opponent's move as it is announced, and notes. */
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { LOSES, POINTER, usePlay, type Play } from '../here';
import { Laurel } from '../MatchSigns';
import { aboutOf } from '../module';
import type { Step, Who } from '../types';
import { played as playedOf } from '../beats';
import { TABLE, place as spotOf, refusalOf, thing } from './acting';
import { clearOf, covered, leavesAt, upFrom, type Box } from './clear';
import { GONE, UNSEEN, zonesOf } from './compare';
import { goesFar, wayOf, LATE_MS, type Point, type Way } from './drift';
import { follow, lean, type Carried } from './carry';
import { within } from './flies';
import { awayBy, copyOf, still } from './motion';
import { CardBack } from './face';
import { asPlayed, comesFrom, comesUp, type Up } from './shown';
import { roomIn } from './Inspect';
import { Skull } from './icons';
import { neededOf } from './signs';
import { Words } from './Words';

/** The middle of the side of a box that faces a point: a line that ends there leaves what is inside to be read. */
function edge(r: DOMRect, to: { x: number; y: number }): { x: number; y: number } {
  const c = middle(r);
  const across = Math.abs(to.x - c.x) * r.height > Math.abs(to.y - c.y) * r.width;
  return across ? { x: to.x < c.x ? r.left : r.right, y: c.y } : { x: c.x, y: to.y < c.y ? r.top : r.bottom };
}

/** Where a step puts its thing: a place has one name in your moves and one in the other side's. */
const placeOf = (step: Step) => `${step.by === 'foe' ? 'theirs' : 'place'}:${step.placement}`;
const middle = (r: DOMRect) => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

const FALL_MS = 120; // let go over its place, it is down there before the answer can have come
const HOME_MS = 260;
const VAST = 0.3; // of the window
const FINGER = 0.34; // of its height a card is held above the finger that would cover it

/** What the pointer has been carrying: whose card, on which step, and how it hung there last. */
interface Hung {
  id: string;
  n: number | undefined;
  at: Carried;
  w: number;
  /** How much larger than its own size the game's CSS draws a held card. */
  drawn: number;
}

/** The held card on its way with the pointer, or a line from it when what it asks for is a target. */
export function Held() {
  const play = usePlay();
  const { hold, by, aim, sent, el, pointer, ways, carried, points, notes, readAt, table: { step, coming } } = play;
  const box = useRef<HTMLDivElement>(null);
  const hung = useRef<Hung | null>(null);
  const told = useRef(notes);
  const source = hold?.source ?? null;
  const from = hold?.picked.length ? el(`ghost:${source}`) ?? [...hold.picked].reverse().map(el).find((e) => e?.getClientRects().length) ?? null : null; // a place that is gone once it is chosen has no edge to start from
  const lines = points && !ways && !(play.aimed && !aim);

  useLayoutEffect(() => {
    const own = box.current, was = hung.current, refused = notes !== told.current && !!notes?.at;
    told.current = notes;
    if (!own) return;
    if (!carried || source === null) {
      hung.current = null;
      own.replaceChildren();
      // Not played: it goes home by itself. After a new board everything has gone where it stands (motion.tsx).
      const home = was && was.n === step?.n && coming?.source !== was.id ? el(thing(was.id)) : null, to = home?.getBoundingClientRect();
      if (!was || !home || !to?.width || still() || typeof home.animate !== 'function' || home.dataset.ownWay !== undefined) return;
      const grown = (was.w * was.drawn * was.at.grown) / to.width, scale = String(grown);
      const { x, y } = awayBy(home, was.at.x - to.left - to.width / 2, was.at.y - to.top - to.height / 2, grown);
      const stands = (dx: number, offset?: number): Keyframe => ({ translate: `${x + dx}px ${y}px`, scale, opacity: 1, zIndex: 60, ...(offset !== undefined && { offset }) });
      home.animate(
        [...(refused ? [stands(0), stands(-11, 0.1), stands(10, 0.22), stands(-7, 0.34), stands(4, 0.43)] : []), { ...stands(0, refused ? 0.5 : 0), easing: 'cubic-bezier(.35,0,.2,1)' }, { translate: '0 0', scale: '1', opacity: 1, zIndex: 60 }],
        { duration: refused ? HOME_MS * 2 : HOME_MS },
      );
      return;
    }
    const lies = el(thing(source));
    if (!lies) return;
    const copy = copyOf(lies), w = lies.offsetWidth, h = lies.offsetHeight, r = readAt.current?.id === source ? readAt.current.rect : lies.getBoundingClientRect(); // it was being read: large, over its place
    readAt.current = null;
    copy.removeAttribute('style');
    copy.className = `${lies.className} t-held-card`;
    copy.dataset.copyOf = source; // not `data-carried`: that hides the card it is a copy of
    Object.assign(copy.style, { position: 'absolute', left: `${-w / 2}px`, top: `${-h / 2}px`, bottom: 'auto', width: `${w}px`, height: `${h}px`, margin: '0', transform: 'none' });
    const shadow = document.createElement('span');
    shadow.className = 't-held-shadow';
    copy.append(shadow);
    own.style.transform = '';
    own.replaceChildren(copy);
    own.dataset.from = lies.closest('[data-hand]') ? 'hand' : 'table';
    const drawn = copy.getBoundingClientRect().width / w || 1;
    hung.current = { id: source, n: step?.n, w, drawn, at: { x: r.left + r.width / 2, y: r.top + r.height / 2, vx: 0, vy: 0, grown: r.width / w / drawn || 1 } };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, carried, el]);

  useLayoutEffect(() => {
    const own = box.current, has = hung.current;
    if (!carried || !own || !has) return;
    let frame = 0, last = performance.now();
    const calm = still();
    const put = (lies = 1) => {
      const { x, y, grown } = has.at, tilt = lean(has.at, calm ? 0 : lies);
      own.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) perspective(900px) rotateX(${tilt.x.toFixed(2)}deg) rotateY(${tilt.y.toFixed(2)}deg) rotateZ(${tilt.z.toFixed(2)}deg) scale(${grown.toFixed(3)})`;
    };
    if (sent) {
      // Down where it will stand, as far as that is seen already; there it waits for the answer.
      const first = { ...has.at }, began = last;
      const spot = (el(`ghost:${source}`) ?? (aim?.startsWith('place:') ? el(aim) : null))?.getBoundingClientRect();
      const size = (own.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0, small = !!spot?.width && spot.width < size * 1.8;
      const to = small ? { x: spot!.left + spot!.width / 2, y: spot!.top + spot!.height / 2 } : first;
      const fall = () => {
        const t = calm ? 1 : Math.min(1, (performance.now() - began) / FALL_MS), down = t * t;
        has.at = { x: first.x + (to.x - first.x) * down, y: first.y + (to.y - first.y) * down, vx: first.vx * (1 - t), vy: first.vy * (1 - t), grown: first.grown + (1 - first.grown) * down };
        put(1 - t);
        if (t < 1) frame = requestAnimationFrame(fall);
      };
      fall();
      return () => cancelAnimationFrame(frame);
    }
    const go = () => {
      const now = performance.now(), p = pointer.current;
      if (p) {
        const to = { x: p.x, y: p.y - (p.touch ? ((own.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0) * FINGER : 0) };
        has.at = calm ? { ...has.at, ...to, grown: 1 } : follow(has.at, to, (now - last) / 1000);
      }
      last = now;
      put();
      frame = requestAnimationFrame(go);
    };
    go();
    return () => cancelAnimationFrame(frame);
    // Where it was let go is where it falls: what is aimed at does not change after that.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, carried, sent, pointer, el]);

  return (
    <>
      <div ref={box} className="t-held" data-card={source ?? undefined} data-aimed={aim ? '' : undefined} data-falls={sent ? '' : undefined} hidden={!carried} />
      {lines && <Line from={() => (from ? meant(from) : el(thing(source!))?.getBoundingClientRect() ?? null)}
        to={() => (aim && aim !== TABLE ? meant(el(aim)) : null)} follow={!sent && by !== 'tap'} sure={!!aim && aim !== TABLE} />}
    </>
  );
}

/** Where a line to a thing ends: at the part of it that a game marks (`data-line-end`: the number on a flag, whose cloth does not fill its corners), else at its edge. */
const meant = (e: Element | null | undefined): DOMRect | null => (e?.querySelector('[data-line-end]') ?? e)?.getBoundingClientRect() ?? null;

/** A line that swells from its start and ends in a point; it follows the pointer until it has an end. `under`: the parts of the card held up
 * that it comes from; it begins at their edge and lies under them. */
function Line({ from, to, under, follow = false, sure = false, good = false, quiet = false }: {
  from: () => DOMRect | null; to: () => DOMRect | null; under?: () => DOMRect[]; follow?: boolean; sure?: boolean; good?: boolean; quiet?: boolean;
}) {
  const { pointer } = usePlay();
  const own = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const head = useRef<SVGCircleElement>(null);
  const out = useRef<SVGPathElement>(null);
  const line = useRef<SVGGElement>(null);
  const mask = useId();
  const ends = useRef({ from, to, under });
  ends.current = { from, to, under };
  useEffect(() => {
    let frame = 0;
    let was: string | null = null, lay = '';
    const draw = () => {
      const lies = ends.current.from(), a0 = lies?.width ? lies : null; // a card on its way out of the page has no place: the line came from the page's corner
      const b0 = ends.current.to();
      const at = follow ? pointer.current : null, strip = at && own.current?.closest('.t-table')?.querySelector('.t-strip')?.getBoundingClientRect();
      const p = strip && at.y >= strip.top && at.y < strip.bottom ? null : at; // up in the bar, on the wiki's button, it points at nothing
      if (own.current) own.current.style.visibility = a0 && (b0 || p) ? '' : 'hidden';
      if (a0 && (b0 || p)) {
        const parts = (b0 && ends.current.under?.()) || [];
        own.current?.toggleAttribute('data-under', parts.length > 0);
        const a = b0 && parts.length ? leavesAt(parts, middle(b0)) : middle(a0);
        const b = b0 ? edge(b0, a) : { x: p!.x, y: p!.y };
        const far = Math.hypot(b.x - a.x, b.y - a.y);
        const ux = far ? (b.x - a.x) / far : 0;
        const uy = far ? (b.y - a.y) / far : 0;
        // out of the source's edge, up to the target's
        const start = parts.length ? 0 : Math.min(far * 0.4, Math.min(a0.width, a0.height) * 0.42);
        const s = { x: a.x + ux * start, y: a.y + uy * start };
        const bend = Math.min(70, far * 0.16) * (b.x >= a.x ? -1 : 1);
        const c = { x: (s.x + b.x) / 2 - uy * bend, y: (s.y + b.y) / 2 + ux * bend };
        const w = Math.min(11, 4 + far / 90);
        const nx = -uy * w;
        const ny = ux * w;
        const d = `M${s.x} ${s.y}Q${c.x + nx} ${c.y + ny} ${b.x} ${b.y}Q${c.x - nx} ${c.y - ny} ${s.x} ${s.y}Z`;
        if (d !== lay) { // set again, even to the same, it is painted again
          path.current?.setAttribute('d', lay = d);
          head.current?.setAttribute('cx', String(b.x));
          head.current?.setAttribute('cy', String(b.y));
        }
        // What a move would do is read while it is aimed: the line leaves out every forecast it would lie over.
        const holes = [...document.querySelectorAll('.t-then, .t-fate')].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
        const cut = holes.map((r) => `M${r.left - 3} ${r.top - 3}h${r.width + 6}v${r.height + 6}h${-r.width - 6}z`).join('');
        if (cut !== was) {
          out.current?.setAttribute('d', was = cut);
          if (cut) line.current?.setAttribute('mask', `url(#${mask})`); // a mask as large as the page is dear: only while there is something to leave out
          else line.current?.removeAttribute('mask');
        }
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [follow, pointer, mask]);
  return (
    <svg ref={own} className="t-line" data-sure={sure ? '' : undefined} data-good={good ? '' : undefined} data-quiet={quiet ? '' : undefined} aria-hidden>
      <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%"><rect width="100%" height="100%" fill="#fff" /><path ref={out} data-cut="" /></mask>
      <g ref={line}><path ref={path} /><circle ref={head} r={sure ? 9 : 5} /></g>
    </svg>
  );
}

/** A lasting line between two things of the board: who blocks whom, what a spell on the way is aimed at. Draw it in the `Board`. */
export function Arrow({ from, to, good }: { from: string; to: string; good?: boolean }) {
  const { el } = usePlay();
  const at = (id: string) => () => meant(el(thing(id)));
  return <Line quiet sure good={good} from={at(from)} to={at(to)} />;
}

/** Where a thing held up over the table may be: under the strip, and never over your hand. */
export function roomFor(box: HTMLElement, height: number): Box {
  const table = box.closest('.t-table'), strip = table?.querySelector('.t-strip')?.getBoundingClientRect().bottom ?? 0;
  const hand = table?.querySelector('.t-play [data-hand]')?.getBoundingClientRect(), foot = hand?.width && hand.top > window.innerHeight * 0.6 ? hand.top : window.innerHeight;
  return { left: 8, top: strip + 6, width: window.innerWidth - 16, height: Math.max(height, foot - strip - 14) };
}

/** Where something will stand, measured while it is still on its way there. */
export function atRest<T>(it: HTMLElement, measure: () => T): T {
  const comes = (it.getAnimations?.() ?? []).map((a) => ({ a, at: a.currentTime }));
  for (const { a } of comes) a.currentTime = 1e5;
  const is = measure();
  for (const { a, at } of comes) a.currentTime = at;
  return is;
}

/** What is seen of what is held up: its face, and its words, which may be wider than it is, or hang out of its face, or a game hides them. */
const partsOf = (box: HTMLElement | null): DOMRect[] => [...(box?.children ?? [])].map((e) => e.getBoundingClientRect()).filter((r) => r.width);

/** Moves what is held up off the things it is about, if it lies over them where the board's own style puts it, and then over as little as may be of the `rest` of the table. Where it stands then, with its words. */
export function standClear(box: HTMLElement, about: DOMRect[], rest: DOMRect[] = []): Box {
  const comes = (box.getAnimations?.() ?? []).map((a) => ({ a, at: a.currentTime })); // measured as it will stand, not on its way there
  for (const { a } of comes) a.currentTime = 1e5;
  Object.assign(box.style, { left: '', top: '', right: '', bottom: '', translate: '' });
  delete box.dataset.beside;
  const own = box.getBoundingClientRect(), parts = partsOf(box);
  if (!parts.length) parts.push(own);
  const left = Math.min(...parts.map((r) => r.left)), top = Math.min(...parts.map((r) => r.top));
  const home = { left, top, width: Math.max(...parts.map((r) => r.right)) - left, height: Math.max(own.top + box.scrollHeight, ...parts.map((r) => r.bottom)) - top }, room = roomFor(box, home.height);
  let to: Box = home;
  if (covered(home, about)) {
    // Where only its words lie over it, they go beside the card, and it stands where their others do.
    const [face, words] = parts, beside = () => {
      box.dataset.beside = '';
      const w = box.children[1].getBoundingClientRect();
      return !covered(w, about) && w.left >= room.left && w.right <= room.left + room.width;
    };
    if (words && !covered(face, about) && beside()) to = { left: face.left, top: face.top, width: face.width, height: face.height }; // a rect cannot be spread
    else {
      delete box.dataset.beside;
      to = clearOf(home, about, room, rest);
      if (to !== home) Object.assign(box.style, { left: `${to.left + own.left - left}px`, top: `${to.top + own.top - top}px`, right: 'auto', bottom: 'auto', translate: 'none' });
    }
  }
  for (const { a, at } of comes) a.currentTime = at;
  return to;
}

/** What a card held up is for: where a beat of it says (`toward`), else where it will lie, else whom it is aimed at, else whom what it does is `about`, else its pile, else whoever plays it; and where nothing says it, the middle of their side. */
export function goalOf({ el, board }: Pick<Play, 'el' | 'board'>, step: Step, id: string, about: readonly DOMRect[], toward: string[] = []): Point {
  const seen = (keys: string[]) => keys.flatMap((key) => el(key)?.getBoundingClientRect() ?? []).filter((r) => r.width);
  const mean = (rects: readonly DOMRect[]) => ({ x: rects.reduce((sum, r) => sum + middle(r).x, 0) / rects.length, y: rects.reduce((sum, r) => sum + middle(r).y, 0) / rects.length });
  const zone = zonesOf(step.board).get(id), now = zonesOf(board), pile = zone !== undefined && (UNSEEN.test(zone) || GONE.test(zone) || !!el(`zone:${zone}`)?.closest('.t-pile')), lies = zone !== undefined && zone !== now.get(id) && !pile; // a game may call its pile what it likes
  const ways = [
    () => seen(toward),
    () => (step.source === id && step.placement !== null ? seen([placeOf(step)]) : []),
    () => (lies ? seen([`zone:${zone}`]) : []),
    () => (lies ? seen([...now].filter(([, at]) => at === zone).map(([other]) => thing(other))) : []), // beside whoever stands there already
    () => seen(step.targets.filter((at) => at !== id).map(thing)),
    () => about,
    () => seen([thing(id)]), // it lies there and is used: it goes back
    () => (!lies && zone !== undefined ? seen([`zone:${zone}`]) : []),
    () => (step.by === null ? [] : seen([thing(step.by)])), // it works for whoever plays it
  ];
  for (const way of ways) {
    const rects = way();
    if (rects.length) return mean(rects);
  }
  const all = el('zone:board')?.getBoundingClientRect() ?? new DOMRect(0, 0, window.innerWidth, window.innerHeight);
  return { x: all.left + all.width / 2, y: all.top + all.height * (step.by === 'you' ? 0.62 : 0.38) };
}

const WAY_MS = 360; // a card out of their hand to where it is read, at the most
const MEANT_PX = 6; // the pointer went to it, it did not only lie there

/** The opponent's move over the board as it still stands: the card held up large, and a line to each thing it is aimed at. */
export function Announce() {
  const play = usePlay(), { table, board, game, el } = play;
  const { coming, beats, beat, shows } = table;
  const card = useRef<HTMLDivElement>(null), box = useRef<HTMLDivElement>(null), back = useRef<HTMLDivElement>(null);
  const up = useRef<Up | null>(null);
  // What it is aimed at, now and in all that comes of it, is seen beside the card and not under it.
  useLayoutEffect(() => {
    const held = box.current, face = card.current;
    if (!held || !face || !coming || !shows) return;
    const told = playedOf(coming, table.steps[coming.n - 1]?.board, game.beat), toward = told.flatMap((b) => b.beat.toward ?? []);
    const inside = told.flatMap((b) => [...(b.beat.targets ?? []), ...Object.keys(b.beat.set ?? {}).map((path) => path.split('.')[0])]);
    const uses = coming.source === shows.id && coming.targets.length > 0 && !!zonesOf(board).get(shows.id) && !el(thing(shows.id))?.closest('[data-hand]'); // whoever stands there and does it is seen doing it (Finance's Magpie, 2026-12-29)
    const about = [...new Set([...coming.targets, ...inside, ...(uses ? [shows.id] : [])])].filter((at) => uses || at !== shows.id).flatMap((at) => el(thing(at)) ?? []).filter((e) => !e.closest('[data-hand], [data-may-cover]')); // `data-may-cover`: something large whose number stays free of it (Finance's banner on a phone held sideways: the card kept off it, and lay on the third Trader)
    const others = play.keys().flatMap((key) => (key.startsWith('thing:') && key !== thing(shows.id) ? el(key) ?? [] : [])).filter((e) => !about.includes(e) && !e.closest('[data-hand]'));
    // It stands clear, and from there it goes on toward what it is for, over none of them.
    let last = '';
    const stand = (): Way => {
      const seen = (all: HTMLElement[]) => all.map((e) => e.getBoundingClientRect()).filter((r) => r.width), rects = seen(about), home = standClear(held, rects, seen(others)), wide = face.offsetWidth;
      last = `${held.offsetWidth} ${held.scrollHeight}`;
      const goal = goalOf(play, coming, shows.id, rects, toward);
      held.dataset.goal = `${Math.round(goal.x)} ${Math.round(goal.y)}`; // and there it goes in the end (motion.tsx), if its thing comes to lie nowhere
      return wayOf(home, goal, rects, roomFor(held, home.height), goesFar(wide, table.upMs));
    };
    const way = stand();
    const from = el('zone:board')?.querySelector('[data-own-shown]') ? null : comesFrom(play, shows.id, coming.by === 'you' ? 'you' : 'foe', face.offsetWidth, zonesOf(coming.board).get(shows.id), beat?.shows === shows.id ? beat.drawn_from : undefined);
    up.current = comesUp({ box: held, face, back: back.current }, from, Math.min(WAY_MS, table.pace * (shows.fresh ? 0.28 : 0.18)), { way, ms: table.upMs + LATE_MS, as: game.drifts ?? 'slides' });
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => { // it grows once its picture is there
      if (last === `${held.offsetWidth} ${held.scrollHeight}`) return;
      up.current?.again(stand);
    });
    watch?.observe(held);
    return () => {
      watch?.disconnect();
      up.current?.ends();
      up.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coming, shows?.id]);
  // With the pointer on it, it stays. One that comes up under a pointer that lies still does not: nobody has asked for it.
  useEffect(() => {
    if (!shows) return;
    let from: { x: number; y: number } | null = null, on = false;
    const look = (e: PointerEvent) => {
      from ??= { x: e.clientX, y: e.clientY };
      if (e.type === 'pointermove' && !on && Math.hypot(e.clientX - from.x, e.clientY - from.y) < MEANT_PX) return;
      const lifted = e.type !== 'pointerdown' && e.pointerType !== 'mouse' && (e.type === 'pointerup' || e.type === 'pointercancel');
      const is = !lifted && [box.current, ...(box.current?.children ?? [])].some((part) => {
        const r = part?.getBoundingClientRect();
        return !!r?.width && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      });
      if (is === on) return;
      table.keep(on = is);
      up.current?.holds(on);
    };
    const all = ['pointermove', 'pointerdown', 'pointerup', 'pointercancel'] as const;
    for (const type of all) window.addEventListener(type, look, true);
    return () => {
      for (const type of all) window.removeEventListener(type, look, true);
      if (on) table.keep(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coming?.n, shows?.id]);
  if (!coming) return null;
  const id = coming.source;
  const { card: face, board: then } = shows ? asPlayed(shows.id, board, coming.board) : { card: undefined, board };
  const { Face } = game;
  const held = shows && (face || !el(thing(shows.id))) ? shows : null; // one nobody may know is held up as its back, unless it stands there
  const played = held?.id === id;
  const own = coming.by === 'you' && !table.page?.watch && played; // your own card: you know what it says
  const about = held && face && !own ? aboutOf(game, face, held.id, then) : undefined;
  const text = about?.announced === undefined ? about?.text : about.announced;
  const spots = beat ? (beat.targets ?? []).map(thing)
    : coming.beats.length || coming.kind === 'alone' ? [] : [...coming.targets.map(thing), ...(coming.placement !== null && !played ? [placeOf(coming)] : [])];
  const from = beat ? (beat.source ?? null) : id;
  const lines = [...new Set(spots)].filter((spot) => from === null || spot !== thing(from)); // two blows of one fight may fall on one creature
  const origin = () => (from === (held?.id ?? id) && card.current) || (from !== null && el(thing(from))) || card.current || el('foe');
  return (
    <>
      {held && (
        <div ref={box} className="t-announce-card" key={`${coming.n} ${held.id}`} data-card={held.id}>
          <div ref={card} className="t-announce-face">
            {face ? <Face id={held.id} card={face} size="large" /> : <CardBack />}
            {face && <div ref={back} className="t-announce-back" hidden aria-hidden><Face id={held.id} card={undefined} size="large" /></div>}
          </div>
          {text && <p className="t-announce-words"><Words text={text} terms={game.spoken ?? game.terms ?? {}} name={face?.name} draw={game.signs} /></p>}
        </div>
      )}
      {lines.map((spot) => (
        <Line good={beat?.good} key={`${coming.n}.${beats.length}${spot}`} sure to={() => meant(el(spot))} from={() => origin()?.getBoundingClientRect() ?? null}
          under={() => (card.current && origin() === card.current ? partsOf(box.current) : [])} />
      ))}
      {beat?.words && !beat.seen && table.beatMs >= READ_MS && <Said key={`${coming.n}.${beats.length}`} words={beat.words} good={beat.good} at={spots.length ? spots : from !== null ? [thing(from)] : []} />}
    </>
  );
}

/** What is gone sooner than this cannot be read, and only flickers. */
const READ_MS = 150;
/** A beat's words at what it is about. */
function Said({ words, good, at }: { words: string; good?: boolean; at: string[] }) {
  const { el } = usePlay();
  const [spots, setSpots] = useState<{ x: number; y: number }[]>([]);
  useLayoutEffect(() => {
    const rects = at.map((key) => el(key)?.getBoundingClientRect()).filter((r): r is DOMRect => !!r?.width);
    // Under the numbers that float up there in the same moment, not on them, whoever draws them: a game may do it itself (Minecraft, 2026-12-24).
    const numbers = [...document.querySelectorAll('.t-float')].map((f) => f as HTMLElement).map((f) => ({ x: parseFloat(f.style.left), y: parseFloat(f.style.top) }));
    const clear = (p: { x: number; y: number }) => numbers.reduce((q, n) => (Math.abs(n.x - q.x) < 160 && Math.abs(n.y - q.y) < 46 ? { x: q.x, y: n.y + 46 } : q), p);
    setSpots((rects.length ? rects.map(middle) : [{ x: window.innerWidth / 2, y: window.innerHeight * 0.42 }]).map(clear));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <>{spots.map((p, i) => <span key={i} ref={within} className="t-float" data-way={good ? 'good' : 'bad'} style={{ left: p.x, top: p.y }}>{words}</span>)}</>;
}

/** Stands a box of words over what it is about, or in the middle, and inside the window. */
function place(box: HTMLElement, at: DOMRect | undefined) {
  const { offsetWidth: w, offsetHeight: h } = box;
  const x = at ? at.left + at.width / 2 : window.innerWidth / 2;
  const y = at ? at.top - h - 10 : window.innerHeight * 0.4;
  box.style.left = `${Math.max(8, Math.min(window.innerWidth - w - 8, x - w / 2))}px`;
  box.style.top = `${Math.max(48, y)}px`;
}

const LITTLE = 1.2; // of its size in the hand
/** How large it came out. Under a finger a card taken up covers nothing of what its move needs (`upFrom`). At a desk it stands as the board's style has it. */
function standsUp(card: HTMLElement, about: readonly Box[]): number {
  const from = getComputedStyle(card).transform;
  Object.assign(card.style, { transition: 'none', transform: '' }); // measured as it will stand, not on its way there
  const now = card.getBoundingClientRect(), style = getComputedStyle(card), by = new DOMMatrix(style.transform), [ox, oy] = style.transformOrigin.split(' ').map(parseFloat);
  const w = card.offsetWidth, h = card.offsetHeight, dx = w / 2 - ox, dy = h / 2 - oy;
  const x = now.left + now.width / 2 - by.e - (by.a - 1) * dx, y = now.top + now.height / 2 - by.f - (by.a - 1) * dy; // its middle without any transform
  const slot = { left: x - w / 2, top: y - h / 2, width: w, height: h }, to = upFrom(now, slot, about, { left: 4, top: 0, width: window.innerWidth - 8, height: window.innerHeight }, parseFloat(style.getPropertyValue('--t-aside')) || 0), size = to.width / w;
  card.style.transform = from;
  card.getBoundingClientRect(); // it goes there from where it is
  Object.assign(card.style, { transition: '', transform: to === now ? '' : `translate(${to.left + to.width / 2 - x - (size - 1) * dx}px, ${to.top + to.height / 2 - y - (size - 1) * dy}px) scale(${size})` });
  return size;
}

/** The card of the hand that is taken up, on a phone; whoever draws the hand. */
export function TakenUp() {
  const play = usePlay(), { raised, hold, by, asked, ways, el, pointer } = play;
  useLayoutEffect(() => {
    const board = el('zone:board'), card = pointer.current.touch ? board?.querySelector<HTMLElement>('.t-hand-card:is([data-raised], [data-held=tap])') : null;
    if (!board || !card || board.querySelector('[data-takes]')) return; // the board lays it out itself
    // Where it has no room to come up, a tap is answered all the same: it jumps, for a moment over whatever lies there, and is back (Nine Fires on an upright phone, 2026-12-29: 5 px higher and a twentieth larger).
    if (standsUp(card, neededOf(play, board)) < LITTLE && card.dataset.held === 'tap' && !still()) {
      card.animate?.([{ translate: '0 0', scale: '1', easing: 'cubic-bezier(.2, .9, .3, 1)' }, { translate: '0 -18px', scale: '1.2', offset: 0.35, easing: 'cubic-bezier(.5, 0, .7, 1)' }, { translate: '0 0', scale: '.98', offset: 0.82 }, { translate: '0 0', scale: '1' }], { duration: 300 });
    }
    return () => { card.style.transform = ''; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raised, hold?.source, by, asked, ways]);
  return null;
}

/** A few words where they are needed: why a thing cannot be used, or that a card did not work. */
export function Notes() {
  const play = usePlay(), { game, notes, note, el, keys, pointer, looking, hold, table } = play;
  const mute = !!notes?.at?.startsWith('thing:') && !!document.querySelector('.t-board [data-own-refusal]'); // the board says it on its own stuff
  const said = mute || (!!notes && !hold && !!looking && notes.at === thing(looking.id) && refusalOf(table.moves, looking.id, game.refusal) === notes.words); // it stands on what is read already, and is stressed there
  const own = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = own.current;
    if (!box || !notes) return;
    const p = pointer.current;
    const about = notes.at && notes.at !== POINTER ? el(notes.at) : null;
    // A card of the hand that was read or pulled is still up over the table: it is said where it goes back to.
    const rest = about ? atRest(about, () => about.getBoundingClientRect()) : undefined, up = about?.closest('[data-hand]') && about.getBoundingClientRect();
    // One that has only come up a little has its price at its top, and that is mostly what is spoken of (Depths, 2026-12-29). One let go elsewhere is on its way home, and it was said over the other player's face (Minecraft, 2026-12-29).
    const above = !!rest && !!up && Math.abs(up.x + up.width / 2 - rest.x - rest.width / 2) < rest.width / 2;
    const there = above && up.top < rest.top && rest.top - up.top < rest.height ? new DOMRect(rest.x, up.top, rest.width, rest.bottom - up.top) : rest;
    // Half the table is no spot to say it at: then it is said at the pointer too.
    const at = notes.at === POINTER || (there && there.width * there.height > window.innerWidth * window.innerHeight * VAST) ? new DOMRect(p.x, p.y - 12, 0, 0) : there;
    place(box, at);
    // On a phone everything stands close: it goes to the nearest place where it lies on no card of the table, no button and no number of yours.
    const board = box.closest('.t-table')?.querySelector('.t-board');
    if (!p.touch || !at || !board) return;
    const cards = keys().filter((key) => key.startsWith('thing:')).flatMap((key) => el(key) ?? []), rects = (hand: boolean) => cards.filter((e) => !!e.closest('[data-hand]') === hand).map((e) => e.getBoundingClientRect()).filter((r) => r.width);
    const home = { left: parseFloat(box.style.left), top: parseFloat(box.style.top), width: box.offsetWidth, height: box.offsetHeight }, to = clearOf(home, [...neededOf(play, board), ...rects(false)], roomIn(box.closest('.t-table')), rects(true));
    if (to !== home) Object.assign(box.style, { left: `${to.left}px`, top: `${to.top}px` });
  }, [notes, said, el, keys, pointer]);
  // It goes with the next touch, wherever that is.
  useEffect(() => {
    if (!notes) return;
    const touched = (e: PointerEvent) => e.pointerType !== 'mouse' && note(null);
    window.addEventListener('pointerdown', touched, true);
    return () => window.removeEventListener('pointerdown', touched, true);
  }, [notes, note]);
  return (
    <div role="status" aria-live="polite">
      {notes && !said && <div ref={own} key={notes.n} className="t-note t-stuff">{notes.words === LOSES && <Skull />}{notes.words}</div>}
    </div>
  );
}

/** A move that takes the last card of a deck says so where that deck lies. */
export function LastCards() {
  const { preview, keys, el } = usePlay();
  const own = useRef<HTMLDivElement>(null);
  const [zone] = !preview ? [] : keys().filter((key) => {
    const change = /^zone:.*(library|deck)$/i.test(key) ? preview.change(key.slice(5)) : null;
    return change?.to === 0 && Number(change.from) > 0;
  });
  useLayoutEffect(() => {
    const box = own.current, at = zone && el(zone)?.getBoundingClientRect();
    if (box && at) place(box, at);
  }, [zone, el]);
  return zone ? <div ref={own} className="t-note t-stuff" data-forecast="">Takes the last card</div> : null;
}

const APART = 10; // px between the words and the card they go along with
/** What is held or pointed at wins the match, whatever is hidden: at the side of the card that is carried, else at what it is aimed at, or at the thing itself. "Nothing told me
 *  that the card I was holding would win" (SCP, 2026-12-29). The other way round, a move that loses it is asked for twice (`LOSES`). */
export function Wins() {
  const { preview, winner, sent, aim, aimed, el, hold, by } = usePlay(), own = useRef<HTMLDivElement>(null);
  const before = !!winner && !!hold && !aimed, wins = (!!preview?.wins || before) && !sent, move = before ? winner : preview?.move, carried = !before && !!hold && by === 'drag';
  useLayoutEffect(() => {
    const box = own.current;
    if (!wins || !box || !move) return;
    let next = 0;
    const stand = () => {
      const held = carried ? document.querySelector('.t-held:not([hidden]) .t-held-card')?.getBoundingClientRect() : null;
      if (carried) next = requestAnimationFrame(stand);
      if (held?.width) {
        const { offsetWidth: w, offsetHeight: h } = box, right = held.right + APART + w < window.innerWidth;
        return void Object.assign(box.style, { left: `${Math.max(8, right ? held.right + APART : held.left - APART - w)}px`, top: `${Math.max(8, held.top + (held.height - h) / 2)}px` });
      }
      const small = (key: string | null | undefined) => { const r = key ? el(key)?.getBoundingClientRect() : null; return r?.width && r.width * r.height < window.innerWidth * window.innerHeight * VAST ? r : undefined; };
      const goal = before ? small(move.targets.length ? thing(move.targets[move.targets.length - 1]) : move.placement && spotOf(move.placement)) : small(aim);
      place(box, goal ?? small(move.source && thing(move.source)) ?? small(`move:${move.id}`));
    };
    stand();
    return () => cancelAnimationFrame(next);
  }, [wins, before, carried, move, aim, el]);
  return <div role="status">{wins && <div ref={own} className="t-note t-stuff" data-wins=""><Laurel />You win<Laurel right /></div>}</div>;
}

/** What is called out, and to whom the turn goes; `brief`: in a breath, in whatever way the game has it come. */
export interface Call { words: string; to: Who; brief: boolean }
/** What `t-turn` tells: the turn goes over to `to` now, and its sign has `ms`. */
export interface TurnGoes { to: Who; ms: number; brief: boolean }
/** How long the sign is there, as parts of the pace, and at the most in ms: it is a turn's first moment and no pause in it. */
const SIGN = { full: [0.68, 900], brief: [0.4, 520] } as const;
/** Says whose turn has begun, once, and gets out of the way: yours comes down to you, theirs goes up to them. It lies on the line between the halves, where a board marks that
 * with `data-seam`. In that moment `.t-play` sends `t-turn`, also where nothing is written. The plate is made of what the game's panels are made of, or is a sign of its own (`TurnSign`). */
export function Banner({ call }: { call: Call | null }) {
  const { game: { TurnSign }, table: { pace } } = usePlay();
  const [shown, setShown] = useState<(Call & { n: number; ms: number; seam?: number }) | null>(null);
  useLayoutEffect(() => {
    if (!call) return;
    const seam = document.querySelector('[data-seam]')?.getBoundingClientRect(), [part, most] = SIGN[call.brief ? 'brief' : 'full'], ms = Math.min(most, part * pace);
    setShown((was) => ({ ...call, ms, n: (was?.n ?? 0) + 1, seam: seam && seam.top + seam.height / 2 }));
    document.querySelector('.t-play')?.dispatchEvent(new CustomEvent<TurnGoes>('t-turn', { bubbles: true, detail: { to: call.to, ms, brief: call.brief } }));
    const timer = setTimeout(() => setShown(null), ms);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [call]);
  if (!shown || (!shown.words && !TurnSign)) return null;
  const { to, words, brief, ms, n, seam } = shown;
  if (TurnSign) return <TurnSign key={n} to={to} words={words} brief={brief} ms={ms} />;
  return (
    <div className="t-banner" data-to={to} data-brief={brief ? '' : undefined} key={n} style={{ animationDuration: `${ms}ms`, ...(seam === undefined ? {} : { bottom: 'auto', height: 2 * seam }) }} aria-live="polite">
      <span className="t-stuff">{words}</span>
    </div>
  );
}
