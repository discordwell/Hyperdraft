/** The blows of a fight and what a spell does as it happens, each drawn in thread over what it falls on. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import type { MagicBoard } from '../../magic';
import { AWAY, exiledOf, goesAway, takesIn } from '../../magic/away';
import { Bits, burst, wool, type Bit } from '../../magic/bits';
import { BOLT, bolt, glowOf, isLightning, shakes, springs } from '../../magic/bolt';
import { clockOf, isLast, useFallen } from '../../magic/clock';
import { flares, gives, jolts, stepsBack, weigh } from '../../magic/felt';
import { climbs } from '../../magic/rises';
import type { Hit } from '../../magic/strikes';
import { hardOf, hush, rowOf, stands as lasts, took } from '../../magic/struck';
import type { Who } from '../../types';
import { doesOf, motion, strikeOf, type Mark } from './blows';
import { INK } from './cloth/dye';
import { STANDS, useClimbs, useComings, walks } from './comings';
import { blaze, rip } from './fire';
import { SPELL, PULL, UP, cuts, flings, goesHome, pulls, sewn, stepsUp } from './flights';
import { runsHome, useReturns } from './returns';
import { coloursOf, unravel } from './threads';

export type { Hit };
type Shown = Mark | 'scissors' | 'pull' | 'grow' | 'gone';
interface Drawn {
  key: number;
  mark: Shown;
  /** Where it falls and where it comes from, in pixels of the board. */
  x: number;
  y: number;
  dx: number;
  dy: number;
  n: number | null;
  /** How large it is drawn. */
  size: number;
  /** ms until it has landed, and how long it has flown. */
  late: number;
  flew: number;
}

const LASTS = 700; // ms a mark stays once it has landed
const FALLS = 130; // ms from the blow until who died of it comes undone (`.ty-fig[data-fell]`)
/** Marks that travel from the one who strikes. */
const FLIES: readonly Shown[] = ['arrow', 'bolt', 'fire', 'wave', 'stone', 'web', 'drain', 'ring', 'frost', 'sting'];

const thread = (d: string, colour: string, width = 7, delay = 0) => (
  <g key={d}><path className="ty-draw" pathLength={1} d={d} stroke={INK} strokeWidth={width + 5} style={{ animationDelay: `${delay}ms` }} /><path className="ty-draw" pathLength={1} d={d} stroke={colour} strokeWidth={width} style={{ animationDelay: `${delay}ms` }} /></g>
);
const patch = (d: string, colour: string, width = 3) => <path key={d} className="ty-patch" d={d} fill={colour} stroke={INK} strokeWidth={width} strokeLinejoin="round" />;
const teeth = (y: number, way: 1 | -1) => `M-62 ${y}${Array.from({ length: 6 }, () => `l10 ${34 * way} 10 ${-34 * way}`).join('')}L62 ${y - 22 * way}Q0 ${y - 52 * way} -62 ${y - 22 * way}Z`;

/** Drawn round 0, 0 in a square of 200. */
const MARKS: Record<Shown, JSX.Element> = {
  claw: <>{thread('M-52 -58Q-34 0 -58 60', '#e8655f', 9)}{thread('M-6 -70Q14 0 -10 72', '#e8655f', 10, 50)}{thread('M42 -58Q60 0 34 60', '#e8655f', 9, 100)}</>,
  bite: <><g className="ty-jaw" data-up="">{patch(teeth(-6, 1), '#f3e8cc')}</g><g className="ty-jaw">{patch(teeth(6, -1), '#f3e8cc')}</g></>,
  slash: <>{thread('M-86 62Q-10 10 84 -66', '#f3e8cc', 13)}{thread('M-80 70Q0 24 88 -54', '#dcb25c', 4, 60)}</>,
  crush: <>{thread('M-92 26Q0 62 92 26', '#dcb25c', 8)}{thread('M-30 40L-64 78M4 48L2 92M36 40L70 78', '#f3e8cc', 6, 60)}{patch('M-60 10l-16-26 26 4 4-28 18 22 16-30 10 30 26-16-6 26 28 2-24 18Z', '#c98a5a')}</>,
  fire: <></>, // `blaze`
  bolt: <>{patch('M18 -92L-44 8H-8L-26 88 46 -18H8L40 -92Z', '#f3e39a')}{thread('M-70 -30L-48 -14M66 34L48 20M-64 46L-46 34M70 -40L50 -30', '#c9a7e0', 5, 90)}</>,
  wave: <>{patch('M-90 40C-80 -30 -20 -66 40 -40 66 -28 70 4 46 12 34 16 24 4 34 -6 6 -18 -20 6 -16 40Z', '#7fb4c9')}{thread('M-92 58Q-60 40 -30 58T32 58 92 58', '#e4f0f2', 7, 60)}</>,
  thorn: <>{thread('M-78 86C-70 20 -30 10 -34 -60', '#7f9f5a', 9)}{thread('M2 92C-12 30 26 0 6 -82', '#7f9f5a', 10, 50)}{thread('M76 86C70 26 40 0 44 -54', '#7f9f5a', 9, 100)}{patch('M-60 30l-20-10 14 24ZM-34 -14l22-12-16 24ZM8 20l24-8-18 22ZM4 -36l-24-8 18 22ZM58 26l22-12-14 24Z', '#d9e0a0', 2)}</>,
  arrow: <>{thread('M-96 26L30 -8', '#c79a5c', 7)}{patch('M24 -26L72 -20 36 12Z', '#f3e8cc')}{patch('M-96 26l-18-10 4 14-8 12 22-6Z', '#e8655f', 2)}</>,
  drain: <>{thread('M-60 50C-20 70 -40 0 0 -10S50 -60 20 -84', '#8a6aa8', 8)}{thread('M50 60C10 60 40 10 -6 6S-60 -40 -34 -78', '#b0232f', 6, 70)}{patch('M0 -30C-24 -30 -34 -14 -30 4L-18 12V26H18V12L30 4C34 -14 24 -30 0 -30ZM-12 -8a7 7 0 1 1 0 .1ZM12 -8a7 7 0 1 1 0 .1Z', '#f3e8cc', 2.5)}</>,
  peck: <>{patch('M-10 -40l10 26 26-10-14 24 24 14-28 2-2 28-14-24-24 14 10-26-26-8 26-10Z', '#f0c35c')}</>,
  fist: <>{patch('M-16 -84l18 40 34-34-8 44 52-8-34 34 40 26-46 4 14 46-40-26-14 46-18-42-42 24 12-46-46-6 38-24-34-34 46 6Z', '#f0c35c')}{patch('M-8 -38l10 20 18-12-4 22 24 2-18 14 14 18-24-4-6 22-12-20-20 10 4-22-22-6 20-12-10-20 20 6Z', '#e8655f', 2)}</>,
  web: <>{thread('M0 -88V88M-88 0H88M-62 -62L62 62M62 -62L-62 62', '#f3e8cc', 3)}{thread('M0 -30L22 -22 30 0 22 22 0 30 -22 22 -30 0 -22 -22ZM0 -62L46 -46 62 0 46 46 0 62 -46 46 -62 0 -46 -46Z', '#f3e8cc', 3, 90)}</>,
  stone: <>{patch('M-34 -26L4 -42 38 -20 40 18 10 40 -30 30 -44 2Z', '#b9a98f')}{thread('M-70 -40L-54 -30M66 -44L52 -32M-66 48L-50 38M68 46L52 36', '#f3e8cc', 5, 80)}</>,
  ring: <>{thread('M0 -34A34 34 0 1 1 -.1 -34', '#f0c35c', 6)}{thread('M0 -60A60 60 0 1 1 -.1 -60', '#e7a59b', 6, 80)}{thread('M0 -86A86 86 0 1 1 -.1 -86', '#a3c277', 6, 160)}</>,
  sting: <>{patch('M-78 -66L16 6 6 22Z', '#f3e8cc')}{patch('M10 -8C34 -8 44 10 40 26 28 40 6 34 2 18Z', '#a3c277', 2.5)}</>,
  frost: <>{thread('M0 -80V80M-70 -40L70 40M70 -40L-70 40', '#cfe6ee', 7)}{thread('M-16 -62L0 -46 16 -62M-16 62L0 46 16 62M-62 -20L-40 -23 -46 -46M62 20L40 23 46 46M62 -20L40 -23 46 -46M-62 20L-40 23 -46 46', '#cfe6ee', 5, 70)}</>,
  lash: <>{thread('M-94 -50C-30 -80 -50 30 10 0S30 60 92 40', '#a3c277', 11)}{thread('M-90 -50C-30 -80 -50 30 10 0S30 60 88 40', '#e4ecc0', 3, 60)}</>,
  scissors: <>{patch('M-10 -8L74 -58 80 -44 6 8ZM-10 8L74 58 80 44 6 -8Z', '#e9ecdf')}{thread('M-34 -34A18 18 0 1 1 -34.100 -34M-34 34A18 18 0 1 0 -34.100 34', '#b0232f', 7)}</>,
  pull: <>{thread('M0 80C-40 50 40 30 0 0S-40 -50 0 -86', '#9cc3d6', 7)}{patch('M-22 -58L0 -94 22 -58Z', '#9cc3d6')}</>,
  grow: <>{thread('M-40 60C-40 10 -20 0 -24 -50M0 70V-70M40 60C40 10 20 0 24 -50', '#a3c277', 8)}{patch('M-18 -52L0 -88 18 -52ZM-40 -34L-24 -62 -8 -34ZM8 -34L24 -62 40 -34Z', '#dcb25c', 2.5)}</>,
  gone: <>{thread('M0 -70A70 70 0 1 1 -.1 -70', '#f3e8cc', 5)}{thread('M0 -44A44 44 0 1 0 .1 -44', '#dcb25c', 5, 80)}</>,
};

const SPELLS: Record<string, Shown> = { burn: 'fire', kill: 'drain', counter: 'scissors', back: 'pull', grow: 'grow' };

/** Where nothing moves nothing is waited for. */
const AT_ONCE = { wind: 0, lands: 0, felt: 0 };

export function Blow({ stands }: { stands: { id: string; spot: { x: number; y: number } }[] }) {
  const { table, el, card, board } = usePlay<MagicBoard>();
  const { beat, beats, beatMs, coming, step, steps, lookingBack } = table, own = useRef<HTMLDivElement>(null), sheet = useRef<HTMLCanvasElement>(null), [drawn, setDrawn] = useState<Drawn[]>([]), count = useRef(0);
  const before = useRef<{ stack: MagicBoard['stack']; lives: Record<Who, number>; hand: string[]; theirs: number; places: Map<string, { x: number; y: number; w: number; h: number }>; cards: Map<string, HTMLElement>; bodies: Map<string, HTMLElement>; board: MagicBoard } | null>(null);
  const bits = useRef<Bits | null>(null), there = useRef({ at: 0, from: null as number | null }); // when the last spell is where it goes; one that sweeps the cloth goes over it from there
  const taken = useRef(false), homeward = useRef(0); // out of your hand, and into theirs, in this step
  const stands0 = useRef<string[]>([]), outs = useRef<{ body: HTMLElement; id: string; by: string | null }[]>([]), flown = useRef<{ card: HTMLElement; to: { x: number; y: number }; pile: DOMRect | undefined; cut: HTMLElement | null; at: number } | null>(null);
  useEffect(() => {
    bits.current = sheet.current && new Bits(sheet.current);
  }, []);
  useComings(own, bits);
  useClimbs(own, bits);
  useReturns();

  const box = (id: string) => {
    const home = own.current?.parentElement?.getBoundingClientRect(), r = el(`thing:${id}`)?.getBoundingClientRect();
    return home && r?.width ? { x: r.left + r.width / 2 - home.left, y: r.top + r.height * 0.42 - home.top, w: r.width, h: r.height } : null;
  };
  const burns = (d: Omit<Drawn, 'key'>, high: number, wide?: number, lives?: number) => bits.current?.add(blaze({ x: d.x, y: d.y + high * 0.54, size: high / 104, wide, lives, lands: d.late, from: d.flew && (d.dx || d.dy) ? { x: d.x + d.dx, y: d.y + d.dy } : undefined, flew: d.flew }));
  const draw = (some: Omit<Drawn, 'key'>[]) => {
    if (!some.length) return;
    const fresh = some.map((d) => ({ ...d, key: ++count.current }));
    setDrawn((now) => [...now, ...fresh]);
    setTimeout(() => setDrawn((now) => now.filter((d) => !fresh.includes(d))), LASTS + Math.max(...some.map((d) => d.late)));
  };

  useLayoutEffect(() => {
    if (beat?.kind !== 'blow') return;
    const hits = beat.blows as Hit[], clock = clockOf(beatMs, beat), last = isLast(beat), { wind, lands, felt, over } = clock, moved = new Set<string>(), dying = new Set(board.combat?.result?.dies ?? []), out: Omit<Drawn, 'key'>[] = [];
    const wide = own.current?.clientWidth || 1, table = own.current?.parentElement;
    // Several may strike a life at once: the hardest of them is the blow, and the others lie round it.
    const onLives = hits.filter(([, to]) => !card(to)).sort((a, b) => b[2] - a[2]), hardest = onLives[0];
    say('swing', { after: Math.max(0, wind - 20) / 1000 });
    if (last) say('brink');
    // Whoever is struck comes forward, stands there for as long as one blow follows another, and goes home then.
    const banner = hardest && !still() ? el(`thing:${hardest[1]}`) : null, all = onLives.reduce((sum, [, to, n]) => sum + (to === hardest[1] ? n : 0), 0), left = hardest && beat.set?.[`${hardest[1] === board.you.id ? 'you' : 'foe'}.life`], hard = hardOf(all, (typeof left === 'number' ? left : 20) + all), row = hardest ? rowOf(coming?.beats ?? [], beats.length - 1, hardest[1]) : { nth: 0, of: 1 };
    if (banner && table) stepsUp(banner, table.getBoundingClientRect(), hardest[1] === board.you.id, last ? beatMs + 420 : row.nth === row.of - 1 ? felt + lasts(all) : beatMs + 1200, [...table.querySelectorAll<HTMLElement>('.ty-plate')].filter((plate) => !hits.some(([from]) => from === plate.dataset.of)), last ? wind : Math.min(170, wind), last);
    for (const hit of hits) {
      const [from, to, n] = hit, a = box(from), b = box(to), ends = last && hit === hardest, beside = card(to) ? 0 : onLives.indexOf(hit), { way, mark } = strikeOf(card(from)), whom = card(to), dies = dying.has(to), weight = weigh(n, dies || (!whom && n >= 4));
      if (!b) continue;
      const x = b.x + b.w * 0.34 * Math.ceil(beside / 2) * (beside % 2 ? 1 : -1), y = b.y + b.h * 0.16 * Math.min(2, beside) - (banner && !card(to) && wide > 700 ? b.h * 0.2 : 0) /* the middle of its cloth, which hangs high on the pole there */;
      const pan = (b.x / wide) * 1.2 - 0.6, dx = a ? x - a.x : 0, dy = a ? y - a.y : 1, far = Math.hypot(dx, dy) || 1, struck = el(`thing:${to}`);
      if (!whom && to === board.you.id && !beside) say(hard, { after: lands / 1000, pan, gain: last ? -3 : hard === 'nick' ? n - 2 : hard === 'hurt' ? n * 0.6 - 2.4 : 0 });
      else if (whom || !last && !beside) say(!whom ? { nick: 'graze', hurt: 'hit', maim: 'slam' }[hard] : dies ? weight : n <= 1 ? 'graze' : 'blocked', { after: lands / 1000, pan, pitch: whom ? 0 : climbs(row.nth, row.of), gain: Math.min(2, n * 0.4 - 1.5) + (whom || row.of < 3 ? 0 : (row.nth / (row.of - 1)) * 2.5) });
      if (dies) say('tear', { after: (felt + 30) / 1000, pan });
      if (ends) { say('slam', { after: lands / 1000, pan, gain: 2 }); say('breaks', { after: felt / 1000, pan }); } // the last blow is one
      out.push({ mark, x, y, dx: -dx, dy: -dy, n: whom ? n : null /* a life says itself what it loses */, size: ends ? 1.9 : Math.min(beside ? 0.9 : 1.5, 0.78 + n * 0.09), late: lands, flew: lands - wind });
      if (!whom && !beside) hush(el(`stat:${to === board.you.id ? 'you' : 'foe'}.life`));
      if (!whom && !beside) took(own.current, { x: b.x + b.w * 0.3, y: b.y - b.h * 0.12 }, Math.min(b.w * 0.4, 70), all, felt);
      if (still()) continue;
      const body = el(`thing:${from}`), grow = Number(body?.style.getPropertyValue('--k')) || 1;
      if (a && body && !moved.has(from)) {
        moved.add(from);
        // Whoever is struck by the one it strikes only leans into it: they meet where it stands.
        const met = hits.some(([other, back], i) => other === to && back === from && i < hits.findIndex(([f]) => f === from)), near = met ? 0.16 : Math.max(0.25, 1 - (a.h * 0.3 + (whom ? b.h * 0.26 : b.w * 0.2)) / far);
        const goes = motion(way, dx * near, dy * near, clock), time = { duration: over, composite: 'add' as const };
        body.querySelector<HTMLElement>('.ty-lift')?.animate(goes.map((k) => ({ ...k, transform: String(k.transform).replace(/([-\d.]+)px/g, (_, px: string) => `${Number(px) / grow}px`) })), time);
        table?.querySelector<HTMLElement>(`.ty-plate[data-of="${CSS.escape(from)}"]`)?.animate(goes.map((k) => ({ ...k, transform: String(k.transform).replace(/ rotate.*/, '') })), time);
        body.setAttribute('data-strikes', '');
        setTimeout(() => body.removeAttribute('data-strikes'), last ? beatMs : over);
      }
      const gave = struck?.querySelector<HTMLElement>('.ty-lift, .ty-pole'), k = whom ? Number(struck?.style.getPropertyValue('--k')) || 1 : 1;
      flares(gave, lands, felt, 1.5 + Math.min(1, n * 0.12));
      gives(gave, whom || banner ? dx : dx * 0.2 /* it hangs at the edge of the window, and was pushed out of it */, dy, n * (whom ? 1 : 1.3), { after: felt, grow: k });
      const cloth = whom ? coloursOf(struck?.querySelector<HTMLCanvasElement>('.ty-on')) : to === board.you.id ? ['#e8655f', '#f3e8cc', '#dcb25c'] : ['#5a4668', '#dcb25c', '#f3e8cc'];
      bits.current?.add(burst(wool, { x: b.x, y: b.y, ...(whom && { dx, dy }), n: ends ? 64 : beside ? 6 : Math.min(34, 4 + n * (whom ? 2.6 : 3.4) + (dies ? 10 : 0)), speed: ends ? 1150 : 280 + Math.min(620, n * 80), colours: cloth, after: felt - 15, size: (whom ? 0.8 : 1) + Math.min(0.5, n * 0.06) }));
    }
    if (still() || !table) return draw(out);
    if (last && hardest) {
      const strikes = new Set(hits.map(([from]) => from));
      stepsBack([...table.querySelectorAll<HTMLElement>('.ty-plate, .ty-buttons, .ty-fan, .ty-turn')].filter((e) => !strikes.has(e.dataset.of ?? '')), table.querySelector<HTMLElement>('.ty-veil'), wind, beatMs);
    }
    for (const one of out) if (one.mark === 'fire') burns(one, 120 * one.size);
    const first = hardest ?? hits[0], a = box(first[0]), b = box(first[1]), most = last ? 14 : Math.max(...hits.map(([, to, n]) => (card(to) ? n * 0.55 + (dying.has(to) ? 2 : 0) : n)));
    if (a && b && most >= 1.5) jolts(table.querySelectorAll<HTMLElement>('.ty-woven, .ty-plates'), b.x - a.x, b.y - a.y, most, felt);
    const mine = hits.filter(([, to]) => to === board.you.id).reduce((sum, [, , n]) => sum + n, 0);
    if (mine) table.querySelector('.ty-ache')?.animate([{ opacity: 0 }, { opacity: Math.min(0.95, 0.35 + mine * 0.08), offset: 0.12 }, { opacity: 0 }], { duration: 620, delay: lands, easing: 'ease-out' });
    draw(out);
    // One beat, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);

  // Whoever dies of a blow comes undone there and then, and the next one strikes after it (somebody who came from Hearthstone, 2026-12-29: two dead stood
  // there with a skull for a second and a half while others flew over them).
  const fallen = useFallen(), lay = useRef(fallen);
  useLayoutEffect(() => {
    const fresh = [...fallen].filter((id) => !lay.current.has(id)), home = own.current?.getBoundingClientRect();
    lay.current = fallen;
    if (still() || !home || lookingBack) return;
    fresh.forEach((id, nth) => {
      const thing = el(`thing:${id}`), on = thing?.querySelector<HTMLCanvasElement>('.ty-on'), r = on?.getBoundingClientRect(), after = FALLS + nth * 60;
      if (!on?.width || !r?.width) return;
      say('unravel', { after: after / 1000, gain: -3, pan: ((r.left + r.width / 2) / window.innerWidth) * 1.2 - 0.6 });
      bits.current?.add(unravel(on, { x: r.left - home.left, y: r.top - home.top, w: r.width, h: r.height, torn: thing!.dataset.fell === 'torn' ? 0.42 : 1, after, k: r.width / on.offsetWidth || 1 }));
    });
    // Those who have fallen, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fallen]);

  // A spell happens: its card goes at whom it is aimed at, who may be gone by now, and what it does is felt there.
  useLayoutEffect(() => {
    const was = before.current, top = was?.stack[0], table = own.current?.parentElement, home = own.current?.getBoundingClientRect();
    flown.current = null;
    outs.current = [];
    taken.current = !!was?.hand.some((id) => board.you.exile.includes(id));
    homeward.current = was ? board.foe.hand_size - was.theirs : 0;
    const left = was && step && !lookingBack ? exiledOf(was.board, board, was.stack[0]?.text ?? '') : new Map<string, string | null>();
    if (was) outs.current = [...left].flatMap(([id, by]) => { const body = was.bodies.get(id); return body ? [{ body, id, by }] : []; });
    if (step?.kind !== 'resolve' || !was || !top || !table || !home || lookingBack) return;
    // One that names nobody ("each opponent loses 2 life") is for whom it took life from.
    const takes = top.targets.length ? [] : (['foe', 'you'] as const).filter((who) => board[who].life < was.lives[who]).map((who) => board[who].id), whom = takes.length ? takes : top.targets;
    // Whoever falls by it is struck in the middle, and it waits until the banner is there.
    const dead = (['you', 'foe'] as const).find((who) => board[who].life <= 0 && was.lives[who] > 0 && whom.includes(board[who].id)), banner = dead && el(`thing:${board[dead].id}`);
    const { does, n } = doesOf(top, top.card ? card(top.card) : undefined), mark = SPELLS[does] ?? (takes.length ? 'drain' : null), much = Number(n) || 2, next = steps[step.n + 1], waits = !still() && step.by === 'you' && next?.kind === 'resolve' && !!top.card && next.source === top.card && walks(card(top.card)) ? STANDS : dead && !still() ? UP : 0 /* what your planeswalker does as he is cast leaves from him once he stands: he comes in the next moment */, { wind, lands, felt } = still() ? AT_ONCE : { wind: SPELL.wind + waits, lands: SPELL.lands + waits, felt: SPELL.felt + waits }, now = performance.now();
    const pan = (x: number) => (x / (home.width || 1)) * 1.2 - 0.6, all = table.querySelectorAll<HTMLElement>('.ty-woven, .ty-plates');
    if (banner && !still()) {
      stepsUp(banner, home, dead === 'you', felt + 900, table.querySelectorAll<HTMLElement>('.ty-plate'));
      stepsBack(table.querySelectorAll<HTMLElement>('.ty-plate, .ty-buttons, .ty-fan, .ty-turn'), table.querySelector<HTMLElement>('.ty-veil'), wind, felt + 420);
    }
    const stand = new Set((['you', 'foe'] as const).flatMap((who) => [...board[who].creatures, ...board[who].others]));
    // Whoever stood there and does not any more is struck where it stood: a land lies in its tree again by now.
    const falls = mark ? whom.flatMap((t) => { const at = was.places.get(t), is = stands0.current.includes(t) && !stand.has(t) ? at : box(t) ?? at; return !is ? [] : t === board.you.id || t === board.foe.id ? [{ t, x: is.x, y: is.y + is.h * (t !== (dead && board[dead].id) || home.width < 700 || still() ? 0.14 /* under the number */ : -0.16 /* in the middle, and there is nothing to be read any more */), w: is.w * 0.8, h: is.h * 0.4, life: true }] : [{ t, ...is, life: false }]; }) : [];
    const fell = top.targets.length ? [] : stands0.current.filter((id) => !stand.has(id));
    // What a creature of theirs or yours does by itself comes out of it; a spell is its card.
    const comes = top.kind !== 'spell' && top.card ? was.places.get(top.card) ?? null : null, from = comes ? undefined : was.cards.get(top.id), pile = top.kind === 'spell' ? el(`zone:${top.by}.graveyard`)?.getBoundingClientRect() : undefined;

    // It is aimed at nobody and somebody falls: the cloth is ripped from side to side, and whoever is woven there comes undone.
    if (fell.length) {
      const x = home.width / 2, y = [...was.places].filter(([id]) => fell.includes(id)).reduce((sum, [, at]) => sum + at.y, 0) / fell.length, reaches = 170;
      say('swing', { after: Math.max(0, wind - 20) / 1000 });
      say('rip', { after: lands / 1000 });
      there.current = { at: now + felt, from: x + home.left };
      if (from) flown.current = { card: from, to: { x: x + home.left, y: y + home.top }, pile, cut: null, at: now };
      if (still()) return;
      bits.current?.add([...rip({ x, y, wide: home.width * 1.04, after: lands, reaches }), ...burst(wool, { x, y, n: 40, speed: 900, colours: ['#f3e8cc', '#dcb25c', '#e8655f', '#7fb4c9'], after: lands, size: 1.1, lives: 700 })]);
      jolts(all, 0, 1, 12, lands);
      return;
    }
    if (!falls.length) return;
    const burn = does === 'burn', spell = top.kind === 'spell' && top.card ? card(top.card) : undefined, lit = burn && isLightning(spell), ends = !!dead, hard = burn || does === 'kill' || does === 'counter' || takes.length > 0;
    // One that burns one and sends another home (Jeskai Revelation): who goes home is not burnt.
    const lies = new Set((['you', 'foe'] as const).flatMap((who) => [...board[who].graveyard, ...board[who].exile])), sent = (t: string) => burn && (board.you.hand.includes(t) || (step.by === 'you' && !stand.has(t) && !lies.has(t) && board.foe.hand_size > was.theirs));
    // Who is only exiled is not cut either: it goes in one piece (`goesAway`).
    const hit = falls.filter(({ t }) => !sent(t)), breaks = burn || hit.some(({ t }) => !left.has(t)), first = hit[0] ?? falls[0], quick = hard ? lands : waits; // what helps, and what goes home, needs no blow
    if (from && hard && !lit /* the card stays, the lightning comes out of it */) flown.current = { card: from, to: { x: first.x + home.left, y: first.y + home.top }, pile, cut: does === 'counter' ? was.cards.get(first.t) ?? null : null, at: now + waits };
    if (hard) say('swing', { after: Math.max(0, wind - 20) / 1000 });
    if (breaks || still() || !left.has(first.t)) say(lit ? 'bolt' : burn ? 'burn' : does === 'grow' ? 'grow' : does === 'back' || !breaks ? 'pull' : does === 'kill' || takes.length ? 'slay' : 'snip', { pan: pan(first.x), after: Math.max(0, quick - (lit ? BOLT.finds : does === 'counter' ? 80 : 0)) / 1000, gain: lit ? 0 : burn ? Math.min(3, much * 0.6 - 1.5) : 0 });
    there.current = { at: now + (hard ? felt : waits + 60), from: null };
    if (ends) say('breaks', { after: felt / 1000, pan: pan(first.x) });
    const marks = falls.filter(({ t }) => burn || !left.has(t)).map(({ t, x, y, w, h, life }) => ({ w, h, life, mark: sent(t) ? 'pull' as const : mark!, x, y, dx: comes && burn ? comes.x - x : 0, dy: comes && burn ? comes.y - y : 0, n: burn && card(t) && !sent(t) ? Number(n) || null : null, size: burn && !sent(t) ? 1 + Math.min(0.5, much * 0.08) : 1.1, late: sent(t) ? 0 : quick, flew: comes && burn ? lands - wind : 0 }));
    draw(marks);
    if (still()) return;
    // The thread it draws across the cloth, in its own colours: one sees who did it.
    if (comes && !burn) bits.current?.add(falls.map((one, i) => { let own: Bit | null = null; const lasts = Math.max(140, quick - waits), leaves = () => { const at = (waits && box(top.card!)) || comes; return sewn(at.x, at.y, { dx: one.x - at.x, dy: one.y - at.y, high: 40 + i * 22 }, lasts, coloursOf(el(`thing:${top.card}`)?.querySelector<HTMLCanvasElement>('.ty-on'))[0] ?? '#dcb25c', 6); }; return { after: waits, lives: lasts + 160, draw: (c, t, left) => (own ??= leaves()).draw(c, t, left) }; }));
    const flash = lit ? was.places.get(top.id) : undefined;
    if (flash) bits.current?.add(bolt({ from: springs({ x: flash.x, y: flash.y - flash.h * 0.2 /* out of its painting */ }, first, top.by, home), to: hit, lands, much, last: ends, veiled: ends, glow: glowOf(spell), ink: INK }));
    else if (burn) for (const one of marks) if (one.mark !== 'pull') burns(one, one.h * (0.94 + Math.min(0.3, much * 0.04)), one.w * 0.42, one.life && home.width < 700 ? 330 : undefined /* there it stands before the number */);
    for (const { t, x, y } of hit) {
      const struck = el(`thing:${t}`), body = struck?.querySelector<HTMLElement>('.ty-lift, .ty-pole'), at = comes ?? was.places.get(top.id), blown = at && Math.hypot(x - at.x, y - at.y) > 90 ? { dx: x - at.x, dy: y - at.y } : { dx: 0.2, dy: 1 };
      if (does === 'grow') {
        body?.animate([{ transform: 'none' }, { transform: 'scale(1.16)', offset: 0.35 }, { transform: 'none' }], { duration: 420, easing: 'ease-out', composite: 'add' });
        bits.current?.add(burst(wool, { x, y: y + 40, dx: 0, dy: -1, n: 12, speed: 360, colours: ['#a3c277', '#dcb25c', '#e4ecc0'], falls: 200, wide: 0.5 }));
        continue;
      }
      if (hard) {
        flares(body, lands, felt, 1.9);
        if (flash) shakes(body, lands);
        else gives(body, blown.dx, blown.dy, burn ? much : 3, { after: felt, grow: Number(struck?.style.getPropertyValue('--k')) || 1 });
        if (breaks && (much >= 3 || ends || does === 'kill')) jolts(all, blown.dx, blown.dy, ends ? 12 : burn ? much : 3, felt);
      }
      bits.current?.add(burst(wool, { x, y, ...(hard && blown), n: burn ? 6 + much * 3 : 14, speed: 300 + much * 50, colours: lit ? [glowOf(spell), '#f3e8cc'] : burn ? ['#e8655f', '#f0c35c', '#f3e8cc'] : ['#f3e8cc', '#dcb25c', breaks ? '#b0232f' : '#fff6dc'], after: hard ? felt - 15 : waits + 60 }));
    }
    // One step, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step?.n]);
  useEffect(() => {
    const stack = step?.board.stack ?? [], ids = [...stands.map((s) => s.id), ...stack.map((i) => i.id)];
    before.current = { stack, lives: { you: step?.board.you.life ?? 0, foe: step?.board.foe.life ?? 0 }, hand: step?.board.you.hand ?? [], theirs: step?.board.foe.hand_size ?? 0, places: new Map(ids.flatMap((id) => { const at = box(id); return at ? [[id, at] as const] : []; })), cards: new Map(stack.flatMap(({ id }) => { const lies = el(`thing:${id}`); return lies ? [[id, lies] as const] : []; })), bodies: new Map(stands.flatMap(({ id }) => { const body = el(`thing:${id}`); return body ? [[id, body] as const] : []; })), board: step?.board ?? board };
    stands0.current = stands.map((s) => s.id);
  });

  // The frame has just laid a copy of all that is gone. The card of the spell flies, and what it cuts falls apart; whoever has died
  // comes off the cloth, thread by thread, and whoever goes home leaves it, once that is there.
  useEffect(() => {
    const home = own.current?.getBoundingClientRect(), flies = flown.current, now = performance.now(), { at, from } = there.current, waits = Math.max(0, at - now);
    flown.current = null;
    if (!home) return;
    if (flies && !still() && flies.card.closest('.t-moving')) flings(flies.card, flies.to, flies.pile, now - flies.at);
    if (flies?.cut?.closest('.t-moving') && !still()) cuts(flies.cut, SPELL.lands - (now - flies.at));
    // What they take out of your hand goes to whoever takes it: one sees what is gone, and whom to kill for it.
    if (step?.by === 'foe' && !lookingBack && !still() && taken.current) {
      const by = el(`thing:${step.source ?? table.steps[step.n - 1]?.source}`), breast = by?.querySelector<HTMLElement>('.ty-lift');
      const cards = [...document.querySelectorAll<HTMLElement>('.t-moving > [data-gone=moves]')].filter((rest) => rest.querySelector('.ty-face') && !rest.dataset.flung);
      if (by && cards.length) {
        for (const rest of cards) pulls(rest, by.getBoundingClientRect());
        say('pull', { pan: 0 });
        breast?.animate([{ transform: 'none' }, { transform: 'scale(1.12, .94)', offset: 0.35 }, { transform: 'none' }], { duration: 260, delay: PULL.over - 60, easing: 'ease-out', composite: 'add' });
      }
    }
    // Whoever is sent back to their hand is seen to go into it. (Into yours, the frame brings the card.)
    const back = [...document.querySelectorAll<HTMLElement>('.t-moving > :is(.ty-fig, .ty-shield):is([data-gone=leaves], [data-gone=moves])')].filter((rest) => !rest.dataset.flung), cards = [...document.querySelectorAll<HTMLElement>('.ty-backs > .ty-foeback')];
    if (back.length && back.length <= homeward.current && !lookingBack && !still()) back.forEach((rest, i) => {
      rest.dataset.flung = '';
      goesHome(rest, cards[cards.length - back.length + i], waits + i * 80);
    });
    outs.current.filter(({ body }) => body.closest('.t-moving') && !body.dataset.flung).forEach(({ body, id, by }, i) => {
      const who = board.you.exile.includes(id) ? 'you' : board.foe.exile.includes(id) ? 'foe' : null, holder = by ? el(`thing:${by}`) : null, place = holder ?? (who && el(`zone:${who}.exile`)), after = waits + i * 80;
      body.dataset.unravels = '';
      say('pull', { after: after / 1000, gain: i ? -6 : 0 });
      if (still()) return;
      const r = body.getBoundingClientRect(), x = r.left + r.width / 2 - home.left, y = r.top + r.height / 2 - home.top;
      const to = goesAway(body, place, after);
      if (to) bits.current?.add([{ ...sewn(x, y, { dx: to.left + to.width / 2 - home.left - x, dy: to.top + to.height / 2 - home.top - y, high: 0 }, AWAY.over - 140, '#f3e8cc', 5), after: after + 40 }]);
      takesIn(holder?.querySelector<HTMLElement>('.ty-lift') ?? place, after, !holder && !!who && board[who].exile.length === 1);
    });
    if (waits) for (const gone of document.querySelectorAll<HTMLElement>('.t-moving > .ty-fig:is([data-gone=leaves], [data-gone=moves]):not([data-flung])')) for (const a of gone.getAnimations()) a.effect?.updateTiming({ delay: waits });
    let nth = 0;
    for (const gone of document.querySelectorAll<HTMLElement>('.t-moving > .ty-fig[data-gone=dies]:not([data-unravels], [data-fell])')) {
      gone.dataset.unravels = '';
      const on = gone.querySelector<HTMLCanvasElement>('.ty-on'), r = on?.getBoundingClientRect();
      if (!on?.width || !r?.width) continue;
      const mid = r.left + r.width / 2, after = waits + (from === null || !waits ? nth * 90 : Math.abs(mid - from) * 0.22), k = r.width / on.offsetWidth || 1;
      if (waits) flares(gone.querySelector<HTMLElement>('.ty-lift'), after - (SPELL.felt - SPELL.lands), after, 1.9);
      if (after) setTimeout(() => (gone.dataset.unravels = 'on'), after);
      else gone.dataset.unravels = 'on';
      if (nth++ < 3) say('unravel', { after: after / 1000, gain: 'lies' in gone.dataset ? -7 : 0, pan: (mid / window.innerWidth) * 1.2 - 0.6 });
      if (gone.dataset.land) runsHome(gone, el(`thing:${gone.dataset.land}`), after, bits.current, own.current!.parentElement!, card(gone.dataset.land));
      bits.current?.add(unravel(on, { x: r.left - home.left, y: r.top - home.top, w: r.width, h: r.height, torn: 'doom' in gone.dataset ? 0.42 : 1, after, k }));
    }
  }, [board]);

  return (
    <div ref={own} className="ty-blows" aria-hidden>
      <canvas ref={sheet} className="ty-bits" />
      {drawn.map((d) => (
        <span key={d.key} className="ty-blow" data-mark={d.mark} data-flies={FLIES.includes(d.mark) && d.flew && (d.dx || d.dy) ? '' : undefined}
          style={{ left: d.x, top: d.y, '--dx': `${d.dx}px`, '--dy': `${d.dy}px`, '--late': `${d.late}ms`, '--flew': `${d.flew}ms`, '--size': d.size, '--turn': `${Math.atan2(-d.dy, -d.dx)}rad` } as CSSProperties}>
          <i className="ty-flash" />
          <svg viewBox="-100 -100 200 200">{MARKS[d.mark]}</svg>
          {d.n !== null && <b>{d.n}</b>}
        </span>
      ))}
    </div>
  );
}
