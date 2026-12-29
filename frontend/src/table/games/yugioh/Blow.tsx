/** What a monster does when it strikes, by what it is; and the great cards, each with its own weather. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { fromNow, still } from '../../kit/motion';
import { falls } from './defeat';
import { flat } from './layout';
import { frontOf, lifeAt, reach, useBack, useBlock, useFight } from './Field';
import { BOLTS_APART, Bolts } from './Bolts';
import { panOf, toneOf, useCourt } from './Slab';
import { castOf, comesAfter, strikesAfter } from './cast';
import { lightOf } from './element';
import { chips, dust, glare, jolt, whirl } from './grit';
import { STONE } from './stone';
import { blows, casts, fireOf, rakes, rolls, shoots, slashes, snaps, spits, twister, type Stroke } from './strokes';
import { clockOf, hardness, poise, strike, wounds } from './strike';
import { endsWith } from './stage';
import { finishes } from './towers';
import { clears, weatherOf, type Weather } from './weather';
import type { Card, DuelBoard, Side } from './types';

export type BlowKind = 'slash' | 'claws' | 'breath' | 'star' | 'bolt' | 'shot' | 'ram' | 'wave' | 'gust' | 'bite';

const BY_RACE: Record<string, BlowKind> = {
  Warrior: 'slash', 'Beast-Warrior': 'slash', Zombie: 'slash', Fairy: 'slash', Fiend: 'claws', Dragon: 'breath', Pyro: 'breath', Spellcaster: 'star', Thunder: 'bolt',
  Machine: 'ram', Rock: 'ram', Beast: 'ram', Aqua: 'wave', Fish: 'wave', 'Sea Serpent': 'wave', 'Winged Beast': 'gust', Insect: 'bite', Plant: 'bite', Reptile: 'bite', Dinosaur: 'bite',
};
/** Those that do not fight like the rest of their kind. */
const BY_NAME: Record<string, BlowKind> = { 'Cannon Soldier': 'shot', 'Cyber Dragon': 'breath', Marshmallon: 'bite', 'Thousand-Eyes Restrict': 'bolt', 'Breaker the Magical Warrior': 'slash', 'Exiled Force': 'ram', Kuriboh: 'ram' };

export const blowOf = (card: Card | undefined): BlowKind => (card && !card.hidden ? BY_NAME[card.name] ?? BY_RACE[card.race ?? ''] : undefined) ?? 'ram';

/** What flies up when a blow goes at the player: the life that is written there, and the floor under it. */
const COURT: Record<Side, readonly string[]> = { you: ['#1f3a96', '#efe6d4', '#3353bd', '#1f3a96', '#b3a68f'], foe: ['#93142f', '#8fb6a4', '#c2182b', '#93142f', '#4d7566'] };

/** The light where two meet: thin splinters of it, no two alike, round a glow. */
const FLASH = Array.from({ length: 15 }, (_, i) => {
  const a = ((i + ((i * 7) % 5) * 0.13) / 15) * Math.PI * 2, r = 48 + ((i * 11) % 7) * 13, w = 0.05 + ((i * 3) % 4) * 0.014, at = (b: number, d: number) => `${(Math.cos(b) * d).toFixed(1)} ${(Math.sin(b) * d).toFixed(1)}`;
  return `M${at(a - w * 2.4, 15)}L${at(a, r)}L${at(a + w * 2.4, 15)}Z`;
}).join('');

/** Lightning, for a target a hundred wide at the origin, by one who stands `d` below it. Every other blow is drawn frame by frame (strokes.ts), and who rams it goes there itself. */
function lightning(d: number): ReactNode {
  const zig = `M0 ${d}L-16 ${d * 0.72}L12 ${d * 0.62}L-12 ${d * 0.34}L18 ${d * 0.26}L0 0`;
  return <g className="yg-zig"><path className="yg-glow" d={zig} /><path className="yg-core" d={zig} /></g>;
}

interface Struck { key: string; kind: BlowKind; light: string; x: number; y: number; u: number; up: number; d: number; meets: number; hard: number; /** How far before the middle of what is struck the two touch. */ meet: number; /** How large the light is there. */ big: number }

/** What is drawn of it goes by the same clock as the two bodies and the sound. */
const onTime = (drawn: SVGSVGElement | null) => drawn?.getAnimations?.({ subtree: true }).forEach(fromNow);

/** The blow itself: what is drawn of it, and at the same time what it does to the two that meet and to the court (strike.ts). */
export function Blow() {
  const court = useCourt(), { board, table, el, aimed, sent } = usePlay<DuelBoard>(), fight = useFight(), blockOf = useBlock(), back = useBack(), [now, setNow] = useState<Struck | null>(null);
  const beat = table.beat as unknown as { what?: string; card?: string; attack?: number; to_attacker?: number; to_target?: number; lasts?: number; last?: boolean; rams?: boolean } | null;
  const key = beat?.what === 'clash' ? `${table.coming?.n}.${table.beats.length}` : null, ends = useRef<{ undo: () => void; goOn: () => void }>();
  // It has been sent to strike and has not struck: it waits before its target for whoever may still answer.
  const struck = useRef(false), attacks = fight && (!aimed || sent) ? fight.a : null;
  if (!fight) struck.current = false;
  if (key) struck.current = true;
  const waits = attacks && !struck.current ? attacks : null;
  useLayoutEffect(() => (waits ? poise(el(`thing:${waits}`)?.querySelector<HTMLElement>('.yg-body') ?? null, blowOf(board.cards[waits]), board.you.monsters.includes(waits) ? -1 : 1, back) : undefined), [waits, back]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const from = fight && blockOf(fight.a);
    if (!key || !fight || !from) return;
    const side: Side = board.you.monsters.includes(fight.a) ? 'you' : 'foe', other: Side = side === 'you' ? 'foe' : 'you', to = fight.t ? blockOf(fight.t) : null, card = board.cards[fight.a];
    const middle = (b: typeof from) => flat(court, b, b.h).reduce(([x, y], p) => [x + p[0] / 4, y + p[1] / 4], [0, 0]), home = middle(from), way = reach(court, from, to, side);
    const up = side === 'you' ? -1 : 1, at = [home[0] + way[0], home[1] + way[1]], face = lifeAt(court, other), target = to ? middle(to) : [face.x, face.y], u = (from.w * court.s) / 100;
    const { attacker_falls: a = false, target_falls: t = false } = board.moment?.clash ?? {}, { whole, meets } = clockOf(table.beatMs, beat!), kind = blowOf(card), light = lightOf(card);
    const hard = beat!.last ? 1 : hardness(Math.max(beat!.to_target ?? 0, beat!.to_attacker ?? 0), beat!.attack ?? 0, a || t), body = (id: string | null) => (id ? el(`thing:${id}`)?.querySelector<HTMLElement>('.yg-body') ?? null : null);
    const top = to ? flat(court, to, to.h) : null, near = top ? (up === -1 ? top[2][1] : top[0][1]) : face.y - up * face.h * 0.42;
    const meet = { x: target[0], y: near + (top ? up * 0.08 * (top[2][1] - top[0][1]) : 0) }; // at the edge where the two touch: both pictures stay free
    const life = (of: Side, much = 0) => {
      const [x, y] = court.project(court.life[of].x, 0, court.life[of].z);
      return much ? [{ x, y, much: Math.min(1, much / 2400) }] : [];
    };
    const colder = /Blue-Eyes|Cyber/.test(card?.name ?? '') ? 'LIGHT' : card?.attribute === 'LIGHT' ? undefined : card?.attribute, hot = fireOf(colder);
    wounds[other] = { kind, way: up, hard, light: kind === 'breath' ? hot[1][1] : light };
    wounds[side] = { kind: 'ram', way: up === 1 ? -1 : 1, hard: hard * 0.7 };
    // The last one is dealt to the life itself, by whoever is left standing.
    const loser = beat!.last ? endsWith(beat, board, side) : null, last = loser && lifeAt(court, loser), deals = loser === side && fight.t ? board.cards[fight.t] : card, goes = loser === 'foe' ? -1 : 1;
    const stroke: Stroke = last ? { from: { x: court.W * (court.phone ? 0.5 : goes === -1 ? 0.4 : 0.6), y: court.phone ? last.y - goes * last.h * 1.6 : court.H * 0.5 }, at: last, w: last.w * 0.6, h: last.h * 1.3, way: goes, meets, hard, light } : {
      from: { x: at[0], y: at[1] + up * (to ? 0.3 : 0.2) * from.d * court.s * 0.7 }, at: to ? { x: target[0], y: target[1] } : { x: face.x, y: face.y - up * face.h * 0.2 }, w: top ? top[1][0] - top[0][0] : face.w * (court.staged ? 0.44 : 0.62), h: top ? top[2][1] - top[0][1] : face.h * (court.staged ? 0.9 : 1.3), way: up, meets, hard, light,
    };
    const drawn = still() ? undefined : kind === 'slash' ? slashes(stroke) : kind === 'claws' ? rakes(stroke) : kind === 'breath' ? spits(stroke, hot) : kind === 'bite' ? snaps(stroke) : kind === 'wave' ? rolls(stroke) : kind === 'gust' ? blows(stroke, light) : kind === 'star' ? casts(stroke) : kind === 'shot' ? shoots(stroke) : undefined;
    if (last && !still()) {
      falls(court, table.page?.decks[loser!].id ?? '', loser!, last, meets);
      finishes(deals, body(loser === side ? fight.t : fight.a), { x: at[0], y: at[1], w: from.w * court.s }, last, goes, meets, whole);
    }
    const [fx, fy, hit] = last ? [last.x, last.y, 0] : [target[0], target[1], Math.abs(meet.y - target[1]) / u];
    if (!still()) setNow({ key, kind, light, x: fx, y: fy, u, up: last ? goes : up, d: Math.max(40, Math.abs(at[1] - target[1]) / u), meets, hard, meet: hit, big: last ? 1.5 : 0.3 + hard * 0.5 });
    ends.current?.undo();
    const { undo, goOn } = strike({
      kind, way: up, whole, meets, hard, short: to ? 0 : frontOf(court, from, side), from: body(fight.a), to: body(fight.t), falls: { from: a, to: t }, at: meet, light, pan: panOf(court, meet.x), life: to ? undefined : face, ends: !to && !!beat!.last, last: !!beat!.last, takes: [...(to ? life(other, beat!.to_target) : []), ...life(side, beat!.to_attacker)],
      colours: { from: STONE[toneOf(undefined, side)], to: to ? STONE[toneOf(undefined, other)] : COURT[other] },
    }), gone = setTimeout(() => setNow(null), whole + 160);
    ends.current = { goOn, undo: () => { undo(); drawn?.(); clearTimeout(gone); } };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (table.over) ends.current?.goOn(); }, [table.over]);
  useEffect(() => () => ends.current?.undo(), []);
  if (!now) return null;
  return (
    <svg key={now.key} ref={onTime} className="yg-blow" data-kind={now.kind} aria-hidden style={{ '--light': now.light, '--meets': `${now.meets}ms` } as CSSProperties}>
      <defs><radialGradient id="yg-light"><stop offset="0" stopColor="#fffdf2" /><stop offset=".3" stopColor="#fffbe8" stopOpacity=".95" /><stop offset=".55" stopColor={now.light} stopOpacity=".6" /><stop offset="1" stopColor={now.light} stopOpacity="0" /></radialGradient></defs>
      <g transform={`translate(${now.x.toFixed(1)} ${now.y.toFixed(1)}) scale(${now.u.toFixed(3)} ${(-now.u * now.up).toFixed(3)})`}>
        {now.kind === 'bolt' && lightning(now.d)}
        <g transform={`translate(0 ${now.meet.toFixed(1)}) scale(${now.big.toFixed(2)})`}><g className="yg-flare"><circle r="88" fill="url(#yg-light)" /><path className="yg-core" d={FLASH} /></g></g>
      </g>
    </svg>
  );
}

// ------------------------------------------------------------------------------------------------ the great cards

const LASTS = 900, HOLE = 1200;
/** Before one that clears the table strikes, the light goes, and comes back after it: ms. */
const DARKENS = 250, LIGHTS = 460;
/** The three swords: how long each falls, how long after the one before it (as `swords` is heard), and for how long they stand. */
const FALLS = 170, APART = 90, STAND = 1200;
const SWORD = 'M0 0C-5 -18 -13 -34 -13 -62L-17 -198H17L13 -62C13 -34 5 -18 0 0Z';

/** A blade of light with its point at the origin. */
const sword = (
  <svg viewBox="-70 -290 140 330" preserveAspectRatio="none">
    <g className="yg-foot"><ellipse rx="66" ry="19" fill="url(#yg-lit)" /><path d="M0 -6 9 3 64 -7 14 9 38 26 2 12 -30 28 -12 8 -62 5 -10 2Z" /></g>
    <path className="yg-aura" d={SWORD} /><path className="yg-aura" d={SWORD} strokeWidth="14" />
    <path d={SWORD} fill="#fffdf2" /><path d="M0 0C5 -18 13 -34 13 -62L17 -198H3Z" fill="#ffdc76" /><path d="M-2 -190H2L1 -62 0 -40 -1 -62Z" fill="#e0a93a" />
    <path d="M-50 -212C-32 -204 -17 -200 0 -191C17 -200 32 -204 50 -212C42 -221 22 -217 0 -211C-22 -217 -42 -221 -50 -212Z" fill="#c98a22" /><path d="M-50 -212C-42 -221 -22 -217 0 -211C22 -217 42 -221 50 -212C30 -211 16 -207 0 -203C-16 -207 -30 -211 -50 -212Z" fill="#ffe9a6" />
    <path d="M-6 -212H6L5 -254H-5Z" fill="#7a3f1c" /><path d="M-6 -222H6V-227H-6ZM-6 -236H6V-241H-6Z" fill="#c98a22" /><circle cy="-263" r="10" fill="#ffdc76" /><circle cx="-3" cy="-266" r="5" fill="#fffdf2" />
    <defs><radialGradient id="yg-lit"><stop offset="0" stopColor="#fffdf2" /><stop offset=".4" stopColor="#ffe08a" stopOpacity=".85" /><stop offset="1" stopColor="#ffc24a" stopOpacity="0" /></radialGradient></defs>
  </svg>
);

/** What Mirror Force throws back: crests of light that open over the floor as they go. */
const mirror = [0, 1, 2].map((i) => (
  <i key={i} style={{ '--at': `${i * 85}ms` } as CSSProperties}>
    <svg viewBox="0 0 1000 240" preserveAspectRatio="none">
      <defs><linearGradient id="yg-shine" x2="0" y2="1"><stop offset="0" stopColor="#ffe9a0" stopOpacity=".95" /><stop offset=".5" stopColor="#ffc24a" stopOpacity=".5" /><stop offset="1" stopColor="#ffb02e" stopOpacity="0" /></linearGradient></defs>
      <path d="M0 236C130 120 300 6 500 4C700 6 870 120 1000 236C840 200 700 176 500 172C300 176 160 200 0 236Z" fill="url(#yg-shine)" />
      <path d="M24 208C170 92 320 24 500 20C680 24 830 92 976 208C820 122 690 62 500 54C310 62 180 122 24 208Z" fill="#fffdf2" />
    </svg>
  </i>
));
/** When what goes off does so, by the beat: what it takes breaks with the next one. */
const BURSTS = 0.86;

const stands = (ms: number) => Math.min(STAND, 520 + ms * 1.7);

/** What a great card does to the court while it works; it stays a moment longer than the beat that brings it. */
export function Sky() {
  const court = useCourt(), { board, table, el } = usePlay<DuelBoard>(), beat = table.beat as { what?: string; card?: string; who?: Side } | null;
  const [now, setNow] = useState<{ kind: Weather; key: string; by: Side; ms: number; shown: number; waits: number; spots: { x: number; y: number }[] } | null>(null);
  /** Where the three points go into the floor: before the monsters they hold. */
  const swordsAt = (side: Side) => [-1, 0, 1].map((i) => ({ x: court.W / 2 + i * court.W * (court.phone ? 0.31 : 0.2), y: court.project(0, 0, court.monster(side, 0, [], 'atk', 0).z)[1] + 104 * court.s }));
  const water = court.project(0, 0, -14)[1], middle = { x: court.W / 2, y: water };
  const night = useRef<HTMLElement>(null), dark = beat?.what === 'works' && beat.card && clears(board.cards[beat.card]?.name) ? `${table.coming?.n}.${table.beats.length}` : null;
  useLayoutEffect(() => {
    const over = night.current;
    if (!dark || !over || still() || typeof over.animate !== 'function') return;
    const cast = castOf(board, table), kind = weatherOf(board.cards[beat!.card!]?.name), strikes = cast ? strikesAfter(cast) : comesAfter(kind ?? 'quake', false, table.beatMs) || DARKENS;
    const lit = strikes + (kind === 'bolts' ? BOLTS_APART * (cast?.on.length ?? 1) + 200 : 130), all = lit + LIGHTS; // bolts are seen against the dark, to the last of them
    fromNow(over.animate([{ opacity: 0, easing: 'ease-out' }, { opacity: 1, offset: Math.min(DARKENS, strikes) / all }, { opacity: 1, offset: lit / all, easing: 'ease-in' }, { opacity: 0 }], { duration: all }));
  }, [dark]); // eslint-disable-line react-hooks/exhaustive-deps
  const own = useRef<HTMLDivElement>(null), kind = beat?.what === 'works' && beat.card ? weatherOf(board.cards[beat.card]?.name) : null, key = kind ? `${table.coming?.n}.${table.beats.length}` : null;
  useEffect(() => {
    if (!kind || !key) return;
    const by = beat!.who ?? 'you', other: Side = by === 'you' ? 'foe' : 'you', base = own.current?.getBoundingClientRect();
    const aimed = board.chain.find((l) => l.card === beat!.card)?.targets ?? [], one = kind === 'quake' || (kind === 'hole' && board.cards[beat!.card!]?.kind === 'trap'), cast = castOf(board, table), hit = one && !aimed.length ? cast?.on ?? board.moment?.cards ?? [] : aimed;
    const ids = hit.length ? hit : kind === 'bolts' ? cast?.on ?? [] : kind === 'swords' ? board[other].monsters.filter((id): id is string => id !== null) : [];
    const spots = ids.flatMap((id) => {
      const at = el(`thing:${id}`), r = (at?.querySelector('.yg-body') ?? at)?.getBoundingClientRect(); // an attacker stands before its target
      return r && base ? [{ x: r.left + r.width / 2 - base.left, y: r.top + r.height / 2 - base.top }] : [];
    });
    const goes = (table.beatMs * BURSTS) / 1000, pan = panOf(court, spots[0]?.x ?? middle.x), theirs = by === 'foe', after = still() ? 0 : comesAfter(kind, !!cast, table.beatMs) || (dark ? DARKENS : 0);
    if (kind === 'quake') say('quake', { after: goes, pan, theirs });
    else if (kind !== 'ring') say(kind, { after: after / 1000, theirs });
    const early = kind === 'bolts', draws = () => setNow({ kind, key, by, spots, ms: table.beatMs, shown: cast?.shown ?? 0, waits: early ? after : 0 });
    if (early) draws(); // so much light is drawn beforehand, and is there when it strikes
    const breaks = () => {
      if (!early) draws();
      if (kind === 'mirror') {
        const way = by === 'you' ? -1 : 1;
        glare(middle, court.W, court.H * 0.5, way, LASTS * 0.8);
        for (const x of [0.2, 0.5, 0.8]) chips(court.W * x, middle.y, [0, way], 0.5, ['#fffdf2', '#dff4ff', '#ffdc76', '#a9dcff']);
      }
      if (kind === 'mirror') jolt([0, by === 'you' ? -1 : 1], 9);
      if (kind === 'bolts') spots.forEach((at, i) => {
        const falls = i * BOLTS_APART;
        jolt([0, 1], i ? 7 : 13, falls);
        dust({ ...at, w: 190 * court.s, h: 90 * court.s }, 0.5, falls);
        chips(at.x, at.y, [0, 1], 0.5, ['#fffdf2', '#ffdc76', '#6f5f52', '#a98bff'], falls);
      });
      if (kind === 'flood') jolt([0, 1], 10, 380); // as the two walls of it meet
      if (kind === 'hole' && !spots.length) jolt([0, 1], 10, HOLE + (cast?.shown ?? 0) - 160); // it shuts
      if (kind === 'storm' && !spots.length) [0, 170, 340].forEach((after, i) => jolt([i % 2 ? -1 : 1, 0], 6, after));
      if (kind === 'storm') for (const at of spots.length ? spots : [middle]) whirl(at, spots.length ? 250 * court.s : court.W * 0.52, (spots.length ? 260 : 520) * court.s, Math.min(LASTS, table.beatMs * 1.7), spots.length ? 30 : 60);
      if (kind === 'storm') for (const at of spots.length ? spots : [0.24, 0.5, 0.76].map((x, i) => ({ x: court.W * x, y: middle.y + (i % 2 ? 90 : -60) * court.s }))) twister(at, (court.phone ? 520 : 360) * court.s, Math.min(at.y * 0.98 + 60 * court.s, 520 * court.s), LASTS); // a typhoon, and not a ring of dashes
    };
    const waits = after ? setTimeout(breaks, after) : undefined; // the card that does it is on its way (cast.ts)
    if (!after) breaks();
    if (kind === 'swords') {
      const lands = swordsAt(other).map(({ x, y }, i) => setTimeout(() => {
        dust({ x, y, w: 120 * court.s, h: 44 * court.s }, 0.5);
        chips(x, y, [0, -1], 0.3, ['#fffdf2', '#ffdc76', '#ffc24a']);
        jolt([0, 1], 4);
      }, FALLS + i * APART));
      return () => lands.forEach(clearTimeout);
    }
    if (kind !== 'ring') return () => clearTimeout(waits);
    say('blocked', { after: goes * 0.56, pan, theirs });
    say('ring', { after: goes - 0.05, pan, theirs });
    const bursts = setTimeout(() => spots.forEach(({ x, y }) => chips(x, y, [0, 0], 0.8, ['#30323f', '#171923', '#ff9a2e', '#5c6072'])), table.beatMs * BURSTS); // the iron itself flies apart
    return () => clearTimeout(bursts);
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!now) return;
    const end = setTimeout(() => setNow(null), now.kind === 'hole' ? HOLE + now.shown : now.kind === 'swords' ? stands(now.ms) : now.waits + LASTS);
    return () => clearTimeout(end);
  }, [now]);
  const spots = now?.spots.length ? now.spots : [middle];
  return (
    <div ref={own} className="yg-sky" aria-hidden>
      <i ref={night} className="yg-dark" />
      {now && (
        <div key={now.key} className="yg-weather" data-kind={now.kind} data-by={now.by} style={{ '--water': `${water}px`, '--beat': `${now.ms}ms`, '--shown': `${now.shown}ms`, '--waits': `${now.waits}ms`, '--stands': `${stands(now.ms)}ms` } as CSSProperties}>
          {now.kind === 'mirror' && mirror}
          {now.kind === 'flood' && <><i /><i /></>}
          {now.kind === 'bolts' && <><b className="yg-lit-up" /><Bolts spots={spots} s={court.s} /></>}
          {(now.kind === 'swords' ? swordsAt(now.by === 'you' ? 'foe' : 'you') : ['mirror', 'flood', 'bolts'].includes(now.kind) ? [] : spots).map((p, i) => (
            <span key={i} style={{ left: p.x, top: p.y, animationDelay: `${i * 0.06}s`, '--at': `${i * APART}ms` } as CSSProperties} data-wide={spots[0] === middle ? '' : undefined}>
              {now.kind === 'swords' ? sword : now.kind === 'quake' ? <svg viewBox="-130 -130 260 260"><defs><radialGradient id="yg-heat"><stop offset="0" stopColor="#fffdf2" /><stop offset=".34" stopColor="#ffe08a" /><stop offset=".62" stopColor="#ff7a1f" stopOpacity=".7" /><stop offset="1" stopColor="#ff5a1f" stopOpacity="0" /></radialGradient></defs><circle r="112" fill="url(#yg-heat)" /><path d={FLASH} /></svg>
                : now.kind === 'ring' ? <svg viewBox="-130 -130 260 260"><g className="yg-iron"><circle r="86" /><circle r="93" /><circle r="86" />{Array.from({ length: 8 }, (_, k) => <path key={k} transform={`rotate(${k * 45})`} d="M-13 -106H13L17 -92 11 -66H-11L-17 -92Z" />)}</g><g className="yg-bang"><circle r="112" fill="url(#yg-bang)" /><path d={FLASH} /></g><defs><radialGradient id="yg-bang"><stop offset="0" stopColor="#fffdf2" /><stop offset=".4" stopColor="#ffc24a" /><stop offset=".7" stopColor="#ff5a1f" stopOpacity=".7" /><stop offset="1" stopColor="#ff5a1f" stopOpacity="0" /></radialGradient></defs></svg> : null}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
