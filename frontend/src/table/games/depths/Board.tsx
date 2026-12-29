/**
 * The sea cut open. Height is the depth; a boat is a boat, and what nobody has found is a shadow. The water is painted by
 * `Stage`; what stands here is what a hand can take hold of, and the numbers that ride on the boats.
 */
import { Component, createRef, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { isAside } from '../../aside';
import { say } from '../../audio';
import { Controls, Hand, Painting, Pile, Place, Skull, Stat, Thing, useArrival, usePlay, type Play } from '../../kit';
import { TABLE, refusedAt } from '../../kit/acting';
import { copyOf, fromNow, still } from '../../kit/motion';
import { toReader } from '../../kit/sides';
import type { BoardProps } from '../../module';
import { PRESS_MS } from '../../reading';
import { useCovered } from '../../../turning';
import { swarms, type DepthsBeat } from './beats';
import { areDown } from './descent';
import { DEPTHS, DEPTH_NAMES, canFire, isBoat, sideOf, type Answer, type Card, type DepthsBoard, type Next, type Shot, type Side } from './board-state';
import { Face, fetchPaintings } from './Face';
import { EndRests, FirstHand, TheyBegin, readsFirst } from './FirstHand';
import { isTaught } from '../../memory';
import { dearer, firesBack, forecast, risks, savedBy, type Risk } from './forecast';
import { Struck, says, useLeft } from './losses';
import glassUrl from './paint/glass.webp?url';
import { LOWEST, covers, nameAt, numbersOf, onHull, shownAt, spread, tall, type Box, type Ringed, type Tags } from './scene/crowd';
import { fetchHulls, hullOf, hullUrl, outlineOf } from './scene/hulls';
import { Berths, LIFTED, ON_ITS_WAY, lightEdge, measure, type Berth, type Metrics } from './scene/layout';
import { clamp, mix, type XY } from './scene/maths';
import { Stage, type Errand, type Held, type Pose, type View } from './scene/stage';
import { Again, Chart, Disc, Down, Eye, Guard, Loss, ORDERS, Paid, Pennant, Plate, Star, To, Wreck } from './signs';

type P = Play<DepthsBoard>;
type Move = P['table']['moves'][number];

function useSize(root: React.RefObject<HTMLElement>): { W: number; H: number } {
  const [size, setSize] = useState(() => ({ W: window.innerWidth, H: window.innerHeight }));
  useLayoutEffect(() => {
    const read = () => {
      const W = root.current?.clientWidth || window.innerWidth;
      const H = root.current?.clientHeight || window.innerHeight;
      setSize((was) => (was.W === W && was.H === H ? was : { W, H }));
    };
    read();
    window.addEventListener('resize', read);
    // The lesson's strip over the sea comes and goes while the window stays as it is.
    const watch = typeof ResizeObserver === 'undefined' || !root.current ? null : new ResizeObserver(read);
    if (watch) watch.observe(root.current!);
    return () => { window.removeEventListener('resize', read); watch?.disconnect(); };
  }, [root]);
  return size;
}

/** The boat in the hand, or the card that is one as soon as it is over the water. */
function heldOf(play: P, m: Metrics): Held | null {
  const { hold, by, aim, asked, sent, board, pointer } = play;
  const id = hold?.source;
  const card = id ? board.cards[id] : undefined;
  if (!id || !card) return null;
  const at = [...hold.picked, aim].find((s) => s?.startsWith('place:depth_'));
  const depth = at ? Number(at.slice(12)) : null;
  const hull = hullOf(card);
  const spots = [...asked.spots.keys()];
  if (!isBoat(card)) {
    const launches = (card.kind === 'boat' || card.kind === 'mine') && depth !== null;
    return { id, card, hull, launches, can: { fire: false, guard: false }, depth, target: null, between: [card.top ?? 0, card.floor ?? 4], long: m.boat * hull.long, pulled: by === 'drag', sent, finger: false };
  }
  const deep = spots.flatMap((s) => (s.startsWith('place:depth_') ? [Number(s.slice(12))] : []));
  return {
    id, card, hull, launches: false, depth, target: aim?.startsWith('thing:') ? aim.slice(6) : null, pulled: by === 'drag' && !sent, sent, finger: by === 'tap' || pointer.current.touch,
    can: { fire: spots.some((s) => s.startsWith('thing:')) || (sent && !!aim?.startsWith('thing:')), guard: spots.includes('place:shot') || (sent && aim === 'place:shot') },
    between: [Math.min(card.depth!, ...deep), Math.max(card.depth!, ...deep)], long: m.boat * hull.long,
  };
}

/** How far forward a torpedo lies that may not be fired this turn. */
const HELD_BACK = 0.42;

/** The boats that a shot of their own side has just made stronger, those nearest to the enemy last: a pack that grew did so without a sound, half a second after the hit, and
 * nobody saw it (2026-12-29). */
function useGrown(board: DepthsBoard, step: Pick<P['table']['steps'][number], 'by' | 'kind'> | null): ReadonlyMap<string, number> {
  const was = useRef<{ board: DepthsBoard; ids: ReadonlyMap<string, number> }>({ board, ids: NOBODY });
  const { board: before } = was.current;
  if (before !== board) {
    const by = step?.by, grew = !!by && (board[by].shots > before[by].shots || step.kind === 'play'); // an order may do it too: a Cold Layer hides a Night Hunter
    const ids = grew ? board[by].boats.filter((id) => board.cards[id].depth === before.cards[id]?.depth && (board.cards[id].power ?? 0) > (before.cards[id]?.power ?? Infinity)) : [];
    was.current = { board, ids: ids.length ? new Map(ids.map((id, i) => [id, i])) : NOBODY };
  }
  return was.current.ids;
}
const NOBODY: ReadonlyMap<string, number> = new Map();

/** Where firing back is all that the one it is meant for can do, a press on her does it, as her sign says (critic-14e, 2026-12-24): she is not taken up
 * first, and pointed at the torpedo. One that is pulled, or pressed as the question comes, is held as ever. */
function useFiresBack({ hold, by, sent, table, make }: P, id: string | null) {
  const does = id === null || !table.yours ? undefined : table.moves.find((x) => x.kind === 'guard' && x.source === id && x.why_not === null);
  const asked = useRef<{ id: string; at: number } | null>(null), was = useRef<string | null>(null);
  useLayoutEffect(() => {
    const now = hold?.source ?? null, taken = now !== null && was.current !== now;
    was.current = now;
    if (!does) asked.current = null;
    else if (asked.current?.id !== does.id) asked.current = { id: does.id, at: performance.now() };
    if (does && taken && now === id && by !== 'drag' && !sent && performance.now() - asked.current!.at > READ_MS) make(does);
  });
}
/** So long a question has stood there when a press can be an answer to it. */
const READ_MS = 350;

/** The boat that a Sea Scout finds where she would be laid now: the only one there is, or the one the hand is on. That one is meant, and nobody asks
 * "Find which?" of who has pointed at it (critic-14e, 2026-12-24). On open water it is asked as ever. */
function useFinds({ hold, aim, sent, table, make, el, board }: P): string | null {
  const [meant, setMeant] = useState<string | null>(null), last = useRef<{ held: string; finds: string } | null>(null);
  const held = sent ? null : hold?.source ?? null, laid = hold?.picked[0] ?? null;
  const ways = useMemo(() => table.moves.filter((x) => x.kind === 'launch' && x.source === held && x.targets.length === 1 && x.why_not === null), [table.moves, held]);
  const ids = useMemo(() => [...new Set(ways.map((x) => x.targets[0]))], [ways]);
  useEffect(() => {
    if (ids.length < 2) return;
    const see = ({ clientX: x, clientY: y, pointerType }: PointerEvent) => {
      const on = ids.map((id) => ({ id, r: el(`thing:${id}`)?.getBoundingClientRect() })).filter(({ r }) => r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom);
      const far = (r?: DOMRect) => Math.hypot(r!.left + r!.width / 2 - x, r!.top + r!.height / 2 - y);
      setMeant((was) => on.sort((a, b) => far(a.r) - far(b.r))[0]?.id ?? (pointerType === 'mouse' ? null : was)); // a finger that says yes to it may do so beside it
    };
    const kinds = ['pointerdown', 'pointermove', 'pointerup'] as const;
    kinds.forEach((kind) => window.addEventListener(kind, see, true));
    return () => { setMeant(null); kinds.forEach((kind) => window.removeEventListener(kind, see, true)); };
  }, [ids, el]);
  const finds = laid !== null || !aim?.startsWith('place:depth_') ? null : ids.length === 1 ? ids[0] : meant !== null && aim === `place:depth_${board.cards[meant]?.depth}` ? meant : null;
  useLayoutEffect(() => {
    const was = last.current;
    last.current = held !== null && finds !== null ? { held, finds } : null;
    const does = was?.held === held && ids.length > 1 ? ways.find((x) => laid === `place:${x.placement}` && x.targets[0] === was!.finds) : undefined;
    if (does) make(does);
  });
  return finds;
}

/** Where the numbers of each boat lie, from its middle, once nobody's lies on another's or on another boat (`spread`). The boat that is held lies in its gap already;
 * `ringed`: the one that the next tap is for, and nobody else's lie under its ring; `again`: when that has become another one. */
function useSpread(play: P, root: React.RefObject<HTMLElement>, stage: React.RefObject<Stage>, boats: Berth[], m: Metrics, focus: ReadonlySet<string> | null, held: Held | null, ringed: Ringed | null, again: React.MutableRefObject<() => void>): React.RefObject<Map<string, Box>> {
  const lie = useRef(new Map<string, Box>());
  useLayoutEffect(() => {
    again.current = () => {
      const taken: Box[] = [{ x: m.purse.right / 2, y: (m.purse.top + m.H) / 2, w: m.purse.right, h: m.H - m.purse.top }, ...(m.lies ? [{ x: m.W / 2, y: (m.hand + m.H) / 2, w: m.W - 380, h: m.H - m.hand + 12 }] : [])]; // the hand reaches up to Crush there
      const place = held?.lies?.(play.pointer.current.x), inHand = place && (held!.launches || held!.pulled) ? { ...place, y: place.y - LIFTED(m) } : place, names = [...root.current?.querySelectorAll<HTMLElement>('.dp-depth-name') ?? []], lying = [...boats.filter((b) => b.id !== inHand?.id), ...(inHand ? [inHand] : [])];
      const seen = lying.map((b) => numbersOf(b, m, play.board.light)), first = held?.depth ?? 0;
      for (const d of [first, ...DEPTHS.filter((o) => o !== first)]) { // they made room for the boats that lay there, and not for the one in the hand: two of them ran across her, and drove her numbers out of the water (2026-12-28)
        const name = names[d], y = d ? m.band[d] : m.water + 26, box = { x: name.offsetLeft + name.offsetWidth / 2, y, w: name.offsetWidth, h: name.offsetHeight + 4 }, by = nameAt(box, m, seen);
        seen.push({ ...box, y: y + by });
        name.style.top = `${y + by - name.parentElement!.offsetTop}px`;
        name.toggleAttribute('data-under', !!inHand && d !== first && onHull({ ...box, y: y + by }, inHand));
      }
      const word = held?.depth == null ? undefined : names[held.depth]; // where it goes to
      if (word) taken.push({ x: word.offsetLeft + word.offsetWidth / 2, y: word.parentElement!.offsetTop + word.offsetTop, w: word.offsetWidth, h: word.offsetHeight });
      const flags = m.phone ? 18 : 28; // the post with its flags says how deep a boat lies, and the hull of one at the far left stood on it (2026-12-28)
      taken.push({ x: m.lead + flags / 2 - 2, y: (m.water + m.band[LOWEST] + m.pitch / 2) / 2, w: flags, h: m.band[LOWEST] + m.pitch / 2 - m.water });
      for (const orders of root.current?.querySelectorAll('.dp-orders') ?? []) if (orders.children.length) taken.push(boxOf(root.current!, [...orders.children])); // and a ship's hull lay on their edge
      const arrow = root.current?.querySelector('.dp-step > .dp-again')?.parentElement; // the next tap is for it, and her own numbers lay over it and its price (2026-12-27)
      if (arrow) taken.push(boxOf(root.current!, stepSigns(arrow)));
      const rank = (id: string) => (id === held?.id ? 0 : focus?.has(id) ? 1 : 2), signs = new Map<string, HTMLElement>();
      const all = lying.flatMap((b): Tags[] => {
        const thing = held?.launches && b.id === held.id ? root.current?.querySelector<HTMLElement>('.dp-ghost') : play.el(`thing:${b.id}`), tags = thing?.querySelector<HTMLElement>('.dp-tags');
        const from = b.id === held?.id && held.lies && !held.pulled && !held.sent ? boats.find((o) => o.id === b.id) : undefined; // a tap shows it on its way
        const at = from ? { x: mix(from.x, b.x, ON_ITS_WAY), y: mix(from.y, b.y, ON_ITS_WAY) } : b.id === held?.id && held.lies ? b : stage.current?.berth(b.id);
        if (!thing || !tags || !at) return [];
        signs.set(b.id, tags);
        return [{ b, at, w: tags.offsetWidth, h: tags.offsetHeight, tall: thing.offsetHeight, grip: thing.offsetWidth, rank: rank(b.id) }];
      });
      const found = spread(all, m, taken, ringed);
      lie.current = found;
      for (const [id, { dx, dy }] of found) {
        signs.get(id)!.style.setProperty('--dx', `${Math.round(dx)}px`);
        signs.get(id)!.style.setProperty('--dy', `${Math.round(dy)}px`);
      }
    };
    again.current();
  });
  return lie;
}
/** A card of theirs that is held up stands in their water, where it covers least (`shownAt`); depths.css has it from here. */
function useShown({ table }: P, root: React.RefObject<HTMLElement>, boats: readonly Berth[], m: Metrics) {
  const id = table.shows?.id;
  useLayoutEffect(() => {
    const page = root.current?.closest<HTMLElement>('.t-table'), card = id === undefined ? undefined : (table.beat?.set?.[id] ?? table.coming?.board.cards[id] ?? table.board?.cards[id]) as Card | undefined;
    if (!page || !card || !root.current) return;
    const upright = m.phone && !m.lies, face = upright ? 132 : m.lies ? 112 : Math.min(250, Math.max(150, m.H * 0.22)), wide = upright ? 186 : m.lies ? 200 : 280, font = m.phone ? 17 : 23;
    const words = (card.across ?? card.text ?? '').length, high = words ? Math.ceil((words * font * 0.47) / (wide - 26)) * font * 1.16 + 24 : 0;
    const [w, h] = upright ? [Math.max(face, words ? wide : 0), face + high] : [face + (words ? wide : 0), Math.max(face, high)];
    const own = root.current.getBoundingClientRect(), taken = [...root.current.querySelectorAll('.dp-foe, .dp-orders')].map((e) => e.getBoundingClientRect()).filter((r) => r.width).map((r) => ({ x: r.left - own.left + r.width / 2, y: r.top - own.top + r.height / 2, w: r.width, h: r.height }));
    const { x, y } = shownAt(w, h, boats, new Set([...(table.coming?.targets ?? []), id!]), (b) => (b as Berth).id, m, table.board?.light ?? 0, taken);
    for (const [name, n] of [['x', x + own.left], ['y', y + own.top], ['face', face], ['wide', wide]] as const) page.style.setProperty(`--shown-${name}`, `${Math.round(n)}px`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, table.coming?.n, m]);
}
/** The side a card is let go at over the water, as near as a gap is looked for. */
const sideAt = (x: number, m: Metrics): number => Math.round(clamp(x, m.left + 60, m.right - 60) / 12) * 12;
/** What these signs cover together, on the board. */
function boxOf(root: HTMLElement, signs: readonly Element[]): Box {
  const { left, top } = root.getBoundingClientRect(), all = signs.map((e) => e.getBoundingClientRect());
  const from = Math.min(...all.map((r) => r.left)), to = Math.max(...all.map((r) => r.right)), up = Math.min(...all.map((r) => r.top)), down = Math.max(...all.map((r) => r.bottom));
  return { x: (from + to) / 2 - left, y: (up + down) / 2 - top, w: to - from, h: down - up };
}
/** An arrow, which is as large as the ring that the first tap lays round it, and its price. */
const stepSigns = (step: Element): Element[] => [step, ...step.querySelectorAll(':scope > .dp-plate')];
/** Where the numbers of every boat but one lie now. */
const plates = (stage: Stage, lie: Map<string, Box>, but?: string): Box[] => [...lie].flatMap(([id, o]) => {
  const c = id === but ? null : stage.where(id);
  return c ? [{ ...o, x: c.x + o.x, y: c.y + o.y }] : [];
});

/** The arrows to the depths a held boat can go to stand in its line, and aside or a little higher where the numbers of whoever lies there
 * already would be under one, or her own: on a phone it lay over them (2026-12-24). Once there it stays while she is held, however the boats rock: a finger is on its way to it (2026-12-29). */
function useSteps(root: React.RefObject<HTMLElement>, stage: React.RefObject<Stage>, lie: React.RefObject<Map<string, Box>>, held: string | undefined, m: Metrics) {
  useLayoutEffect(() => {
    const signs = root.current?.querySelectorAll<HTMLElement>('.dp-step');
    if (!signs?.length || !stage.current) return;
    const taken = plates(stage.current, lie.current!), start = m.lead + (m.phone ? 92 : 130) /* the name of the depth */, end = m.phone ? m.W - 4 : m.middle;
    for (const sign of signs) {
      const whose = `${held} ${m.W} ${m.H}`;
      if (sign.dataset.whose === whose) continue;
      sign.dataset.whose = whose;
      sign.style.translate = '';
      const at = boxOf(root.current!, stepSigns(sign)), box = { w: at.w + 6, h: at.h + 6 };
      const cost = (dx: number, dy: number) => (at.x - at.w / 2 + dx < start || at.x + at.w / 2 + dx > end ? Infinity : taken.reduce((n, o) => n + covers({ x: at.x + dx, y: at.y + dy, ...box }, o), 0) + (Math.abs(dx) + 2 * Math.abs(dy)) * STEP_KEEPS);
      let best = { dx: 0, dy: 0, cost: Infinity };
      for (const dy of [0, -0.3, 0.3]) for (let k = -STEP_ASIDE; k <= STEP_ASIDE; k++) {
        const it = { dx: k * box.w / 4, dy: dy * m.pitch, cost: cost(k * box.w / 4, dy * m.pitch) };
        if (it.cost < best.cost || (it.cost === best.cost && Math.abs(it.dx) < Math.abs(best.dx))) best = it;
      }
      if (best.dx || best.dy) sign.style.translate = `${Math.round(best.dx)}px ${Math.round(best.dy)}px`;
    }
  });
}
/** Over every boat (`zIndex` of `Boat`) and its numbers, wherever they rock to: the held boat's hull took four of ten touches on a lit arrow, and was put back (2026-12-29). */
const OVER_BOATS = 20;
const STEP_ASIDE = 16; // quarters of its own width it may stand off to either side
const STEP_KEEPS = 0.6; // px² of a number it rather covers than to stand a pixel further off

/** So wide is what a shot comes to, written over a finger, against the height of its plates. */
const TOLD = { sure: 2.9, perhaps: 6.9 };
/** Open water over the finger that points at `id`, or beside it: a thumb covers the boat itself and all that lies under it. */
function overFinger(stage: Stage, lie: Map<string, Box>, m: Metrics, id: string, from: string, wide: number, was: React.MutableRefObject<number>): XY | null {
  const at = stage.where(id), mine = stage.where(from);
  if (!at) return null;
  const s = m.answer, box = { w: s * wide + 24, h: s * 1.2 + 14 }; // with the ground it stands on
  const thumb: Box = { x: at.x, y: at.y + s * 1.6, w: s * 2.1, h: s * 4.8 };
  const taken = [...plates(stage, lie, id), { x: m.W - s * 2.6, y: 62, w: s * 5.2, h: s * 0.9 }, ...(mine ? [{ x: mine.x, y: mine.y - s * 0.35, w: m.boat * 0.85, h: s * 1.3 }] : [])]; // what they have stands in the sky
  const spots: XY[] = [0, 1, 2, 3, 4, 5, 6, 7, 8].flatMap((up) => [0, -1, 1, -2, 2, -3, 3].map((dx) => ({ x: at.x + dx * s, y: at.y - s * (1.7 + up * 0.4) })));
  for (const y of [-0.6, 0.2, 1, 1.8]) for (const side of [-1, 1]) spots.push({ x: at.x + side * (box.w / 2 + s * 1.2), y: at.y + y * s });
  const cost = (p: XY, i: number) => {
    const x = clamp(p.x, box.w / 2 + 6, m.W - box.w / 2 - 6), here = { x, y: p.y, ...box };
    if (p.y < 62 + s * 0.5) return Infinity;
    return 2.5 * taken.reduce((n, o) => n + covers(here, o), 0) + 3 * covers(here, thumb) + Math.hypot((x - at.x) * 1.6, p.y - at.y) * s * 0.55 - (i === was.current ? s * s * 0.4 : 0);
  };
  was.current = spots.reduce((best, p, i) => (cost(p, i) < cost(spots[best] ?? p, best) ? i : best), clamp(was.current, 0, spots.length - 1));
  const p = spots[was.current];
  return { x: clamp(p.x, box.w / 2 + 6, m.W - box.w / 2 - 6), y: p.y };
}
/** Open water for the numbers of a shot from `a` to `b`: beside its line, and off the plates of every boat. */
function beside(stage: Stage, lie: Map<string, Box>, m: Metrics, a: XY, b: XY, along: number[], was: React.MutableRefObject<number>): XY {
  const s = m.phone ? 42 : 63;
  const box = { w: s * 3.1, h: s * 1.35 };
  const taken = plates(stage, lie);
  taken.push({ ...a, w: s * 1.7, h: s * 1.7 }, { ...b, w: s * 1.3, h: s * 1.3 }); // the torpedo itself, and where it strikes
  const spots = along.flatMap((t) => [[0, -0.8], [0, 0.9], [0, -1.7], [0, 1.8], [-2.2, 0], [2.2, 0], [2.2, -1.5], [2.2, 1.5]].map(([x, y]) => ({
    x: clamp(mix(a.x, b.x, t) + x * s, box.w / 2 + 4, m.W - box.w / 2 - 4), y: clamp(mix(a.y, b.y, t) + y * s, m.phone ? m.water + box.h * 0.4 : m.water - s, m.hand - box.h / 2), // on a phone the sky is full of what they have
  })));
  const cost = (p: XY, i: number) => taken.reduce((n, o) => n + covers({ ...p, ...box }, o), 0) + i * s - (i === was.current ? s * s * 0.3 : 0); // it stays where it is while that is nearly as good
  was.current = spots.reduce((best, p, i) => (cost(p, i) < cost(spots[best], best) ? i : best), 0);
  return spots[was.current];
}

/** Somebody fires at me, and I am asked: the alarm goes, once for each question. */
function useAlarm(asks: boolean) {
  useEffect(() => {
    if (asks) say('alarm', { pan: -0.2 });
  }, [asks]);
}

export function Board({ board, table }: BoardProps<DepthsBoard>) {
  const play = usePlay<DepthsBoard>();
  const root = useRef<HTMLDivElement>(null);
  const sea = useRef<HTMLCanvasElement>(null);
  const live = useRef<HTMLCanvasElement>(null);
  const stage = useRef<Stage | null>(null), covered = useCovered(), [struck] = useState(() => new Struck());
  useEffect(() => { // the page has turned under what went down from the door
    if (!covered) areDown();
  }, [covered]);
  const [first, setFirst] = useState<'reads' | 'they begin' | 'rests' | null>(() => (readsFirst(board, table, isTaught(table.page?.id ?? '')) ? 'reads' : null));
  const berths = useRef(new Berths()), spreads = useRef(() => {});
  const aside = useRef(-1), above = useRef(0);
  const { W, H } = useSize(root);
  const m = useMemo(() => measure(W, H), [W, H]);
  const { hold, sent, aim, pointer } = play;

  const held = heldOf(play, m);
  // Put down where the hand is: a boat keeps to the side it was launched at.
  const dropped = sent && held?.launches && held.pulled ? held.id : null;
  useLayoutEffect(() => {
    if (dropped) berths.current.put(dropped, sideAt(pointer.current.x, m), m);
  }, [dropped, m, pointer]);
  const laid = useMemo(() => {
    berths.current.forget((id) => id in board.cards);
    return berths.current.lay(board, m);
  }, [board, m]);
  // What is held over a depth that it can go to is shown in the gap that it will get there: nobody who stands makes room, nor does it lie on anybody (critic-13c, 2026-12-24).
  const goes = held && held.depth !== null && (held.launches || held.depth !== held.card.depth) ? held.id : null, over = goes === null ? null : held!.depth, hangs = !!held?.launches && held.pulled && !sent;
  const gap = useMemo(() => {
    if (goes === null) return undefined;
    const mine = board.you.boats, sea = { ...board, cards: { ...board.cards, [goes]: { ...board.cards[goes], depth: over! } }, you: { ...board.you, boats: mine.includes(goes) ? mine : [...mine, goes] } };
    const found = new Map<number | undefined, Berth>();
    let last: Berth | null = null;
    return (x: number): Berth => {
      const by = hangs ? sideAt(x, m) : undefined;
      if (!found.has(by)) found.set(by, berths.current.lay(sea, m, goes, by).get(goes)!);
      const b = found.get(by)!;
      if (last && (last.x !== b.x || last.y !== b.y)) queueMicrotask(() => spreads.current());
      last = b;
      return b;
    };
  }, [board, m, goes, over, hangs]);
  if (gap) held!.lies = gap;

  /** The boats that the order in the hand would launch, where each would lie. */
  const planned = play.preview?.move.kind === 'play' ? play.preview.board as DepthsBoard : null;
  const coming = useMemo(() => {
    const news = planned ? planned.you.boats.filter((id) => !(id in board.cards)) : [];
    let sea = board;
    return news.flatMap((id) => {
      sea = { ...sea, cards: { ...sea.cards, [id]: planned!.cards[id] }, you: { ...sea.you, boats: [...sea.you.boats, id] } };
      return berths.current.lay(sea, m, id).get(id) ?? [];
    });
  }, [planned, board, m]);

  const usable = useMemo(() => new Set(table.moves.flatMap((x) => (x.source && x.why_not === null ? [x.source] : []))), [table.moves]);
  const beat = table.beat as DepthsBeat | null;
  const shot = beat && beat.kind !== 'fire' ? null : board.shot; // what hung in the water is answered as soon as something comes of it
  const guards = shot ? Object.keys(shot.guards) : [];
  const mark = held?.target ? held.card.aims?.[held.target] : undefined;
  const asksThings = !!hold && [...play.asked.spots.keys()].some((s) => s.startsWith('thing:'));
  /** A shield says who may step in now, and so while I aim only theirs wear one (critic-13c, 2026-12-24). Which of mine can guard on their turn
   * shows as soon as "End turn" is touched, where I choose which of them to give up or load on those I may choose, and when a move would change it: over one of them only what comes of that (2026-12-28). */
  const minds = play.aimed?.kind === 'end' || (asksThings && !held?.can.fire && board.active === 'you' && board.you.boats.some((id) => play.asked.spots.has(`thing:${id}`)) && !play.preview);
  const guardsLater = (id: string): boolean | undefined => {
    if (minds && play.aimed?.kind !== 'end' && !play.asked.spots.has(`thing:${id}`)) return undefined; // one that cannot be chosen is no part of the question (F9, 2026-12-29)
    const now = board.cards[id].steps_in, then = !minds && play.preview?.move.kind !== 'fire' ? play.preview?.change(`${id}.steps_in`)?.to as boolean | undefined : undefined;
    return minds ? now || undefined : then;
  };

  /** Who might step in front of my shot, for all I know: they are in the light with it until somebody has decided, whether one of them can or not. */
  const inWay = useRef<{ from: string; to: string; ids: string[] } | null>(null);
  if (beat?.kind === 'fire') inWay.current = { from: beat.from!, to: beat.to!, ids: beat.stirs ?? [] };
  const stirs = inWay.current && (beat?.kind === 'fire' || (shot?.from === inWay.current.from && shot.to === inWay.current.to)) ? inWay.current.ids : [];

  const lens = useLens(root);
  const focus = ((): Set<string> | null => {
    if (lens.over) return new Set([lens.over.targets[0]]);
    if (beat?.hits) return new Set([...beat.hits, ...beat.sources!, board.you.flagship, board.foe.flagship]);
    if (beat?.from && beat.to) return new Set([beat.from, beat.to, ...stirs, ...(board.shot ? [board.shot.from, board.shot.to] : [])]);
    if (shot) return new Set([shot.from, shot.to, ...guards, ...stirs]);
    if (held?.target) return new Set([held.id, held.target, ...Object.keys(mark?.guards ?? {})]);
    if (asksThings) return new Set([hold!.source ?? '', ...[...play.asked.spots.keys()].map((s) => s.slice(6)), ...hold!.picked.map((s) => s.slice(6))]);
    return null;
  })();

  /** A Flagship that has gone down is not there any more; the stage lets it break and sink. */
  const down = (id: string) => (board.cards[id]?.flagship && (board.cards[id].left ?? 1) <= 0 && (!beat || (beat.kind === 'sunk' && beat.to === id)));
  const boats = [...laid.values()].filter((b) => !down(b.id));
  const lost = boats.length < laid.size;

  /** Whether there is a shot or a card left in this turn, or one could end it: diving and looking can be done nearly always. */
  const left = table.yours && !beat && !sent && !board.shot && board.active === 'you' && table.moves.some((x) => x.kind === 'end') ? table.moves.some((x) => x.why_not === null && /^(fire|launch|play)$/.test(x.kind)) : null; // before there are moves nothing is said: it flared at the start of every turn (2026-12-29)
  const view: View = {
    m, light: board.light, held, focus, pointer, mine: board.active === 'you', asks: table.yours && !!shot?.seen,
    poses: new Map(boats.map((berth): [string, Pose] => [berth.id, {
      berth, hull: hullOf(berth.card), tube: berth.card.loaded === true && (berth.who === 'you' || berth.seen === 'hull') ? (berth.card.waits ? HELD_BACK : 1) : 0,
      ready: berth.who === 'you' && !shot && usable.has(berth.id), ahead: guards.includes(berth.id),
      hidden: berth.who === 'you' && !berth.card.seen,
    }])),
    shot: shot ? { from: shot.from, to: shot.to } : null,
    telling: beat !== null,
    cold: board.depths.flatMap((d, depth) => d.cold.map((who) => ({ depth, who }))),
    flares: board.depths.flatMap((d, depth) => (d.flare ? [depth] : [])),
  };

  const grown = useGrown(board, table.lookingBack ? null : table.step), shots = table.step?.by ? board[table.step.by].shots : 0;
  // The stage hears first what happened, then how things stand.
  const up = document.querySelector('.t-announce-face')?.getBoundingClientRect(); // read before the frame takes the card away: from there its boats go in, wherever it was on its way
  const told = useRef<{ beat: unknown; step: number | null; raised: 'you' | 'foe' | null }>({ beat: null, step: null, raised: null });
  useLayoutEffect(() => {
    const s = stage.current ??= new Stage(sea.current!, live.current!, still(), say, (id, by, sofar, was) => {
      if (by < 0 && was !== undefined) struck.takes(id, was, sofar ?? -by);
      says(root.current!, stage.current!, id, by, sofar);
    });
    const n = table.step?.n ?? null;
    if (table.lookingBack || n !== told.current.step) struck.over();
    if (table.lookingBack || (n !== told.current.step && (table.step?.kind === 'undo' || (told.current.step !== null && n !== null && Math.abs(n - told.current.step) > 1)))) s.settle();
    if (beat !== told.current.beat && beat?.kind !== 'goes' && !beat?.unseen) s.lands();
    if (beat && beat !== told.current.beat) {
      const flag = (who: 'you' | 'foe') => board[who].flagship;
      const blow = (id: string) => beat.blows?.[id] ?? { n: 1, sinks: false };
      if (beat.kind === 'fire') s.fire(beat.from!, beat.to!, beat.stirs);
      else if (beat.kind === 'run') s.run(beat.from!, beat.to!, table.beatMs, blow(beat.to!));
      else if (beat.kind === 'guard') s.guard(beat.from!, table.beatMs, blow(beat.from!));
      else if (beat.kind === 'strike') s.strike(beat.how!, beat.sources!, beat.hits!, beat.whose!, table.beatMs, blow);
      else if (beat.kind === 'mend') s.mend(beat.to!, beat.n ?? 1);
      else if (beat.kind === 'hurt') s.hit(beat.to!, beat.n ?? 1);
      else if (beat.kind === 'mine') s.tears(beat.from!, beat.to!);
      else if (beat.kind === 'sunk') s.sink(beat.to!);
      else if (beat.kind === 'found') { // the wave leaves from who finds: a Sea Scout at the Surface did, and it left from the Flagship far below (2026-12-29)
        const finder = sideOf(board, beat.to!) === 'you' ? 'foe' : 'you', scout = table.coming?.source;
        s.ping(scout && sideOf(table.coming!.board, scout) === finder && isBoat(table.coming!.board.cards[scout]) ? scout : flag(finder), beat.to!);
      }
      if (beat.answer) s.answer(beat.answer.by, beat.answer.at, table.beatMs, beat.answer.blow);
    }
    const after = beat && (beat.kind === 'hurt' || (beat.kind === 'run' && beat.lasts! < 1)) && table.coming ? table.steps[table.coming.n + 1] : undefined;
    if (after && swarms(after, table.coming!)) s.fire(after.source!, after.targets[0], [], true);
    if (up?.width && told.current.raised) s.raise({ who: told.current.raised, at: { x: up.left + up.width / 2, y: up.top + up.height / 2 } });
    const step = table.step;
    if (step && told.current.step !== null && n !== told.current.step && step.kind === 'play' && step.by && step.beats.every((b) => /^(play|draw|charge)$/.test(b.kind))) s.signal(step.by);
    told.current = { beat, step: n, raised: !table.shows ? null : table.coming?.by === 'you' ? 'you' : 'foe' };
    s.set(view);
    if (!table.shows) s.raise(null);
  });
  useLayoutEffect(() => {
    if (grown.size) stage.current?.grows([...grown.keys()], shots);
  }, [grown, shots]);
  // Whoever fires winds up while that is on its way: mine as soon as I let go, theirs while it is said.
  const winds = held?.sent && held.can.fire && held.target ? held.id : table.coming?.kind === 'fire' && !table.beats.length ? table.coming.source ?? table.coming.beats[0]?.source ?? null : null;
  useLayoutEffect(() => {
    if (winds !== null) stage.current?.opens(winds);
  }, [winds]);
  useLayoutEffect(() => {
    const s = stage.current!;
    s.start();
    const timer = setTimeout(fetchHulls, 1500);
    return () => {
      clearTimeout(timer);
      s.stop();
    };
  }, []);

  useAlarm(view.asks);
  const { notes } = play;
  const lately = useRef<string | null>(null); // last in the hand
  if (hold?.source) lately.current = hold.source;
  useEffect(() => { // what a boat may not do shakes it
    if (!notes?.at || /^(sonar|torpedoes)$/.test(notes.at)) return;
    const id = /^thing:(.+)/.exec(notes.at)?.[1] ?? lately.current;
    if (id !== null) stage.current?.no(id);
  }, [notes]);

  const last = table.steps[table.steps.length - 1]?.board; // the other side's cards are known here before they are shown
  useEffect(() => fetchPaintings(last?.cards ?? {}), [last]);
  useEffect(() => {
    if (last) stage.current?.foresee([...last.foe.boats, ...last.you.hand].flatMap((id) => (last.cards[id]?.kind === 'boat' ? [hullOf(last.cards[id])] : [])));
  }, [last]);

  const then = forecast(play, held, beat), saved = savedBy(play, held);
  const may = risks(board, held, mark, shot, aim);
  useFiresBack(play, firesBack(shot));
  const finds = useFinds(play);
  /** What the shot under a finger may cost the boat that fires it. */
  const cost = mark && held?.finger ? dearer(may.get(held.id), held.card.left ?? 0) : undefined;
  const again = secondTap(play), taps = again === null ? null : aim === TABLE ? 'sea' : aim!.startsWith('thing:') ? aim!.slice(6) : held?.launches ? 'ghost' : 'step';
  const under = lens.armed && lens.over ? lens.over.targets[0] : taps === 'ghost' ? held!.id : taps; // the boat that the next tap is for
  useShown(play, root, boats, m);
  const lie = useSpread(play, root, stage, boats, m, focus, held, under === null ? null : { id: under, by: lens.armed ? 'glass' : !!mark && held!.finger && under === held!.target ? 'finger' : 'ring' }, spreads);
  useSteps(root, stage, lie, held?.id, m);
  const mine = !!held && isBoat(held.card);
  /** The boat under the pointer answers. */
  const point = (at: Element | null) => stage.current?.point(at?.closest<HTMLElement>('.dp-boat:not(.dp-ghost)')?.dataset.thing ?? null);
  const comesTo = shot ? (aim === 'place:shot' && held && shot.guards[held.id] ? shot.guards[held.id].takes : shot.damage) : 0;
  const s = m.phone ? 27 : 38;
  /** Air Cover says it only of Drones: two of them sank a Flagship past two loaded boats, and nothing said why nobody had been asked (Q15, 2026-12-29). */
  const drone = /^(fire|run)$/.test(beat?.kind ?? '') && board.cards[beat!.from!]?.name === 'Drone' && board.foe.standing.some((id) => board.cards[id]?.name === 'Air Cover');
  const nobody = board.active === 'foe' && (board.foe.unguarded || drone);
  return (
    <div
      ref={root} className="dp" data-turn={board.active} data-own-blow="" data-own-light="" data-own-spent={(table.coming ?? table.step)?.kind === 'play' ? '' : undefined} data-phone={m.phone ? '' : undefined} data-held={mine ? 'boat' : held ? 'card' : undefined} data-over={held && !mine && !held.launches && held.depth !== null ? '' : undefined} data-shot={shot ? '' : undefined} data-asks={asksThings ? '' : undefined} data-looks={play.preview?.move.kind === 'look' ? '' : undefined} data-first={first === 'reads' ? '' : undefined} data-finds={beat?.kind === 'found' ? '' : undefined} data-lost={lost ? '' : undefined} data-left={left === true ? '' : undefined} data-done={left === false ? '' : undefined}
      onPointerOver={(e) => point(e.pointerType === 'mouse' ? e.target as Element : null)} onPointerLeave={() => point(null)}
      style={{ '--s': `${s}px`, '--s0': `${s}px`, '--water': `${m.water}px`, '--hand': `${m.H - m.hand}px`, '--card': `${m.phone ? 104 : 158}px`, '--answer': `${m.answer}px` } as CSSProperties}
    >
      <canvas ref={sea} className="dp-sea" aria-hidden />
      <canvas ref={live} className="dp-sea" data-arriving="" data-empty="" aria-hidden />{/* the stage takes that away with its first whole picture */}

      {DEPTHS.map((d) => {
        const top = d === 0 ? 40 : m.band[d] - m.pitch / 2;
        const end = d === 4 ? m.band[4] + m.pitch / 2 : m.band[d + 1] - m.pitch / 2;
        const flags = (d ? m.band[d] : m.water + 26) - top, beside = m.lead + (m.phone ? 18 : 34), berth = held ? laid.get(held.id) : undefined;
        const why = mine && hold ? refusedAt(table.moves, hold, `place:depth_${d}`) : null; // it could go there, and has not the Sonar for it
        const down = !!berth && d > berth.depth, price = down ? held!.card.dive ?? 0 : 0, steps = mine && berth && !held.pulled && ((why !== null && price > board.you.sonar) || play.open(`place:depth_${d}`));
        return (
          <Place key={d} name={`depth_${d}`} exact className="dp-depth" label={play.open(`place:depth_${d}`) ? DEPTH_NAMES[d] : undefined} data-poor={why === null ? undefined : ''} style={{ top, height: end - top, width: mine ? m.middle : m.W }}>{/* its flags on the lead line tell of it: a stray tap on the water opened a plate over half the table (2026-12-29) */}
            <span className="dp-mark" style={{ top: (d ? m.band[d] : m.water) - top, left: m.lead }} role="img" aria-label={DEPTH_NAMES[d]} data-say={depthSays(board, d)} />
            <span className="dp-open" style={{ width: m.W, '--lies': `${(d ? m.band[d] : m.water) - top}px` } as CSSProperties} />
            <span className="dp-depth-name" style={{ left: beside }}>{DEPTH_NAMES[d]}</span>
            {steps && <span className="dp-step" data-down={down ? '' : undefined} style={{ left: Math.max(berth.x, m.lead + (m.phone ? 116 : 160)), top: flags, zIndex: OVER_BOATS }}><svg viewBox="0 0 30 20" aria-hidden><path d="M3 16L15 4L27 16" /></svg>{price > 0 && <Plate is="sonar">{price}</Plate>}{taps === 'step' && held!.depth === d && <Again data-say={again!} />}</span>}
          </Place>
        );
      })}
      {coming.map(({ id, x, y, long, card }) => <img key={id} className="dp-coming" src={hullUrl(hullOf(card))} alt="" style={{ left: x - long / 2, top: y - (hullOf(card).line * long * hullOf(card).h) / hullOf(card).w, width: long }} />)}
      <Sun board={board} m={m} />
      {DEPTHS.map((d) => board.depths[d].flare && <span key={d} className="dp-star" style={{ left: m.lead, top: d ? m.band[d] : m.water + 26 }} role="img" aria-label={`A Star Shell at ${depthName(d)}`} data-say="A Star Shell lights this depth until the next turn of who played it: both sides see what lies here."><Star /></span>)}
      <Goes beat={beat?.kind === 'goes' || beat?.unseen ? beat : null} who={table.coming?.by ?? 'you'} ms={table.beatMs} el={play.el} stage={stage} />

      {mine && boats.map((b) => play.open(`thing:${b.id}`) && <span key={b.id} className="dp-near" style={reach(b, m, play.open(`place:depth_${b.depth}`))} />)}
      {boats.map((b) => (
        <Boat
          key={b.id} b={b} m={m} stage={stage} struck={struck} lie={lie} comes={!!beat?.unseen && beat.to === b.id} then={then.get(b.id)} may={cost && b.id === held!.id ? undefined : may.get(b.id)} told={!!mark && held!.finger && b.id === held!.target} quiet={!!focus && !focus.has(b.id)} grows={grown.get(b.id)} saved={b.id === saved} nobody={b.who === 'you' && nobody}
          guards={shot ? shot.guards[b.id] : mark?.guards[b.id]} stepsIn={b.who === 'you' && !shot ? guardsLater(b.id) : undefined} later={!!shot && !shot.seen} own={shot?.to === b.id} found={b.id === finds} lensed={lens.over?.targets[0] === b.id} again={taps === b.id ? again : lens.armed && lens.over?.targets[0] === b.id ? notYet('look', pointer.current.touch) : null} usable={usable.has(b.id)} look={table.moves.some((x) => x.kind === 'look' && x.targets[0] === b.id && x.why_not === null)}
        />
      ))}
      {held?.launches && <Ghost held={held} m={m} stage={stage} lit={held.depth! <= board.light} again={taps === 'ghost' ? again : null} />}
      {taps === 'sea' && <span className="dp-sea-tap" style={{ left: m.W / 2, top: (m.band[1] + m.band[2]) / 2 }}><Again data-say={again!} /></span>}

      {shot && (
        <Rider stage={stage} at={(x) => x.tipAt()} of="shot">
          <Place name="shot" exact className="dp-shot" label="The torpedo" data-say={shotSays(board, shot)} />
        </Rider>
      )}
      {shot && (
        <Rider stage={stage} of="blow" at={(x) => {
          const a = x.tipAt();
          const b = x.where(shot.to);
          return a && b && beside(x, lie.current!, m, a, b, [-0.1, 0.2, 0.45], aside);
        }}>
          <span className="dp-blow" data-say={hitSays(comesTo, shot.power - comesTo)}>
            {shot.power > comesTo && <Loss n={shot.power - comesTo} />}
            <Plate is="power" foe={sideOf(board, shot.from) === 'foe'}>{comesTo}</Plate>
          </span>
        </Rider>
      )}
      {mark && held?.finger && (
        <Rider stage={stage} of="aim" at={(x) => overFinger(x, lie.current!, m, held.target!, held.id, cost ? TOLD.perhaps : TOLD.sure, above)}>
          <Comes card={board.cards[held.target!]} left={then.get(held.target!) ?? null} mine={held.card} cost={cost} />
        </Rider>
      )}
      {mark && held && !held.finger && (
        <Rider stage={stage} of="aim" at={(x) => {
          const a = x.where(held.id);
          const b = x.where(held.target!);
          return a && b && beside(x, lie.current!, m, { x: a.x + held.long * 0.47, y: a.y }, b, [0.3, 0.5, 0.75, 0.1], aside);
        }}>
          <span className="dp-blow" data-say={hitSays(mark.damage, mark.loss)}>{mark.loss > 0 && <Loss n={mark.loss} />}<Plate is="power">{mark.damage}</Plate></span>
        </Rider>
      )}

      <Orders side={board.you} who="you" beat={beat} />
      <Orders side={board.foe} who="foe" beat={beat} />
      <Foe />
      <Purse held={held} lens={lens} />
      {first === 'reads' && <FirstHand m={m} onDone={() => setFirst(board.active === 'foe' ? 'they begin' : 'rests')} />}
      {first === 'rests' && <EndRests onDone={() => setFirst(null)} />}
      {first === 'they begin' && <TheyBegin onDone={() => setFirst(null)} />}
      <Hand className="dp-hand" fan={m.phone ? 10 : 7} above={!m.phone}>{(c) => <Face id={c.id} card={play.card(c.id)} size="hand" />}</Hand>
      <Controls className="dp-controls" />
    </div>
  );
}

/** Around a boat that can be fired at, open water means that boat and not the depth: as far as the frame takes a near miss
 * for a hit (`NEAR` in play.tsx). `shares`: what is held could go to that depth too. Then the ends of the hull and the water beside them are the
 * depth's: who meant the shot aims again, and who meant the move has lost no torpedo. */
function reach(b: Berth, m: Metrics, shares: boolean): CSSProperties {
  const near = m.phone ? 33 : 13, aside = shares ? -endOf(b) : near;
  const h = tall(b, m);
  return { left: b.x - b.grip / 2 - aside, top: b.y - h / 2 - near, width: b.grip + 2 * aside, height: h + 2 * near };
}
const endOf = (b: Berth): number => b.grip * 0.12;
/** What is held is shown where it would go, and nothing has happened yet: what the next tap does, for the sign that stands where it falls. */
function secondTap({ hold, by, aim, sent, ways, fires, pointer, asked: { spots } }: P): string | null {
  if (!hold || by !== 'tap' || !aim || sent || ways || fires) return null;
  const moves = spots.get(aim) ?? [], does = DOES[moves[0]?.kind];
  return !does ? null : moves[0].kind === 'play' && moves.length > 1 ? `Not chosen yet: ${pointer.current.touch ? 'tap' : 'click'} it again to choose it.` : notYet(does, pointer.current.touch);
}
const notYet = (does: string, touch: boolean) => `Nothing has happened yet: ${touch ? 'tap' : 'click'} again to ${does}.`;
const DOES: Record<string, string> = { launch: 'launch', dive: 'dive', rise: 'rise', fire: 'fire', play: 'play it' };
const depthName = (depth: number) => `${depth === 0 ? 'the ' : ''}${DEPTH_NAMES[depth]}`;

const BELOW = ['The top of the water.', 'One depth below the Surface.', 'Two depths below the Surface.', 'Three depths below the Surface.', 'Four depths below the Surface, the lowest there is.'];
/** What a depth is, what it is for, and what hides or shows the boats that lie there. */
function depthSays(board: DepthsBoard, d: number): string {
  const { lit, flare, cold } = board.depths[d];
  const here = flare ? 'A Star Shell lights it: both sides see what lies here.' : !lit ? 'The light does not reach it: a boat here must be found before it can be fired at.'
    : cold.length === 2 ? 'The light reaches it, but a Cold Layer of each side hides its boats here.' : cold.length ? `The light reaches it, but ${cold[0] === 'you' ? 'your Cold Layer hides your' : 'their Cold Layer hides their'} boats here.` : 'It lies in the light: both sides see what lies here.';
  return `${BELOW[d]} A shot loses 1 power for each depth on its way.\n${here}`;
}
const hitSays = (hits: number, lost: number) => (lost > 0 ? `It hits with ${hits}: the depths on its way take ${lost}.` : `It hits with ${hits}.`);
/** The torpedo under way, whose it is and what can be done about it. */
function shotSays(board: DepthsBoard, shot: Shot): string {
  const [by, at] = [shot.from, shot.to].map((id) => board.cards[id]?.name), all = Object.keys(shot.guards).length;
  return `${shot.seen || sideOf(board, shot.from) === 'you' ? `${by} fires` : 'Somebody fires from the dark'} at ${at}.${all && shot.seen ? ' Pull a boat with a shield here, and it takes the hit.' : ''}`;
}
/** What a boat that wears a shield can do about the torpedo; `own`: it is the one that is fired at. */
const guardSays = (answer: Answer | null, sinks: boolean, own: boolean, later: boolean): string => (later ? 'It can step in once you have found who fired.'
  : !answer ? 'Perhaps it can step in: nobody knows what lies there.'
    : `${own ? 'It can guard itself' : 'It can step in'}: it ${sinks ? 'sinks' : `takes ${answer.takes}`}, and ${answer.back ? `fires back with ${answer.back}` : 'fires nothing back'}.`);

/** The whole of a boat as it is drawn, with its tower: two taps on the tower of a shape in the dark did nothing (2026-12-24). `h`: how high the box is it stands in. */
function shape({ card, seen, who, long, grip }: Berth, h: number): CSSProperties {
  const { top, foot } = outlineOf(seen === 'dark' ? null : hullOf(card)), [up, down] = [Math.min(...top), Math.max(...foot)], more = 0.02;
  const at = (i: number) => (who === 'you' ? i : 8 - i) * 12.5, high = (y: number) => ((y - up + more) / (down - up + 2 * more)) * 100;
  const edge = (side: readonly number[], by: number) => side.flatMap((y, i) => [[at(i), high(y + by)], [at(i + 1), high(y + by)]]);
  const all = [...edge(top, -more), ...edge(foot, more).reverse()].map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`);
  return { left: (grip - long) / 2, top: h / 2 + (up - more) * long, width: long, height: (down - up + 2 * more) * long, clipPath: `polygon(${all.join(', ')})` };
}

/** Something that is carried along by the water. */
function Rider({ stage, of, at, className = '', children }: { stage: React.RefObject<Stage>; of: string; at: (s: Stage) => { x: number; y: number } | null; className?: string; children: ReactNode }) {
  const own = useRef<HTMLDivElement>(null);
  const where = useRef(at);
  where.current = at;
  useLayoutEffect(() => {
    const s = stage.current;
    if (!s) return;
    s.follow(of, own.current, () => where.current(s));
    return () => s.follow(of, null);
  });
  return <div ref={own} className={`dp-rider ${className}`}>{children}</div>;
}

/** What an order in the hand would do to this boat, where the board does not say it by itself: what a doctrine gives each of mine, and whom of theirs it keeps from stepping in. */
function orderAt({ name = '' }: Card, mine: boolean, card: Card, unguards: boolean): ReactNode {
  if (unguards || name === 'Air Cover') return mine ? null : <Guard who="nobody" />;
  if (!mine) return null;
  if (name === 'Black Sea Doctrine') return card.seen ? null : <Plate is="power">1</Plate>;
  return name.endsWith('Doctrine') || name === 'Twin Screws' ? ORDERS[name]?.(false, true) ?? null : null;
}

/** What a shot under a finger comes to, over the finger: their hull and what is left of it, and what my boat may lose if somebody steps in. */
function Comes({ card, left, mine, cost }: { card: Card; left: number | null; mine: Card; cost?: Risk }) {
  const is = card.left ?? 0, lost = cost && cost.left !== null ? (mine.left ?? 0) - cost.left : null;
  return (
    <span className="dp-blow dp-comes" role="img" aria-label={`${card.name}: hull ${is}, would be ${left ?? is}${cost ? `. ${mine.name} may ${cost.left === 0 ? 'sink' : `lose ${lost ?? 'something'}`}` : ''}`}>
      <Plate is="hull" max={card.hull}>{is}</Plate><To />{left === 0 ? <Skull /> : <Plate is="hull" max={card.hull} then="less">{left ?? is}</Plate>}
      {cost && <span className="dp-cost"><Guard who={cost.open ? 'may' : 'can'} /><img className="dp-cost-boat" src={hullUrl(hullOf(mine))} alt="" draggable={false} /><Plate is="hull" maybe>{cost.left === 0 ? <Skull /> : lost === null ? '?' : `−${lost}`}</Plate></span>}
    </span>
  );
}

function Boat({ b, m, stage, struck, lie, comes: sinks, then, may, told, quiet, grows, saved, nobody, guards, stepsIn, later, own, found, lensed, usable, look, again }: {
  b: Berth; m: Metrics; stage: React.RefObject<Stage>; struck: Struck;
  /** Where each boat's numbers lie, from its middle. */
  lie: React.RefObject<Map<string, Box>>;
  /** Its card is on its way into the water, and it sinks to its place from there. */
  comes: boolean;
  /** Its hull if you let go now, and what may come of it beside. */
  then?: number; may?: Risk;
  /** A finger points at it: its numbers stand over the finger. */
  told: boolean;
  quiet: boolean;
  /** A shot has just made it stronger: which of those boats it is. */
  grows?: number;
  /** Nobody on my side can guard against what they fire now. */
  nobody: boolean;
  /** Another has taken the torpedo that was meant for it. */
  saved: boolean;
  /** What comes of it if it steps into the torpedo's way; null: nobody knows whether it can. `later`: it cannot before they know who fired. */
  guards?: Answer | null; later: boolean;
  /** Of one of mine while I choose: it can guard on their turn; false: with this move it no longer can. */
  stepsIn?: boolean;
  /** The torpedo is meant for it. */
  own: boolean;
  /** What is held finds it, where it would be laid now. */
  found: boolean;
  /** Nothing has happened yet: what the next tap on it does. */
  again: string | null;
  lensed: boolean; usable: boolean; look: boolean;
}) {
  const { el, hold, open, table, preview, lands } = usePlay<DepthsBoard>();
  const { id, card, who } = b;
  const mine = who === 'you';
  const w = b.grip;
  const h = tall(b, m);
  useLayoutEffect(() => {
    const s = stage.current;
    const own = el(`thing:${id}`);
    if (!s || !own) return;
    s.follow(id, own, () => {
      const p = s.where(id);
      const tags = lie.current!.get(id);
      return p && { x: p.x - w / 2, y: p.y - h / 2, hangs: tags && { left: w / 2 + tags.x - tags.w / 2, foot: h / 2 + tags.y + tags.h / 2 } };
    });
    return () => s.follow(id, null);
  });
  const dark = !mine && !card.seen;
  useLayoutEffect(() => { // theirs: what is left to be known of it comes with the dark
    const tags = dark ? el(`thing:${id}`)?.querySelector('.dp-tags') : null, late = (stage.current?.darkIn(id) ?? 0) * 1000;
    if (tags && late && typeof tags.animate === 'function') fromNow(tags.animate([{ opacity: 0 }, { opacity: 0, offset: late / (late + 160) }, { opacity: 1 }], { duration: late + 160 }));
  }, [dark]);
  const spot = !!hold && open(`thing:${id}`);
  const holds = hold?.source ? table.board?.cards[hold.source] as Card | undefined : undefined, meant = dark && !spot && !!holds?.loaded && !holds.waits && isBoat(holds); // pulled onto one that nobody has found, a boat that could fire is meant to: it says why she cannot, and does not go to that depth instead (2026-12-29)
  const gives = !!hold && !mine && !spot && !meant && open(`place:depth_${b.depth}`); // a boat pulled to that depth goes there, and is not held up by a hull it cannot fire at, nor by the numbers on it
  const shares = spot && !mine && open(`place:depth_${b.depth}`);
  const numbers = b.seen !== 'dark' && typeof card.left === 'number';
  const { then: will, came } = useArrival(card.left, then === undefined || then === card.left ? null : then, lands), changes = will !== null, comes = came ? null : will, now = useLeft(struck, id, card.left); // the blow has struck: nothing is foreseen any more
  const lit = b.depth <= (table.board?.light ?? 0), helpless = nobody && !!card.loaded && !card.keys?.includes('Aircraft');
  const seen = mine ? preview?.change(`${id}.seen`)?.to : undefined; // what the move in the hand would make of it
  const sure = then ?? card.left ?? 0; // only what is worse than that is worth a word
  const perhaps = dearer(may, sure);
  const loads = mine && card.loaded === false && preview?.change(`${id}.loaded`)?.to === true ? (preview.board as DepthsBoard).cards[id] : undefined; // an order was held over a boat that it would load, and nothing on her changed (2026-12-28)
  const order = preview?.move.kind === 'play' ? table.board!.cards[preview.move.source!] as Card : undefined, deeper = order && card.kind === 'boat' ? preview!.change(`${id}.depth`)?.to : undefined;
  const does = order && !deeper && card.kind === 'boat' ? orderAt(order, mine, card, !!(preview!.board as DepthsBoard).you.unguarded && !table.board!.you.unguarded) : null; // an order that needs no target showed its price and nothing of what it would do (2026-12-29)
  const becomes = preview && (order || PLACES.test(preview.move.kind)) ? preview.change(`${id}.power`)?.to : undefined; // at another depth, or beside another boat, it is as strong as that
  return (
    <Thing
      id={id} className="dp-boat" data-own-way="" data-side={who} data-seen={b.seen} data-dark={dark ? '' : undefined} data-comes={sinks ? '' : undefined} data-flag={card.flagship ? '' : undefined}
      data-quiet={quiet ? '' : undefined} data-saved={saved ? '' : undefined} data-told={told ? '' : undefined} data-lensed={lensed ? '' : undefined} data-spot={spot ? '' : undefined} data-usable={usable ? '' : undefined} data-small={b.k < 0.8 ? '' : undefined} data-lowest={b.depth === LOWEST ? '' : undefined} data-gives={gives || shares ? '' : undefined} data-meant={meant ? '' : undefined}
      style={{ width: w, height: h, zIndex: usable && table.board?.shot ? 19 : spot ? 18 : (mine ? 14 : dark ? 11 : 12) + (changes ? 4 : 0) }} // who can step in, or be fired at, lies on top
      label={card.name}
    >
      {!gives && !shares && <i className="dp-shape" style={shape(b, h)} />}
      {shares && <i className="dp-core" style={{ left: endOf(b), right: endOf(b) }} />}
      <span className="dp-tags">
        {guards !== undefined && <Guard who={later ? 'later' : !guards ? 'may' : own ? 'back' : 'can'} data-say={guardSays(guards, guards?.hull_left[id] === 0, own, later)} />}
        {mine && helpless && <Guard who="nobody" data-say="It cannot step in: nobody can guard against their shots this turn." />}
        {stepsIn !== undefined && <Guard key={`${stepsIn}`} who="can" data-goes={stepsIn ? undefined : ''} data-say="It can step in on their turn. Once it has fired, it cannot." />}
        {(typeof deeper === 'number' || does) && <span className="dp-would">{typeof deeper === 'number' ? <><Down up={deeper < (card.depth ?? 0)} /><Pennant depth={deeper} /></> : does}</span>}
        {numbers && (
          <span className="dp-hull" data-came={came ? '' : undefined} role="img" aria-label={`Hull ${now}${changes ? `, would be ${will}` : ''}`}>
            <Plate is="hull" foe={!mine} max={card.hull}>{now}</Plate>
            {comes !== null && <><To /><Plate is="hull" foe={!mine} max={card.hull} then={comes > (now ?? 0) ? 'more' : comes > 0 ? 'less' : 'none'}>{comes}</Plate></>}
            {perhaps && <><To /><span className="dp-maybe" data-say={`If ${perhaps.ours ? 'yours fires back' : 'another boat steps in'}, this one ${perhaps.left === 0 ? 'sinks' : perhaps.left === null ? 'may be hit' : `may be left with ${perhaps.left} hull`}.${perhaps.open && perhaps.left !== null ? ' A dark boat may do worse.' : ''}`}><Plate is="hull" maybe>{perhaps.left === 0 ? <Skull /> : perhaps.left ?? '?'}</Plate></span></>}
          </span>
        )}
        {numbers && card.kind === 'boat' && (
          <span key={card.power} className="dp-power" data-grows={grows === undefined ? undefined : ''} style={{ '--late': `${(grows ?? 0) * 70}ms` } as CSSProperties} role="img" aria-label={`Power ${card.power ?? 0}${typeof becomes === 'number' ? `, would be ${becomes}` : ''}${loads ? ', would be loaded' : ''}`}>
            <Plate is="power" foe={!mine} tube={card.loaded === false ? 'spent' : mine && canFire(card) ? 'fires' : card.waits ? 'waits' : undefined}>{may?.back ?? card.power ?? 0}</Plate>
            {(typeof becomes === 'number' || loads) && <><To /><Plate is="power" foe={!mine} tube={loads && canFire(loads) ? 'fires' : undefined} then={typeof becomes === 'number' && becomes < (card.power ?? 0) ? 'less' : 'more'}>{typeof becomes === 'number' ? becomes : card.power ?? 0}</Plate></>}
          </span>
        )}
        {card.next && b.seen !== 'dark' && <Soon next={card.next} mine={mine} says={toReader(card)} />}
        {mine && (!lit || !card.seen || seen !== undefined) && <Eye shut={!(seen ?? card.seen)} then={seen !== undefined} data-say={seen === undefined ? undefined : `After this they ${seen ? 'see it' : 'no longer see it'}.`} />}
        {dark && (spot || found ? <Eye then data-say="It is found, and that costs no Sonar." /> : <Look card={card} off={!look} />)}{/* to be found by what is held, and then it costs nothing */}
      </span>
      {again !== null && <Again data-say={again} />}
    </Thing>
  );
}

const DRONE = hullOf({ art: 'saber_strike_drone' });
/** What a boat will do by itself when its side's next turn begins, or this one ends. */
function Soon({ next: { mine: blast, power, boats }, mine, says }: { next: Next; mine: boolean; /** Her own rule: what is said once is not said again. */ says?: string }) {
  const { room } = usePlay<DepthsBoard>().board, [their, they] = mine ? ['your', 'the enemy'] : ['their', 'your'];
  if (blast) return <span className="dp-power" role="img" aria-label={`${blast} damage`} data-say={`At the start of ${their} turn it does ${blast} damage to ${they} boat with the most hull at its depth.`}><Plate is="power" foe={!mine}>{blast}</Plate></span>;
  if (power) return <span className="dp-soon" data-say={says || `At the end of ${their} turn it has ${power} more power, if it is dark then.`}>+{power}</span>;
  return boats !== undefined ? <span className="dp-soon" data-none={boats ? undefined : ''} role="img" aria-label={`${boats} more`} data-say={boats && says ? says : `At the start of ${their} turn it launches ${boats ? 'a Quick Drone' : `no Drone: ${room} boats lie at the Surface already, and there is room for no more`}.`}>+{boats}<img src={hullUrl(DRONE)} alt="" draggable={false} /></span> : null;
}
/** What a standing order will do to a Flagship at the end of its side's turn, as things lie now. */
function Hits({ next: { hits = 0, most = hits }, who }: { next: Next; who: 'you' | 'foe' }) {
  const [their, flag] = who === 'you' ? ['your', 'their'] : ['their', 'your'], n = most > hits ? `${hits} to ${most}` : hits;
  return <span className="dp-hits" role="img" aria-label={`${n} damage next`} data-say={`At the end of ${their} turn: ${n} damage to ${flag} Flagship, by the boats that are dark now.${most > hits ? ' A shape nobody has found may be a mine, which does not count.' : ''}`}><Plate is="power" foe={who === 'foe'} maybe={most > hits}>{most > hits ? `${hits}–${most}` : hits}</Plate></span>;
}

/** Moves that bring a boat to another depth, or another boat beside it: its power may hang on both. */
const PLACES = /^(launch|dive|rise|play)$/;

/** What it costs to see what lies there. */
function Look({ card, off }: { card: Card; off: boolean }) {
  return (
    <>
      <span className="dp-look" data-off={off ? '' : undefined} data-say={`Looking costs ${card.look ?? 0} Sonar.`}><Plate is="sonar">{card.look ?? 0}</Plate></span>
      {card.kind === 'dark' && card.paid && <Paid of={card.paid} />}
    </>
  );
}

/** The boat a card would be. */
function Ghost({ held, m, stage, lit, again }: { held: Held; m: Metrics; stage: React.RefObject<Stage>; lit: boolean; again: string | null }) {
  const { hull, card, id } = held, gap = held.lies?.(usePlay<DepthsBoard>().pointer.current.x);
  const there = card.there?.[held.depth!]; // its power hangs on the depth, and the depths are compared here
  const w = gap?.long ?? held.long, h = tall({ high: (w * hull.h) / hull.w }, m);
  return (
    <Rider stage={stage} of={`ghost-${id}`} at={(s) => {
      const p = s.where(id);
      return p && { x: p.x - w / 2, y: p.y - h / 2 };
    }}>
      <Thing id={id} ghost className="dp-boat dp-ghost" data-seen="hull" data-small={gap && gap.k < 0.8 ? '' : undefined} data-lowest={held.depth === LOWEST ? '' : undefined} style={{ width: w, height: h }}>
        <span className="dp-tags">
          <Plate is="hull" max={card.hull}>{there?.left ?? card.hull ?? 0}</Plate>
          {card.kind === 'boat' && <Plate is="power" tube={there?.loaded === false ? 'spent' : card.waits ? 'waits' : undefined}>{there?.power ?? card.power ?? 0}</Plate>}
          {!lit && there && <Eye shut={!there.seen} />}
        </span>
      </Thing>
      {again !== null && <Again style={{ left: w / 2 }} data-say={again} />}{/* the boat is no card yet that a finger could ask about: the sign is told by itself */}
    </Rider>
  );
}

const rounds = (n: number) => (n === 1 ? 'next round' : `in ${n} rounds`);

/** Where the light stands, and in how many rounds it goes one deeper. */
function Sun({ board, m }: { board: DepthsBoard; m: Metrics }) {
  const { bind, look, preview } = usePlay<DepthsBoard>(), then = preview?.change('light_sinks_in')?.to, goes = preview?.change('light')?.to;
  const n = board.light_sinks_in, by = board.light_by_cards ?? 0;
  const y = Math.min(lightEdge(m, board.light), m.band[4] + 20);
  return (
    <button
      type="button" className="dp-sun" ref={bind('sun')} style={{ left: m.lead, top: y }} onClick={(e) => look('', true, e.currentTarget)} aria-label={`The light: ${DEPTH_NAMES[board.light]}`}
      data-say={`Everything down to ${depthName(board.light)} lies in the light: both sides see it.${n === null ? '' : `\nThe light goes one depth down ${rounds(n)}.`}${by ? `\n${Math.abs(by) > 1 ? 'Cards have' : 'A card has'} taken it ${Math.abs(by)} ${by > 0 ? 'deeper' : 'higher'}.` : ''}`}
    ><Disc>{n}</Disc>{(typeof then === 'number' || typeof goes === 'number') && <em>{typeof goes === 'number' && <svg className="dp-down" viewBox="0 0 24 22" data-up={goes < board.light ? '' : undefined} aria-hidden><path d="M3 5L12 16L21 5" fill="none" stroke="#ffe9b4" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /></svg>}{typeof then === 'number' && <><To />{then}</>}</em>}</button>
  );
}

interface Going { beat: DepthsBeat | null; who: 'you' | 'foe'; ms: number; el: P['el']; stage: React.RefObject<Stage> }
/** A card that is played goes to where it does its work: out of the hand, or from where it was held up to be read. Where it was is known only before the board changes. */
class Goes extends Component<Going> {
  private own = createRef<HTMLDivElement>();
  private back = createRef<HTMLSpanElement>();

  getSnapshotBeforeUpdate(before: Going): Errand['card'] {
    const { beat, el } = this.props;
    if (!beat || beat === before.beat || still()) return null;
    if (beat.unseen) { // out of their hand, as small as it stands there
      const face = this.back.current!.querySelector<HTMLElement>('.dp-face')!, r = this.own.current!.parentElement!.querySelector('[data-their-hand] svg')?.getBoundingClientRect();
      return r?.width ? { el: copyOf(face), w: face.offsetWidth, grown: r.height / face.offsetHeight, at: { x: r.left + r.width / 2, y: r.top + r.height / 2 } } : null;
    }
    const id = CSS.escape(beat.card!), all = [document.querySelector(`.t-held[data-card="${id}"]:not([hidden]) .t-held-card`), document.querySelector(`.t-announce-card[data-card="${id}"]`), el(`thing:${beat.card}`)];
    for (const from of all) {
      const face = from?.querySelector<HTMLElement>('.dp-face'), r = face?.getBoundingClientRect();
      if (face && r?.width) return { el: copyOf(face), w: face.offsetWidth, grown: r.height / face.offsetHeight, at: { x: r.left + r.width / 2, y: r.top + r.height / 2 } };
    }
    return null;
  }

  componentDidUpdate(before: Going, _: unknown, card: Errand['card'] = null) {
    const { beat, who, ms, el, stage } = this.props;
    if (!beat || beat === before.beat || !stage.current) return;
    const into = beat.unseen ? 'sea' : beat.into!, at = beat.depth, place = () => (into === 'orders' ? el(`thing:${beat.card}`) : into === 'sun' ? el('sun') : into === 'rack' ? el(who === 'you' ? 'torpedoes' : 'their torpedoes') : null);
    if (card) {
      Object.assign(card.el.style, { width: `${card.w}px`, height: `${card.w}px` });
      this.own.current!.append(card.el);
    }
    stage.current.carry({
      who, to: beat.to!, into, depth: at, ms: into === 'sea' ? Math.min(ms * 0.72, 340) : ms, card,
      spot: into === 'hull' || into === 'bow' || into === 'sea' ? null : () => {
        const r = place()?.getBoundingClientRect();
        return r?.width ? { at: { x: r.left + r.width / 2, y: r.top + r.height / 2 }, w: into === 'orders' ? r.width : r.width * 0.36 } : null;
      },
      unguards: beat.unguards,
      there: () => {
        const at = place();
        if (!at || still() || typeof at.animate !== 'function') return;
        if (into === 'orders') at.style.visibility = 'visible';
        fromNow(at.animate([{ scale: '1' }, { scale: into === 'sun' ? '1.35' : '1.1', offset: 0.3, easing: 'ease-out' }, { scale: '1' }], { duration: 260 }));
      },
    });
  }

  render() {
    return <><span ref={this.back} className="dp-goes-back" aria-hidden><Face id="?" card={undefined} size="hand" /></span><div ref={this.own} className="dp-goes" aria-hidden /></>;
  }
}

/** Whether a standing order does its work in this beat: its small card lights up then. */
function works({ name, waits }: Partial<Card>, beat: DepthsBeat | null, who: 'you' | 'foe', board: DepthsBoard): boolean {
  if (!beat || !name || waits) return false;
  if (beat.strikes === name) return beat.whose === who;
  const of = (id?: string) => (id !== undefined && sideOf(board, id) === who ? board.cards[id] : undefined);
  return name === 'Wolfpack Doctrine' ? beat.kind === 'fire' && !!of(beat.from) && board[who].shots > 0 : name === 'Air Cover' ? beat.kind === 'fire' && of(beat.from)?.name === 'Drone' : false;
}
function Orders({ side, who, beat }: { side: Side; who: 'you' | 'foe'; beat: DepthsBeat | null }) {
  const { board } = usePlay<DepthsBoard>(), comes = beat?.into === 'orders' || beat?.into === 'layer' ? beat.card : undefined; // still on its way to its place
  if (!side.standing.length && !side.unguarded) return null;
  return (
    <div className="dp-orders" data-side={who}>
      {side.standing.map((id) => (
        <Thing key={id} id={id} className="dp-order" data-own-way="" data-works={works(board.cards[id] ?? {}, beat, who, board) ? '' : undefined} style={{ visibility: id === comes ? 'hidden' : undefined }}><Painting art={board.cards[id]?.art} width={170} />{/* the one its card had in the hand: it is there at once */}
          {ORDERS[board.cards[id]?.name] && <span className="dp-order-does" aria-hidden>{ORDERS[board.cards[id].name](who === 'foe', !!board.cards[id].waits)}</span>}
          {board.cards[id]?.at !== undefined && <Pennant depth={board.cards[id].at!} />}
          {board.cards[id]?.next?.hits !== undefined && <Hits next={board.cards[id].next!} who={who} />}</Thing>
      ))}
      {side.unguarded && <span className="dp-flag"><Guard who="nobody" data-say={`Nobody can guard against ${who === 'you' ? 'your' : 'their'} shots this turn.`} /></span>}
    </div>
  );
}

/** What a side has lost. It is a sign of its own, whatever lies on top: the wreck that is drawn is not that boat. */
function Wrecks({ who }: { who: 'you' | 'foe' }) {
  const { board } = usePlay<DepthsBoard>(), lie = board[who].wreck.length, label = `${who === 'you' ? 'Your' : 'Their'} wrecks`;
  const says = 'Boats that have sunk, and orders that have done their work.';
  return (
    <Pile of={`${who}.wreck`} label={label} says={says}>
      <Wreck />{lie > 0 && <i className="dp-lost" data-own-touch="" role="img" aria-label={`${label}: ${lie}`} data-say={`${label}: ${lie}. ${says} Press it to see them.`} />}
    </Pile>
  );
}
function Foe() {
  const { board: { foe }, bind } = usePlay<DepthsBoard>();
  return (
    <div className="dp-foe">
      <Wrecks who="foe" />
      <Pile of="foe.library" label="Their deck"><Chart /></Pile>
      <span className="dp-count" data-their-hand="" role="img" aria-label={`Cards in their hand: ${foe.hand_size}`} data-say="They draw one at the start of each of their turns."><Chart /><Chart /><Stat of="foe.hand_size" floats={false} label="Cards in their hand" /></span>
      <span role="img" aria-label={`Their Sonar: ${foe.sonar}`} data-say={`It pays for looking at your dark boats, and for diving. They get ${foe.sonar_a_turn} more each turn.`}><Plate is="sonar">{foe.sonar}</Plate></span>
      <span role="img" aria-label={`Their Torpedoes: ${foe.torpedoes}`} data-say={`They pay for boats and orders. They get ${foe.torpedoes_a_turn} more each turn.`} ref={bind('their torpedoes')}><Plate is="torpedo">{foe.torpedoes}</Plate></span>
    </div>
  );
}

/**
 * The Sonar glass comes out of its socket. It is pulled onto a dark shape and let go; or the shape is pressed, which
 * brings the glass there with its price, and pressed again.
 */
function useLens(root: React.RefObject<HTMLDivElement>) {
  const play = usePlay<DepthsBoard>();
  const { table, hold, sent, rest } = play;
  const own = useRef<HTMLSpanElement>(null);
  const looks = table.yours && !hold && !sent ? table.moves.filter((x) => x.kind === 'look') : [];
  const [lies, setLies] = useState<{ over: Move | null; armed: boolean } | null>(null); // null: in its socket
  const now = useRef({ play, looks, lies });
  now.current = { play, looks, lies };
  const from = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(false);

  const back = () => {
    from.current = null;
    if (!now.current.lies) return;
    setLies(null);
    now.current.play.rest(null);
  };
  const lay = (over: Move | null, armed: boolean) => {
    setLies({ over, armed });
    now.current.play.rest(over && over.why_not === null ? over : null);
  };
  const use = (move: Move | null) => {
    back();
    if (move?.why_not) now.current.play.note(move.why_not, 'sonar');
    else if (move) now.current.play.make(move);
  };
  /** The dark shape a point lies on, or the nearest within a fingertip. */
  const under = (x: number, y: number, near: number): Move | null => {
    let best: [number, Move] | null = null;
    for (const move of now.current.looks) {
      const r = now.current.play.el(`thing:${move.targets[0]}`)?.getBoundingClientRect();
      if (!r) continue;
      const off = Math.hypot(Math.max(r.left - x, 0, x - r.right), Math.max(r.top - y, 0, y - r.bottom));
      const far = off + Math.hypot((r.left + r.width / 2 - x) / 4, r.top + r.height / 2 - y) / 1000;
      if (off <= near && (!best || far < best[0])) best = [far, move];
    }
    return best && best[1];
  };
  /** Whether a point is on the glass while it lies there large: it is the glass that is touched, whatever is drawn under it. */
  const onGlass = (x: number, y: number): boolean => {
    const r = now.current.lies?.armed ? own.current?.getBoundingClientRect() : undefined;
    return !!r && Math.hypot(x - r.left - r.width / 2, y - r.top - r.height / 2) <= r.width / 2;
  };
  const put = (x: number, y: number, glide = '') => {
    own.current!.style.transition = glide;
    own.current!.style.translate = `${x}px ${y}px`;
  };

  /** Out of its socket, or from the last shape, onto this one: large, with its price. */
  const goes = (move: Move) => {
    const { play: p, lies: l } = now.current, glass = p.el('sonar')!.getBoundingClientRect(), shape = p.el(`thing:${move.targets[0]}`)!.getBoundingClientRect();
    if (!l) put(glass.left + glass.width / 2, glass.top + glass.height / 2);
    own.current!.getBoundingClientRect(); // it starts from there
    put(shape.left + shape.width / 2, shape.top + shape.height / 2, 'translate .22s cubic-bezier(.3, .8, .3, 1)');
    p.look(null);
    lay(move, true);
  };

  useLayoutEffect(() => {
    if (lies && (!looks.length || (lies.over && !looks.includes(lies.over)))) back(); // the match has moved on
  });
  // Pressed while the last blow was still being shown: the frame gives that press its turn, and had pointed the shape out its own way. The glass lay in its socket, and it
  // took two more presses to look (2026-12-29).
  const { marked, drop } = play;
  useLayoutEffect(() => {
    if (marked?.kind !== 'look') return;
    drop();
    if (now.current.lies?.armed && now.current.lies.over?.id === marked.id) use(marked);
    else goes(marked);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [marked, drop]);
  const lain = useRef(lies);
  useEffect(() => { // it leaves its socket, comes over a shape, and goes home; the look itself is heard as it goes out
    const was = lain.current;
    lain.current = lies;
    if (!lies !== !was) say(lies ? 'lift' : sent ? 'drop' : 'back');
    else if (lies?.over && lies.over !== was?.over) say('aim');
  }, [lies, sent]);
  const { look, looking } = play;
  useLayoutEffect(() => {
    if (lies?.armed && looking && !looking.pinned) look(null); // the glass lies there: nothing over it
  }, [lies, look, looking]);
  useLayoutEffect(() => {
    const el = root.current!;
    let on: { id: string; x: number; y: number } | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const down = (e: PointerEvent) => {
      const at = e.target as Element;
      const thing = onGlass(e.clientX, e.clientY) ? now.current.lies!.over!.targets[0] : at.closest<HTMLElement>('[data-dark]')?.dataset.thing;
      on = null;
      if (thing === undefined || now.current.play.hold || e.button !== 0) {
        if (now.current.lies?.armed) back();
        return;
      }
      if (!now.current.looks.length) return; // it is read like any other card
      e.stopPropagation();
      on = { id: thing, x: e.clientX, y: e.clientY };
      clearTimeout(timer);
      if (e.pointerType !== 'mouse') {
        timer = setTimeout(() => {
          if (on) now.current.play.look(on.id, true);
          on = null;
        }, PRESS_MS);
      }
    };
    const up = (e: PointerEvent) => {
      clearTimeout(timer);
      const was = on;
      on = null;
      if (!was || Math.hypot(e.clientX - was.x, e.clientY - was.y) > 12) return;
      const { lies: l, play: p } = now.current;
      const move = l?.over && onGlass(was.x, was.y) ? l.over : under(was.x, was.y, 0) ?? now.current.looks.find((x) => x.targets[0] === was.id) ?? null;
      if (!move || (l?.armed && l.over === move)) use(move);
      else if (move.why_not) p.note(move.why_not, 'sonar');
      else goes(move);
    };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape' && !isAside()) back(); };
    el.addEventListener('pointerdown', down, true);
    window.addEventListener('pointerup', up);
    window.addEventListener('keydown', key);
    return () => {
      clearTimeout(timer);
      el.removeEventListener('pointerdown', down, true);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('keydown', key);
    };
    // Everything in there reads `now`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [root]);
  useLayoutEffect(() => () => rest(null), [rest]);

  return {
    own,
    out: lies !== null,
    over: lies?.over ?? null,
    armed: !!lies?.armed,
    hand: {
      onPointerDown: (e: React.PointerEvent) => {
        if (e.button !== 0 || !looks.length) return;
        from.current = { x: e.clientX, y: e.clientY };
        moved.current = false;
        e.currentTarget.setPointerCapture(e.pointerId);
      },
      onPointerMove: (e: React.PointerEvent) => {
        if (!from.current || (!moved.current && Math.hypot(e.clientX - from.current.x, e.clientY - from.current.y) < 9)) return;
        if (!moved.current) play.look(null);
        moved.current = true;
        put(e.clientX, e.clientY);
        const move = under(e.clientX, e.clientY - (e.pointerType === 'mouse' ? 0 : 30), 36); // a finger holds it from below
        if (!lies || move !== lies.over) lay(move, false);
      },
      onPointerUp: () => (moved.current ? use(lies?.over ?? null) : back()),
      onPointerCancel: back,
      onClickCapture: (e: React.MouseEvent) => { if (moved.current) e.stopPropagation(); }, // the end of a pull is no click
    },
  };
}

type Lens = ReturnType<typeof useLens>;

/** What you have to spend: Sonar in the glass, Torpedoes in the rack. While something is held, what it would leave. */
function Purse({ held, lens: { own, out, over, armed, hand } }: { held: Held | null; lens: Lens }) {
  const { board, preview, look, bind } = usePlay<DepthsBoard>();
  const { you } = board;
  const price = held && !isBoat(held.card) ? held.card.price ?? [0, 0] : [0, 0];
  const after = (key: 'torpedoes' | 'sonar', spent: number) => {
    const c = preview?.change(`you.${key}`);
    return typeof c?.to === 'number' ? c.to : you[key] - spent;
  };
  const t = after('torpedoes', price[0]);
  const s = after('sonar', price[1]);
  const tells = (e: React.MouseEvent) => look('', true, e.currentTarget as HTMLElement);
  const rack = Math.max(you.torpedoes, 0);
  const most = useRef(rack); // those that are paid are still there to go
  most.current = Math.max(most.current, rack);
  return (
    <div className="dp-purse">
      <button
        type="button" className="dp-dial" ref={bind('sonar')} onClick={tells} {...hand} data-say={`It pays for looking and for diving. ${you.sonar_a_turn} more each turn, up to ${board.cap}.\nTo look, pull the glass onto a dark shape.`}
        style={{ backgroundImage: `url(${glassUrl})` }} data-out={out ? '' : undefined} aria-label={`${you.sonar} Sonar${s === you.sonar ? '' : `, would be ${s}`}`}
      ><b key={you.sonar}>{you.sonar}</b>{s !== you.sonar && <em><To />{s}</em>}</button>
      <span ref={own} className="dp-lens" data-out={out ? '' : undefined} data-over={over ? '' : undefined} data-armed={armed ? '' : undefined} data-poor={over?.why_not ? '' : undefined} style={{ '--glass': `url(${glassUrl})` } as CSSProperties} aria-hidden>
        {over && <b>{board.cards[over.targets[0]]?.look}</b>}
      </span>
      <button type="button" className="dp-rack" ref={bind('torpedoes')} onClick={tells} data-say={`They pay for boats and orders. ${you.torpedoes_a_turn} more each turn, up to ${board.cap}.`} aria-label={`${you.torpedoes} Torpedoes${t === you.torpedoes ? '' : `, would be ${t}`}`}>
        <span className="dp-tubes">
          {Array.from({ length: most.current }, (_, i) => <i key={i} data-paid={i >= rack ? '' : undefined} data-gone={i >= t ? '' : undefined} style={{ '--i': i % 5, '--o': i % 2, '--c': Math.floor(i / 5), '--n': i - rack } as CSSProperties} />)}
        </span>
        <b key={you.torpedoes}>{you.torpedoes}</b>{t !== you.torpedoes && <em><To />{t}</em>}
      </button>
      <span className="dp-piles">
        <Pile of="you.library" label="Your deck"><Chart /></Pile>
        <Wrecks who="you" />
      </span>
    </div>
  );
}

