/**
 * Every blow is seen, and looks like the one who deals it. The frame sends a fighter at what it strikes; here it gets its
 * own way of going there (a beast leaps, a rogue is gone and then there, a mage stays and throws a moon), and its glass
 * bursts where it lands. Spells, powers, Embers and traps throw theirs from where they come.
 */
import { useEffect, useLayoutEffect, useRef } from 'react';
import { usePlay } from '../../kit';
import { still, within } from '../../kit/motion';
import { baked } from './bake';
import { beds, type Layout } from './layout';
import { jobOf, useScale } from './Pane';
import { drawBlow, drawThrown, HIT_MS, LONG, type Blow, type Look, type Thrown } from './paint/blow';
import { dealt, known, type Card, type Hearthstone } from './types';

type Spot = { x: number; y: number };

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
        if ((a.health ?? 1) > 0 && (now[who].graveyard.includes(id) || !b)) out.set(id, a.health ?? 1); // at 0 it was hit before
      } else if (known(b)) {
        const less = (a.health ?? 0) - (b.health ?? 0), broke = a.keywords?.includes('Shield') && !b.keywords?.includes('Shield');
        if (less > 0 || broke) out.set(id, Math.max(1, less));
        else if (less < 0 && a.max_health === b.max_health) out.set(id, less);
      }
    }
  }
  return out;
}

/** A number that flies off a hero's: one that comes while the last is in the air says both as one. */
function says(hero: HTMLElement | null, gem: string, by: number, late: number) {
  const over = document.querySelector('.t-moving'), at = (hero?.querySelector(gem) ?? hero?.querySelector('.hs-health'))?.getBoundingClientRect();
  if (!over || !at?.width || !by) return;
  const of = `${hero!.dataset.thing} ${gem}`, last = [...over.querySelectorAll<HTMLElement>('.t-float')].find((f) => f.dataset.of === of);
  const n = by + (last && Number(last.dataset.by) * by > 0 ? Number(last.dataset.by) : 0), float = document.createElement('span');
  last?.remove();
  Object.assign(float.dataset, { of, by: String(n), way: n > 0 ? 'good' : 'bad' });
  float.className = 't-float';
  float.textContent = `${n > 0 ? '+' : '\u2212'}${Math.abs(n)}`;
  Object.assign(float.style, { left: `${at.left + at.width / 2}px`, top: `${at.top + at.height / 2}px`, animationDelay: `${late}ms` });
  float.onanimationend = () => float.remove();
  over.append(float);
  within(float);
}

export function Blows({ l }: { l: Layout }) {
  const { board, table: { step, coming, beat, beatMs, lookingBack }, el } = usePlay<Hearthstone>(), k = useScale();
  const sheet = useRef<HTMLCanvasElement>(null), going = useRef(new Set<{ blow: Blow; t0: number }>()), thrown = useRef(new Set<Thrown>()), frame = useRef(0);
  const was = useRef<{ board: Hearthstone; n: number; spots: Map<string, Spot>; beat: typeof beat } | null>(null);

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
    const before = was.current;
    const next = before !== null && step.n === before.n + 1 && step.undoes === null;
    was.current = { board, n: step.n, spots, beat };
    const throws = beat?.kind === 'stone', over = document.querySelector<HTMLElement>('.t-moving');
    if (over) { if (throws) over.dataset.throws = ''; else delete over.dataset.throws; }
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
      e?.animate?.([{ transform: 'none' }, { transform: `translate(${hit}px, ${-hit * 0.3}px) rotate(1.6deg)` }, { transform: `translate(${-hit * 0.7}px, 0) rotate(-1.2deg)` }, { transform: `translate(${hit * 0.3}px, 0)` }, { transform: 'none' }], { duration: 300, delay: late + HIT_MS, composite: 'add' });
    };
    /** Where a card's doing comes from: itself where it stands, the fire that burns it, or the hero who casts it. */
    const origin = (id: string, kind: string, by: 'you' | 'foe'): Spot | undefined => {
      if (kind === 'burn') return middle(by === 'you' ? root.querySelector<HTMLElement>('.hs-kiln') : root.querySelector<HTMLElement>('.hs-trough[data-who=foe]'));
      return spot(id) ?? middle(el(`thing:${id}`)) ?? spot(board[by].hero);
    };

    // A step whose inside is shown in beats has its blow in one of them; what is left for its end is thrown as any other.
    const doing = beat ? (beat !== before.beat ? { ...beat, by: coming?.by } : null) : next ? { ...step, kind: before.beat ? 'end' : step.kind } : null;
    const threw = before.beat?.kind === 'stone'; // the last of them lands now
    if (doing) {
      for (const who of ['you', 'foe'] as const) {
        const [was, now, hero] = [before.board[who], board[who], el(`thing:${board[who].hero}`)], late = throws || threw ? 0 : HIT_MS - 30;
        const lost = dealt(before.board, board, who);
        says(hero, '.hs-health', lost ? -lost : now.life - was.life, late);
        if (now.armor > was.armor) says(hero, '.hs-armor', now.armor - was.armor, 0);
      }
    }
    if (doing && throws && beat !== before.beat) {
      // It leaves its bed, and lands as the next one leaves: with this beat's end.
      const id = beat.source!, by = before.board.you.hearth.includes(id) ? 'you' : 'foe', stone = card(id), hero = String(beat.into), to = spot(hero);
      const [x, y] = beds(l.trough[by], board[by].stones_max)[Math.max(0, before.board[by].hearth.indexOf(id))], corner = root.getBoundingClientRect();
      const picture = stone && baked(jobOf(stone.art, 'stone', by === 'you' ? 'warm' : 'cool', k, l.trough[by].bed))?.on;
      const ms = Math.min(beatMs, 520), t0 = performance.now(), nth = Number(beat.of);
      if (to) {
        thrown.current.add({ from: { x: corner.left + (l.trough[by].x + x) * u, y: corner.top + (l.trough[by].y + y) * u }, to, picture: picture || null, size: [l.trough[by].bed[0] * u, l.trough[by].bed[1] * u], t0, ms, bend: ((board[by].hearth.length % 3) - 1) * 0.16 });
        going.current.add({ t0: t0 + ms - HIT_MS, blow: { look: 'Dragon', from: to, to, u: u * (l.phone ? 0.25 : 0.6), thrown: false, seed: nth + board[by].hearth.length * 7 } });
        el(`thing:${hero}`)?.animate?.([{ transform: 'none' }, { transform: `translate(${(to.x > innerWidth / 2 ? 7 : -7) * u}px, ${-4 * u}px) rotate(.8deg)` }, { transform: 'none' }], { duration: 160, delay: ms, composite: 'add' });
      }
    } else if (doing && !threw) {
      const all = changed(before.board, board), id = doing.source ?? null, source = card(id);
      let by = doing.by ?? 'you', late = 0;
      if (doing.kind === 'attack' && source && id) {
        const on = doing.targets![0], hero = source.kind === 'hero', look = lookOf(source), thrown = hero || THROWS.has(look);
        const from = before.spots.get(id), to = spot(on), much = all.get(on) ?? 0;
        if (from && to) moves(el(`thing:${id}`), look, thrown, (to.x - from.x) * STRIKE.far, (to.y - from.y) * STRIKE.far, u);
        land(look, from, on, Math.max(1, much), thrown);
        const other = card(on), back = all.get(id) ?? 0;
        if (other && back > 0) land(lookOf(other), to, id, back, THROWS.has(lookOf(other)), 120);
        all.delete(on);
        all.delete(id);
      } else if (doing.kind === 'hit' && id) {
        const { hero, power, weapon, hearth, minions } = before.board.foe;
        by = [hero, power, weapon, ...hearth, ...minions].includes(id) ? 'foe' : 'you';
      }
      for (const [on, much] of all) {
        if (much < 0) land('heals', undefined, on, 3, false, late);
        else if (source && id) land(lookOf(source), origin(id, doing.kind, by), on, much, true, late);
        late += 45;
      }
    }
    if ((going.current.size || thrown.current.size) && !frame.current) frame.current = requestAnimationFrame(draw);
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
    for (const one of thrown.current) {
      const t = (now - one.t0) / one.ms;
      if (t >= 1) thrown.current.delete(one);
      else drawThrown(x, one, Math.max(0, t));
    }
    if (going.current.size || thrown.current.size) frame.current = requestAnimationFrame(draw);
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
