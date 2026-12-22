/** What stands and lies in the hall: the robots with their numbers, the yard, the machines at the back, the two AIs. */
import { memo, useId, useMemo, type CSSProperties } from 'react';
import { Thing, usePlay } from '../../kit';
import { still } from '../../kit/motion';
import type { Who } from '../../types';
import { cutOf, hangOf } from './art';
import { ARRIVES, HITS, styleOf, type Blow } from './beat';
import type { Foreseen } from './foresee';
import { across, inPack, sizeOf, type Hall, type Lying, type Spot } from './layout';
import { Chains, Cutout, Duo, Machine, Pips, Tags, partsOf, usePart } from './Machine';
import { Digits, Live, Sign } from './signs';
import SAID from './said.json';
import { isPart, shopOf, type Card, type Clankers, type Robot } from './types';

const aboutTo = <T,>(seen: ReadonlyMap<string, T>, id: string): T | undefined => (seen.has(id) ? seen.get(id) : undefined);

export function RobotAt({ id, board, spot, hall, seen, ghost, who }: {
  id: string; board: Clankers; spot: Spot; hall: Hall; seen: Foreseen; ghost?: boolean; who: Who;
}) {
  const play = usePlay<Clankers>();
  const part = usePart();
  const { table, hold, aim, asked } = play;
  const robot = (board.cards[id] ?? play.preview?.board.cards[id]) as Robot | undefined;
  const beat = table.beat as (typeof table.beat & Blow) | null;
  if (!robot) return null;
  const { s, phone } = hall, { w, h } = sizeOf(robot, spot), way = who === 'you' ? -1 : 1;
  const hangs = robot.built_this_turn && !robot.ready && !robot.may_attack && !robot.sent;
  const tired = !robot.ready && !hangs && !robot.sent;
  const lift = hangs ? h * 0.1 : 0;
  const parts = partsOf(board.cards[id] ? board : (play.preview!.board as Clankers), robot);
  const body = aboutTo(seen.body, id), power = aboutTo(seen.power, id), gone = body === 0;
  const coming = hold?.source && aim === `thing:${id}` ? board.cards[hold.source] : undefined;
  const px = (n: number) => n * s;
  const box = { w: px(w), h: px(h) };
  const tag = phone ? (w < 46 ? 0 : Math.max(7.2, spot.r * 0.54)) : spot.r < 19 ? (w < 84 ? 0 : 10.5) : Math.max(11.5, spot.r * 0.46);

  // Going at the other one: how far, and in which manner.
  const acts = beat?.source === id && !still(), struckNow = !!beat?.targets?.includes(id);
  const style = acts ? styleOf(board, id) : undefined;
  const target = acts ? play.el(`thing:${beat!.targets?.[0]}`)?.getBoundingClientRect() : undefined, own = acts ? play.el(`thing:${id}`)?.getBoundingClientRect() : undefined;
  const go = target && own ? target.left + target.width / 2 - own.left - own.width / 2 : 0;
  const goY = target && own ? target.bottom - own.bottom : 0;
  const near = Math.max((phone ? 9 : 26) * s, Math.abs(go) - (target?.width ?? 0) * 0.42) * (Math.sign(go) || way);

  // What the part in your hand costs here, where it is not the same everywhere.
  const held = hold?.source ? board.cards[hold.source] : undefined;
  const prices = held?.cost_on && Object.values(held.cost_on), price = held?.cost_on?.[id];
  const dear = price !== undefined && prices && new Set(prices).size > 1 && asked.spots.has(`thing:${id}`);

  return (
    <Thing
      id={id} ghost={ghost} label={robot.called} className="clk-robot" data-side={who} data-hangs={hangs ? '' : undefined} data-tired={tired ? '' : undefined}
      data-sent={robot.sent ? '' : undefined} data-style={style} data-hit={struckNow ? '' : undefined} data-gone={gone ? '' : undefined}
      style={{ left: px(spot.x) - box.w / 2, top: px(spot.y - lift) - box.h, width: box.w, height: box.h, '--row': Math.round(spot.y), '--go': `${near.toFixed(0)}px`, '--go-y': `${goY.toFixed(0)}px`, '--t': (board.attack?.lanes.length ?? 0) > 5 ? '.36s' : '.64s', '--u': `${(phone ? 0.5 : 1) * s}px`, '--way': way } as CSSProperties}
    >
      {hangs && !ghost && <span className="clk-chains"><Chains spots={[-0.2, 0.2].map((d) => ({ x: box.w * (0.5 + d), top: px(hall.girder) - (px(spot.y - lift) - box.h), bottom: box.h * 0.22 }))} /></span>}
      <span className="clk-fig"><Machine robot={robot} parts={parts} w={box.w} h={box.h} way={way} lost={seen.lost} part={ghost ? undefined : part} /></span>
      {tag > 0 && <span className="clk-marks clk-tags" data-quiet={spot.behind ? '' : undefined}><Tags robot={robot} parts={parts} w={box.w} h={box.h} way={way} tag={px(tag)} lost={seen.lost} /></span>}
      <span className="clk-marks">
        <span className="clk-sums" style={{ fontSize: px(spot.r), '--spread': `${spot.spread}em`, top: box.h + px(lift) - px(phone ? 3 : 6) } as CSSProperties}>
          <Live of={`${id}.power`} kind="blade" n={robot.power} next={power} off={hangs || tired} turns={!!robot.may_attack || robot.sent} side={-1} label="power" />
          <Pips robot={robot} parts={parts} lost={seen.lost} extra={coming && isPart(coming) ? coming : undefined} />
          <Live of={`${id}.body`} kind="nut" n={robot.body} next={body} gone={gone} label="body" late={(acts || struckNow) && !still() ? HITS * 1000 : 0} />
          {robot.stays_exhausted_next_turn && <Lock />}
          {dear && <Sign kind="dial" n={price} className="clk-dear" />}
        </span>
      </span>
    </Thing>
  );
}

/** It stays exhausted next turn too. */
const Lock = () => (
  <svg className="clk-lock" viewBox="-10 -14 20 24" aria-label="stays exhausted next turn">
    <path d="M-5-3V-7A5 5 0 0 1 5-7V-3" fill="none" stroke="#1c1a22" strokeWidth="5" /><path d="M-5-3V-7A5 5 0 0 1 5-7V-3" fill="none" stroke="#fffaf0" strokeWidth="2.4" />
    <rect x="-8" y="-4" width="16" height="13" rx="2" fill="#fffaf0" stroke="#1c1a22" strokeWidth="1.6" /><path d="M0 0V5" stroke="#1c1a22" strokeWidth="2.6" />
  </svg>
);

export function YardAt({ id, board, at, hall, taken }: { id: string; board: Clankers; at: Lying; hall: Hall; taken: boolean }) {
  const { standing } = usePlay();
  const card = board.cards[id], cut = card && cutOf(card);
  if (!card || !cut) return null;
  const { s, phone } = hall, thin = Math.min(1, (at.w * 0.82) / ((at.w * cut.h) / cut.w)), w = at.w * thin * Math.min(1.12, hangOf(card).size ?? 1), h = (w * cut.h) / cut.w;
  const can = standing(id) === 'use';
  return (
    <Thing id={id} className="clk-lying" data-taken={taken ? '' : undefined} style={{ left: (at.x - w / 2) * s, top: (at.y - h) * s, width: w * s, height: h * s, '--row': Math.round(at.y) } as CSSProperties}>
      <span className="clk-fig"><Cutout card={card} /></span>
      <span className="clk-marks">
        <span className="clk-duo" style={{ left: '55%', top: '64%', fontSize: at.r * s }}><Duo card={card} /></span>
        {board.phase === 'building' || board.phase === 'attacking' || board.phase === 'attacked'
          ? <Sign kind="dial" n={board.yard_price} off={!can} className="clk-price" size={`${at.r * (phone ? 1.05 : 1.12) * s}px`} /> : null}
      </span>
    </Thing>
  );
}

/** How far down a workshop is, seen on its AI: a hole for each third, then smoke and a lean; at nothing it hangs over, dark. */
const wornOf = (left: number): number => (left <= 0 ? 4 : [0.6, 0.35, 0.15].filter((part) => left <= part * SAID.numbers.workshop).length);
/** Where they have gone in, and how large, in hundredths of its width and height. */
const HOLES = [[31, 30, 8], [70, 47, 10], [40, 70, 12]] as const;

/** A hole torn into it: soot around it, thin tears out of it, embers inside. */
function hole([x, y, r]: readonly [number, number, number], tall: number): { cx: number; cy: number; r: number; torn: string } {
  const cy = (y / 100) * tall, n = 26;
  const chance = (i: number) => (Math.abs(Math.sin(i * 12.9898 + x * 78.233)) * 43758.5453) % 1;
  const torn = Array.from({ length: n }, (_, i) => {
    const a = ((i + chance(i + 40) * 0.8) / n) * Math.PI * 2, tear = i % 7 === 3 || i === 12;
    const d = r * (tear ? 1.35 + chance(i) * 0.75 : 0.72 + chance(i) * 0.42);
    return `${(x + Math.cos(a) * d).toFixed(1)} ${(cy + Math.sin(a) * d * 0.86).toFixed(1)}`;
  });
  return { cx: x, cy, r, torn: `M${torn.join('L')}Z` };
}

/** What the blows have left on it. */
const Worn = memo(function Worn({ src, level, tall }: { src: string; level: number; tall: number }) {
  const cut = `url(${src}) center / 100% 100% no-repeat`, id = useId();
  return (
    <span className="clk-worn">
      <span style={{ mask: cut, WebkitMask: cut }}>
        <svg viewBox={`0 0 100 ${tall}`}>
          <radialGradient id={`${id}soot`}><stop offset=".25" stopColor="#140d10" stopOpacity=".85" /><stop offset="1" stopColor="#140d10" stopOpacity="0" /></radialGradient>
          <radialGradient id={`${id}fire`} cy=".72"><stop stopColor="#ffb04a" /><stop offset=".28" stopColor="#a8360f" /><stop offset=".68" stopColor="#1b1012" /></radialGradient>
          {HOLES.slice(0, level).map((h) => hole(h, tall)).map(({ cx, cy, r, torn }) => (
            <g key={cx}><circle cx={cx} cy={cy} r={r * 2.7} fill={`url(#${id}soot)`} /><path d={torn} transform="translate(.7 .9)" fill="#ffe9c4" opacity=".6" /><path d={torn} fill={`url(#${id}fire)`} stroke="#120c0e" strokeWidth=".7" strokeLinejoin="round" /></g>
          ))}
        </svg>
      </span>
      {level > 1 && Array.from({ length: level }, (_, i) => <i key={i} style={{ '--n': i } as CSSProperties} />)}
    </span>
  );
});

/** The AI whose workshop this is, on its box, and how much of the workshop is left. */
export function Core({ who, board, hall, next, open, at }: { who: Who; board: Clankers; hall: Hall; next: unknown; open?: string; at: { x: number; y: number } }) {
  const { table } = usePlay();
  const side = board[who], card = board.cards[side.core], cut = cutOf(card);
  const blow = table.beat as (typeof table.beat & Blow) | null, hurt = blow?.side === who && !!blow.through && !still();
  const { s, phone } = hall, h = phone ? 88 : 262, wide = phone ? 96 : 238;
  const w = cut ? Math.min(wide, (h * cut.w) / cut.h) : wide, high = cut ? (w * cut.h) / cut.w : h;
  const mid = across(hall, who, phone ? 146 : 742 * hall.k), foot = phone ? hall.wall + 12 : 348;
  const box = phone ? 100 : 236, deep = phone ? 17 : 52;
  const worn = wornOf(side.workshop);
  const late = hurt ? (blow.kind === 'clash' ? ARRIVES : blow.source ? HITS : 0) * 1000 : 0;
  return (
    <Thing id={side.core} className="clk-core" data-shop={shopOf(card.name)} data-side={who} data-worn={worn || undefined} data-hit={hurt || table.beat?.targets?.includes(side.core) ? '' : undefined} label={`${card.name}, workshop ${side.workshop}`}
      style={{ left: (mid - box / 2) * s, top: (foot - high) * s, width: box * s, height: (high + deep) * s, '--row': 300, '--late': `${late}ms` } as CSSProperties}>
      <span className="clk-box" style={{ height: (deep + (phone ? 4 : 10)) * s }} />
      <span className="clk-ai" style={{ width: w * s, height: high * s, left: ((box - w) / 2) * s, top: 0 }}>
        <Cutout card={card} />
        {cut && worn > 0 && <Worn src={cut.src} level={Math.min(3, worn)} tall={Math.round((100 * cut.h) / cut.w)} />}
      </span>
      <span className="clk-front-box" style={{ height: deep * s }} />
      <span className="clk-shop" style={{ left: (at.x - mid + box / 2) * s, top: (at.y - foot + high) * s, fontSize: (phone ? 19 : 43) * s }}>
        <Live of={`${who}.workshop`} kind="nut" n={side.workshop} next={next} gone={next === 0} side={who === 'you' ? 1 : -1} label="workshop" late={late} />
        {open && next !== undefined && <span className="clk-if"><small>{open}</small></span>}
      </span>
    </Thing>
  );
}

/** Where a workshop's number stands. */
export const coreAt = (hall: Hall, who: Who) =>
  (hall.phone ? { x: across(hall, who, 150), y: hall.wall + 20 } : { x: across(hall, who, 738 * hall.k), y: 404 });

export function MachineAt({ id, i, who, board, hall }: { id: string; i: number; who: Who; board: Clankers; hall: Hall }) {
  const card = board.cards[id], cut = card && cutOf(card);
  if (!card || !cut) return null;
  const { s, phone } = hall, h = phone ? 58 : 176, w = Math.min((h * cut.w) / cut.h, phone ? 60 : 190), high = (w * cut.h) / cut.w;
  const x = across(hall, who, phone ? 76 - i * 36 : (520 - i * 128) * hall.k), y = phone ? hall.wall + 6 : 322;
  return (
    <Thing id={id} className="clk-machine" style={{ left: (x - w / 2) * s, top: (y - high) * s, width: w * s, height: high * s, '--row': 290 - i } as CSSProperties}>
      <Cutout card={card} shade className="clk-cast" /><Cutout card={card} />
    </Thing>
  );
}

/** What the other shop holds, on boards on the wall beside it: cards in hand, cards left in its crate, compute on its turn. */
export function TheirStore({ board, hall }: { board: Clankers; hall: Hall }) {
  const { bind } = usePlay();
  const { s, phone } = hall, { foe } = board, x = phone ? 8 : hall.mid - 565 * hall.k, y = phone ? 48 : 148;
  return (
    <div className="clk-store" style={{ left: x * s, top: y * s, fontSize: (phone ? 9.5 : 19) * s }}>
      <span ref={bind('zone:foe.hand')} title={`${foe.hand_size} cards in their hand`}><Papers n={foe.hand_size} /></span>
      <span ref={bind('zone:foe.library')} title={`${foe.library} cards left in their deck`}><Crate n={foe.library} /></span>
      {board.active === 'foe' && board.phase !== 'mulligan' && <span title={`${foe.compute} compute left`}><Sign kind="dial" n={foe.compute} /></span>}
    </div>
  );
}

export const Papers = ({ n }: { n: number }) => <b className="clk-papers"><i /><i /><Count n={n} ink="#20292c" /></b>;
export const Crate = ({ n }: { n: number }) => <b className="clk-crate"><Count n={n} ink="#fff3d8" /></b>;

const Count = ({ n, ink }: { n: number; ink: string }) => <svg viewBox="-1 -1 2 2"><Digits n={n} high={String(n).length > 1 ? 1 : 1.15} ink={ink} /></svg>;

/** Programs that have been run: a few photographs pinned to the wall; all of them on a line when one is to be chosen. */
export function Programs({ who, board, hall }: { who: Who; board: Clankers; hall: Hall }) {
  const { asked, bind, table } = usePlay();
  const run = board[who].programs_run;
  const chosen = run.filter((id) => asked.spots.has(`thing:${id}`));
  const { s, phone } = hall;
  if (chosen.length) {
    return (
      <div className="clk-line" style={{ top: hall.girder * s }}>
        {chosen.map((id) => (
          <Thing key={id} id={id} className="clk-pinned" style={{ width: (phone ? 74 : 132) * s, height: (phone ? 82 : 142) * s }}><Photo card={board.cards[id]} /></Thing>
        ))}
      </div>
    );
  }
  // One that can be run again lies in the pile, however deep, until the machine that runs it is taken up.
  const again = new Set(table.moves.flatMap((m) => m.targets));
  const last = run.filter((id, i) => i >= run.length - 3 || again.has(id));
  const x = phone ? across(hall, who, 78) : across(hall, who, 566 * hall.k), y = phone ? (who === 'you' ? 60 : 84) : who === 'you' ? 150 : 232;
  return (
    <div ref={bind(`zone:${who}.programs_run`)} className="clk-run" style={{ left: x * s, top: y * s, fontSize: (phone ? 0.36 : 1) * s }}>
      {last.map((id, i) => <span key={id} ref={bind(`thing:${id}`)} data-look={id} style={{ transform: `rotate(${(i % 3 - 1) * 7 + 2}deg) translate(${(i - (last.length - 1) / 2) * (last.length > 4 ? 6 : 12)}em, 0)` }}><Photo card={board.cards[id]} small /></span>)}
    </div>
  );
}

export const Photo = memo(function Photo({ card, small }: { card: Card; small?: boolean }) {
  return <span className="clk-print" data-small={small ? '' : undefined}><Cutout card={card} />{!small && <b>{card.name}</b>}</span>;
});

/** The chalk on the floor: who goes at whom, and where what is left of it goes. */
export function Chalk({ hall, places, seen, cores, goes }: {
  hall: Hall; places: Map<string, Spot>; seen: Foreseen; cores: Record<Who, { x: number; y: number }>;
  /** A robot of yours that is held and could be sent. */
  goes: string | null;
}) {
  const { attack } = seen, { phone, s } = hall;
  const lines = useMemo(() => {
    const held = goes ? places.get(goes) : undefined;
    const way = held ? { d: `M${held.x - held.h * 0.45} ${held.y - (phone ? 10 : 26)}L${hall.mid - (phone ? 40 : 110)} ${held.y - (phone ? 10 : 26)}`, end: [hall.mid - (phone ? 40 : 110), held.y - (phone ? 10 : 26), 180] as [number, number, number] } : null;
    if (!attack) return way ? [way] : [];
    const to = attack.by === 'you' ? 'foe' : 'you', nut = cores[to], dir = attack.by === 'you' ? -1 : 1;
    // A crowd draws one line for all that nobody stops, from whoever of them stands nearest.
    const crowd = inPack(hall, attack) ? attack.lanes.filter((l) => l.through && !l.blocker).map((l) => ({ l, at: places.get(l.attacker) })).filter((o) => o.at)
      .sort((a, b) => b.at!.y - a.at!.y || (a.at!.x - b.at!.x) * -dir)[0]?.l : undefined;
    return [...(way ? [way] : []), ...attack.lanes.flatMap((lane) => {
      const a = places.get(lane.attacker), b = lane.blocker ? places.get(lane.blocker) : undefined;
      if (!a) return [];
      const y = a.y - (phone ? 10 : 26), out: { d: string; end: [number, number, number] }[] = [];
      const from = a.x + dir * a.h * 0.4;
      if (b && (b.x - b.h * 0.42 * -dir - from) * dir > (phone ? 14 : 34)) {
        const x = b.x - dir * b.h * 0.42;
        out.push({ d: `M${from} ${y}L${x} ${y}`, end: [x, y, dir < 0 ? 180 : 0] });
      }
      if (lane.through && (b || !crowd || lane === crowd)) {
        const x0 = b ? b.x + dir * b.h * 0.45 : from, xm = nut.x - dir * (phone ? 22 : 70);
        const r = phone ? 34 : 88, turn = (xm - x0) * dir > 20 ? xm : x0 + dir * 20;
        const angle = Math.atan2(nut.y - y, nut.x - turn), x = nut.x - Math.cos(angle) * r, yy = nut.y - Math.sin(angle) * r;
        out.push({ d: `M${x0} ${y}L${turn} ${y}L${x} ${yy}`, end: [x, yy, (angle * 180) / Math.PI] });
      }
      return out;
    })];
  }, [attack, places, cores, phone, goes, hall]);
  if (!lines.length) return null;
  const size = phone ? 7 : 16;
  return (
    <svg className="clk-chalk" viewBox={`0 0 ${hall.w} ${hall.h}`} style={{ width: hall.w * s, height: hall.h * s }} aria-hidden>
      {lines.map(({ d, end: [x, y, a] }, i) => (
        <g key={i} strokeWidth={phone ? 2.6 : 6}>
          <path d={d} strokeDasharray={phone ? '9 6' : '22 13'} />
          <path d={`M${-size} ${-size * 0.8}L0 0L${-size} ${size * 0.8}`} transform={`translate(${x} ${y}) rotate(${a})`} />
        </g>
      ))}
    </svg>
  );
}
