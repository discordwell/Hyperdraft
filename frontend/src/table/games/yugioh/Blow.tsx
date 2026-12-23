/** What a monster does when it strikes, by what it is; and the great cards, each with its own weather. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { flat } from './layout';
import { reach, useBlock, useFight } from './Field';
import { Sign } from './signs';
import { toneOf, useCourt } from './Slab';
import { STONE } from './stone';
import { clockOf, hardness, strike } from './strike';
import type { Card, DuelBoard, Side } from './types';

export type BlowKind = 'slash' | 'claws' | 'breath' | 'star' | 'bolt' | 'shot' | 'ram' | 'wave' | 'gust' | 'bite';

const BY_RACE: Record<string, BlowKind> = {
  Warrior: 'slash', 'Beast-Warrior': 'slash', Zombie: 'slash', Fairy: 'slash', Fiend: 'claws', Dragon: 'breath', Pyro: 'breath', Spellcaster: 'star', Thunder: 'bolt',
  Machine: 'ram', Rock: 'ram', Beast: 'ram', Aqua: 'wave', Fish: 'wave', 'Sea Serpent': 'wave', 'Winged Beast': 'gust', Insect: 'bite', Plant: 'bite', Reptile: 'bite', Dinosaur: 'bite',
};
/** Those that do not fight like the rest of their kind. */
const BY_NAME: Record<string, BlowKind> = { 'Cannon Soldier': 'shot', 'Cyber Dragon': 'breath', Marshmallon: 'bite', 'Thousand-Eyes Restrict': 'bolt', 'Breaker the Magical Warrior': 'slash', 'Exiled Force': 'ram', Kuriboh: 'ram' };
const LIGHT: Record<string, string> = { LIGHT: '#ffe98a', DARK: '#b06bff', FIRE: '#ff7a1f', WATER: '#58c4ff', WIND: '#7fe39a', EARTH: '#ffbf66' };

export const blowOf = (card: Card | undefined): BlowKind => (card && !card.hidden ? BY_NAME[card.name] ?? BY_RACE[card.race ?? ''] : undefined) ?? 'ram';

/** What flies up when a blow goes at the player: the floor of that side. */
const COURT: Record<Side, readonly string[]> = { you: ['#efe6d4', '#d3c7b0', '#b3a68f'], foe: ['#8fb6a4', '#6f9685', '#4d7566'] };

const CUT = 'M-66 40C-30 24 24 -14 64 -64C36 -6 -14 38 -66 40Z';
const JAW = 'M-52 0L-40 26L-28 0L-14 30L0 0L14 30L28 0L40 26L52 0L52 -14L-52 -14Z';
const BURST = Array.from({ length: 20 }, (_, i) => {
  const a = (i / 20) * Math.PI * 2, r = i % 2 ? 22 + (i % 3) * 4 : 58 + ((i * 7) % 5) * 7;
  return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
}).join('L');

/** Drawn for a target a hundred wide at the origin, by one who stands `d` below it. */
function strokes(kind: BlowKind, d: number): ReactNode {
  const twice = (path: string, key: number | string = 0, style?: CSSProperties) => <g key={key} className="yg-stroke" style={style}><path className="yg-glow" d={path} /><path className="yg-core" d={path} /></g>;
  switch (kind) {
    case 'slash': return <>{twice(CUT)}<g transform="scale(-1 1)">{twice(CUT, 1, { '--w': '.05s' } as CSSProperties)}</g></>;
    case 'claws': return [-33, -11, 11, 33].map((x, i) => <g key={x} transform={`translate(${x} 0) scale(.62 1.1)`}>{twice(CUT, i, { '--w': `${i * 0.018}s` } as CSSProperties)}</g>);
    case 'bite': return <><g className="yg-jaw">{twice(JAW)}</g><g transform="scale(1 -1)"><g className="yg-jaw">{twice(JAW, 1)}</g></g></>;
    case 'breath': {
      const fire = (w: number) => `M${-6 * w} ${d}C${-26 * w} ${d * 0.6} ${-34 * w} ${d * 0.4} ${-60 * w} -8C${-52 * w} -46 ${-34 * w} -34 ${-24 * w} -58C${-12 * w} -40 ${8 * w} -44 ${16 * w} -62C${30 * w} -40 ${54 * w} -48 ${60 * w} -8C${34 * w} ${d * 0.4} ${26 * w} ${d * 0.6} ${6 * w} ${d}Z`;
      return <g className="yg-fire" style={{ transformOrigin: `0 ${d}px` }}><path className="yg-glow" d={fire(1)} /><path className="yg-core" d={fire(0.55)} /></g>;
    }
    case 'bolt': {
      const zig = `M0 ${d}L-16 ${d * 0.72}L12 ${d * 0.62}L-12 ${d * 0.34}L18 ${d * 0.26}L0 0`;
      return <><g className="yg-zig"><path className="yg-glow" d={zig} /><path className="yg-core" d={zig} /></g></>;
    }
    case 'star': case 'shot': return (
      <>
        <g className="yg-flies" style={{ '--d': `${d}px` } as CSSProperties}>{kind === 'star' ? <path className="yg-core" d="M0 -26 5 -5 26 0 5 5 0 26 -5 5 -26 0 -5 -5Z" /> : <circle className="yg-core" r="13" />}</g>
      </>
    );
    case 'ram': return null;
    case 'wave': return [0, 1, 2].map((i) => <g key={i} className="yg-surge" style={{ '--d': `${d}px`, '--w': `${i * 0.05}s` } as CSSProperties}><path d="M-64 14C-40 -22 -18 -26 0 -6C18 -26 40 -22 64 14" /></g>);
    case 'gust': return [0, 1, 2].map((i) => <g key={i} transform={`rotate(${i * 120})`}><path className="yg-curl" style={{ '--w': `${i * 0.04}s` } as CSSProperties} d="M-58 20C-30 -40 40 -46 46 -8C48 16 14 20 10 2" /></g>);
  }
}

interface Struck { key: string; kind: BlowKind; light: string; x: number; y: number; u: number; up: number; d: number; meets: number; hard: number; stops: boolean }

/** The blow itself: what is drawn of it, and at the same time what it does to the two that meet and to the court (strike.ts). */
export function Blow() {
  const court = useCourt(), { board, table, el } = usePlay<DuelBoard>(), fight = useFight(), blockOf = useBlock(), [now, setNow] = useState<Struck | null>(null);
  const beat = table.beat as unknown as { what?: string; card?: string; attack?: number; to_attacker?: number; to_target?: number; lasts?: number } | null;
  const key = beat?.what === 'clash' ? `${table.coming?.n}.${table.beats.length}` : null, ends = useRef<() => void>();
  useLayoutEffect(() => {
    const from = fight && blockOf(fight.a);
    if (!key || !fight || !from || still()) return;
    const side: Side = board.you.monsters.includes(fight.a) ? 'you' : 'foe', other: Side = side === 'you' ? 'foe' : 'you', to = fight.t ? blockOf(fight.t) : null, card = board.cards[fight.a];
    const middle = (b: typeof from) => flat(court, b, b.h).reduce(([x, y], p) => [x + p[0] / 4, y + p[1] / 4], [0, 0]), home = middle(from), way = reach(court, from, to, side);
    const up = side === 'you' ? -1 : 1, at = [home[0] + way[0], home[1] + way[1]], target = to ? middle(to) : [at[0], at[1] + up * 150 * court.s], u = (from.w * court.s) / 100;
    const { attacker_falls: a = false, target_falls: t = false } = board.moment?.clash ?? {}, { whole, meets } = clockOf(table.beatMs, beat!.lasts), kind = blowOf(card), light = LIGHT[card?.attribute ?? ''] ?? '#ffd27a';
    const hard = hardness(Math.max(beat!.to_target ?? 0, beat!.to_attacker ?? 0), beat!.attack ?? 0, a || t), stops = !!to && !t, body = (id: string | null) => (id ? el(`thing:${id}`)?.querySelector<HTMLElement>('.yg-body') ?? null : null);
    const meet = { x: target[0], y: to ? (target[1] + (stops ? 1 : 0) * (at[1] - target[1]) * 0.42) : target[1] };
    const life = (of: Side, much = 0) => {
      const [x, y] = court.project(court.life[of].x, 0, court.life[of].z);
      return much ? [{ x, y, much: Math.min(1, much / 2400) }] : [];
    };
    setNow({ key, kind, light, x: target[0], y: target[1], u, up, d: Math.max(40, Math.abs(at[1] - target[1]) / u), meets, hard, stops });
    ends.current?.();
    const undo = strike({
      kind, way: up, whole, hard, from: body(fight.a), to: body(fight.t), falls: { from: a, to: t }, at: meet, light, takes: [...life(other, beat!.to_target), ...life(side, beat!.to_attacker)],
      colours: { from: STONE[toneOf(undefined, side)], to: to ? STONE[toneOf(undefined, other)] : COURT[other] },
    }), gone = setTimeout(() => setNow(null), whole + 160);
    ends.current = () => {
      undo();
      clearTimeout(gone);
    };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => ends.current?.(), []);
  if (!now) return null;
  return (
    <svg key={now.key} className="yg-blow" data-kind={now.kind} aria-hidden style={{ '--light': now.light, '--meets': `${now.meets}ms` } as CSSProperties}>
      <g transform={`translate(${now.x.toFixed(1)} ${now.y.toFixed(1)}) scale(${now.u.toFixed(3)} ${(-now.u * now.up).toFixed(3)})`}>
        {strokes(now.kind, now.d)}
        <g transform={`translate(0 ${now.stops ? now.d * 0.42 : 0}) scale(${(0.42 + now.hard).toFixed(2)})`}><g className="yg-flare"><path className="yg-glow" d={`M${BURST}Z`} /><path className="yg-core" d={`M${BURST}Z`} /></g></g>
      </g>
    </svg>
  );
}

// ------------------------------------------------------------------------------------------------ the great cards

type Weather = 'mirror' | 'flood' | 'storm' | 'hole' | 'bolts' | 'swords' | 'ring' | 'quake' | 'moon';
const WEATHER: Record<string, Weather> = {
  'Mirror Force': 'mirror', 'Magic Cylinder': 'mirror', 'Dimension Wall': 'mirror', 'Torrential Tribute': 'flood', 'Heavy Storm': 'storm', 'Mystical Space Typhoon': 'storm', 'Dark Hole': 'hole', 'Bottomless Trap Hole': 'hole',
  'Lightning Vortex': 'bolts', 'Swords of Revealing Light': 'swords', 'Ring of Destruction': 'ring', 'Burst Breath': 'ring', 'Smashing Ground': 'quake', 'Stamping Destruction': 'quake', 'Sakuretsu Armor': 'quake', 'Book of Moon': 'moon',
};
export const weatherOf = (name: string | undefined): Weather | null => (name ? WEATHER[name] ?? null : null);
const LASTS = 900;

/** What a great card does to the court while it works; it stays a moment longer than the beat that brings it. */
export function Sky() {
  const court = useCourt(), { board, table, el } = usePlay<DuelBoard>(), beat = table.beat as { what?: string; card?: string; who?: Side } | null;
  const [now, setNow] = useState<{ kind: Weather; key: string; by: Side; spots: { x: number; y: number }[] } | null>(null);
  const own = useRef<HTMLDivElement>(null), kind = beat?.what === 'works' && beat.card ? weatherOf(board.cards[beat.card]?.name) : null, key = kind ? `${table.coming?.n}.${table.beats.length}` : null;
  useEffect(() => {
    if (!kind || !key) return;
    const by = beat!.who ?? 'you', other: Side = by === 'you' ? 'foe' : 'you', base = own.current?.getBoundingClientRect();
    const aimed = board.chain.find((l) => l.card === beat!.card)?.targets ?? [], hit = kind === 'quake' && !aimed.length && board.moment?.cards ? board.moment.cards : aimed;
    const ids = hit.length ? hit : kind === 'bolts' || kind === 'swords' ? board[other].monsters.filter((id): id is string => id !== null) : [];
    const spots = ids.flatMap((id) => {
      const at = el(`thing:${id}`), r = (at?.querySelector('.yg-body') ?? at)?.getBoundingClientRect(); // an attacker stands before its target
      return r && base ? [{ x: r.left + r.width / 2 - base.left, y: r.top + r.height / 2 - base.top }] : [];
    });
    setNow({ kind, key, by, spots });
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!now) return;
    const end = setTimeout(() => setNow(null), LASTS);
    return () => clearTimeout(end);
  }, [now]);
  const water = court.project(0, 0, -14)[1];
  const middle = { x: court.W / 2, y: water }, spots = now?.spots.length ? now.spots : [middle];
  return (
    <div ref={own} className="yg-sky" aria-hidden>
      {now && (
        <div key={now.key} className="yg-weather" data-kind={now.kind} data-by={now.by} style={{ '--water': `${water}px` } as CSSProperties}>
          {now.kind === 'mirror' && <i />}
          {now.kind === 'flood' && <><i /><i /></>}
          {(now.kind === 'swords' ? [-1, 0, 1].map((i) => ({ x: court.W / 2 + i * court.W * 0.2, y: court.project(0, 0, court.monster(now.by === 'you' ? 'foe' : 'you', 0, [], 'atk', 0).z)[1] })) : ['mirror', 'flood'].includes(now.kind) ? [] : spots).map((p, i) => (
            <span key={i} style={{ left: p.x, top: p.y, animationDelay: `${i * 0.06}s` }} data-wide={spots[0] === middle ? '' : undefined}>
              {now.kind === 'swords' ? <Sign name="blade" /> : now.kind === 'bolts' ? <Sign name="charge" /> : now.kind === 'quake' ? <svg viewBox="-80 -80 160 160"><path d={`M${BURST}Z`} /></svg>
                : now.kind === 'storm' ? <svg viewBox="-60 -60 120 120">{[0, 1, 2].map((k) => <path key={k} transform={`rotate(${k * 120})`} d="M-54 18C-30 -40 40 -46 46 -8C48 16 14 20 10 2" />)}</svg> : null}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
