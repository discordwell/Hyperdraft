/**
 * The crane over the hall. It carries whatever you hold: over the floor, and down onto the mount it would be welded on. Its
 * sign says whose hands are on it, and asks what a card asks.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { bodyOf, cutOf, hangOf } from './art';
import { across, placesOf, sizeOf, type Hall, type Spot } from './layout';
import { bolted, Cutout, Duo, hung, partsOf, type Way } from './Machine';
import { Sign } from './signs';
import { isPart, type Clankers, type Robot } from './types';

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

interface Load {
  id: string;
  over: string | null;
  theirs: boolean;
}

/** Which card the crane has, and the robot it is over. */
function useLoad(board: Clankers): Load | null {
  const { hold, aim, table } = usePlay<Clankers>();
  if (hold?.source) {
    const card = board.cards[hold.source];
    if (!card || !(board.you.hand.includes(hold.source) || board.yard.includes(hold.source))) return null;
    const picked = [...hold.picked].reverse().find((p) => p.startsWith('thing:'));
    return { id: hold.source, over: aim?.startsWith('thing:') ? aim.slice(6) : picked?.slice(6) ?? null, theirs: false };
  }
  const { coming } = table;
  if (!coming?.source || coming.by !== 'foe') return null;
  if (/^(weld|yard)$/.test(coming.kind) && coming.targets[0]) return { id: coming.source, over: coming.targets[0], theirs: true };
  return coming.kind === 'build' && coming.board.cards[coming.source]?.kind === 'chassis' ? { id: coming.source, over: null, theirs: true } : null;
}

/** The crane from one picture to the next. The load is where it is wanted; the trolley runs after it, and the chain leans between them. */
interface Hangs { x: number; /** How large the load is, on its way to being as large as it is wanted. */ high: number; y: number; v: number; cart: number; ran: number; said: number }

/** So far the chain may lean. */
const LEANS = 0.42;
/** So far the trolley runs from one tooth of its rail to the next, and no quicker is it heard. */
const TOOTH = 44, QUICK = 58;

export function Crane({ board, hall, places, aside }: { board: Clankers; hall: Hall; places: Map<string, Spot>; aside: boolean }) {
  const play = usePlay<Clankers>();
  const { pointer, by, table, aim, sent, landed } = play;
  const load = useLoad(board);
  const card = load ? table.coming?.board.cards[load.id] ?? board.cards[load.id] : undefined;
  const { s, phone } = hall;
  const trolley = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLElement>(null);
  const hook = useRef<HTMLDivElement>(null);
  const hung_ = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const now = useRef<Hangs>({ high: 0, x: hall.mid + (phone ? 60 : 250), y: phone ? 70 : 205, v: 0, cart: hall.mid + (phone ? 60 : 250), ran: 0, said: 0 });

  let goal: Goal | null = null;
  const cut = card ? cutOf(card) : null;
  const way: Way = load?.theirs ? 1 : -1;
  const flipped = !!card && !!cut && !isPart(card) && bodyOf(card).looks !== way;
  // A robot of theirs is carried to where it will stand.
  const stands = useMemo(() => {
    const then = table.coming?.board;
    return load?.theirs && !load.over && then ? placesOf(hall, then, (who) => then[who].robots).get(load.id) : undefined;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [load?.id, load?.theirs, load?.over, hall]);
  if (card && load?.over && isPart(card) && places.has(load.over)) {
    const robot = board.cards[load.over] as Robot, spot = places.get(load.over)!, { w, h } = sizeOf(robot, spot);
    const on = board.you.robots.includes(load.over) ? -1 : 1;
    const at = bolted(robot, [...partsOf(board, robot), { id: load.id, card }], w, h, on).pop()!;
    goal = { x: spot.x - w / 2 + at.x, y: spot.y - h + at.y - (load.theirs ? (phone ? 3 : 6) : 0), w: at.w, turn: at.turn, flip: at.flip, over: load.theirs ? (phone ? 44 : 96) : 0 };
  } else if (card && load?.over && places.has(load.over)) {
    const spot = places.get(load.over)!;
    goal = { x: spot.x, y: spot.y - spot.h * 1.05, w: phone ? 74 : 130, turn: 0, flip: false };
  } else if (card && stands) {
    const { w, h } = sizeOf(card, stands);
    goal = { x: stands.x, y: stands.y - h / 2 - (phone ? 4 : 8), w, turn: 0, flip: flipped, floor: stands.y, over: phone ? 74 : 170 };
  }
  // Over the floor what you hold is as large as it will stand there.
  const ghost = card && load && !load.theirs && !load.over && cut && !isPart(card) && !board.cards[load.id]?.called ? places.get(load.id) : undefined;
  const wide = goal?.w ?? (ghost ? sizeOf(card!, ghost).w : !card ? 0 : isPart(card) ? (phone ? 104 : 190) * (hangOf(card).size ?? 1) : cut ? (phone ? 118 : 215) : phone ? 92 : 150);
  const high = cut ? (wide * cut.h) / cut.w : wide * 0.86;
  const turned = goal ?? (card && isPart(card) ? hung(card, way) : { turn: 0, flip: flipped });
  const paper = !cut; // a card with nothing to build or weld on it
  const { standsMs, beats } = table;
  const live = useRef({ goal, high, by, load, aside, paper, standsMs, happens: false });
  live.current = { goal, high, by, load, aside, paper, standsMs, happens: beats.length > 0 };
  const took = useRef(0);

  // It is taken up where it lies: out of your hand, off the yard, or from their store at the back.
  const { el } = play;
  const lifted = load && `${load.id}${load.theirs}`;
  useLayoutEffect(() => {
    const held = live.current.load, box = root.current?.getBoundingClientRect(), at = now.current;
    took.current = performance.now();
    if (!held || !box) return;
    const from = el(`thing:${held.id}`)?.getBoundingClientRect(), pic = hung_.current?.firstElementChild;
    if (from?.width) Object.assign(at, { x: (from.left + from.width / 2 - box.left) / s, y: (from.top + from.height / 2 - box.top) / s, v: 0 });
    else if (held.theirs) Object.assign(at, { x: phone ? 40 : hall.mid - 540 * hall.k, y: phone ? 60 : 160, v: 0, cart: phone ? 40 : hall.mid - 540 * hall.k });
    if (still()) return;
    const grown = from?.width ? Math.min(1.1, (from.height * 0.8) / (live.current.high * s)) : 0.4;
    pic?.animate?.([{ scale: String(grown) }, { scale: '1.07', offset: 0.6 }, { scale: '1' }], { duration: held.theirs ? 260 : 170, easing: 'ease-out' });
    if (held.theirs) say('chain', { pan: ((at.x / hall.w) * 2 - 1) * 0.7, theirs: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lifted]);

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
      const held = !!l.load && !l.load.theirs && l.by !== 'tap' && !!box;
      if (held) { // in your hand: at the pointer, or right on the mount it would be welded on
        const [x, y] = l.goal ? [l.goal.x, l.goal.y] : [(pointer.current.x - box.left) / s, (pointer.current.y - box.top) / s - (l.paper ? l.high * 0.62 : 0)]; // a card that is no part hangs over what it is pointed at
        at.x += (x - at.x) * near(l.goal ? 1e-7 : 1e-10);
        at.y += (y - at.y) * near(l.goal ? 1e-7 : 1e-10);
        at.v = 0;
        at.cart += (at.x - at.cart) * near(0.0006);
      } else { // by itself: the trolley runs there, what hangs on it swings after it, and is let down at the end
        const x = l.goal?.x ?? hall.mid + (l.load ? (phone ? 50 : 150) : (phone ? (l.aside ? 150 : 62) : l.aside ? 420 : 262) * hall.k); // empty: out of the way of the sign's words
        // Swung there high over the floor, and then let down for as long as its card is read: it is there when that goes.
        const down = l.happens ? 1 : Math.max(0, Math.min(1, ((t - took.current) / Math.max(1, l.standsMs - 90) - 0.3) / 0.7)), over = l.goal?.over ?? 0;
        const y = l.goal ? l.goal.y - over * (Math.abs(x - at.x) > (phone ? 26 : 70) ? 1 : 1 - down) : l.load ? (phone ? hall.wall + 60 : 330) : phone ? 74 : 205;
        at.cart += (x - at.cart) * near(0.004);
        at.v += ((at.cart - at.x) * 85 - at.v * 8) * dt;
        at.x = calm ? at.cart : at.x + at.v * dt;
        at.y += (y - at.y) * near(0.0006);
      }
      at.high += (l.high - at.high) * (l.load ? near(1e-7) : 1);
      const top = l.load ? at.y - at.high / 2 - (phone ? 16 : 40) : at.y, drop = Math.max(30, top - hall.girder - (phone ? 6 : 12));
      at.cart = Math.max(at.x - drop * LEANS, Math.min(at.x + drop * LEANS, at.cart));
      const lean = (-Math.atan2(at.x - at.cart, drop) * 180) / Math.PI, sways = calm || (held && l.goal) ? 0 : Math.sin(t / 900) * (l.load ? 0.8 : 1.6);
      // One hears it run while it carries something, not when it creeps to its place or goes home empty.
      const ran = Math.abs(at.cart - was) + (l.load?.theirs ? Math.abs(at.y - high_) * 0.6 : 0); // and its winch, as it lets something down
      at.ran = l.load && ran > (l.load.theirs ? 30 : 90) * dt ? at.ran + ran : 0;
      if (at.ran > TOOTH && t - at.said > QUICK) {
        say('tick', { pan: ((at.cart / hall.w) * 2 - 1) * 0.7, theirs: l.load?.theirs });
        at.said = t;
        at.ran %= TOOTH;
      }
      if (trolley.current) trolley.current.style.transform = `translateX(${at.cart * s}px)`;
      if (line.current) {
        line.current.style.transform = `translateX(${at.cart * s}px) rotate(${lean.toFixed(2)}deg)`;
        const long = Math.round(Math.hypot(drop, at.x - at.cart) * s);
        if (long !== length) line.current.style.height = `${(length = long)}px`;
      }
      if (hook.current) hook.current.style.transform = `translate(${at.x * s}px, ${top * s}px) rotate(${lean.toFixed(2)}deg)`;
      if (hung_.current) hung_.current.style.transform = `translate(${at.x * s}px, ${at.y * s}px) rotate(${(l.goal ? lean * 0.35 : lean * 0.8 + sways).toFixed(2)}deg)`;
      if (shade.current) { // the nearer the floor, the darker
        const near_ = hall.bench - (phone ? 30 : 66), floor = l.goal?.floor ?? near_, over = floor - at.y - l.high / 2;
        shade.current.style.transform = `translate(${at.x * s}px, ${(floor - near_ - (phone ? 6 : 15)) * s}px)`;
        shade.current.style.opacity = !l.load || over < -40 ? '0' : Math.max(0.12, 0.62 - Math.max(0, over) / (phone ? 420 : 720)).toFixed(2);
      }
      // What they have on the hook is set down from there.
      if (l.load?.theirs && hung_.current?.firstElementChild) landed.current = { id: l.load.id, rect: hung_.current.firstElementChild.getBoundingClientRect() };
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [hall, s, phone, pointer, landed]);

  // What has been let go lands from where the crane had it.
  useLayoutEffect(() => {
    const pic = hung_.current?.firstElementChild;
    if (sent && pic && live.current.load && !live.current.load.theirs) landed.current = { id: live.current.load.id, rect: pic.getBoundingClientRect() };
  }, [sent, landed]);

  const cost = card && load && !load.theirs
    ? (load.over ? card.cost_on?.[load.over] : aim === 'place:floor' ? card.cost_alone : undefined) ?? (board.yard.includes(load.id) ? board.yard_price : card.drone ? undefined : card.cost) : undefined;
  const sling = high / 2 + (phone ? 12 : 34);
  return (
    <div ref={root} className="clk-crane" aria-hidden>
      <i ref={shade} className="clk-shade" style={{ top: (hall.bench - (phone ? 30 : 66)) * s, width: wide * 0.9 * s, height: (phone ? 12 : 30) * s, marginLeft: -wide * 0.45 * s }} />
      <i ref={line} className="clk-chain" style={{ left: 0, top: (hall.girder + 2) * s }} />
      <div ref={trolley} className="clk-trolley" style={{ top: hall.girder * s, fontSize: (phone ? 15 : 31) * s }}><Trolley /></div>
      {card && (
        <div ref={hung_} className="clk-load" data-over={goal ? '' : undefined}>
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
      <div ref={hook} className="clk-hook" style={{ fontSize: (phone ? 0.6 : 1) * s }}><Hook /></div>
    </div>
  );
}

const Trolley = () => (
  <svg viewBox="-1.15 -1.25 2.3 1.6">
    <circle cx="-.75" cy="-1.02" r=".2" fill="#2c3638" /><circle cx=".75" cy="-1.02" r=".2" fill="#2c3638" />
    <rect x="-1.1" y="-.98" width="2.2" height="1.22" rx=".1" fill="#c64a22" stroke="#3b150a" strokeWidth=".06" />
    <path d="M-1.05-.06H1.05V.2H-1.05Z" fill="#26201c" />{[-1, -0.5, 0, 0.5].map((x) => <path key={x} d={`M${x} .2h.25l.23-.26h-.25z`} fill="#f1c13f" />)}
    <path d="M-.97-.84H.97" stroke="rgba(255,236,206,.55)" strokeWidth=".08" /><circle cy="-.45" r=".19" fill="#20282a" />
  </svg>
);
const Hook = () => (
  <svg viewBox="-20 -16 40 44">
    {([['#1f2527', 9], ['#d2a02a', 5.4], ['rgba(255,240,196,.7)', 1.4]] as const).map(([ink, w]) => (
      <path key={w} d="M0-13V-2A10 10 0 1 1-9 12.300" fill="none" stroke={ink} strokeWidth={w} strokeLinecap="round" />
    ))}
  </svg>
);

/** The eyes of the sign, by what goes on in the hall. */
const EYES: Record<string, string> = {
  o: 'M-5 0A5 6 0 1 0 5 0 5 6 0 1 0-5 0',
  O: 'M-8-1A8 8 0 1 0 8-1 8 8 0 1 0-8-1M-1-1A1 1 0 1 0 1-1 1 1 0 1 0-1-1',
  '^': 'M-6 3 0-5 6 3',
  x: 'M-5-5 5 5M5-5-5 5',
};

/** The sign on its two chains: the shop's face, or the question that is asked. */
export function Plate({ hall, words, eyes, shop }: { hall: Hall; words: ReactNode; eyes: 'o' | 'O' | '^' | 'x'; shop: string }) {
  const { s, phone } = hall, w = phone ? 66 : 128;
  const top = hall.girder * s;
  return (
    <div className="clk-plate" data-shop={shop} data-asks={words ? '' : undefined} style={{ top, left: hall.mid * s, fontSize: (phone ? 13.5 : 19) * s, ...(words ? { maxWidth: (phone ? 250 : 620) * s } : { width: w * s, height: w * 0.42 * s }) }}>
      {words ? <span>{words}</span> : (
        <svg viewBox="-59 -25 118 50" aria-label="[ o_o ]">
          <path d="M-32-14H-41V14H-32M32-14H41V14H32M-6 9H6" />
          <path d={EYES[eyes]} transform="translate(-17 -1)" /><path d={EYES[eyes]} transform="translate(17 -1)" />
        </svg>
      )}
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
      title={left > 0 ? `Overtime in ${left} turns: whoever starts a turn then loses workshop` : `Overtime: whoever starts the next turn loses ${loss} workshop`}>
      <Sign kind="dial" n={left > 0 ? left : `-${loss}`} />
      <small>{left > 0 ? 'turns to overtime' : 'overtime'}</small>
    </div>
  );
}
