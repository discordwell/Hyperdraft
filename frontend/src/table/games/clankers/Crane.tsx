/**
 * The crane over the hall. It carries whatever you hold: over the floor, and down onto the mount it would be welded on. Its
 * sign says whose hands are on it, and asks what a card asks.
 */
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { usePlay } from '../../kit';
import { cutOf, hangOf } from './art';
import { across, sizeOf, type Hall, type Spot } from './layout';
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
}

/** Which card the crane has, and the robot it is over. */
function useLoad(board: Clankers): { id: string; over: string | null; theirs: boolean } | null {
  const { hold, aim, table, by, sent } = usePlay<Clankers>();
  if (hold?.source) {
    const card = board.cards[hold.source];
    if (!card || !(board.you.hand.includes(hold.source) || board.yard.includes(hold.source))) return null;
    const picked = [...hold.picked].reverse().find((p) => p.startsWith('thing:'));
    const over = aim?.startsWith('thing:') ? aim.slice(6) : picked?.slice(6) ?? null;
    void by;
    void sent;
    return { id: hold.source, over, theirs: false };
  }
  const { coming } = table;
  if (coming && /^(weld|yard)$/.test(coming.kind) && coming.source && coming.targets[0]) return { id: coming.source, over: coming.targets[0], theirs: coming.by === 'foe' };
  return null;
}

export function Crane({ board, hall, places, aside }: { board: Clankers; hall: Hall; places: Map<string, Spot>; aside: boolean }) {
  const play = usePlay<Clankers>();
  const { pointer, by, table, aim } = play;
  const load = useLoad(board);
  const card = load ? board.cards[load.id] ?? table.coming?.board.cards[load.id] : undefined;
  const { s, phone } = hall;
  const trolley = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLElement>(null);
  const hook = useRef<HTMLDivElement>(null);
  const hung_ = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const now = useRef({ x: hall.mid + (phone ? 60 : 250), y: phone ? 70 : 205, swing: 0 });

  let goal: Goal | null = null;
  const cut = card ? cutOf(card) : null;
  const way: Way = load?.theirs ? 1 : -1;
  if (card && load?.over && isPart(card) && places.has(load.over)) {
    const robot = board.cards[load.over] as Robot, spot = places.get(load.over)!, { w, h } = sizeOf(robot, spot);
    const on = board.you.robots.includes(load.over) ? -1 : 1;
    const at = bolted(robot, [...partsOf(board, robot), { id: load.id, card }], w, h, on).pop()!;
    goal = { x: spot.x - w / 2 + at.x, y: spot.y - h + at.y, w: at.w, turn: at.turn, flip: at.flip };
  } else if (card && load?.over && places.has(load.over)) {
    const spot = places.get(load.over)!;
    goal = { x: spot.x, y: spot.y - spot.h * 1.05, w: phone ? 74 : 130, turn: 0, flip: false };
  }
  const free = card && !goal;
  const wide = goal?.w ?? (!card ? 0 : isPart(card) ? (phone ? 104 : 190) * (hangOf(card).size ?? 1) : cut ? (phone ? 118 : 215) : phone ? 92 : 150);
  const high = cut ? (wide * cut.h) / cut.w : wide * 0.86;
  const turned = goal ?? (card && isPart(card) ? hung(card, way) : { turn: 0, flip: !!card && !!cut && !isPart(card) && false });
  const live = useRef({ goal, high, free, by, load, aside });
  live.current = { goal, high, free: !!free, by, load, aside };

  useEffect(() => {
    let frame = 0, last = performance.now();
    const tick = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000), l = live.current, at = now.current, box = root.current?.getBoundingClientRect();
      last = t;
      let x: number, y: number, quick = 0.0001;
      if (l.goal) [x, y] = [l.goal.x, l.goal.y];
      else if (l.free && l.by !== 'tap' && box) [x, y, quick] = [(pointer.current.x - box.left) / s, (pointer.current.y - box.top) / s, 1e-9];
      else if (l.free) [x, y] = [hall.mid + (phone ? 50 : 150), phone ? hall.wall + 60 : 330];
      else [x, y] = [hall.mid + (phone ? (l.aside ? 150 : 62) : l.aside ? 420 : 262) * hall.k, phone ? 74 : 205]; // out of the way of the sign's words
      const soft = 1 - Math.pow(quick, dt), was = at.x;
      at.x += (x - at.x) * soft;
      at.y += (y - at.y) * soft;
      at.swing += ((at.x - was) * 0.9 - at.swing) * (1 - Math.pow(0.002, dt));
      const lean = l.goal ? 0 : Math.max(-9, Math.min(9, at.swing)) + Math.sin(t / 900) * (l.free ? 0.8 : 1.6);
      const top = l.goal || l.free ? at.y - l.high / 2 - (phone ? 16 : 40) : at.y;
      if (trolley.current) trolley.current.style.transform = `translateX(${at.x * s}px)`;
      if (line.current) {
        line.current.style.transform = `translateX(${at.x * s}px)`;
        line.current.style.height = `${Math.max(0, top - hall.girder - (phone ? 6 : 12)) * s}px`;
      }
      if (hook.current) hook.current.style.transform = `translate(${at.x * s}px, ${top * s}px)`;
      if (hung_.current) hung_.current.style.transform = `translate(${at.x * s}px, ${at.y * s}px) rotate(${lean.toFixed(2)}deg)`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [hall, s, phone, pointer]);

  // What has been let go lands from where the crane had it.
  const { sent, landed } = play;
  useLayoutEffect(() => {
    const el = hung_.current?.firstElementChild;
    if (sent && el && live.current.load && !live.current.load.theirs) landed.current = { id: live.current.load.id, rect: el.getBoundingClientRect() };
  }, [sent, landed]);

  const cost = card && load && !load.theirs
    ? (load.over ? card.cost_on?.[load.over] : aim === 'place:floor' ? card.cost_alone : undefined) ?? (board.yard.includes(load.id) ? board.yard_price : card.drone ? undefined : card.cost) : undefined;
  const sling = high / 2 + (phone ? 12 : 34);
  return (
    <div ref={root} className="clk-crane" aria-hidden>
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
