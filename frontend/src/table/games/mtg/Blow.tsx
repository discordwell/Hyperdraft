/** The blows of a fight and what a spell does as it happens, each drawn in thread over what it falls on. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import { atRest } from '../../kit/Over';
import type { Item, MagicBoard } from '../../magic';
import { AWAY, exiledOf, goesAway, takesIn } from '../../magic/away';
import { Bits, burst, wool, type Bit } from '../../magic/bits';
import { BOLT, bolt, glowOf, isLightning, shakes } from '../../magic/bolt';
import { clockOf, isLast, useFallen } from '../../magic/clock';
import { flares, gives, jolts, onTime, stepsBack } from '../../magic/felt';
import { climbs } from '../../magic/rises';
import type { Hit } from '../../magic/strikes';
import { hardOf, hush, rowOf, stands as lasts, took, weightOf } from '../../magic/struck';
import { doesOf, motion, strikeOf, type Mark } from './blows';
import { INK } from './cloth/dye';
import { useClimbs, useComings } from './comings';
import { blaze, rip } from './fire';
import { heartOf, sizeOf } from './cut';
import { flash, gash } from './gash';
import { CLOTH, PULL, cuts, goesHome, pulls, sewn, spends, stepsUp, throws } from './flights';
import { runsHome, useReturns } from './returns';
import { coloursOf, unravel } from './threads';

export type { Hit };
type Shown = 'scissors' | 'pull' | 'grow';
interface Drawn {
  key: number;
  /** What a spell sews there; a blow opens the cloth (`gash`). */
  mark: Shown | null;
  /** Where it falls and where it comes from, in pixels of the board. */
  x: number;
  y: number;
  dx: number;
  dy: number;
  n: number | null;
  /** How large it is drawn. */
  size: number;
  /** Whom it falls on has run so far to meet it, and goes home with the number. */
  met?: { x: number; y: number };
  /** Its number stands so far over the place, out of the flames. */
  up?: number;
  /** ms until it has landed, and how long it has flown. */
  late: number;
  flew: number;
  /** From when on that is counted. */
  at: number;
}

const LASTS = 700; // ms a mark stays once it has landed
const FALLS = 130; // ms from the blow until who died of it comes undone (`.ty-fig[data-fell]`)
/** Whoever stands far off sends it on a thread of its own wool. */
const FLIES: readonly Mark[] = ['arrow', 'bolt', 'wave', 'stone', 'web', 'drain', 'ring', 'frost', 'sting', 'thorn'];

const thread = (d: string, colour: string, width = 7, delay = 0) => (
  <g key={d}><path className="ty-draw" pathLength={1} d={d} stroke={INK} strokeWidth={width + 5} style={{ animationDelay: `${delay}ms` }} /><path className="ty-draw" pathLength={1} d={d} stroke={colour} strokeWidth={width} style={{ animationDelay: `${delay}ms` }} /></g>
);
const patch = (d: string, colour: string, width = 3) => <path key={d} className="ty-patch" d={d} fill={colour} stroke={INK} strokeWidth={width} strokeLinejoin="round" />;

/** Drawn round 0, 0 in a square of 200. */
const MARKS: Record<Shown, JSX.Element> = {
  scissors: <>{patch('M-10 -8L74 -58 80 -44 6 8ZM-10 8L74 58 80 44 6 -8Z', '#e9ecdf')}{thread('M-34 -34A18 18 0 1 1 -34.100 -34M-34 34A18 18 0 1 0 -34.100 34', '#b0232f', 7)}</>,
  pull: <>{thread('M0 80C-40 50 40 30 0 0S-40 -50 0 -86', '#9cc3d6', 7)}{patch('M-22 -58L0 -94 22 -58Z', '#9cc3d6')}</>,
  grow: <>{thread('M-40 60C-40 10 -20 0 -24 -50M0 70V-70M40 60C40 10 20 0 24 -50', '#a3c277', 8)}{patch('M-18 -52L0 -88 18 -52ZM-40 -34L-24 -62 -8 -34ZM8 -34L24 -62 40 -34Z', '#dcb25c', 2.5)}</>,
};

const SPELLS: Record<string, Shown | Mark> = { burn: 'fire', kill: 'slash', counter: 'scissors', back: 'pull', grow: 'grow' };
const sews = (mark: Shown | Mark): Shown | null => (mark === 'scissors' || mark === 'pull' || mark === 'grow' ? mark : null);
const WOOL = { you: ['#f3e8cc', '#e8655f', '#dcb25c', '#8fae7a'], foe: ['#6a4a74', '#c04a5e', '#dcb25c', '#8f7a9c'] };

export function Blow({ stands }: { stands: { id: string; spot: { x: number; y: number } }[] }) {
  const { table, el, card, board } = usePlay<MagicBoard>();
  const { beat, beats, beatMs, step, coming, lookingBack } = table, own = useRef<HTMLDivElement>(null), sheet = useRef<HTMLCanvasElement>(null), [drawn, setDrawn] = useState<Drawn[]>([]), count = useRef(0);
  const before = useRef<{ hand: string[]; theirs: number; bodies: Map<string, HTMLElement>; places: Map<string, { r: DOMRect; k: number }>; board: MagicBoard } | null>(null);
  const bits = useRef<Bits | null>(null), there = useRef({ at: 0, from: null as number | null }); // when the last spell is where it goes; one that sweeps the cloth goes over it from there
  const taken = useRef(false), homeward = useRef(0); // out of your hand, and into theirs, in this step
  const outs = useRef<{ body: HTMLElement; id: string; by: string | null }[]>([]), cut = useRef<HTMLElement | null>(null), spent = useRef<HTMLElement | null>(null), lost = useRef<{ id: string; on: HTMLCanvasElement; r: DOMRect; k: number }[]>([]);
  useEffect(() => {
    bits.current = sheet.current && new Bits(sheet.current);
  }, []);
  useComings(own, bits);
  useClimbs(own, bits);
  useReturns();

  // Where whoever that is can be struck: a creature in its breast, wherever that is in its picture, everybody else a little above the middle. `deep`: from there to its edge.
  const box = (id: string) => {
    const home = own.current?.parentElement?.getBoundingClientRect(), thing = el(`thing:${id}`), r = thing && atRest(thing, () => thing.getBoundingClientRect()); // whoever blocks may still be on its way into its lane
    if (!home || !r?.width) return null;
    const c = thing!.classList.contains('ty-fig') ? card(id) : undefined, heart = c ? heartOf(c) : { x: 0.5, y: 0.42, deep: 0 }, k = c ? r.height / sizeOf(c).h : 0;
    return { x: r.left + r.width * heart.x - home.left, y: r.top + r.height * heart.y - (thing!.dataset.air === undefined ? 0 : home.width < 700 ? 14 : 28) * k - home.top, w: r.width, h: r.height, deep: heart.deep * k };
  };
  /** Where the number of what a life lost stands: on the far corner of its own banner, away from whoever strikes it (over theirs, under yours). Beside the banner it stood on the creature of the next lane,
   *  as if that one had been hit (a filmer, 2026-12-29). */
  const corner = (b: { x: number; y: number; w: number; h: number }, mine: boolean) => {
    const cloth = b.h * ((own.current?.clientWidth ?? 0) > 700 ? 0.4 : 0.86);
    return { x: b.x + b.w * 0.24, y: b.y - b.h * 0.42 + cloth * (mine ? 1 : 0.04) };
  };
  const burns = (d: Omit<Drawn, 'key' | 'at'>, high: number, wide?: number, lives?: number) => bits.current?.add(blaze({ x: d.x, y: d.y + high * 0.54, size: high / 104, wide, lives, lands: d.late, from: d.flew && (d.dx || d.dy) ? { x: d.x + d.dx, y: d.y + d.dy } : undefined, flew: d.flew }));
  const draw = (some: Omit<Drawn, 'key' | 'at'>[]) => {
    if (!some.length) return;
    // They are put there when they are due: with a delay of the page's own they were seen up to a tenth of a second before the body they stand on had been hit.
    const first = Math.max(0, Math.min(...some.map((d) => d.late)) - 40);
    setTimeout(() => {
      const fresh = some.map((d) => ({ ...d, late: d.late - first, key: ++count.current, at: performance.now() }));
      setDrawn((now) => [...now, ...fresh]);
      setTimeout(() => setDrawn((now) => now.filter((d) => !fresh.includes(d))), LASTS + Math.max(...fresh.map((d) => d.late)));
    }, first);
    bits.current?.add(some.map(({ x, y, met, size, late }) => flash(x + (met?.x ?? 0), y + (met?.y ?? 0), 110 * size * ((own.current?.clientHeight ?? 900) < 500 ? 0.45 : 1), late)));
  };

  useLayoutEffect(() => {
    if (beat?.kind !== 'blow') return;
    const hits = beat.blows as Hit[], clock = clockOf(beatMs, beat), last = isLast(beat), { wind, lands, felt, over } = clock, moved = new Set<string>(), dying = new Set(board.combat?.result?.dies ?? []), out: Omit<Drawn, 'key' | 'at'>[] = [];
    const wide = own.current?.clientWidth || 1, table = own.current?.parentElement;
    // Several may strike a life at once: the hardest of them is the blow, and the others lie round it.
    own.current?.querySelectorAll('.mx-took').forEach((was) => was.remove());
    const onLives = hits.filter(([, to]) => !card(to)).sort((a, b) => b[2] - a[2]), hardest = onLives[0];
    say('swing', { after: Math.max(0, wind - 20) / 1000 });
    if (last) say('brink');
    // Whoever is struck comes forward, stands there for as long as one blow follows another, and goes home then.
    const banner = hardest && !still() ? el(`thing:${hardest[1]}`) : null, all = onLives.reduce((sum, [, to, n]) => sum + (to === hardest[1] ? n : 0), 0), left = hardest && beat.set?.[`${hardest[1] === board.you.id ? 'you' : 'foe'}.life`], had = (typeof left === 'number' ? left : 20) + all, hard = hardOf(all, had), row = hardest ? rowOf(coming?.beats ?? [], beats.length - 1, hardest[1]) : { nth: 0, of: 1 };
    // It stands on the free half of the lane it is struck from, and on nobody who fights there: it lay on the one that struck and on the blocker beside it (a filmer, 2026-12-29).
    const besides = (wide: number): number => {
      const rect = (id: string) => { const it = el(`thing:${id}`); return it ? [atRest(it, () => it.getBoundingClientRect())] : []; }, mid = (r: DOMRect) => r.left + r.width / 2;
      const from = (coming?.beats ?? []).slice(beats.length - 1 - row.nth, beats.length - 1 - row.nth + row.of).flatMap((b) => ((b as { blows?: Hit[] }).blows ?? hits).filter(([, to]) => to === hardest?.[1]).flatMap(([id]) => rect(id))).map(mid);
      const taken = (board.combat?.lanes ?? []).filter((lane) => lane.blockers.length).flatMap((lane) => [lane.attacker, ...lane.blockers]).flatMap(rect), mean = from.reduce((sum, x) => sum + x, 0) / from.length;
      const lies = (x: number) => taken.reduce((sum, r) => sum + Math.max(0, Math.min(r.right, x + wide / 2) - Math.max(r.left, x - wide / 2)), 0) * 3 + Math.abs(x - mean);
      return [mean, ...from, ...taken.flatMap((r) => [r.left - wide / 2, r.right + wide / 2])].reduce((best, x) => (lies(x) < lies(best) ? x : best));
    };
    if (banner && table) stepsUp(banner, table.getBoundingClientRect(), hardest[1] === board.you.id, last ? beatMs + 420 : row.nth === row.of - 1 ? felt + lasts(all) : beatMs + 1200, [...table.querySelectorAll<HTMLElement>('.ty-plate')].filter((plate) => !hits.some(([from]) => from === plate.dataset.of)), last ? wind : Math.min(170, wind), last, last ? undefined : besides);
    // Two who fight run into each other until one lies on the other: whoever strikes first most of the way, whoever it strikes and who strikes back to meet it. How far each comes, from where it stands.
    const runs = (id: string): { x: number; y: number } | null => {
      const at = hits.findIndex(([from]) => from === id), to = hits[at]?.[1], a = box(id), b = to && card(to) ? box(to) : null;
      if (!a || !b) return null;
      const back = hits.findIndex(([from]) => from === to), far = Math.hypot(b.x - a.x, b.y - a.y) || 1, part = back < 0 || hits[back][1] !== id ? 1 : at < back ? 0.62 : 0.38;
      const by = (Math.max(a.h * 0.14, far - (a.deep + b.deep) * 1.05) * part) / far;
      return { x: (b.x - a.x) * by, y: (b.y - a.y) * by };
    };
    for (const hit of hits) {
      const [from, to, n] = hit, a = box(from), b = box(to), ends = last && hit === hardest, beside = card(to) ? 0 : onLives.indexOf(hit), { way, mark } = strikeOf(card(from)), whom = card(to), dies = dying.has(to);
      if (!b) continue;
      const x = whom ? b.x : b.x + b.w * 0.29 /* beside the number, which one reads while it falls */, y = b.y - (banner && !whom && wide > 700 ? b.h * 0.2 : 0) /* the middle of its cloth, which hangs high on the pole there */;
      const pan = (b.x / wide) * 1.2 - 0.6, dx = a ? x - a.x : 0, dy = a ? y - a.y : 1, far = Math.hypot(dx, dy) || 1, struck = el(`thing:${to}`);
      const rises = row.of > 1 ? (row.nth / (row.of - 1)) * 4 - 3 : 0; // blow after blow on one life, and the last of them is the loudest
      if (whom) say(dies ? (n >= 5 ? 'slam' : n >= 3 ? 'hit' : 'graze') : n <= 1 ? 'graze' : 'blocked', { after: lands / 1000, pan, gain: Math.min(0, n * 0.6 - 2.5) - (hits.some(([, other, more]) => card(other) && more > n) ? 5 : 0) }); // of two who strike each other the harder blow is heard
      else if (!beside && to === board.you.id) say(hard, { after: lands / 1000, pan, pitch: climbs(row.nth, row.of), gain: last ? -3 : rises + (hard === 'nick' ? n - 2 : hard === 'hurt' ? n * 0.6 - 2.4 : 0) });
      else if (!beside && !last) say({ nick: 'graze', hurt: 'hit', maim: 'slam' }[hard], { after: lands / 1000, pan, pitch: climbs(row.nth, row.of), gain: Math.min(2, n * 0.4 - 1.5) + rises });
      if (dies) say('tear', { after: (felt + 30) / 1000, pan, gain: Math.min(0, n * 1.5 - 7) });
      if (ends) { say('slam', { after: lands / 1000, pan, gain: 2 }); say('breaks', { after: felt / 1000, pan }); } // the last blow is one
      const cloth = whom ? coloursOf(struck?.querySelector<HTMLCanvasElement>('.ty-on')) : WOOL[to === board.you.id ? 'you' : 'foe'], size = whom ? Math.min(1.3, 0.42 + n * 0.1) * Math.min(1.2, b.w / 190) : Math.min(((ends ? 1.7 : Math.min(1.5, 0.42 + weightOf(all, had) * 0.11)) * b.w) / 250, (b.h * (wide > 700 ? CLOTH : 0.9)) / 80 /* it is a hole in the banner, and no larger */) * (row.of > 1 && !ends ? 0.75 : 1);
      const met = (whom && !still() && runs(to)) || { x: 0, y: 0 }; // there it is struck
      if (whom) out.push({ mark: null, x, y, dx: -dx, dy: -dy, n, size: Math.min(1.5, 0.78 + n * 0.09), late: lands, flew: 0, met });
      if (!beside && !still()) { // several at one life are one blow to it: the hardest leaves its mark
        if (mark === 'fire') burns({ mark: null, x: x + met.x, y: y + met.y, dx: -dx, dy: -dy, n: null, size, late: lands, flew: lands - wind }, 104 * (ends ? Math.min(0.75, size) : size), undefined, ends ? 240 : undefined /* one sees the banner tear */);
        else if (way === 'stand' && !whom && a && FLIES.includes(mark)) bits.current?.add([{ ...sewn(a.x, a.y, { dx, dy, high: 26 }, lands - wind, coloursOf(el(`thing:${from}`)?.querySelector<HTMLCanvasElement>('.ty-on'))[1], 4 + size * 2.5), after: wind }]);
        if (!ends) bits.current?.add(gash({ on: struck?.querySelector('.ty-lift, .ty-pole'), x, y, dx, dy, size, mark, wool: cloth, after: lands })); // the last one tears the banner itself
      }
      if (!whom && !beside) hush(el(`stat:${to === board.you.id ? 'you' : 'foe'}.life`));
      if (!whom && !beside) took(own.current, corner(b, to === board.you.id), Math.min(b.w * 0.34, 66) * (row.of > 1 && !last ? 0.8 : 1), all, felt);
      if (still()) continue;
      const body = el(`thing:${from}`), grow = Number(body?.style.getPropertyValue('--k')) || 1;
      if (a && body && !moved.has(from)) {
        moved.add(from);
        const run = runs(from), near = Math.max(0.25, 1 - (a.h * 0.3 + b.w * 0.2) / far);
        const goes = run ? motion(way === 'stand' ? 'lunge' : way, run.x, run.y, clock, a.h * 0.2) : motion(way, dx * near, dy * near, clock), time = { duration: over, composite: 'add' as const };
        body.querySelector<HTMLElement>('.ty-lift')?.animate(goes.map((k) => ({ ...k, transform: String(k.transform).replace(/([-\d.]+)px/g, (_, px: string) => `${Number(px) / grow}px`) })), time);
        if (!whom) table?.querySelector<HTMLElement>(`.ty-plate[data-of="${CSS.escape(from)}"]`)?.animate([{ opacity: 1 }, { opacity: 0, offset: lands / over * 0.8 }, { opacity: 0, offset: felt / over }, { opacity: 1 }], { duration: over }); // it lay on the number it changes
        table?.querySelector<HTMLElement>(`.ty-plate[data-of="${CSS.escape(from)}"]`)?.animate(goes.map((k) => ({ ...k, transform: String(k.transform).replace(/ rotate.*/, '') })), time);
        body.setAttribute('data-strikes', '');
        setTimeout(() => body.removeAttribute('data-strikes'), last ? beatMs : over);
      }
      const gave = whom ? struck?.querySelector<HTMLElement>('.ty-lift') : struck /* cloth and number: the cloth alone jerked away from under it */, k = whom ? Number(struck?.style.getPropertyValue('--k')) || 1 : 1;
      flares(gave, lands, felt, 1.5 + Math.min(1, n * 0.12));
      gives(gave, whom || banner ? dx : dx * 0.2 /* it hangs at the edge of the window, and was pushed out of it */, dy, n * (whom ? 1 : 1.3), { after: felt, grow: k, turn: whom || row.of < 2 ? 1 : 0.4 /* blow after blow it stays upright, and its number is read between them */ });
      // Out of a banner the ends fly away from its number: they lay on it at every blow.
      const flies = whom ? { x: b.x + met.x, y: b.y + met.y, dx, dy } : ends ? { x: b.x, y: b.y } : { x, y, dx: 1, dy: -0.55, wide: 0.6 };
      bits.current?.add(burst(wool, { ...flies, n: ends ? 64 : beside ? 6 : Math.min(34, 4 + n * (whom ? 2.6 : 3.4) + (dies ? 10 : 0)) * (whom || row.of < 2 ? 1 : 0.6), speed: ends ? 1150 : 280 + Math.min(620, n * 80), colours: cloth, after: felt - 15, size: (whom ? 0.8 : 1) + Math.min(0.5, n * 0.06) }));
    }
    if (still() || !table) return draw(out);
    if (last && hardest) {
      const strikes = new Set(hits.map(([from]) => from));
      stepsBack([...table.querySelectorAll<HTMLElement>('.ty-plate, .ty-buttons, .ty-fan, .ty-turn')].filter((e) => !strikes.has(e.dataset.of ?? '')), table.querySelector<HTMLElement>('.ty-veil'), wind, beatMs);
    }
    // What a whole row of them has taken is heard with the last: four small blows took six of thirteen, and it was four ticks (a filmer, 2026-12-29).
    if (hardest && !last && row.of > 1 && row.nth === row.of - 1) {
      const sum = (coming?.beats ?? []).slice(beats.length - row.of, beats.length).reduce((n, b) => n + ((b as { blows?: Hit[] }).blows ?? []).reduce((m, [, to, one]) => m + (to === hardest[1] ? one : 0), 0), 0), whole = hardOf(sum, had - all + sum);
      if (whole !== 'nick' && whole !== hard) say(hardest[1] === board.you.id ? whole : whole === 'maim' ? 'slam' : 'hit', { after: (lands + 70) / 1000, gain: -1 });
    }
    const first = hardest ?? hits[0], a = box(first[0]), b = box(first[1]), most = last ? 14 : Math.max(...hits.map(([, to, n]) => (card(to) ? n * 0.55 + (dying.has(to) ? 2 : 0) : n)));
    if (a && b && most >= 1.5) jolts(table.querySelectorAll<HTMLElement>('.ty-woven, .ty-plates'), b.x - a.x, b.y - a.y, most, felt);
    const mine = hits.filter(([, to]) => to === board.you.id).reduce((sum, [, , n]) => sum + n, 0);
    if (mine) table.querySelector('.ty-ache')?.animate([{ opacity: 0 }, { opacity: Math.min(0.95, 0.35 + mine * 0.08), offset: 0.12 }, { opacity: 0 }], { duration: 620, delay: lands, easing: 'ease-out' });
    draw(out);
    onTime(table);
    // One beat, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);

  // What is drawn by the page itself goes by the same clock.
  useLayoutEffect(() => {
    for (const { key, at } of drawn) for (const a of own.current?.querySelector(`[data-key="${key}"]`)?.getAnimations?.({ subtree: true }) ?? []) if (a.startTime === null) a.startTime = at;
  }, [drawn]);

  // Whoever dies of a blow comes undone there and then, and the next one strikes after it (somebody who came from Hearthstone, 2026-12-29: two dead stood
  // there with a skull for a second and a half while others flew over them).
  const fallen = useFallen(), lay = useRef(fallen);
  useLayoutEffect(() => {
    const fresh = [...fallen].filter((id) => !lay.current.has(id)), home = own.current?.getBoundingClientRect();
    lay.current = fallen;
    if (still() || !home || lookingBack) return;
    fresh.forEach((id, nth) => {
      const thing = el(`thing:${id}`), on = thing?.querySelector<HTMLCanvasElement>('.ty-on'), lift = thing?.querySelector<HTMLElement>('.ty-lift'), r = lift && on && atRest(lift, () => on.getBoundingClientRect()) /* where it falls back to, and not where the two met */, after = FALLS + nth * 60;
      if (!on?.width || !r?.width) return;
      say('unravel', { after: after / 1000, gain: Math.min(-1, -9 + ((card(id)?.power ?? 0) + (card(id)?.toughness ?? 0)) * 0.8), pan: ((r.left + r.width / 2) / window.innerWidth) * 1.2 - 0.6 });
      bits.current?.add(unravel(on, { x: r.left - home.left, y: r.top - home.top, w: r.width, h: r.height, torn: 1, after, k: r.width / on.offsetWidth || 1 }));
    });
    // Those who have fallen, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fallen]);

  // A spell or an ability happens: a beat on the board as it was. Its card goes at whom it is aimed at, lightning comes out of it, a thread runs there from whoever does it; the end of the
  // beat is when it touches, and with that the board changes: number, plate, wound and death are one with the blow, and until then everybody is whole.
  useLayoutEffect(() => {
    const table = own.current?.parentElement, home = own.current?.getBoundingClientRect(), item = beat?.kind === 'falls' ? beat.item as Item : null, then = coming?.board;
    if (!item || !then || !table || !home) return;
    const struck = beat!.strikes as string[], spell = item.kind === 'spell' && item.card ? card(item.card) : undefined, { does, n } = doesOf(item, item.card ? card(item.card) : undefined), much = Number(n) || 2;
    const lands = still() ? 0 : beatMs, wind = Math.min(150, lands * 0.35), now = performance.now(), sides = ['you', 'foe'] as const;
    // Whoever falls by it is struck in the middle, and it waits until the banner is there.
    const dead = sides.find((who) => then[who].life <= 0 && board[who].life > 0), banner = dead && struck.includes(board[dead].id) ? el(`thing:${board[dead].id}`) : null;
    if (banner && !still()) {
      stepsUp(banner, home, dead === 'you', lands + 900, table.querySelectorAll<HTMLElement>('.ty-plate'), lands * 0.55);
      stepsBack(table.querySelectorAll<HTMLElement>('.ty-plate, .ty-buttons, .ty-fan, .ty-turn'), table.querySelector<HTMLElement>('.ty-veil'), lands * 0.55, lands + 420);
    }
    // Any other life that is struck comes forward too, less large, and goes home when that has been seen.
    const bled = sides.find((who) => then[who].life < board[who].life && struck.includes(board[who].id)), loses = bled ? board[bled].life - then[bled].life : 0, flag = banner ?? (bled && !still() ? el(`thing:${board[bled].id}`) : null);
    if (flag && !banner) stepsUp(flag, home, bled === 'you', lands + lasts(loses), table.querySelectorAll<HTMLElement>('.ty-plate'), Math.min(200, lands * 0.6), false);
    // A card that hangs where the banner comes to steps aside of it, and of the number that flies up there.
    const cloth = flag?.getBoundingClientRect(), hangs = cloth && el(`thing:${item.id}`), at0 = hangs ? atRest(hangs, () => hangs.getBoundingClientRect()) : null; // it may be on its way yet
    if (hangs && cloth && at0?.width && typeof hangs.animate === 'function' && at0.left < cloth.right + cloth.width * 0.6 && at0.right > cloth.left && at0.bottom > cloth.top && at0.top < cloth.top + cloth.height * 0.6) {
      const right = at0.left + at0.width / 2 > cloth.left + cloth.width / 2;
      const by = right ? cloth.right + cloth.width * 0.62 - at0.left : cloth.left - at0.right - 10;
// By the shortest way from where it was let go: it went to where a spell hangs first, and from there on, and was beyond the edge for a tenth of a second (a filmer on a phone, 2026-12-29).
      const seen = hangs.getBoundingClientRect(), goes = Math.max(home.left + 4 - at0.left, Math.min(home.right - 4 - at0.right, by));
      for (const a of hangs.getAnimations()) if (Number.isFinite(Number(a.effect?.getComputedTiming().endTime ?? 0))) a.finish();
      const time = { duration: Math.min(240, lands * 0.55), easing: 'cubic-bezier(.3,.8,.3,1)', fill: 'forwards' as const };
      hangs.animate([{ translate: `${seen.left + seen.width / 2 - at0.left - at0.width / 2}px ${seen.top + seen.height / 2 - at0.top - at0.height / 2}px` }, { translate: `${goes}px 0` }], time);
      hangs.animate([{ transform: `scale(${seen.width / at0.width || 1})` }, { transform: 'scale(1)' }], { ...time, composite: 'add' });
    }
    const pan = (x: number) => (x / (home.width || 1)) * 1.2 - 0.6, all = table.querySelectorAll<HTMLElement>('.ty-woven, .ty-plates'), stands = (b: MagicBoard, t: string) => sides.some((who) => b[who].creatures.includes(t) || b[who].others.includes(t));
    const fell = item.targets.length ? [] : struck.filter((t) => stands(board, t));
    // What a creature does by itself comes out of it; a spell is its card.
    const card0 = el(`thing:${item.id}`), from = (item.card && !spell ? box(item.card) : null) ?? box(item.id);

    // What each has taken of it, by the boards before and after; of one who is gone what the spell says.
    const taken = (t: string): number => Math.max(0, (then.cards[t]?.damage ?? 0) - (board.cards[t]?.damage ?? 0)) || (does === 'burn' && card(t) ? Number(n) || 0 : 0);
    const counted = (some: string[]) => draw(some.flatMap((t) => { const at = box(t), n = taken(t); return at && n ? [{ mark: null, x: at.x, y: at.y, dx: 0, dy: 0, n, size: Math.min(1.5, 0.78 + n * 0.09), late: lands, flew: 0, up: does === 'burn' ? at.h * 0.32 : 0 }] : []; }));
    // A little to each of several: a flame from the card to every one of them, and on each its number, all in one beat. (A filmer, 2026-12-29: one damage tore the whole cloth, over a life that was not hit, and no number stood anywhere.)
    if (fell.length && does === 'burn' && much < 4) {
      say('swing', { after: Math.max(0, wind - 20) / 1000 });
      say('burn', { after: lands / 1000, gain: much - 3 });
      there.current = { at: now + lands, from: null };
      if (spell) spent.current = card0;
      counted(fell);
      if (still()) return;
      for (const t of fell) {
        const at = box(t)!, by = from ?? at, thing = el(`thing:${t}`)?.querySelector<HTMLElement>('.ty-lift'), size = (0.5 + much * 0.12) * Math.min(1, Math.hypot(at.w, at.h) / 290);
        burns({ mark: null, x: at.x, y: at.y, dx: by.x - at.x, dy: by.y - at.y, n: null, size: 1, late: lands, flew: lands - wind }, at.h * 0.7, at.w * 0.3);
        bits.current?.add(gash({ on: thing, x: at.x, y: at.y, dx: at.x - by.x, dy: at.y - by.y, size, mark: 'fire', wool: coloursOf(thing?.querySelector<HTMLCanvasElement>('.ty-on')), after: lands }));
        flares(thing, lands - 20, lands + 50, 1.7);
        gives(thing, at.x - by.x || 0.2, at.y - by.y || 1, much, { after: lands + 40, grow: Number(el(`thing:${t}`)?.style.getPropertyValue('--k')) || 1 });
      }
      return onTime(table);
    }
    // It is aimed at nobody and somebody falls: the cloth is ripped from side to side, and whoever is woven there comes undone.
    if (fell.length) {
      counted(fell);
      const x = home.width / 2, y = fell.reduce((sum, t) => sum + (box(t)?.y ?? home.height / 2), 0) / fell.length;
      say('swing', { after: Math.max(0, wind - 20) / 1000 });
      say('rip', { after: lands / 1000 });
      there.current = { at: now + lands, from: x + home.left };
      if (still()) return;
      if (spell && card0) throws(card0, { x: x + home.left, y: y + home.top }, { wind, lands });
      bits.current?.add([...rip({ x, y, wide: home.width * 1.04, after: lands, reaches: 170 }), ...burst(wool, { x, y, n: 40, speed: 900, colours: ['#f3e8cc', '#dcb25c', '#e8655f', '#7fb4c9'], after: lands, size: 1.1, lives: 700 })]);
      return jolts(all, 0, 1, 12, lands);
    }
    const falls = struck.flatMap((t) => {
      const at = box(t), life = t === board.you.id || t === board.foe.id, y = flag && home.width > 700 ? -0.2 : 0;
      return at ? [{ t, life, x: at.x + (life && !banner ? at.w * 0.27 : 0) /* beside the number, which one reads while it falls */, y: at.y + (life ? at.h * y : 0), w: at.w * (life ? 0.8 : 1), h: at.h * (life ? 0.4 : 1) }] : [];
    });
    if (!falls.length) return;
    const burn = does === 'burn', bleeds = !!bled, mark = SPELLS[does] ?? (bleeds ? 'drain' : null);
    if (!mark) return;
    // One that burns one and sends another home (Jeskai Revelation): who goes home is not burnt. Who is only exiled is not cut either: it goes in one piece (`goesAway`).
    const lies = new Set(sides.flatMap((who) => [...then[who].graveyard, ...then[who].exile])), sent = (t: string) => burn && stands(board, t) && !stands(then, t) && !lies.has(t), left = exiledOf(board, then, item.text ?? '');
    const hit = falls.filter(({ t }) => !sent(t)), lit = burn && isLightning(spell), hard = hit.length > 0 && (burn || does === 'kill' || does === 'counter' || bleeds), breaks = burn || hit.some(({ t }) => !left.has(t)), first = hit[0] ?? falls[0];
    if (hard) say('swing', { after: Math.max(0, wind - 20) / 1000 });
    say(!hit.length ? 'pull' : lit ? 'bolt' : burn ? 'burn' : does === 'grow' ? 'grow' : does === 'back' || !breaks ? 'pull' : does === 'kill' || bleeds ? 'slay' : 'snip', { pan: pan(first.x), after: Math.max(0, lands - (lit ? BOLT.finds : does === 'counter' ? 80 : 0)) / 1000, gain: banner ? 0 : lit ? Math.min(0, much * 1.1 - 6) : burn ? Math.min(3, much * 0.9 - 3) : 0 }); // a Shock is a small thing
    there.current = { at: now + lands, from: null };
    if (banner) say('breaks', { after: (lands + 50) / 1000, pan: pan(first.x) });
    if (bled) {
      const at = falls.find(({ t }) => t === board[bled].id);
      hush(el(`stat:${bled}.life`));
      const struckAt = box(board[bled].id);
      if (at && struckAt) took(own.current, corner(struckAt, bled === 'you'), Math.min(struckAt.w * 0.34, 66), loses, lands);
      if (!banner && (bled === 'you' || !burn)) say(bled === 'you' ? hardOf(loses, board.you.life) : { nick: 'graze', hurt: 'hit', maim: 'slam' }[hardOf(loses, board.foe.life)], { after: lands / 1000, pan: pan(first.x) });
    }
    if (does === 'counter') cut.current = el(`thing:${first.t}`);
    if (spell && flag) spent.current = card0;
    const sourced = item.kind !== 'spell' && from; // it throws it itself
    const marks = falls.filter(({ t }) => burn || !left.has(t)).map(({ t, x, y, w, h, life }) => ({ w, h, life, mark: sent(t) ? 'pull' as const : sews(mark), x, y, dx: sourced && burn ? sourced.x - x : 0, dy: sourced && burn ? sourced.y - y : 0, n: burn && card(t) && !sent(t) ? taken(t) || null : null, size: burn && !sent(t) ? 1 + Math.min(0.5, much * 0.08) : 1.1, late: lands, flew: sourced && burn ? lands - wind : 0, up: burn && !lit ? h * 0.32 : 0 }));
    draw(marks);
    if (still()) return;
    if (!sews(mark)) for (const { t, x, y, w, h, life } of hit) {
      if (life && banner) continue; // that tears it
      const wool = life ? WOOL[t === board.you.id ? 'you' : 'foe'] : coloursOf(el(`thing:${t}`)?.querySelector<HTMLCanvasElement>('.ty-on')), size = (life ? Math.min(1.6, 0.42 + weightOf(loses, board[bled ?? 'foe'].life) * 0.11) * (w / 200) : (burn ? Math.min(1.2, 0.5 + much * 0.12) : 1.25) * Math.min(1, Math.hypot(w, h) / 290) /* it stays on whom it is meant for: on a phone it lay across two */);
      bits.current?.add(gash({ on: el(`thing:${t}`)?.querySelector('.ty-lift, .ty-pole'), x, y, dx: x - (from?.x ?? x - 1), dy: y - (from?.y ?? y), size: Math.min(1.8, size), mark: mark as Mark, wool, after: lands }));
    }
    const at = { x: first.x + home.left, y: first.y + home.top };
    if (spell && card0 && hard && !lit /* the card stays, the lightning comes out of it */) throws(card0, at, { wind, lands });
    // The thread it draws across the cloth, in its own colours: one sees who did it.
    else if (from && !burn) bits.current?.add(falls.map((one, i): Bit => sewn(from.x, from.y, { dx: one.x - from.x, dy: one.y - from.y, high: 40 + i * 22 }, lands, coloursOf(item.card ? el(`thing:${item.card}`)?.querySelector<HTMLCanvasElement>('.ty-on') : null)[0] ?? '#dcb25c', 6)));
    if (lit && from) bits.current?.add(bolt({ from: { x: from.x, y: from.y - (spell ? from.h * 0.2 : 0) /* out of its painting, however near that is: it came out of the bare ground, and out of another card (two filmers, 2026-12-29) */ }, to: hit, lands, much: Math.max(much, banner ? 5 : 0), last: !!banner, veiled: !!banner, glow: glowOf(spell), ink: INK }));
    else if (burn) for (const one of marks) if (one.mark !== 'pull') burns(one, one.h * (0.94 + Math.min(0.3, much * 0.04)), one.w * 0.42, one.life && home.width < 700 ? 330 : undefined /* there it stands before the number */);
    for (const { t, x, y, life } of hit) {
      const body = life ? el(`thing:${t}`) : el(`thing:${t}`)?.querySelector<HTMLElement>('.ty-lift'), blown = from && Math.hypot(x - from.x, y - from.y) > 90 ? { dx: x - from.x, dy: y - from.y } : { dx: 0.2, dy: 1 }, grown = Number(el(`thing:${t}`)?.style.getPropertyValue('--k')) || 1;
      if (does === 'grow') {
        body?.animate([{ transform: 'none' }, { transform: 'scale(1.16)', offset: 0.35 }, { transform: 'none' }], { duration: 420, delay: lands - 30, easing: 'ease-out', composite: 'add' });
        bits.current?.add(burst(wool, { x, y: y + 40, dx: 0, dy: -1, n: 12, speed: 360, colours: ['#a3c277', '#dcb25c', '#e4ecc0'], falls: 200, wide: 0.5, after: lands }));
        continue;
      }
      if (hard) {
        flares(body, lands - 20, lands + 50, 1.9);
        if (lit) shakes(body, lands);
        else gives(body, blown.dx, blown.dy, burn ? much : 3, { after: lands + 40, grow: grown });
        if (breaks && (much >= 3 || banner || does === 'kill')) jolts(all, blown.dx, blown.dy, banner ? 12 : burn ? much : 3, lands + 20);
      }
      bits.current?.add(burst(wool, { x, y, ...(hard && blown), n: burn ? 6 + much * 3 : 14, speed: 300 + much * 50, colours: lit ? [glowOf(spell), '#f3e8cc'] : burn ? ['#e8655f', '#f0c35c', '#f3e8cc'] : ['#f3e8cc', '#dcb25c', breaks ? '#b0232f' : '#fff6dc'], after: lands }));
    }
    onTime(table);
    // One beat, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat]);

  // What goes with the step itself: a card out of your hand, one back into theirs, one into exile.
  useLayoutEffect(() => {
    const was = before.current;
    outs.current = [];
    taken.current = !!was?.hand.some((id) => board.you.exile.includes(id));
    homeward.current = was ? board.foe.hand_size - was.theirs : 0;
    // Whoever can be used where it lies (a creature of yours eats the dead) is there at once as a thing, and the frame lays down nobody who has died.
    lost.current = !was || !step || lookingBack ? [] : [...board.you.graveyard, ...board.foe.graveyard].flatMap((id) => {
      const on = was.bodies.get(id)?.querySelector<HTMLCanvasElement>('.ty-on'), stood = was.places.get(id);
      return on?.width && stood && was.bodies.get(id)!.dataset.fell === undefined ? [{ id, on, ...stood }] : [];
    });
    if (was && step && !lookingBack) outs.current = [...exiledOf(was.board, board, was.board.stack[0]?.text ?? '')].flatMap(([id, by]) => { const body = was.bodies.get(id); return body ? [{ body, id, by }] : []; });
    // One step, once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step?.n]);
  useEffect(() => {
    before.current = { hand: step?.board.you.hand ?? [], theirs: step?.board.foe.hand_size ?? 0, bodies: new Map(stands.flatMap(({ id }) => { const body = el(`thing:${id}`); return body ? [[id, body] as const] : []; })), places: new Map(stands.flatMap(({ id }) => { const on = el(`thing:${id}`)?.querySelector<HTMLElement>('.ty-on'), r = on?.getBoundingClientRect(); return r?.width ? [[id, { r, k: r.width / on!.offsetWidth || 1 }] as const] : []; })), board: step?.board ?? board };
  });

  // The frame has just laid a copy of all that is gone. The card of the spell flies, and what it cuts falls apart; whoever has died
  // comes off the cloth, thread by thread, and whoever goes home leaves it, once that is there.
  useEffect(() => {
    const home = own.current?.getBoundingClientRect(), cuttings = cut.current, now = performance.now(), { at, from } = there.current, waits = Math.max(0, at - now);
    if (step?.kind === 'resolve') cut.current = null;
    if (!home) return;
    if (cuttings?.closest('.t-moving') && !still()) cuts(cuttings, 0);
    if (spent.current?.closest('.t-moving') && !still()) spends(spent.current);
    if (step?.kind === 'resolve') spent.current = null;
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
    for (const { id, on, r, k } of lost.current) {
      if (!el(`thing:${id}`)) continue;
      const after = waits + nth * 90;
      if (nth++ < 3) say('unravel', { after: after / 1000, pan: ((r.left + r.width / 2) / window.innerWidth) * 1.2 - 0.6 });
      if (!still()) bits.current?.add(unravel(on, { x: r.left - home.left, y: r.top - home.top, w: r.width, h: r.height, torn: 1, after, k }));
    }
    for (const gone of document.querySelectorAll<HTMLElement>('.t-moving > .ty-fig[data-gone=dies]:not([data-unravels], [data-fell])')) {
      gone.dataset.unravels = '';
      const on = gone.querySelector<HTMLCanvasElement>('.ty-on'), r = on?.getBoundingClientRect();
      if (!on?.width || !r?.width) continue;
      const mid = r.left + r.width / 2, after = waits + (from === null || !waits ? nth * 90 : Math.abs(mid - from) * 0.22), k = r.width / on.offsetWidth || 1;
      if (waits) flares(gone.querySelector<HTMLElement>('.ty-lift'), after - 60, after, 1.9);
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
        <span key={d.key} data-key={d.key} className="ty-blow" data-mark={d.mark ?? undefined} style={{ left: d.x, top: d.y, '--late': `${d.late}ms`, '--size': d.size, '--mx': `${d.met?.x ?? 0}px`, '--my': `${d.met?.y ?? 0}px`, '--rise': `${-(d.up ?? 0)}px` } as CSSProperties}>
          {d.mark && <svg viewBox="-100 -100 200 200">{MARKS[d.mark]}</svg>}
          {d.n !== null && <b>{d.n}</b>}
        </span>
      ))}
    </div>
  );
}
