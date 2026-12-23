/** What a monster does when it strikes, by what it is; and the great cards, each with its own weather. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { flat } from './layout';
import { lifeAt, reach, useBlock, useFight } from './Field';
import { Sign } from './signs';
import { panOf, toneOf, useCourt } from './Slab';
import { chips, whirl } from './grit';
import { STONE } from './stone';
import { clockOf, hardness, strike } from './strike';
import { weatherOf, type Weather } from './weather';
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

/** What flies up when a blow goes at the player: the life that is written there, and the floor under it. */
const COURT: Record<Side, readonly string[]> = { you: ['#1f3a96', '#efe6d4', '#3353bd', '#1f3a96', '#b3a68f'], foe: ['#93142f', '#8fb6a4', '#c2182b', '#93142f', '#4d7566'] };

const CUT = 'M-66 40C-30 24 24 -14 64 -64C36 -6 -14 38 -66 40Z';
const JAW = 'M-52 0L-40 26L-28 0L-14 30L0 0L14 30L28 0L40 26L52 0L52 -14L-52 -14Z';
/** The light where two meet: thin splinters of it, no two alike, round a glow. */
const FLASH = Array.from({ length: 15 }, (_, i) => {
  const a = ((i + ((i * 7) % 5) * 0.13) / 15) * Math.PI * 2, r = 48 + ((i * 11) % 7) * 13, w = 0.05 + ((i * 3) % 4) * 0.014, at = (b: number, d: number) => `${(Math.cos(b) * d).toFixed(1)} ${(Math.sin(b) * d).toFixed(1)}`;
  return `M${at(a - w * 2.4, 15)}L${at(a, r)}L${at(a + w * 2.4, 15)}Z`;
}).join('');

/** Drawn for a target a hundred wide at the origin, by one who stands `d` below it. */
function strokes(kind: BlowKind, d: number): ReactNode {
  const twice = (path: string, key: number | string = 0, style?: CSSProperties) => <g key={key} className="yg-stroke" style={style}><path className="yg-halo" d={path} /><path className="yg-glow" d={path} /><path className="yg-core" d={path} /></g>;
  switch (kind) {
    case 'slash': return <>{twice(CUT)}<g transform="scale(-1 1)">{twice(CUT, 1, { '--w': '.05s' } as CSSProperties)}</g></>;
    case 'claws': return [-33, -11, 11, 33].map((x, i) => <g key={x} transform={`translate(${x} 0) scale(.62 1.1)`}>{twice(CUT, i, { '--w': `${i * 0.018}s` } as CSSProperties)}</g>);
    case 'bite': return <><g className="yg-jaw">{twice(JAW)}</g><g transform="scale(1 -1)"><g className="yg-jaw">{twice(JAW, 1)}</g></g></>;
    case 'breath': {
      const fire = (w: number) => `M${-6 * w} ${d}C${-26 * w} ${d * 0.6} ${-34 * w} ${d * 0.4} ${-60 * w} -8C${-52 * w} -46 ${-34 * w} -34 ${-24 * w} -58C${-12 * w} -40 ${8 * w} -44 ${16 * w} -62C${30 * w} -40 ${54 * w} -48 ${60 * w} -8C${34 * w} ${d * 0.4} ${26 * w} ${d * 0.6} ${6 * w} ${d}Z`;
      return <g className="yg-fire" style={{ transformOrigin: `0 ${d}px` }}><path className="yg-halo" d={fire(1)} /><path className="yg-glow" d={fire(1)} /><path className="yg-core" d={fire(0.55)} /></g>;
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

interface Struck { key: string; kind: BlowKind; light: string; x: number; y: number; u: number; up: number; d: number; meets: number; hard: number; /** How far before the middle of what is struck the two touch. */ meet: number }

/** The blow itself: what is drawn of it, and at the same time what it does to the two that meet and to the court (strike.ts). */
export function Blow() {
  const court = useCourt(), { board, table, el } = usePlay<DuelBoard>(), fight = useFight(), blockOf = useBlock(), [now, setNow] = useState<Struck | null>(null);
  const beat = table.beat as unknown as { what?: string; card?: string; attack?: number; to_attacker?: number; to_target?: number; lasts?: number; last?: boolean; rams?: boolean } | null;
  const key = beat?.what === 'clash' ? `${table.coming?.n}.${table.beats.length}` : null, ends = useRef<() => void>();
  useLayoutEffect(() => {
    const from = fight && blockOf(fight.a);
    if (!key || !fight || !from) return;
    const side: Side = board.you.monsters.includes(fight.a) ? 'you' : 'foe', other: Side = side === 'you' ? 'foe' : 'you', to = fight.t ? blockOf(fight.t) : null, card = board.cards[fight.a];
    const middle = (b: typeof from) => flat(court, b, b.h).reduce(([x, y], p) => [x + p[0] / 4, y + p[1] / 4], [0, 0]), home = middle(from), way = reach(court, from, to, side);
    const up = side === 'you' ? -1 : 1, at = [home[0] + way[0], home[1] + way[1]], face = lifeAt(court, other), target = to ? middle(to) : [face.x, face.y], u = (from.w * court.s) / 100;
    const { attacker_falls: a = false, target_falls: t = false } = board.moment?.clash ?? {}, { whole, meets } = clockOf(table.beatMs, beat!), kind = blowOf(card), light = LIGHT[card?.attribute ?? ''] ?? '#ffd27a';
    const hard = beat!.last ? 1 : hardness(Math.max(beat!.to_target ?? 0, beat!.to_attacker ?? 0), beat!.attack ?? 0, a || t), stops = !!to && !t, body = (id: string | null) => (id ? el(`thing:${id}`)?.querySelector<HTMLElement>('.yg-body') ?? null : null);
    const meet = { x: target[0], y: to ? target[1] + (stops ? 1 : 0) * (at[1] - target[1]) * 0.42 : target[1] - up * face.h * 0.3 };
    const life = (of: Side, much = 0) => {
      const [x, y] = court.project(court.life[of].x, 0, court.life[of].z);
      return much ? [{ x, y, much: Math.min(1, much / 2400) }] : [];
    };
    if (!still()) setNow({ key, kind, light, x: target[0], y: target[1], u, up, d: Math.max(40, Math.abs(at[1] - target[1]) / u), meets, hard, meet: Math.abs(meet.y - target[1]) / u });
    ends.current?.();
    const undo = strike({
      kind, way: up, whole, hard, from: body(fight.a), to: body(fight.t), falls: { from: a, to: t }, at: meet, light, pan: panOf(court, meet.x), life: to ? undefined : face, takes: [...(to ? life(other, beat!.to_target) : []), ...life(side, beat!.to_attacker)],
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
      <defs><radialGradient id="yg-light"><stop offset="0" stopColor="#fffdf2" /><stop offset=".3" stopColor="#fffbe8" stopOpacity=".95" /><stop offset=".55" stopColor={now.light} stopOpacity=".6" /><stop offset="1" stopColor={now.light} stopOpacity="0" /></radialGradient></defs>
      <g transform={`translate(${now.x.toFixed(1)} ${now.y.toFixed(1)}) scale(${now.u.toFixed(3)} ${(-now.u * now.up).toFixed(3)})`}>
        {strokes(now.kind, now.d)}
        <g transform={`translate(0 ${now.meet.toFixed(1)}) scale(${(0.34 + now.hard).toFixed(2)})`}><g className="yg-flare"><circle r="88" fill="url(#yg-light)" /><path className="yg-core" d={FLASH} /></g></g>
      </g>
    </svg>
  );
}

// ------------------------------------------------------------------------------------------------ the great cards

const LASTS = 900, HOLE = 1200;
/** When what goes off does so, by the beat: what it takes breaks with the next one. */
const BURSTS = 0.86;

/** What a great card does to the court while it works; it stays a moment longer than the beat that brings it. */
export function Sky() {
  const court = useCourt(), { board, table, el } = usePlay<DuelBoard>(), beat = table.beat as { what?: string; card?: string; who?: Side } | null;
  const [now, setNow] = useState<{ kind: Weather; key: string; by: Side; ms: number; spots: { x: number; y: number }[] } | null>(null);
  const water = court.project(0, 0, -14)[1], middle = { x: court.W / 2, y: water };
  const own = useRef<HTMLDivElement>(null), kind = beat?.what === 'works' && beat.card ? weatherOf(board.cards[beat.card]?.name) : null, key = kind ? `${table.coming?.n}.${table.beats.length}` : null;
  useEffect(() => {
    if (!kind || !key) return;
    const by = beat!.who ?? 'you', other: Side = by === 'you' ? 'foe' : 'you', base = own.current?.getBoundingClientRect();
    const aimed = board.chain.find((l) => l.card === beat!.card)?.targets ?? [], one = kind === 'quake' || (kind === 'hole' && board.cards[beat!.card!]?.kind === 'trap'), hit = one && !aimed.length && board.moment?.cards ? board.moment.cards : aimed;
    const ids = hit.length ? hit : kind === 'bolts' || kind === 'swords' ? board[other].monsters.filter((id): id is string => id !== null) : [];
    const spots = ids.flatMap((id) => {
      const at = el(`thing:${id}`), r = (at?.querySelector('.yg-body') ?? at)?.getBoundingClientRect(); // an attacker stands before its target
      return r && base ? [{ x: r.left + r.width / 2 - base.left, y: r.top + r.height / 2 - base.top }] : [];
    });
    setNow({ kind, key, by, spots, ms: table.beatMs });
    if (kind === 'storm') for (const at of spots.length ? spots : [middle]) whirl(at, spots.length ? 230 * court.s : court.W * 0.52, (spots.length ? 260 : 520) * court.s, Math.min(LASTS, table.beatMs * 1.7), spots.length ? 34 : 70);
    const goes = (table.beatMs * BURSTS) / 1000, pan = panOf(court, spots[0]?.x ?? middle.x), theirs = by === 'foe';
    if (kind === 'quake') say('quake', { after: goes, pan, theirs });
    if (kind !== 'ring') return;
    say('blocked', { after: goes * 0.56, pan, theirs });
    say('ring', { after: goes - 0.05, pan, theirs });
    const bursts = setTimeout(() => spots.forEach(({ x, y }) => chips(x, y, [0, 0], 0.8, ['#30323f', '#171923', '#ff9a2e', '#5c6072'])), table.beatMs * BURSTS); // the iron itself flies apart
    return () => clearTimeout(bursts);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!now) return;
    const end = setTimeout(() => setNow(null), now.kind === 'hole' ? HOLE : LASTS);
    return () => clearTimeout(end);
  }, [now]);
  const spots = now?.spots.length ? now.spots : [middle];
  return (
    <div ref={own} className="yg-sky" aria-hidden>
      {now && (
        <div key={now.key} className="yg-weather" data-kind={now.kind} data-by={now.by} style={{ '--water': `${water}px`, '--beat': `${now.ms}ms` } as CSSProperties}>
          {now.kind === 'mirror' && <i />}
          {now.kind === 'flood' && <><i /><i /></>}
          {(now.kind === 'swords' ? [-1, 0, 1].map((i) => ({ x: court.W / 2 + i * court.W * 0.2, y: court.project(0, 0, court.monster(now.by === 'you' ? 'foe' : 'you', 0, [], 'atk', 0).z)[1] })) : ['mirror', 'flood'].includes(now.kind) ? [] : spots).map((p, i) => (
            <span key={i} style={{ left: p.x, top: p.y, animationDelay: `${i * 0.06}s` }} data-wide={spots[0] === middle ? '' : undefined}>
              {now.kind === 'swords' ? <Sign name="blade" /> : now.kind === 'bolts' ? <Sign name="charge" /> : now.kind === 'quake' ? <svg viewBox="-130 -130 260 260"><defs><radialGradient id="yg-heat"><stop offset="0" stopColor="#fffdf2" /><stop offset=".34" stopColor="#ffe08a" /><stop offset=".62" stopColor="#ff7a1f" stopOpacity=".7" /><stop offset="1" stopColor="#ff5a1f" stopOpacity="0" /></radialGradient></defs><circle r="112" fill="url(#yg-heat)" /><path d={FLASH} /></svg>
                : now.kind === 'ring' ? <svg viewBox="-130 -130 260 260"><g className="yg-iron"><circle r="86" /><circle r="93" /><circle r="86" />{Array.from({ length: 8 }, (_, k) => <path key={k} transform={`rotate(${k * 45})`} d="M-13 -106H13L17 -92 11 -66H-11L-17 -92Z" />)}</g><g className="yg-bang"><circle r="112" fill="url(#yg-bang)" /><path d={FLASH} /></g><defs><radialGradient id="yg-bang"><stop offset="0" stopColor="#fffdf2" /><stop offset=".4" stopColor="#ffc24a" /><stop offset=".7" stopColor="#ff5a1f" stopOpacity=".7" /><stop offset="1" stopColor="#ff5a1f" stopOpacity="0" /></radialGradient></defs></svg> : null}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
