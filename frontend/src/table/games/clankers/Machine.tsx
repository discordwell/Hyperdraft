/** A robot as it is built: its painting cut out, and every part another painting bolted on in the order it was welded. */
import { Fragment, memo, useId, useRef, type CSSProperties, type ReactNode } from 'react';
import { Thing, usePlay, pic } from '../../kit';
import { bodyOf, cutOf, hangOf, type Mount } from './art';
import { Does, doesWide, doingOf, stillUsed } from './does';
import { isPart, type Card, type Clankers, type Robot } from './types';
import { Sign, SMALL_HEX, SMALL_SAW } from './signs';

/** 1: it looks to the right. */
export type Way = 1 | -1;

export interface Bolted {
  id: string;
  card: Card;
  /** The middle of the part on the robot's box, in its units, from its left upper corner. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Degrees. */
  turn: number;
  flip: boolean;
}

/** How a part is turned to point the way its robot looks. */
export function hung(card: Card, way: Way): { turn: number; flip: boolean } {
  const { right, turn = 0 } = hangOf(card);
  return { turn: (turn * (way === -1 ? 1 : -1) * 180) / Math.PI, flip: (right ? 1 : -1) !== way };
}

const further = (m: Mount, by: number): Mount => [m[0] + (by % 2 ? 0.12 : -0.1) * by, m[1] + 0.09 * by, m[2] * 0.95];

/** Where each part sits on a robot that is drawn `w` by `h`. */
export function bolted(robot: Card, parts: readonly { id: string; card: Card }[], w: number, h: number, way: Way): Bolted[] {
  const body = bodyOf(robot), flip = body.looks !== way, used = { guns: 0, plates: 0 };
  return parts.map(({ id, card }) => {
    const row = card.kind === 'armour' ? 'plates' : 'guns', n = used[row]++, own = body[row];
    const [mx, my, size] = own[n] ?? further(own[own.length - 1], n - own.length + 1);
    const cut = cutOf(card), pw = size * w * (hangOf(card).size ?? 1);
    return { id, card, x: (flip ? 1 - mx : mx) * w, y: my * h, w: pw, h: cut ? (pw * cut.h) / cut.w : pw, ...hung(card, way) };
  });
}

/** One painting, cut out. Without a cut (a program) it is a photograph. */
export function Cutout({ card, className = '', style, flip, turn, shade }: {
  card: Pick<Card, 'art' | 'name'>; className?: string; style?: CSSProperties; flip?: boolean; turn?: number; shade?: boolean;
}) {
  const cut = cutOf(card);
  const transform = `${turn ? `rotate(${turn.toFixed(1)}deg) ` : ''}${flip ? 'scaleX(-1)' : ''}` || undefined;
  if (!cut) return <span className={`clk-photo ${className}`} style={{ ...style, transform }}><img decoding="sync" src={pic(card.art, 512)} alt="" draggable={false} /></span>;
  return <img decoding="sync" className={`clk-cut ${className}`} src={shade ? cut.shade : cut.src} alt="" draggable={false} style={{ ...style, transform }} />;
}

/** Where blows have gone in, and how large, in hundredths of its width and height. */
const HOLES = [[31, 30, 8], [70, 47, 10], [40, 70, 12]] as const;

/** A hole torn into it, with long tears out of it. */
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

/** What the blows have left on a cut-out: `level` holes, soot around them and embers inside. It lies on the cut-out, turned as that is. */
export const Worn = memo(function Worn({ card, level, flip, turn }: { card: Pick<Card, 'art'>; level: number; flip?: boolean; turn?: number }) {
  const id = useId(), cut = cutOf(card);
  if (!cut || level < 1) return null;
  const tall = Math.round((100 * cut.h) / cut.w), mask = `url(${cut.src}) center / 100% 100% no-repeat`;
  return (
    <svg className="clk-worn" viewBox={`0 0 100 ${tall}`} preserveAspectRatio="none" aria-hidden style={{ mask, WebkitMask: mask, transform: `${turn ? `rotate(${turn.toFixed(1)}deg) ` : ''}${flip ? 'scaleX(-1)' : ''}` || undefined }}>
      <radialGradient id={`${id}soot`}><stop offset=".25" stopColor="#140d10" stopOpacity=".85" /><stop offset="1" stopColor="#140d10" stopOpacity="0" /></radialGradient>
      <radialGradient id={`${id}fire`} cy=".72"><stop stopColor="#ffb04a" /><stop offset=".28" stopColor="#a8360f" /><stop offset=".68" stopColor="#1b1012" /></radialGradient>
      {HOLES.slice(0, level).map((h) => hole(h, tall)).map(({ cx, cy, r, torn }) => (
        <g key={cx}><circle cx={cx} cy={cy} r={r * 2.7} fill={`url(#${id}soot)`} /><path d={torn} transform="translate(.7 .9)" fill="#ffe9c4" opacity=".6" /><path d={torn} fill={`url(#${id}fire)`} stroke="#120c0e" strokeWidth=".7" strokeLinejoin="round" /></g>
      ))}
    </svg>
  );
});
/** A hole for each third of its body that is gone. */
const wounds = (left: unknown, whole: unknown): number => (typeof left === 'number' && typeof whole === 'number' && left > 0 && left < whole ? Math.min(3, Math.ceil((1 - left / whole) * 3)) : 0);

/** The boxes the numbers on the parts take, pushed apart where they would lie on each other, one with a disc on its corner a little farther;
 * none of them above `top` or below `low`. */
function apart(at: { x: number; y: number; wide: number; disc: boolean }[], r: number, w: number, top: number, low: number): { x: number; y: number }[] {
  const within = (y: number) => Math.max(top, Math.min(low, y)), out = at.map(({ x, y }) => ({ x, y: within(y) }));
  for (let turn = 0; turn < 12; turn++) {
    for (let i = 0; i < out.length; i++) {
      for (let j = i + 1; j < out.length; j++) {
        const dx = out[j].x - out[i].x, dy = out[j].y - out[i].y, need = ((at[i].wide + at[j].wide) / 2) * r;
        const down = dy > 0 || (dy === 0 && i < j) ? 1 : -1, high = (at[down > 0 ? j : i].disc ? 3 : 2.5) * r;
        if (Math.abs(dx) >= need || Math.abs(dy) >= high) continue;
        const push = (high - Math.abs(dy)) / 2 + 0.1;
        out[i].y = within(out[i].y - push * down);
        out[j].y = within(out[j].y + push * down);
      }
    }
  }
  return out.map(({ x, y }) => ({ x: Math.max(-0.05 * w, Math.min(1.05 * w, x)), y }));
}

export interface MachineProps {
  robot: Card;
  parts: readonly { id: string; card: Card }[];
  w: number;
  h: number;
  way: Way;
  /** What the sizes are counted in: pixels, or `cqw` on a card. */
  unit?: string;
  /** So far to both sides of its middle its own two numbers lie over what it stands on. */
  stands?: number;
  /** The radius of the numbers on its parts; 0 draws none. */
  tag?: number;
  /** Parts a hit is about to take off. */
  lost?: ReadonlySet<string>;
  /** Parts that are about to leave it whole: only their pale place stays. */
  goes?: ReadonlySet<string>;
  /** What a hit is about to leave of a part that stays on. */
  hit?: ReadonlyMap<string, number>;
  /** What each part is wrapped in; default a plain box. */
  part?: (id: string, box: { className: string; style: CSSProperties; 'data-lost'?: string; 'data-goes'?: string }, inside: ReactNode) => ReactNode;
}

/** The figure alone: chassis, shadow and parts. */
export function Machine({ robot, parts, w, h, way, unit = 'px', stands = 0, lost, goes, part }: MachineProps) {
  const u = (n: number) => `${n.toFixed(2)}${unit}`;
  const body = bodyOf(robot), flip = body.looks !== way;
  return (
    <>
      <Cutout card={robot} shade flip={flip} className="clk-cast" />
      <span className="clk-whole">
      {body.cart && <Cart w={w} h={h} unit={unit} stands={stands} />}
      <Cutout card={robot} flip={flip} className="clk-body" />
      <Worn card={robot} flip={flip} level={wounds(robot.chassis_body, robot.chassis_full_body)} />
      {bolted(robot, parts, w, h, way).map((p) => {
        const box = { className: 'clk-part', 'data-lost': lost?.has(p.id) ? '' : undefined, 'data-goes': goes?.has(p.id) ? '' : undefined, style: { left: u(p.x - p.w / 2), top: u(p.y - p.h / 2), width: u(p.w), height: u(p.h) } };
        const inside = <><Cutout card={p.card} turn={p.turn} flip={p.flip} /><Worn card={p.card} turn={p.turn} flip={p.flip} level={wounds(p.card.body, p.card.full_body)} /></>;
        return <Fragment key={p.id}>{part ? part(p.id, box, inside) : <span {...box}>{inside}</span>}</Fragment>;
      })}
      </span>
    </>
  );
}

/** What stands on wheels because its painting has no feet. The wheels stand outside its numbers: two of them between those were taken for a sign (2026-12-27). */
function Cart({ w, h, unit, stands }: { w: number; h: number; unit: string; stands: number }) {
  const high = h * 0.17, wheel = high * 0.3, wide = Math.max(w * 0.72, 2 * (stands + wheel)), low = high * 0.68;
  return (
    <svg className="clk-cart" viewBox={`0 0 ${wide} ${high}`} style={{ width: `${wide}${unit}`, height: `${high}${unit}`, left: `${(w - wide) / 2}${unit}`, bottom: `${-high * 0.42}${unit}` }}>
      <path d={`M${wheel * 0.6} ${high * 0.08}H${wide - wheel * 0.6}L${wide} ${high * 0.56}H0Z`} fill="#4b5455" stroke="#1d2324" strokeWidth={high * 0.055} /><path d={`M${wheel * 0.8} ${high * 0.14}H${wide - wheel * 0.8}`} stroke="#a9b5ae" strokeWidth={high * 0.05} />
      {[wheel, wide - wheel].map((x) => <g key={x}><circle cx={x} cy={low} r={wheel} fill="#2a3031" stroke="#111516" strokeWidth={high * 0.055} /><circle cx={x} cy={low} r={wheel * 0.38} fill="#a08a5a" /></g>)}
    </svg>
  );
}

/** A sign that stands alone is so much larger than one beside its numbers. */
const USED = 1.2;
/** What each part does and its two numbers, on the part. `rests`: nobody points at it. Then only a part that is at stake has its numbers, and of the others
 * whichever can still be used has its sign, alone and right on it; the CSS brings all of it back for whoever points. */
export function Tags({ robot, parts, w, h, way, unit = 'px', tag = 14, lost, goes, hit, own, rests, only, rides, stake, under = 0, over = Infinity, keeps = () => [-Infinity, Infinity] }: MachineProps & { rests?: boolean; /** Of a drone on one of yours: it has been put there, or has climbed, this turn already. */ rides?: (id: string) => boolean; /** There is no room for their numbers: only what can be taken by its sign has it. */ only?: boolean; /** Of these parts one is asked for. */ stake?: (id: string) => boolean; /** From where to where the hall is free so far down from its top, counted from the left of its box. */ keeps?: (y: number) => readonly [number, number]; /** So far down from its top somebody else's numbers lie over it. */ under?: number; /** So far down from its top its own sign begins. */ over?: number; /** Whoever touches them, or points at them, touches the part (`data-thing`), or is told what it is (`data-look`). */ own?: (id: string) => 'thing' | 'look' }) {
  if (!tag) return null;
  const all = bolted(robot, parts, w, h, way).filter(({ id }) => !goes?.has(id));
  const pairs = all.map(({ card, x, y }) => ({ x, y: y + tag * 0.2, wide: (card.power && card.body !== undefined ? 4.9 : 2.6) + doesWide(card), disc: !!doingOf(card)?.when || !!card.drone /* its rotor lay over the number above it (2026-12-27) */ }));
  const spread = (of: typeof pairs) => apart(of, tag, w, under > 0 ? Math.min(h * 0.66, under + tag * 1.2) : -Infinity, over - tag * 1.34);
  const free = (of: { x: number; y: number }[]) => of.map(({ x, y }, i) => {
    const [left, right] = keeps(y), half = (pairs[i].wide / 2) * tag;
    return { x: Math.max(left + half, Math.min(right - half, x)), y };
  });
  const first = free(spread(pairs)), at = free(spread(pairs.map((pair, i) => ({ ...pair, x: first[i].x })))); // what had to step aside may lie on another there
  const ready = (robot as Robot).ready, staked = (id: string) => !!lost?.has(id) || !!hit?.has(id) || !!stake?.(id);
  const used = !rests ? [] : all.filter(({ id, card }) => (only || !staked(id)) && !!doingOf(card) && (own?.(id) === 'thing' || (!only && (stillUsed(card, ready) || (card.drone && !!rides?.(id))))));
  const alone = apart(used.map(({ card, x, y }) => ({ x, y, wide: USED * (doesWide(card) + 0.4), disc: true })), tag, w, under > 0 ? under + tag * 1.4 : -Infinity, over - tag * 1.6);
  return (
    <>
      {!only && all.map(({ id, card }, i) => (
        <span key={id} className="clk-duo" data-gone={lost?.has(id) ? '' : undefined} data-stake={staked(id) ? '' : undefined} {...(own && { [`data-${own(id)}`]: id })} style={{ left: `${at[i].x}${unit}`, top: `${at[i].y}${unit}`, fontSize: `${tag}${unit}` }}>
          <Duo card={card} gone={lost?.has(id)} first={i === all.length - 1} then={hit?.get(id)} ready={ready} />
        </span>
      ))}
      {used.map(({ id, card }, i) => <span key={`${id} used`} className="clk-used" {...(own?.(id) === 'thing' && { 'data-thing': id })} style={{ left: `${alone[i].x}${unit}`, top: `${alone[i].y}${unit}`, fontSize: `${tag * USED}${unit}` }}><Does card={card.drone && own?.(id) !== 'thing' && rides?.(id) ? { ...card, not_yet_this_turn: true } : card} ready={ready} /></span>)}
    </>
  );
}

/** What a part does (`does.tsx`), and power and body of one card, side by side. A part that brings no power shows only its body. */
export function Duo({ card, gone, first, then, ready }: { card: Card; gone?: boolean; /** The outermost part of a robot: hit first. */ first?: boolean; /** What is about to be left of its body. */ then?: number; /** The robot it is on. */ ready?: boolean }) {
  if (card.body === undefined) return <Does card={card} />; // a program, a machine: what it does is its whole sign (a critic, 2026-12-24)
  return (
    <>
      <Does card={card} ready={ready} />
      {(!!card.power || !isPart(card)) && <Sign kind="blade" n={card.power} />}
      <Sign kind="nut" n={gone ? 0 : card.body} gone={gone} first={first} then={gone ? undefined : then} />
    </>
  );
}

/** How its mounts stand: in so many columns, so many over one another. */
const rowsOf = (n: number) => ({ cols: n > 3 ? 2 : 1, per: Math.ceil(n / (n > 3 ? 2 : 1)) });
/** How far they reach over the middle of its two numbers, in the radius of these. */
export const pipsReach = (robot: Robot, parts: readonly { card: Card }[]): number => rowsOf(parts.reduce((n, { card }) => n + (card.takes_mounts ?? 1), 0) + robot.free_mounts).per * 0.335;

/** Its mounts, filled from below as they were welded: the uppermost filled one is hit first. */
export function Pips({ robot, parts, lost, goes, extra }: { robot: Robot; parts: readonly { id: string; card: Card }[]; lost?: ReadonlySet<string>; goes?: ReadonlySet<string>; extra?: Card }) {
  const taken = parts.flatMap(({ id, card }) => Array.from({ length: card.takes_mounts ?? 1 }, () => ({ kind: card.kind, state: lost?.has(id) ? 'lost' : goes?.has(id) ? 'free' : 'on' })));
  if (extra) for (let i = 0; i < (extra.takes_mounts ?? 1); i++) taken.push({ kind: extra.kind, state: 'comes' });
  const n = Math.max(taken.length, taken.length - (extra ? extra.takes_mounts ?? 1 : 0) + robot.free_mounts);
  if (!n) return null;
  const { cols, per } = rowsOf(n), high = per * 2.6;
  return (
    <svg className="clk-pips" viewBox={`${-1.4 * cols} ${-high / 2} ${2.8 * cols} ${high}`} style={{ width: `${0.72 * cols}em`, height: `${per * 0.67}em` }} aria-hidden>
      {Array.from({ length: n }, (_, i) => {
        const at = taken[i], arm = at?.kind !== 'armour', x = cols > 1 ? (Math.floor(i / per) - 0.5) * 2.7 : 0, y = ((per - 1) / 2 - (i % per)) * 2.55;
        return (
          <g key={i} transform={`translate(${x} ${y})`} data-state={at?.state ?? 'free'} data-arm={arm ? '' : undefined}>
            <path d={at && arm ? SMALL_SAW : SMALL_HEX} />
            {at?.state === 'lost' && <path className="clk-slash" d="M-1 .8 1-.8" />}
          </g>
        );
      })}
    </svg>
  );
}

/** The parts of a robot with their cards, as a board has them. */
export const partsOf = (board: Clankers, robot: Card): { id: string; card: Card }[] =>
  (robot.parts ?? []).flatMap((id) => (board.cards[id] ? [{ id, card: board.cards[id] }] : []));

/** Whether something lying there could be used now, whatever else is in the hand meanwhile (`standing` speaks of what is held). While a move is on its way it is as it was. */
export function useStands(id: string): 'use' | 'no' | null {
  const { table } = usePlay(), last = useRef<'use' | 'no' | null>(null), own = table.moves.filter((m) => m.source === id);
  if (table.moves.length || !table.yours) last.current = !own.length ? null : own.some((m) => m.why_not === null) ? 'use' : 'no';
  return last.current;
}

/** Whether something can be done with a part now, by itself. */
export function useHandled(): (id: string) => boolean {
  const { standing } = usePlay();
  return (id) => !/^(no)?$/.test(standing(id) ?? '');
}

/** A part on a robot in play. Whoever presses or pulls a robot means the robot, wherever on it: one took hold of the drone that rode there where he had sent the robot a turn before
 * (new players on a phone, 2026-12-28 and 29). A part that can be used is taken by its sign (`Tags`); only one that is asked for, or held, is a thing itself; the others only tell what they are. `fights`: its robot is out of its place, and the frame does not move the part after it. */
export function usePart(fights: boolean): MachineProps['part'] {
  const { bind, asked, hold } = usePlay(), own = fights ? '' : undefined;
  return (id, box, inside) => (asked.spots.has(`thing:${id}`) || hold?.source === id ? <Thing {...box} id={id} data-own-way={own}>{inside}</Thing> : <span {...box} ref={bind(`thing:${id}`)} data-look={id} data-own-way={own}>{inside}</span>);
}
