/**
 * The crane over the hall. It carries whatever you hold: over the floor, and down onto the mount it would be welded on. Its
 * sign says whose hands are on it, and asks what a card asks.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { say } from '../../audio';
import { usePlay, Words } from '../../kit';
import { still } from '../../kit/motion';
import { aboutOf } from '../../module';
import { recordOf } from '../../record';
import type { Step, Who } from '../../types';
import { bodyOf, cutOf, hangOf } from './art';
import { programOf } from './beat';
import { runsHeard } from './sound';
import { machineSize, standsAt } from './Floor';
import { across, coreAt, homesOf, placesOf, sizeOf, type Hall, type Homes, type Spot } from './layout';
import { bolted, Cutout, Duo, hung, Machine, partsOf, type Way } from './Machine';
import SAID from './said.json';
import { Lamp, useCraneSide } from './Shift';
import { Hours, Sign, says } from './signs';
import { isPart, type Card, type Clankers, type Robot } from './types';

/** Where what hangs on the hook is wanted: at the pointer, or at a place in the hall. */
interface Goal {
  x: number;
  y: number;
  w: number;
  turn: number;
  flip: boolean;
  /** Where the floor is under it, for its shadow; and so far over the place it is swung there, and then let down while its card is read. */
  floor?: number;
  over?: number;
}

export interface Load {
  id: string;
  over: string | null;
  theirs: boolean;
  /** A program that is run: it hangs over what it is for until it has done all it does. */
  runs?: boolean;
}

/** Which card the crane has, and the robot it is over. What is played is one thing: what one reads is what comes, or what strikes. */
export function useLoad(board: Clankers): Load | null {
  const { hold, aim, table } = usePlay<Clankers>();
  if (hold?.source) {
    const card = board.cards[hold.source];
    if (!card || !(board.you.hand.includes(hold.source) || board.yard.includes(hold.source))) return null;
    const picked = [...hold.picked].reverse().find((p) => p.startsWith('thing:'));
    return { id: hold.source, over: aim?.startsWith('thing:') ? aim.slice(6) : picked?.slice(6) ?? null, theirs: false };
  }
  const { coming } = table;
  if (!coming?.source) return null;
  const load = { id: coming.source, over: null, theirs: coming.by === 'foe' }, kind = (coming.board.cards[coming.source] ?? board.cards[coming.source])?.kind, at = coming.targets[0];
  const program = programOf(coming, board, coming.board);
  if (program) return { ...load, id: program, over: (at && [...board.you.robots, ...board.foe.robots].find((id) => id === at || (board.cards[id] as Robot).parts.includes(at))) || null, runs: true };
  if (!load.theirs) return null;
  if (/^(weld|yard)$/.test(coming.kind) && at) return { ...load, over: at };
  return (coming.kind === 'build' && kind === 'chassis') || (coming.kind === 'set up' && kind === 'machine') ? load : null;
}

/** A robot that goes back into a hand, or a part a card takes off one into a hand: it is lifted out of the hall by its chain. `t0`: when; `ms`: how long. */
interface Taken { id: string; card: Card; /** How a part is turned. */ bolt?: { turn: number; flip: boolean }; /** Taken off with it. */ also?: Card[]; parts: ReturnType<typeof partsOf>; who: Who; x: number; y: number; w: number; h: number; t0: number; ms: number }

/** How long the crane takes over that, in ms. */
export const liftsMs = (pace: number | undefined): number => Math.max(620, Math.min(1150, (pace || 1300) * 0.85));
const robotsOf = (board: Clankers) => [...board.you.robots, ...board.foe.robots];
/** Whether a move has brought into a hand what lay or stood in the hall before it. Null where a move of its kind does not do that. */
function toHand(was: Clankers, board: Clankers, step: Step<Clankers>): ((id: string) => boolean) | null {
  if (!/^(run|act|pick|build|weld)$/.test(step.kind)) return null;
  const floor = robotsOf(board), stands = new Set([...floor, ...floor.flatMap((r) => (board.cards[r] as Robot).parts), ...board.yard]);
  const theirs = board.foe.hand_size >= was.foe.hand_size + (step.by === 'foe' ? 0 : 1); // whose hand grew, though they may have paid with a card of it
  return (id) => board.you.hand.includes(id) || (theirs && !stands.has(id));
}
/** A robot has just gone from the floor back into a hand. */
export function isLifted(was: Clankers, board: Clankers, step: Step<Clankers>): boolean {
  const hand = toHand(was, board, step);
  return !!hand && (was.you.robots.some((r) => !board.you.robots.includes(r) && board.you.hand.includes(r)) || was.foe.robots.some((r) => !board.foe.robots.includes(r) && hand(r)));
}

/** What stood on the floor before a card was run, or was part of a robot there, and is in a hand after it. */
function useTaken(board: Clankers, places: Map<string, Spot>): [Taken | null, () => void] {
  const { table } = usePlay<Clankers>(), { step } = table;
  const before = useRef({ board, places, n: step?.n }), [taken, setTaken] = useState<Taken | null>(null);
  useLayoutEffect(() => {
    const was = before.current;
    before.current = { board, places, n: step?.n };
    if (!step || was.n === undefined || step.n !== was.n + 1 || table.lookingBack || still()) return;
    const inHand = toHand(was.board, board, step), floor = robotsOf(board), t0 = performance.now(), ms = liftsMs(table.pace);
    if (!inHand) return;
    for (const who of ['you', 'foe'] as const) for (const r of was.board[who].robots) {
      const spot = was.places.get(r), robot = was.board.cards[r] as Robot, way: Way = who === 'you' ? -1 : 1;
      if (!spot || !robot) continue;
      const { w, h } = sizeOf(robot, spot), all = partsOf(was.board, robot);
      if (!floor.includes(r)) {
        if (!inHand(r) || (who === 'you' && !board.you.hand.includes(r))) continue; // each goes back to its own
        return setTaken({ id: r, card: robot, parts: all, who, x: spot.x, y: spot.y, w, h, t0, ms });
      }
      const [p, ...more] = bolted(robot, all, w, h, way).filter((part) => inHand(part.id)).reverse();
      if (p) return setTaken({ id: p.id, card: p.card, bolt: p, also: more.map(({ card }) => card), parts: [], who, x: spot.x - w / 2 + p.x, y: spot.y - h + p.y + p.h / 2, w: p.w, h: p.h, t0, ms });
    }
  });
  return [taken, () => setTaken(null)];
}

/** The crane from one picture to the next. The load is where it is wanted; the trolley runs after it, and the chain leans between them. */
interface Hangs { x: number; /** How large the load is, on its way to being as large as it is wanted. */ high: number; y: number; v: number; cart: number; ran: number; said: number }

/** So many ms before a program of theirs does what it says one hears it run. */
const RUNS = 120;
/** So much larger is it at a desk than the paper of a hand. */
const DESK = 1.4;
/** So far the chain may lean. */
const LEANS = 0.42;
/** What stands on their order or their program: its name, its price and the words that count now. */
function Bill({ card, id, board }: { card: Card; id: string; board: Clankers }) {
  const { game } = usePlay(), { text: all, announced: text = all } = aboutOf(game, card, id, board);
  return (
    <>
      <b><Sign kind="dial" n={card.paid ?? card.cost ?? card.printed_cost} />{(card as Robot).called ?? card.name}</b>
      {text && <p><Words text={text} terms={game.spoken ?? game.terms ?? {}} draw={game.signs} /></p>}
    </>
  );
}

interface Box { l: number; r: number; t: number; b: number }
/** What a finger has only lifted hangs where it lies on as little as can be of what it could go to (`needs`): the first of these places that is free, else the one that hides least. */
export function hangsAt(tries: readonly number[], y: number, w: number, h: number, needs: readonly Box[]): number {
  const hides = (x: number) => needs.reduce((sum, b) => sum + Math.max(0, Math.min(b.r, x + w / 2) - Math.max(b.l, x - w / 2)) * Math.max(0, Math.min(b.b, y + h / 2) - Math.max(b.t, y - h / 2)), 0);
  return tries.reduce((best, x) => (hides(x) < hides(best) - 1 ? x : best));
}

/** Out of sight, until the clock has put it in its place. */
const AWAY = 'translateX(-9999px)';
const ease = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
/** The parts of the way of one that is lifted out: the hook is on it, it hangs high, it goes. */
const HOOKED = 0.2, HIGH = 0.56;

export function Crane({ board, hall, places, homes, aside, load }: { board: Clankers; hall: Hall; places: Map<string, Spot>; homes: Homes; aside: boolean; load: Load | null }) {
  const play = usePlay<Clankers>();
  const { pointer, by, table, aim, asked, sent, landed, el } = play;
  const [taken, isAway] = useTaken(board, places);
  const card = load ? table.coming?.board.cards[load.id] ?? board.cards[load.id] : undefined;
  const { s, phone } = hall, [played] = useState(() => Object.values(recordOf('clankers').matches).reduce((n, { played }) => n + played, 0));
  const trolley = useRef<HTMLDivElement>(null), side = useCraneSide(board.active), lamp = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLElement>(null);
  const hook = useRef<HTMLDivElement>(null);
  const hung_ = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const lifted = useRef<HTMLDivElement>(null);
  // Their next card may come while it still lifts one out: from then on that one has a trolley of its own, with its chain and its hook.
  const second = { trolley: useRef<HTMLDivElement>(null), line: useRef<HTMLElement>(null), hook: useRef<HTMLDivElement>(null) }, lent = useRef<number | null>(null), two = !!taken && (!!load || lent.current === taken.t0), second_ = useRef(second);
  useLayoutEffect(() => {
    lent.current = two ? taken!.t0 : null;
  });
  const now = useRef<Hangs>({ high: 0, x: hall.mid + (phone ? 60 : 250), y: phone ? 70 : 205, v: 0, cart: hall.mid + (phone ? 60 : 250), ran: 0, said: 0 });

  let goal: Goal | null = null;
  /** What comes hangs right under the sign that says what it is, and sinks from there for as long as one reads. */
  const above = (y: number, h: number, least: number) => Math.max(least, Math.min(phone ? 130 : 300, y - h / 2 - hall.girder - (phone ? 118 : 172)));
  const cut = card ? cutOf(card) : null;
  const way: Way = load?.theirs ? 1 : -1;
  const flipped = !!card && !!cut && !isPart(card) && bodyOf(card).looks !== way;
  // A robot of theirs is carried to where it will stand.
  const stands = useMemo(() => {
    const then = table.coming?.board, nth = then?.foe.machines.indexOf(load?.id ?? '') ?? -1;
    if (load?.theirs && nth >= 0) return standsAt(hall, 'foe', nth);
    if (!load?.theirs || load.over || !then) return undefined;
    const zone = (who: Who) => then[who].robots;
    return placesOf(hall, then, zone, homesOf(hall, then, zone, homes)).get(load.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load?.id, load?.theirs, load?.over, hall, homes.foe]);
  // A program of theirs is a sheet one reads, and as such it goes to whom it is for.
  const sheet = !!load?.runs && load.theirs, { standsMs, beats } = table, bill = useRef<HTMLDivElement>(null);
  const abreast = !phone && s < 0.65; // a phone held sideways: the picture beside the words, as a card is held up there
  const [tall, setTall] = useState(phone ? 190 : 260);
  useLayoutEffect(() => {
    if (!sheet) return;
    if (bill.current?.offsetHeight) setTall(bill.current.offsetHeight / s);
    const timer = setTimeout(() => {
      say('spark', { theirs: true }); // now it runs
    }, Math.max(0, standsMs - RUNS));
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheet, load?.id, s]);
  // It hangs there from first to last, still and large, and strikes from where it hangs: it was shrunk and flown onto the robot after a third of a second, and nobody
  // could read it (the film report, 2026-12-29). It hides as little as can be of who stands in the hall, and of whom it is for nothing.
  const sheetAt = useMemo(() => {
    if (!sheet) return null;
    const own = load?.over ? places.get(load.over) : undefined, wide = phone ? 166 : abreast ? 250 / s : 216 * DESK, top = hall.girder + (phone ? 26 : 44), least = wide / 2 + 6, from = own?.x ?? hall.mid + (phone ? 0 : 150);
    const boxes = [...places].flatMap(([id, at]) => {
      if (!board.cards[id]) return [];
      const { w, h } = sizeOf(board.cards[id], at), one = { l: at.x - w / 2, r: at.x + w / 2, t: at.y - h, b: at.y + at.r };
      return id === load?.over ? Array.from({ length: 20 }, () => one) : [one];
    });
    for (const who of ['you', 'foe'] as const) { // the number of a workshop is under it for nobody
      const { x, y } = coreAt(hall, who), r = phone ? 34 : 78;
      boxes.push(...Array.from({ length: 12 }, () => ({ l: x - r, r: x + r, t: y - r, b: y + r })));
    }
    return hangsAt([0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6].map((n) => Math.max(least, Math.min(hall.w - least, from + n * (phone ? 34 : 110)))), top + tall / 2, wide, tall, boxes);
    // Once for each: it does not move while robots fall.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sheet, load?.id, tall, hall]);
  if (card && load?.over && isPart(card) && places.has(load.over)) {
    const robot = board.cards[load.over] as Robot, spot = places.get(load.over)!, { w, h } = sizeOf(robot, spot);
    const on = board.you.robots.includes(load.over) ? -1 : 1;
    const at = bolted(robot, [...partsOf(board, robot), { id: load.id, card }], w, h, on).pop()!;
    goal = { x: spot.x - w / 2 + at.x, y: spot.y - h + at.y - (load.theirs ? (phone ? 3 : 6) : 0), w: at.w, turn: at.turn, flip: at.flip, over: load.theirs ? above(spot.y - h + at.y, at.h, phone ? 40 : 90) : 0 };
  } else if (sheet) {
    const wide = phone ? 166 : abreast ? 250 / s : 216 * DESK, top = hall.girder + (phone ? 26 : 44);
    goal = { x: Math.max(wide / 2 + 6, Math.min(hall.w - wide / 2 - 6, sheetAt ?? hall.mid)), y: top + tall / 2, w: wide, turn: 0, flip: false };
  } else if (card && load?.over && places.has(load.over)) {
    const spot = places.get(load.over)!;
    goal = { x: spot.x, y: spot.y - spot.h * 1.05, w: phone ? 74 : 130, turn: 0, flip: false };
  } else if (card && stands) {
    const { w, h } = card.kind === 'machine' ? machineSize(card, phone) : sizeOf(card, stands as Spot);
    goal = { x: stands.x, y: stands.y - h / 2 - (phone ? 4 : 8), w, turn: 0, flip: flipped, floor: stands.y, over: above(stands.y - h / 2, h, phone ? 50 : 110) };
  }
  // Over the floor what you hold is as large as it will stand there.
  const ghost = card && load && !load.theirs && !load.over && cut && !isPart(card) && !board.cards[load.id]?.called ? places.get(load.id) : undefined;
  const wide = goal?.w ?? (ghost ? sizeOf(card!, ghost).w : !card ? 0 : isPart(card) ? (phone ? 104 : 190) * (hangOf(card).size ?? 1) : cut ? (phone ? 118 : 215) : phone ? 92 : 150);
  const high = sheet ? tall : cut ? (wide * cut.h) / cut.w : wide * 0.86;
  const turned = goal ?? (card && isPart(card) ? hung(card, way) : { turn: 0, flip: flipped });
  const paper = !cut; // a card with nothing to build or weld on it
  const needs = !card || !load || load.theirs || goal ? [] : [...asked.spots.keys()].flatMap((spot) => {
    const id = spot.replace(/^thing:/, ''), at = places.get(id), robot = board.cards[id];
    if (!at || !robot) return [];
    const { w, h } = sizeOf(robot, at);
    return [{ l: at.x - w / 2, r: at.x + w / 2, t: at.y - h, b: at.y + at.r }];
  });
  const lands = ghost?.x; // its shadow stands there already
  const live = useRef({ lands, goal, high, wide, by, load, aside, paper, standsMs, taken, needs, happens: false });
  live.current = { lands, goal, high, wide, by, load, aside, paper, standsMs, taken, needs, happens: beats.length > 0 };
  const took = useRef(0), there = useRef(0); // when it was taken up, and when it had been swung over its place

  // What the clock below has to know of one that is lifted out.
  const home = useRef<{ x: number; y: number; k: number } | null>(null), hooked = useRef(false), board_ = useRef(board), isAway_ = useRef(isAway);
  board_.current = board;
  isAway_.current = isAway;
  useLayoutEffect(() => {
    home.current = null;
    hooked.current = false;
    if (taken) el(`thing:${taken.id}`)?.animate?.([{ opacity: 0 }, { opacity: 0 }], { duration: taken.ms * 0.97 }); // in the hand once it is there
  }, [taken, el]);

  // It is taken up where it lies: out of your hand, off the yard, or from their store at the back.
  const taking = load && `${load.id}${load.theirs}`;
  useLayoutEffect(() => {
    const held = live.current.load, box = root.current?.getBoundingClientRect(), at = now.current;
    took.current = performance.now();
    there.current = 0;
    if (!held || !box) return;
    const from = el(`thing:${held.id}`)?.getBoundingClientRect(), pic = hung_.current?.firstElementChild;
    if (from?.width) Object.assign(at, { x: (from.left + from.width / 2 - box.left) / s, y: (from.top + from.height / 2 - box.top) / s, v: 0 });
    else if (held.theirs) {
      const x = phone ? (held.runs ? 90 : 40) : hall.mid - 540 * hall.k; // a sheet comes in whole
      Object.assign(at, { x, y: phone ? 60 : 160, v: 0, cart: x });
    }
    if (hung_.current) hung_.current.style.transform = `translate(${at.x * s}px, ${at.y * s}px)`; // from the first picture on
    if (still()) return;
    const grown = from?.width ? Math.min(1.1, (from.height * 0.8) / (live.current.high * s)) : 0.4;
    pic?.animate?.([{ scale: String(grown) }, { scale: '1.07', offset: 0.6 }, { scale: '1' }], { duration: held.theirs ? 260 : 170, easing: 'ease-out' });
    if (held.theirs) say('chain', { pan: ((at.x / hall.w) * 2 - 1) * 0.7, theirs: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taking]);

  // Not played, it goes home from where the crane had it.
  const had = useRef<{ id: string; rect: DOMRect; flies: boolean } | null>(null);
  useLayoutEffect(() => {
    const pic = hung_.current?.firstElementChild;
    if (load && !load.theirs && pic) had.current = { id: load.id, rect: pic.getBoundingClientRect(), flies: play.carried }; // what goes along with the pointer the frame brings home itself
    const was = had.current;
    if (load || !was) return;
    had.current = null;
    const home = el(`thing:${was.id}`), inner = home?.querySelector<HTMLElement>('.clk-lies, .clk-fig'), to = inner?.getBoundingClientRect();
    if (sent || was.flies || !inner?.animate || !to?.width || still()) return;
    const [x, y] = [was.rect.left + was.rect.width / 2 - to.left - to.width / 2, was.rect.top + was.rect.height / 2 - to.top - to.height / 2];
    inner.animate([{ transform: `translate(${x}px, ${y}px) scale(${Math.min(1.6, was.rect.width / to.width)})` }, { transform: 'none' }], { duration: Math.min(300, 170 + Math.hypot(x, y) * 0.16), easing: 'cubic-bezier(.3,.7,.3,1)' });
  });

  useEffect(() => {
    let frame = 0, last = performance.now(), length = -1;
    const calm = still();
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000), l = live.current, at = now.current, box = root.current?.getBoundingClientRect(), was = at.cart, high_ = at.y;
      last = t;
      const near = (quick: number) => (calm ? 1 : 1 - quick ** dt);
      const held = !!l.load && !l.load.theirs && !l.load.runs && l.by !== 'tap' && !!box;
      const goes = l.taken && !l.load && lent.current !== l.taken.t0 ? l.taken : null, p = l.taken ? (t - l.taken.t0) / l.taken.ms : 0;
      let lift: { x: number; y: number; k: number; turn: number; seen: number } | null = null;
      if (l.taken) { // out of the hall: the hook goes down to it, it is lifted off its feet, and is carried to whose it is
        const { x, y, h, id } = l.taken, up = Math.max(phone ? 46 : 110, Math.min(phone ? 110 : 260, y - h - hall.girder - (phone ? 26 : 60)));
        if (p >= HIGH - 0.06 && !home.current && box) {
          const r = board_.current.you.hand.includes(id) ? el(`thing:${id}`)?.querySelector('.clk-lies')?.getBoundingClientRect() : undefined;
          home.current = r?.width ? { x: (r.left + r.width / 2 - box.left) / s, y: (r.bottom - box.top) / s, k: r.width / s / l.taken.w } : { x: phone ? 24 : hall.mid - 545 * hall.k, y: phone ? 70 : 200, k: 0.24 };
        }
        const rises = ease((p - HOOKED) / (HIGH - HOOKED)), away = ease((p - HIGH + 0.06) / (1.06 - HIGH)), to = home.current ?? { x, y, k: 1 };
        lift = { x: x + (to.x - x) * away, y: y - up * rises * (1 - away) + (to.y - y) * away, k: 1 + (to.k - 1) * away, turn: p < HOOKED ? 0 : Math.sin((p - HOOKED) * 15) * 5 * (1 - p * 0.8), seen: board_.current.you.hand.includes(id) ? 1 : 1 - ease((p - 0.9) / 0.1) };
        if (p >= HOOKED && !hooked.current) {
          hooked.current = true;
          say('clunk', { pan: ((x / hall.w) * 2 - 1) * 0.7 });
          say('chain', { after: 0.05, pan: ((x / hall.w) * 2 - 1) * 0.7 });
        }
        if (p >= 1) isAway_.current();
      }
      if (goes && lift) {
        const top = lift.y - goes.h * lift.k, way = p < HOOKED ? 1 - 0.0000001 ** dt : 1;
        at.x += (lift.x - at.x) * way;
        at.y += (top - at.y) * way;
        at.v = 0;
        at.cart += (at.x - at.cart) * near(0.0004);
      } else if (held) { // in your hand: at the pointer, or right on the mount it would be welded on
        const [x, y] = l.goal ? [l.goal.x, l.goal.y] : [(pointer.current.x - box.left) / s, (pointer.current.y - box.top) / s - (l.paper ? l.high * 0.62 : 0)]; // a card that is no part hangs over what it is pointed at
        // Taken up by a click it stays in hand while one looks at the others: it hangs over the bench, inside the hall. It covered the next card, and its price was cut off (2026-12-27).
        const hangs = l.by === 'click' && !l.goal, side = l.wide / 2 + 24;
        at.x += ((hangs ? Math.max(side, Math.min(hall.w - side, x)) : x) - at.x) * near(l.goal ? 1e-7 : 1e-10);
        at.y += ((hangs ? Math.min(y, hall.bench - l.high / 2 - 14) : y) - at.y) * near(l.goal ? 1e-7 : 1e-10);
        at.v = 0;
        at.cart += (at.x - at.cart) * near(0.0006);
      } else { // by itself: the trolley runs there, what hangs on it swings after it, and is let down at the end
        const hangs = phone ? hall.wall + 60 : 330;
        const x = l.goal?.x ?? (l.load ? l.lands ?? hangsAt((phone ? [50, 10, -30, -70, -110] : [150, 50, -50, -150, -260]).map((d) => hall.mid + d), hangs, l.wide, l.high, l.needs) : hall.mid + side.current.side * (phone ? (l.aside ? 150 : 62) : l.aside ? 420 : 262) * hall.k); // empty: out of the way of the sign's words, over the half of whoever has the turn
        // Swung there high over the floor, and let down without a stop for as long as its card is read: it is there when that goes.
        if (l.goal?.over && !there.current && Math.abs(x - at.x) < (phone ? 40 : 110)) there.current = t;
        const p_ = !there.current ? 0 : Math.min(1, (t - there.current) / Math.max(200, took.current + l.standsMs - 90 - there.current)), down = l.happens ? 1 : p_ * (1.4 - 0.4 * p_), over = l.goal?.over ?? 0;
        const y = l.goal ? l.goal.y - over * (1 - down) : l.load ? hangs : phone ? 74 : 205;
        at.cart += (x - at.cart) * near(l.load?.runs ? 0.00002 : !l.load && t < side.current.until ? 0.0002 : 0.004); // what is to be read is there at once
        at.v += ((at.cart - at.x) * 85 - at.v * 8) * dt;
        at.x = calm ? at.cart : at.x + at.v * dt;
        at.y += (y - at.y) * near(0.0006);
      }
      at.high += (l.high - at.high) * (l.load ? near(1e-7) : 1);
      const top = l.load ? at.y - at.high / 2 - (l.paper ? (phone ? 9 : 20) : phone ? 16 : 40) : at.y, drop = Math.max(30, top - hall.girder - (phone ? 6 : 12));
      at.cart = Math.max(at.x - drop * LEANS, Math.min(at.x + drop * LEANS, at.cart));
      const lean = (-Math.atan2(at.x - at.cart, drop) * 180) / Math.PI, sways = calm || (held && l.goal) ? 0 : Math.sin(t / 900) * (l.load ? 0.8 : 1.6);
      // One hears it run while it carries something, not when it creeps to its place or goes home empty.
      const ran = Math.abs(at.cart - was) + (l.load?.theirs || goes ? Math.abs(at.y - high_) * 0.6 : 0); // and its winch, as it lets something down
      at.ran = (l.load || goes) && ran > (l.load && !l.load.theirs ? 90 : 30) * dt ? at.ran + ran : 0;
      const { tooth, quick, gain } = runsHeard(played, !!l.load?.theirs);
      if (at.ran > tooth && t - at.said > quick) {
        say('tick', { gain, pan: ((at.cart / hall.w) * 2 - 1) * 0.7, theirs: l.load?.theirs });
        at.said = t;
        at.ran %= tooth;
      }
      if (trolley.current) trolley.current.style.transform = `translateX(${at.cart * s}px)`;
      if (line.current) {
        line.current.style.transform = `translateX(${at.cart * s}px) rotate(${lean.toFixed(2)}deg)`;
        const long = Math.round(Math.hypot(drop, at.x - at.cart) * s);
        if (long !== length) line.current.style.height = `${(length = long)}px`;
      }
      if (hook.current) hook.current.style.transform = `translate(${at.x * s}px, ${top * s}px) rotate(${lean.toFixed(2)}deg)`;
      if (lamp.current) lamp.current.style.transform = `translate(${at.x * s}px, ${(top + (phone ? 6 : 14)) * s}px) rotate(${(lean * 0.7).toFixed(2)}deg)`;
      if (hung_.current) hung_.current.style.transform = `translate(${at.x * s}px, ${at.y * s}px) rotate(${(l.goal ? lean * (l.load?.runs ? 0.05 : 0.35) : lean * 0.8 + sways).toFixed(2)}deg)`;
      if (lifted.current && lift) {
        lifted.current.style.transform = `translate(${lift.x * s}px, ${lift.y * s}px) rotate(${lift.turn.toFixed(2)}deg) scale(${lift.k.toFixed(3)})`;
        lifted.current.style.opacity = lift.seen.toFixed(2);
        const { trolley: cart, line: chain, hook: grip } = second_.current, head = lift.y - l.taken!.h * lift.k, x = `${lift.x * s}px`;
        if (cart.current) cart.current.style.transform = `translateX(${x})`;
        if (chain.current) Object.assign(chain.current.style, { transform: `translateX(${x})`, height: `${Math.round(Math.max(30, head - hall.girder - (phone ? 6 : 12)) * s)}px` });
        if (grip.current) grip.current.style.transform = `translate(${x}, ${head * s}px)`;
      }
      if (shade.current) { // the nearer the floor, the darker
        const near_ = hall.bench - (phone ? 30 : 66), floor = l.goal?.floor ?? near_, over = floor - at.y - l.high / 2;
        shade.current.style.transform = `translate(${at.x * s}px, ${(floor - near_ - (phone ? 6 : 15)) * s}px)`;
        shade.current.style.opacity = !l.load || over < -40 ? '0' : Math.max(0.12, 0.62 - Math.max(0, over) / (phone ? 420 : 720)).toFixed(2);
      }
      // What they have on the hook is set down from there.
      if ((l.load?.theirs || l.load?.runs) && hung_.current?.firstElementChild) landed.current = { id: l.load.id, rect: hung_.current.firstElementChild.getBoundingClientRect() };
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [hall, s, phone, pointer, landed, el, played]);

  // It strikes: out of the sheet itself.
  const { beat } = table;
  useLayoutEffect(() => {
    const pic = hung_.current?.firstElementChild;
    if (!beat || !live.current.load?.runs || !pic?.animate || still()) return;
    pic.animate([{ filter: 'brightness(1)', rotate: '0deg' }, { filter: 'brightness(2.6)', rotate: '-5deg', offset: 0.16 }, { filter: 'brightness(1.3)', rotate: '3deg', offset: 0.5 }, { filter: 'brightness(1)', rotate: '0deg' }], { duration: 340, easing: 'ease-out' });
  }, [beat]);

  // What has been let go lands from where the crane had it.
  useLayoutEffect(() => {
    const pic = hung_.current?.firstElementChild;
    if (sent && pic && live.current.load && !live.current.load.theirs) landed.current = { id: live.current.load.id, rect: pic.getBoundingClientRect() };
  }, [sent, landed]);

  const cost = card && load && !load.theirs && !load.runs
    ? (load.over ? card.cost_on?.[load.over] : aim === 'place:floor' ? card.cost_alone : undefined) ?? (card.drone && !board.yard.includes(load.id) ? undefined : card.cost) : undefined;
  const sling = high / 2 + (phone ? 12 : 34);
  return (
    <div ref={root} className="clk-crane" aria-hidden>
      <i ref={shade} className="clk-shade" style={{ top: (hall.bench - (phone ? 30 : 66)) * s, width: wide * 0.9 * s, height: (phone ? 12 : 30) * s, marginLeft: -wide * 0.45 * s }} />
      <i ref={line} className="clk-chain" style={{ left: 0, top: (hall.girder + 2) * s }} />
      <div ref={trolley} className="clk-trolley" style={{ top: hall.girder * s, fontSize: (phone ? 15 : 31) * s }}><Trolley /></div>
      {taken && (
        <div ref={lifted} className="clk-taken" key={taken.id} style={{ transform: `translate(${taken.x * s}px, ${taken.y * s}px)` }}>
          <div style={{ width: taken.w * s, height: taken.h * s, left: (-taken.w * s) / 2, top: -taken.h * s }}>
            <span className="clk-fig">{taken.bolt ? <><Cutout card={taken.card} turn={taken.bolt.turn} flip={taken.bolt.flip} />{taken.also?.map((card, i) => <Cutout key={i} card={card} style={{ position: 'absolute', left: 0, top: `${(i + 1) * 62}%` }} />)}</> : <Machine robot={taken.card} parts={taken.parts} w={taken.w * s} h={taken.h * s} way={taken.who === 'you' ? -1 : 1} />}</span>
          </div>
        </div>
      )}
      {card && sheet && (
        <div ref={hung_} className="clk-load" data-theirs={load!.theirs ? '' : undefined}>
          <div className="clk-bill" ref={bill} key={load!.id} data-abreast={abreast ? '' : undefined} style={{ width: wide * s, marginLeft: (-wide * s) / 2, marginTop: (-tall * s) / 2, '--desk': phone || abreast ? 1 : DESK } as CSSProperties}>
            <Cutout card={card} /><Bill card={card} id={load!.id} board={table.coming?.board ?? board} />
          </div>
        </div>
      )}
      {card && !sheet && (
        <div ref={hung_} className="clk-load" data-theirs={load?.theirs ? '' : undefined} data-over={goal && !load?.runs ? '' : undefined}>
          <div style={{ width: wide * s, height: high * s, marginLeft: (-wide * s) / 2, marginTop: (-high * s) / 2 }}>
            {(isPart(card) || cut) && (
              <svg className="clk-sling" viewBox="-50 0 100 100" preserveAspectRatio="none" style={{ width: wide * 0.6 * s, height: sling * s, bottom: '56%' }}>
                <path d="M-46 100 0 0 46 100" vectorEffect="non-scaling-stroke" />
              </svg>
            )}
            <Cutout card={card} turn={turned.turn} flip={turned.flip} />
            <span className="clk-duo" style={{ left: '50%', top: '54%', fontSize: (phone ? 9.5 : goal ? 14.5 : 18) * s }}><Duo card={card} /></span>
            {cost !== undefined && <Sign kind="dial" n={cost} className="clk-price" size={`${(phone ? 9.5 : 16) * s}px`} />}
          </div>
        </div>
      )}
      {two && (
        <>
          <i ref={second.line} className="clk-chain" style={{ left: 0, top: (hall.girder + 2) * s, transform: AWAY }} />
          <div ref={second.trolley} className="clk-trolley" style={{ top: hall.girder * s, fontSize: (phone ? 15 : 31) * s, transform: AWAY }}><Trolley /></div>
          <div ref={second.hook} className="clk-hook" style={{ fontSize: (phone ? 0.6 : 1) * s, transform: AWAY }}><Hook /></div>
        </>
      )}
      {!load && !taken && <div ref={lamp} className="clk-hangs"><Lamp hall={hall} /></div>}
      <div ref={hook} className="clk-hook" style={{ fontSize: (phone ? 0.6 : 1) * s }}><Hook /></div>
    </div>
  );
}

export const Trolley = () => (
  <svg viewBox="-1.15 -1.25 2.3 1.6">
    <circle cx="-.75" cy="-1.02" r=".2" fill="#2c3638" /><circle cx=".75" cy="-1.02" r=".2" fill="#2c3638" />
    <rect x="-1.1" y="-.98" width="2.2" height="1.22" rx=".1" fill="#c64a22" stroke="#3b150a" strokeWidth=".06" />
    <path d="M-1.05-.06H1.05V.2H-1.05Z" fill="#26201c" />{[-1, -0.5, 0, 0.5].map((x) => <path key={x} d={`M${x} .2h.25l.23-.26h-.25z`} fill="#f1c13f" />)}
    <path d="M-.97-.84H.97" stroke="rgba(255,236,206,.55)" strokeWidth=".08" /><circle cy="-.45" r=".19" fill="#20282a" />
  </svg>
);
export const Hook = () => (
  <svg viewBox="-20 -16 40 44">
    {([['#1f2527', 9], ['#d2a02a', 5.4], ['rgba(255,240,196,.7)', 1.4]] as const).map(([ink, w]) => (
      <path key={w} d="M0-13V-2A10 10 0 1 1-9 12.300" fill="none" stroke={ink} strokeWidth={w} strokeLinecap="round" />
    ))}
  </svg>
);

/** The sign on its two chains: the question that is asked, or what they build. With neither it is drawn up, with what it said last on it: a face hung there, and four of
 * six new players asked what it wants to tell them (2026-12-28). */
export function Plate({ hall, words, tells, shop, order }: { hall: Hall; words: ReactNode; /** What is told of it where it shows a sign and no words. */ tells: { name: string; says?: string } | null; shop: string; /** What they build or weld, while it is to be read. */ order: { id: string; card: Card; board: Clankers } | null }) {
  const { s, phone } = hall, top = hall.girder * s, last = useRef<ReactNode>(null);
  useEffect(() => { if (words) last.current = words; }, [words]);
  const shown = words || last.current;
  if (order) return <div className="clk-plate" key={order.id} data-shop={shop} data-order="" data-lies-over="" data-look={order.id} style={{ top, left: hall.mid * s }}><Bill {...order} /></div>;
  if (!shown) return null;
  return (
    <div className="clk-plate" data-shop={shop} data-asks="" data-up={words ? undefined : ''} aria-hidden={!words || undefined} role={tells ? 'img' : undefined} aria-label={tells?.name} data-say={tells?.says} style={{ top, left: hall.mid * s, fontSize: Math.max(13, (phone ? 13.5 : 19) * s), maxWidth: Math.max(phone ? 0 : 330, (phone ? 250 : 620) * s) }}>
      <span>{shown}</span>
    </div>
  );
}

/** The clock on the wall: how many turns are left until overtime, and then what the next one takes. */
export function Clock({ board, hall }: { board: Clankers; hall: Hall }) {
  const { turns_until: left, next_loss: loss } = board.overtime, { s, phone } = hall;
  if (left > 6 || board.phase === 'mulligan') return null;
  const x = across(hall, 'foe', phone ? 62 : 205), y = phone ? 86 : 178;
  return (
    <div className="clk-clock" data-on={left === 0 ? '' : undefined} style={{ left: x * s, top: y * s, fontSize: (phone ? 13 : 27) * s }}
      {...(left > 0 ? says(`Overtime in ${left} turn${left > 1 ? 's' : ''}`, SAID.overtime) : says('Overtime', `Whoever starts the next turn loses ${loss} workshop, and more each time.`))}>
      <Hours n={left > 0 ? left : `-${loss}`} />
      <small>{left > 1 ? 'turns to overtime' : left ? 'turn to overtime' : 'overtime'}</small>
    </div>
  );
}
