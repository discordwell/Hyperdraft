/**
 * Every blow is seen, and looks like the one who deals it. The frame sends a fighter at what it strikes; here it gets its
 * own way of going there (a beast leaps, a rogue is gone and then there, a mage stays and throws a moon), and its glass
 * bursts where it lands. Spells, powers, Embers and traps throw theirs from where they come.
 */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { usePlay } from '../../kit';
import { still } from '../../kit/motion';
import type { Layout } from './layout';
import { drawBlow, HIT, type Blow, type Look } from './paint/blow';
import { known, type Card, type Hearthstone } from './types';

type Spot = { x: number; y: number };

const LONG = 640;
/** The frame's own strike (`kit/motion.tsx`): there and back in this time, there at this share of it, and so much of the way. */
const STRIKE = { ms: 340, there: 0.4, far: 0.55 };
const THROWS: ReadonlySet<Look> = new Set<Look>(['Mage', 'Priest', 'Shaman', 'Warlock', 'Hunter', 'Dragon']);

/** Its middle as it is laid out, wherever it is on its way to. */
function middle(e: HTMLElement | null): Spot | undefined {
  const root = e?.closest<HTMLElement>('.hs'), corner = root?.getBoundingClientRect();
  if (!e || !corner) return undefined;
  let x = e.offsetWidth / 2 + corner.left, y = e.offsetHeight / 2 + corner.top;
  for (let p: HTMLElement | null = e; p && p !== root; p = p.offsetParent as HTMLElement | null) { x += p.offsetLeft; y += p.offsetTop; }
  return { x, y };
}

const lookOf = (card: Card): Look => (card.tribe === 'Beast' ? 'Beast' : card.class === 'Neutral' && card.name.includes('Dragon') ? 'Dragon' : (card.class as Look));

/** What stands on the board and can be hit. */
const standing = (b: Hearthstone) => [b.you.hero, b.foe.hero, ...b.you.minions, ...b.foe.minions];

/** Who lost something between two boards, and how much; below 0, who got it back. */
function changed(was: Hearthstone, now: Hearthstone): Map<string, number> {
  const out = new Map<string, number>();
  for (const who of ['you', 'foe'] as const) {
    const lost = was[who].life + was[who].armor - now[who].life - now[who].armor;
    if (lost > 0 || now[who].life > was[who].life) out.set(now[who].hero, lost || -1);
    for (const id of was[who].minions) {
      const a = was.cards[id], b = now.cards[id], stands = now.you.minions.includes(id) || now.foe.minions.includes(id);
      if (!known(a)) continue;
      if (!stands) {
        if (now[who].graveyard.includes(id) || !b) out.set(id, a.health ?? 1);
      } else if (known(b)) {
        const less = (a.health ?? 0) - (b.health ?? 0), broke = a.keywords?.includes('Shield') && !b.keywords?.includes('Shield');
        if (less > 0 || broke) out.set(id, Math.max(1, less));
        else if (less < 0 && a.max_health === b.max_health) out.set(id, less);
      }
    }
  }
  return out;
}

export function Blows({ l }: { l: Layout }) {
  const { board, table: { step, beat, lookingBack }, el } = usePlay<Hearthstone>();
  const sheet = useRef<HTMLCanvasElement>(null), going = useRef(new Set<{ blow: Blow; t0: number }>()), frame = useRef(0);
  const was = useRef<{ board: Hearthstone; n: number; spots: Map<string, Spot>; beat: typeof beat; shown: Set<string> } | null>(null);

  /** Where the middle of each now is. */
  const measured = () => {
    const spots = new Map<string, Spot>();
    for (const id of standing(board)) { const s = middle(el(`thing:${id}`)); if (s) spots.set(id, s); }
    return spots;
  };
  // Once the board is laid out to its measure (`l`): what falls next is hit where it stood.
  useEffect(() => {
    if (was.current) was.current.spots = measured();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board, l]);

  useLayoutEffect(() => {
    const root = sheet.current?.closest<HTMLElement>('.hs');
    if (!root || !step) return;
    const { u } = l, spots = measured();
    const before = was.current, shown = before && before.n === step.n ? before.shown : new Set(before?.beat ? before.shown : []);
    const next = before !== null && step.n === before.n + 1 && step.undoes === null;
    was.current = { board, n: step.n, spots, beat, shown };
    if (!before || lookingBack || still()) return;

    const spot = (id: string) => spots.get(id) ?? before.spots.get(id);
    const card = (id: string | null) => { const c = id === null ? undefined : board.cards[id] ?? before.board.cards[id]; return known(c) ? c : undefined; };
    const land = (look: Look, from: Spot | undefined, id: string, much: number, thrown: boolean, late = 0) => {
      const to = spot(id);
      if (!to) return;
      const hero = id === board.you.hero || id === board.foe.hero, size = 0.78 + Math.min(Math.abs(much), 10) * 0.055;
      going.current.add({ t0: performance.now() + late, blow: { look, from: from ?? to, to, u: u * size * (hero ? 1.15 : 1), thrown, seed: going.current.size * 7 + step.n } });
      const e = look === 'heals' ? null : el(`thing:${id}`);
      const hit = Math.min(14, 5 + Math.abs(much)) * u;
      e?.animate?.([{ transform: 'none' }, { transform: `translate(${hit}px, ${-hit * 0.3}px) rotate(1.6deg)` }, { transform: `translate(${-hit * 0.7}px, 0) rotate(-1.2deg)` }, { transform: `translate(${hit * 0.3}px, 0)` }, { transform: 'none' }], { duration: 300, delay: late + LONG * HIT, composite: 'add' });
    };
    /** Where a card's doing comes from: itself where it stands, the fire that burns it, or the hero who casts it. */
    const origin = (id: string, kind: string, by: 'you' | 'foe'): Spot | undefined => {
      if (kind === 'burn') return middle(by === 'you' ? root.querySelector<HTMLElement>('.hs-kiln') : root.querySelector<HTMLElement>('.hs-trough[data-who=foe]'));
      return spot(id) ?? middle(el(`thing:${id}`)) ?? spot(board[by].hero);
    };

    if (beat && beat !== before.beat) {
      const from = card(beat.source ?? null);
      if (beat.kind === 'hit' && from) {
        const { hero, power, weapon, hearth, minions } = before.board.foe, id = beat.source!;
        const by = [hero, power, weapon, ...hearth, ...minions].includes(id) ? 'foe' : 'you';
        beat.targets?.forEach((on, i) => { shown.add(on); land(lookOf(from), origin(id, 'hit', by), on, 3, true, i * 45); });
      }
    } else if (next) {
      const by = step.by ?? 'you', source = card(step.source), all = changed(before.board, board);
      let late = 0;
      if (step.kind === 'attack' && source && step.source) {
        const id = step.source, on = step.targets[0], hero = source.kind === 'hero', look = lookOf(source), thrown = hero || THROWS.has(look);
        const from = before.spots.get(id), to = spot(on), much = all.get(on) ?? 0;
        if (from && to) moves(el(`thing:${id}`), look, thrown, (to.x - from.x) * STRIKE.far, (to.y - from.y) * STRIKE.far, u);
        land(look, from, on, Math.max(1, much), thrown);
        const other = card(on), back = all.get(id) ?? 0;
        if (other && back > 0) land(lookOf(other), to, id, back, THROWS.has(lookOf(other)), 120);
        all.delete(on);
        all.delete(id);
      }
      for (const [id, much] of all) {
        if (shown.has(id) && much > 0) continue;
        if (much < 0) land('heals', undefined, id, 3, false, late);
        else if (source && step.source) land(lookOf(source), origin(step.source, step.kind, by), id, much, true, late);
        late += 45;
      }
    }
    if (going.current.size && !frame.current) frame.current = requestAnimationFrame(draw);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board, step, beat]);

  const draw = (now: number) => {
    const s = sheet.current, x = s?.getContext('2d');
    frame.current = 0;
    if (!s || !x) return;
    if (s.width !== innerWidth || s.height !== innerHeight) { s.width = innerWidth; s.height = innerHeight; }
    x.clearRect(0, 0, s.width, s.height);
    for (const one of going.current) {
      const t = (now - one.t0) / LONG;
      if (t >= 1) going.current.delete(one);
      else if (t >= 0) drawBlow(x, one.blow, t);
    }
    if (going.current.size) frame.current = requestAnimationFrame(draw);
  };
  useLayoutEffect(() => () => cancelAnimationFrame(frame.current), []);

  return <canvas ref={sheet} className="hs-shards" aria-hidden />;
}

/** How it goes there, added to the frame's own strike. */
function moves(e: HTMLElement | null, look: Look, thrown: boolean, dx: number, dy: number, u: number) {
  if (typeof e?.animate !== 'function') return;
  const { ms, there } = STRIKE, side = dx < 0 ? -1 : 1;
  const how: Keyframe[] = thrown
    // It stays, rises, and lets go.
    ? [{ transform: 'none' }, { transform: `translate(${-dx}px, ${-dy - 16 * u}px) scale(1.09)`, offset: there }, { transform: 'none' }]
    : look === 'Rogue'
      ? [{ transform: 'none' }, { transform: `translate(${dx * 0.7}px, ${dy * 0.35}px) scale(.8)`, offset: 0.28 }, { transform: `translate(${dx * 0.35}px, ${dy * 0.35}px) rotate(${-side * 16}deg)`, offset: there }, { transform: 'none' }]
      : look === 'Beast' || look === 'Druid'
        ? [{ transform: 'none' }, { transform: `translateY(${-46 * u}px) scale(1.2) rotate(${side * 6}deg)`, offset: 0.24 }, { transform: `translateY(${10 * u}px) scale(1.05) rotate(${-side * 5}deg)`, offset: there }, { transform: 'none' }]
        : [{ transform: 'none' }, { transform: `rotate(${-side * 17}deg) scale(1.06)`, offset: 0.2 }, { transform: `rotate(${side * 19}deg) scale(1.1)`, offset: there + 0.04 }, { transform: 'none' }];
  if (look === 'Rogue' && !thrown) e.animate([{ opacity: 1 }, { opacity: 0, offset: 0.12 }, { opacity: 0, offset: 0.3 }, { opacity: 1, offset: there }, { opacity: 1 }], ms);
  e.animate(how, { duration: ms, easing: 'ease-in-out', composite: 'add' });
}
