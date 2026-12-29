/**
 * Every deed is seen, and looks like the one who does it. A blow draws back, drives, is held where it lands and goes home,
 * each class in its own way (a beast leaps, a rogue is gone and then there), and what its class strikes with is seen where they touch: only a hero lets go from where he stands; who is struck
 * gives way as the blow went, and a pane that is struck dead breaks. A minion is set into the window with its weight, one
 * that is called is put together piece by piece, a card goes into the fire and comes out of it as a stone.
 *
 * The frame slides and strikes for games that do not (`kit/motion.tsx`); what is shown here takes the place of that. When
 * each part is seen stands in `doing.ts`.
 */
import { useContext, useEffect, useLayoutEffect, useRef } from 'react';
import { say } from '../../audio';
import { usePlay } from '../../kit';
import { beside, flies } from '../../kit/flies';
import { copyOf, fromNow, still } from '../../kit/motion';
import { bake, baked, type Job } from './bake';
import { BLOW, BORN, GROWS, HEAVY, Now, SET, SMOKES, SWALLOWED, THEIRS_BORN, armedAt, burnsIn, cardIn, heftOf, inTime, lookOf, meltedOf, turnedInto, type Doing } from './doing';
import { readJob, upJob } from './Face';
import { beds, type Layout } from './layout';
import { jobOf, useScale } from './Pane';
import * as acts from './paint/acts';
import type { Step } from '../../types';
import type { Rect, Spot } from './paint/acts';
import { drawBlow, drawThrown, GLASS, HIT_MS, LONG, type Blow, type Look, type Thrown } from './paint/blow';
import { Sheet, type Act } from './sheet';
import { dealt, known, shining, type Hearthstone } from './types';

/** The back of a card of theirs, and the stone it becomes when nobody may see what it is. */
const backOf = (k: number): Job => ({ what: 'back', edge: 'cool', w: Math.round(44 * k), h: Math.round(58 * k) });
const blindOf = (k: number, [w, h]: readonly [number, number]): Job => ({ what: 'blind', shape: 'stone', edge: 'cool', w: Math.round(w * k), h: Math.round(h * k) });


/** Its middle as it is laid out, wherever it is on its way to. */
function middle(e: HTMLElement | null): Spot | undefined {
  const root = e?.closest<HTMLElement>('.hs'), corner = root?.getBoundingClientRect();
  if (!e || !corner) return undefined;
  let x = e.offsetWidth / 2 + corner.left, y = e.offsetHeight / 2 + corner.top;
  for (let p: HTMLElement | null = e; p && p !== root; p = p.offsetParent as HTMLElement | null) { x += p.offsetLeft; y += p.offsetTop; }
  return { x, y };
}

/** What stands on the board and can be hit. */
const standing = (b: Hearthstone) => [b.you.hero, b.foe.hero, ...b.you.minions, ...b.foe.minions];

/** What a blow took flies off the number of the hero it struck, and what one in the window gained rises over its own gem: beside it is the neighbour's. */
function says(e: HTMLElement | null, gem: string, by: number, late: number) {
  const over = document.querySelector<HTMLElement>('.t-moving'), at = (e?.querySelector(gem) ?? e?.querySelector('.hs-health'))?.getBoundingClientRect();
  if (!over || !at?.width || !by) return;
  const own = e!.classList.contains('hs-minion'), float = flies(over, { of: `${e!.dataset.thing ?? e!.dataset.own} ${gem}`, by, late }, own ? at.top - at.height * 0.42 : at.top + at.height / 2, (wide) => (own ? at.left + at.width / 2 : beside(at, e!.getBoundingClientRect(), wide)));
  if (own && float) float.dataset.gains = '';
}

/** Takes away what the frame has just set moving on a thing, and says from where it would have come and how large it was there. */
function came(e: HTMLElement | null): { x: number; y: number; grown: number } | null {
  let from: { x: number; y: number; grown: number } | null = null;
  for (const a of e?.getAnimations?.() ?? []) {
    if (a.id === 'hs' || 'animationName' in a || 'transitionProperty' in a) continue;
    const first = (a.effect as KeyframeEffect | null)?.getKeyframes()[0], [x, y] = String(first?.translate ?? '').split(' ').map(parseFloat);
    if (Number.isFinite(x)) from = { x, y: y || 0, grown: parseFloat(String(first?.scale ?? 1)) || 1 };
    a.cancel();
  }
  return from;
}
function go(e: Element | null | undefined, frames: Keyframe[], options: KeyframeAnimationOptions): Animation | undefined {
  const a = (e as HTMLElement | null)?.animate?.(inTime(frames), options);
  if (!a) return undefined;
  a.id = 'hs';
  return fromNow(a);
}

/** For so long the sun stands behind it still, as it did where it was held up. */
function shines(e: HTMLElement, ms: number) {
  e.style.setProperty('--day', '1');
  e.style.filter = 'none';
  setTimeout(() => { e.style.removeProperty('--day'); e.style.filter = ''; }, ms);
}

/** The colours a pane is made of, for its splinters. */
const tints = new Map<string, readonly string[]>();
function tintsOf(art: string, small: ImageBitmap | undefined): readonly string[] {
  const had = tints.get(art);
  if (had || !small) return had ?? ['#ffe9a8', '#ffffff', '#9fd0ff'];
  const sheet = Object.assign(document.createElement('canvas'), { width: 4, height: 4 }), x = sheet.getContext('2d', { willReadFrequently: true });
  if (!x) return ['#ffffff'];
  x.drawImage(small, 0, 0, 4, 4);
  const d = x.getImageData(0, 0, 4, 4).data, all = Array.from({ length: 16 }, (_, i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]);
  const pure = (c: number[]) => Math.max(...c) - Math.min(...c), best = all.sort((a, b) => pure(b) - pure(a)).slice(0, 7).map(([r, g, b]) => {
    const up = 225 / Math.max(r, g, b, 60);
    return `rgb(${Math.min(255, r * up) | 0} ${Math.min(255, g * up) | 0} ${Math.min(255, b * up) | 0})`;
  });
  tints.set(art, [...best, '#fffbe6']);
  return tints.get(art)!;
}

/** A row closes the gap one of it has left. */
const CLOSES = 340;
/** Their fire licks again after this. */
const LICK_MS = 560;

/** One who strikes or is struck: the thing itself, or for one that is gone now a likeness of it that stands until it breaks. */
interface Body { e: HTMLElement; at: Spot; w: number; h: number; gone: boolean }

export function Blows({ l }: { l: Layout }) {
  const { board, preview, table: { beatMs, coming, shows, standsMs, steps, step }, el, landed } = usePlay<Hearthstone>(), doing = useContext(Now), k = useScale();
  const canvas = useRef<HTMLCanvasElement>(null), own = useRef<Sheet | null>(null), spots = useRef(new Map<string, Spot>());
  const heldUp = useRef<HeldUp | null>(null);
  // Read while the next picture is made, before the frame takes the card away: from here it goes on, wherever it was on its way.
  const up = document.querySelector<HTMLElement>('.t-announce-card'), pane = up?.querySelector('.hs-up-glass')?.getBoundingClientRect();
  if (pane?.width) heldUp.current = { id: up!.dataset.card!, rect: pane };

  // One that dies into its hearth, or is sent home, is the same thing in another place then: a likeness of it stays, to be struck and to burn, or to be lost in the smoke.
  const turned = useRef<{ of: Doing | null; panes: Map<string, HTMLElement> }>({ of: null, panes: new Map() });
  if (doing && turned.current.of !== doing) {
    turned.current = { of: doing, panes: new Map() };
    for (const id of [...doing.ashes.keys(), ...doing.home.keys()]) {
      const e = el(`thing:${id}`), r = e?.getBoundingClientRect();
      if (!e?.classList.contains('hs-minion') || !r?.width) continue;
      const like = copyOf(e);
      Object.assign(like.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
      turned.current.panes.set(id, like);
    }
  }

  /** Where the middle of each now is. */
  const measured = () => {
    const all = new Map<string, Spot>();
    for (const id of standing(board)) { const s = middle(el(`thing:${id}`)); if (s) all.set(id, s); }
    return all;
  };
  // Once the board is laid out to its measure (`l`): what falls next is hit where it stood.
  useEffect(() => {
    spots.current = measured();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [board, l]);
  useEffect(() => { for (const job of [backOf(k), blindOf(k, l.trough.foe.bed)]) void bake(job, true); }, [k, l]);
  useLayoutEffect(() => {
    if (canvas.current) own.current = new Sheet(canvas.current);
    return () => own.current?.end();
  }, []);
  useEffect(() => {
    if (!shows) return;
    say('held', { theirs: true, pan: 0.25 });
    if (!coming || !burnsIn(coming) || coming.by !== 'foe' || coming.source !== shows.id) return;
    // The fire at its foot is heard for as long as it climbs, and no longer.
    const licks = Array.from({ length: Math.max(1, Math.round(standsMs / LICK_MS)) }, (_, i) => setTimeout(say, i * LICK_MS, 'licks', { theirs: true, pan: 0.25 }));
    return () => licks.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shows]);
  // The glass of what a minion is about to become: as the move is weighed, and while they are still at what comes before it.
  const becomes = (now: Hearthstone) => { for (const id of turnedInto(board, now)) void bake(jobOf(now.cards[id].art, 'pane', now.you.minions.includes(id) ? 'warm' : 'cool', k, l.pane), true); };
  const weighed = preview?.board as Hearthstone | undefined;
  useEffect(() => {
    if (weighed?.you.minions && weighed.foe.minions) becomes(weighed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weighed]);
  // The glass of what they will hold up is cut while they are still at what comes before it, and with it what it becomes.
  const told = steps.length;
  useEffect(() => {
    for (const s of steps.slice((step?.n ?? 0) + 1)) {
      becomes(s.board);
      for (const b of s.beats) { // and of a trap that springs, on whoever's move
        const trap = b.kind === 'trap' && b.source ? s.board.cards[b.source] : undefined;
        if (known(trap)) void bake((board.you.hearth.includes(b.source!) ? readJob : upJob)(trap), true);
        const top = b.kind === 'turned' && b.shows ? s.board.cards[b.shows] : undefined; // and of the card that comes off a deck: its pane, and the stone it burns to
        if (known(top)) for (const job of [(s.by === 'you' ? readJob : upJob)(top), jobOf(top.art, 'stone', s.by === 'you' ? 'warm' : 'cool', k, l.trough[s.by === 'you' ? 'you' : 'foe'].bed)]) void bake(job, true);
      }
      const card = s.by === 'foe' && s.source !== null && s.kind !== 'attack' ? s.board.cards[s.source] : undefined;
      if (!known(card) || card.kind === 'hero') continue;
      void bake(upJob(card), true);
      if (burnsIn(s)) void bake(jobOf(card.art, 'stone', 'cool', k, l.trough.foe.bed), true);
      else if (card.kind === 'minion') void bake(jobOf(card.art, 'pane', 'cool', k, l.pane), true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [told]);

  useLayoutEffect(() => {
    const root = canvas.current?.closest<HTMLElement>('.hs'), sheet = own.current;
    if (!root || !sheet || !doing || still()) return;
    const stood = spots.current, stands = measured(), let_go = landed.current, held = heldUp.current; // now: what comes up with this very change is on the page before the microtask
    // The frame has seen the same change by then: what it set moving is on its things, and a copy of what is gone lies over the board.
    queueMicrotask(() => root.isConnected && show(doing, { l, k, root, sheet, el, stood, stands, beatMs, going: coming, letGo: let_go?.rect ?? null, heldUp: held, turned: turned.current.panes }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doing]);

  return (
    <>
      <i className="hs-felt" aria-hidden />
      <i className="hs-loom" aria-hidden />
      <canvas ref={canvas} className="hs-shards" aria-hidden />
    </>
  );
}

interface Stage {
  l: Layout;
  k: number;
  root: HTMLElement;
  sheet: Sheet;
  el: (key: string) => HTMLElement | null;
  /** Where each stood before, and where it stands now. */
  stood: ReadonlyMap<string, Spot>;
  stands: ReadonlyMap<string, Spot>;
  beatMs: number;
  /** The step this happens in. */
  going: Pick<Step, 'kind' | 'source' | 'targets'> | null;
  /** Where the card was let go, and where theirs was held up. */
  letGo: DOMRect | null;
  heldUp: HeldUp | null;
  /** Likenesses of those that die into a hearth, or are sent home. */
  turned: ReadonlyMap<string, HTMLElement>;
}

/** The card of theirs that was held up last: which it was, where its pane was when it left, and whether that has been seen to go. */
interface HeldUp { id: string; rect: DOMRect; gone?: boolean }

/** How the country behind a window answers a great one that comes down before it. */
const ANSWERS: Readonly<Record<string, acts.Answer>> = { Warrior: 'sparks', Rogue: 'crows', Mage: 'stars', Priest: 'petals', Paladin: 'doves', Hunter: 'leaves', Druid: 'green', Shaman: 'spray', Warlock: 'embers' };

const centre = (r: { left: number; top: number; width: number; height: number }): Spot => ({ x: r.left + r.width / 2, y: r.top + r.height / 2 });

function show(d: Doing, { l, k, root, sheet, el, stood, stands: ends, beatMs, going, letGo, heldUp, turned }: Stage) {
  const { u } = l, { slow, by, board, before } = d, t0 = performance.now(), corner = root.getBoundingClientRect(), pane = (l.pane[0] / 160) * u;
  const over = document.querySelector<HTMLElement>('.t-moving'), source = cardIn(d, d.source), cool = by === 'foe', throws = d.beat?.kind === 'stone';
  const stands = new Map(ends), spot = (id: string) => stands.get(id) ?? stood.get(id);
  const box = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }): Rect => ({ x: corner.left + x * u, y: corner.top + y * u, w: w * u, h: h * u });
  const glass = box(l.window), leads = [l.quarry * u, l.quarry * 1.28 * u] as const;
  const mid = (r: Rect): Spot => ({ x: r.x + r.w / 2, y: r.y + r.h / 2 });
  const bedOf = (who: 'you' | 'foe', i: number): Spot => {
    const [x, y] = beds(l.trough[who], board[who].stones_max)[Math.max(0, Math.min(i, board[who].stones_max - 1))];
    return { x: corner.left + (l.trough[who].x + x) * u, y: corner.top + (l.trough[who].y + y) * u };
  };
  const mouth: Spot = mid(box({ x: l.kiln.x, y: l.kiln.y + l.kiln.h * 0.56, w: l.kiln.w, h: l.kiln.h * 0.3 }));
  const stoneOf = (art: string, who: 'you' | 'foe') => baked(jobOf(art, 'stone', who === 'you' ? 'warm' : 'cool', k, l.trough[who].bed));
  const isHero = (id: string) => id === board.you.hero || id === board.foe.hero;
  const tint = (id: string) => { const c = cardIn(d, id), mine = before.you.minions.includes(id); return c ? tintsOf(c.art, baked(jobOf(c.art, isHero(id) ? 'hero' : 'pane', mine || id === board.you.hero ? 'warm' : 'cool', k, isHero(id) ? [l.hero.you.w, l.hero.you.h] : l.pane))?.small) : []; };

  const melted = new Set((['you', 'foe'] as const).flatMap((who) => meltedOf(d, who)));
  const rose = new Map([...d.rises].map(([id, stone]) => [stone, d.lands.get(id)!]));
  /** After how many ms a stone is gone from its bed. */
  const leaves = (id: string) => (melted.has(id) ? d.melts : rose.get(id)?.starts ?? 0);
  // ---- what is gone: a likeness of it stands in its place until it breaks
  const gone = new Map<string, HTMLElement>();
  const stays = (id: string, like: HTMLElement) => {
    Object.assign(like.style, { position: 'fixed', margin: '0', zIndex: '2', visibility: '' });
    like.dataset.lit = '';
    root.append(like);
    gone.set(id, like);
  };
  for (const [id, like] of turned) if (like.querySelector<HTMLCanvasElement>('.hs-on')?.width) stays(id, like);
  let card: DOMRect | null = null; // the copy of a card that was cast
  for (const copy of over?.querySelectorAll<HTMLElement>('[data-gone]:not([data-seen])') ?? []) {
    copy.dataset.seen = '';
    if (copy.classList.contains('hs-stone') && throws) copy.remove(); // it is in the air
    else if (copy.classList.contains('hs-stone') && leaves(copy.dataset.own ?? '')) for (const a of copy.getAnimations?.({ subtree: true }) ?? []) a.effect?.updateTiming({ delay: leaves(copy.dataset.own ?? '') });
    else if (copy.classList.contains('hs-minion') && d.home.has(copy.dataset.own ?? '')) { // its likeness stands; this one goes to their hand, once the smoke has it
      const waits = d.home.get(copy.dataset.own!)!.at + SMOKES;
      for (const a of copy.getAnimations?.() ?? []) a.effect?.updateTiming({ delay: waits });
      go(copy, [{ opacity: 0 }, { opacity: 0 }], { duration: waits });
    } else if (copy.classList.contains('hs-minion') && copy.dataset.gone === 'dies' && copy.dataset.own && copy.querySelector<HTMLCanvasElement>('.hs-on')?.width) {
      const rect = copy.getBoundingClientRect(), like = copyOf(copy);
      copy.style.visibility = 'hidden';
      delete like.dataset.gone;
      Object.assign(like.style, { left: `${rect.left}px`, top: `${rect.top}px`, width: `${rect.width}px`, height: `${rect.height}px` });
      stays(copy.dataset.own, like);
    } else if (d.source && copy.querySelector<HTMLElement>(`[data-own="${CSS.escape(d.source)}"]`) && source?.kind === 'spell') {
      card = copy.getBoundingClientRect();
      copy.style.visibility = 'hidden';
    }
  }
  // The others close the gap once they have seen it: until then they stand where they stood.
  const closing = new Map<string, { by: Spot; after: number }>();
  for (const who of ['you', 'foe'] as const) {
    const fallen = before[who].minions.filter((id) => gone.has(id));
    if (!fallen.length) continue;
    const closes = Math.max(...fallen.map((id) => { const home = d.home.get(id); return home ? home.at + SMOKES - 300 * slow : d.hits.get(id)?.at ?? HIT_MS; })) + 300 * slow;
    for (const id of board[who].minions) {
      const e = el(`thing:${id}`), to = ends.get(id), from = before[who].minions.includes(id) ? came(e) : null;
      if (!e || !to || !from) continue;
      stands.set(id, { x: to.x + from.x, y: to.y + from.y });
      closing.set(id, { by: { x: -from.x, y: -from.y }, after: closes });
      const stood = `${from.x}px ${from.y}px`;
      go(e, [{ translate: stood }, { translate: stood, offset: closes / (closes + CLOSES), easing: 'cubic-bezier(.5,0,.2,1)' }, { translate: '0 0' }], { duration: closes + CLOSES });
    }
  }
  /** How much more of something a minion has now than it had. */
  const more = (id: string, what: 'attack' | 'health' | 'max_health') => { const [was, is] = [before.cards[id], board.cards[id]]; return known(was) && known(is) ? (is[what] ?? 0) - (was[what] ?? 0) : 0; };
  const body = (id: string | null | undefined): Body | null => {
    if (!id) return null;
    const like = gone.get(id), e = like ?? el(`thing:${id}`);
    if (!e) return null;
    if (like) return { e, at: centre(like.getBoundingClientRect()), w: like.offsetWidth, h: like.offsetHeight, gone: true };
    const at = stands.get(id);
    return at ? { e, at, w: e.offsetWidth, h: e.offsetHeight, gone: false } : null;
  };

  /** How far from its middle a pane reaches, that way. */
  const reaches = (b: Body, x: number, y: number) => Math.min(b.w / 2 / Math.max(0.01, Math.abs(x)), b.h / 2 / Math.max(0.01, Math.abs(y)));
  /** The panes near by rattle in their leads, the nearer the sooner. */
  const rattle = (at: Spot, much: number, late: number, not: readonly (string | null | undefined)[], most = 7) => {
    if (much <= 0) return;
    for (const id of standing(board)) {
      const to = stands.get(id), e = el(`thing:${id}`);
      if (!to || !e || not.includes(id)) continue;
      const far = Math.hypot(to.x - at.x, to.y - at.y), a = (Math.min(most, much) * pane) / (1 + far / (420 * u)), way = to.x < at.x ? -1 : 1;
      go(e, [{ transform: 'none' }, { transform: `translate(${way * a}px, ${-a * 0.6}px) rotate(${way * a * 0.09}deg)` }, { transform: `translate(${-way * a * 0.6}px, ${a * 0.3}px)` }, { transform: `translate(${way * a * 0.3}px, 0)` }, { transform: 'none' }], { duration: 260, delay: late + far * 0.12, composite: 'add' });
    }
  };
  /** Something of yours is hit: it is felt at the edges of the whole room. */
  const felt = (much: number, late: number) => go(root.querySelector('.hs-felt'), [{ opacity: 0 }, { opacity: Math.min(0.95, 0.3 + much * 0.08), offset: 0.12 }, { opacity: 0 }], { duration: 360 + Math.min(10, much) * 34, delay: late });

  /** It lands: light, splinters, and the one who is struck gives way. `way` is of length 1. */
  const lands = (id: string, b: Body, much: number, way: Spot, at: Spot, late: number, look: Look) => {
    const hero = isHero(id), last = hero && board[id === board.you.hero ? 'you' : 'foe'].life <= 0, hard = last ? 14 : Math.min(12, much), c = GLASS[look], turn = Math.atan2(way.y, way.x);
    const was = before.cards[id], is = board.cards[id], held = !b.gone && was?.keywords?.includes('Shield') && known(is) && !is.keywords?.includes('Shield');
    sheet.add(
      acts.glow(at, (90 + hard * 17) * pane * (l.phone ? 0.7 : 1), c[1], t0 + late, 190 + hard * 14),
      acts.splinters(at, { n: 7 + Math.round(hard * 2.4), colours: held ? ['#fff3b8', '#ffd45a', '#ffffff'] : [...tint(id), ...c], u: pane, way: held ? turn + Math.PI : turn, spread: held ? 2.6 : 2 + hard * 0.07, speed: 420 + hard * 62, size: 5 + hard * 0.45 }, t0 + late, 480 + hard * 24),
    );
    if (hero) sheet.add(acts.flashes(at, turn, (90 + hard * 16) * u * (l.phone ? 0.4 : 1), t0 + late));
    if (hard >= 5) sheet.add(acts.dust(glass.x, glass.x + glass.w, glass.y, Math.round(hard * 3), u, t0 + late + 60));
    if (id === board.you.hero) felt(hard, late);
    rattle(at, hard - 3, late, [id]);
    if (held) return;
    const far = (5 + hard * 2.1) * (hero ? u * 0.8 : pane), spin = (way.x < 0 ? -1 : 1) * (1.2 + hard * 0.38) * (hero ? 0.25 : 1);
    const push = (s: number) => `translate(${way.x * far * s}px, ${way.y * far * s}px) rotate(${spin * s}deg)`;
    if (!b.gone) {
      go(b.e, [{ transform: push(1), easing: 'ease-out' }, { transform: push(0.85), offset: 0.16, easing: 'ease-in-out' }, { transform: push(-0.28), offset: 0.5 }, { transform: push(0.1), offset: 0.76 }, { transform: 'none' }], { duration: 330 + hard * 14, delay: late, composite: 'add' });
      go(b.e.querySelector('.hs-glass'), [{ filter: 'brightness(2.6) saturate(.5)' }, { filter: 'brightness(1.7)', offset: 0.35 }, { filter: 'brightness(1)' }], { duration: 170, delay: late });
      go(b.e.querySelector('.hs-health .hs-numeral'), [{ scale: '1' }, { scale: String(1.35 + hard * 0.05), offset: 0.2 }, { scale: '.94', offset: 0.65 }, { scale: '1' }], { duration: 340, delay: late });
    }
  };
  /** What a blow took of a pane, or light gave back to it, is said over its breast: beside its heart is the neighbour's sword. One that is
   * on its way home (`off`: how far from there it is struck) has the number with it; that of one who falls is gone before the others close up. */
  const tells = (id: string, at: Spot, by: number, late: number, dies = false, off: Spot = { x: 0, y: 0 }) => {
    const float = over && by ? flies(over, { of: `${id} breast`, by, late, much: 0.12 + Math.min(12, Math.abs(by)) / 14 }, at.y + 14 * pane, () => at.x) : undefined;
    if (!float) return;
    float.dataset.on = 'pane';
    if (dies) float.style.animationDuration = `${690 * slow}ms`;
    const gap = dies ? undefined : closing.get(id);
    if (gap) go(float, [{ translate: '0 0' }, { translate: '0 0', offset: gap.after / (gap.after + CLOSES), easing: 'cubic-bezier(.5,0,.2,1)' }, { translate: `${gap.by.x}px ${gap.by.y}px` }], { duration: gap.after + CLOSES, fill: 'forwards', composite: 'add' }); // it goes along as the row closes
    if (off.x || off.y) {
      const there = `calc(-50% + ${off.x}px) calc(-50% + ${off.y}px)`, held = (BLOW.held + 40) * slow, ms = held + BLOW.home * slow;
      go(float, [{ translate: there }, { translate: there, offset: held / ms, easing: 'cubic-bezier(.25,.6,.2,1)' }, { translate: '-50% -50%' }], { duration: ms, delay: late, fill: 'backwards' });
    }
  };
  /** The stone lies in its bed `lies` ms from now: nothing is there before; then it glows, and cools. */
  const settles = (id: string, who: 'you' | 'foe', lies: number) => {
    const e = el(`thing:${id}`), bed = bedOf(who, board[who].hearth.indexOf(id)), [w, h] = l.trough[who].bed, cold = who === 'foe';
    go(e, [{ opacity: 0 }, { opacity: 0, offset: 0.99 }, { opacity: 1 }], { duration: lies });
    go(e?.querySelector('.hs-gem'), [{ scale: '0' }, { scale: '0', offset: 0.3 }, { scale: '1.25', offset: 0.7 }, { scale: '1' }], { duration: 420, delay: lies, fill: 'backwards' });
    sheet.add(acts.cools(bed, [w * u, h * u], t0 + lies, 900, cold), acts.embers(bed, 9, u * 0.7, t0 + lies, { up: 260, wide: 1.4, ms: 480, cool: cold }));
    go(e, [{ transform: `translateY(${-3 * u}px) scale(1.16)` }, { transform: 'scale(.96)', offset: 0.5 }, { transform: 'none' }], { duration: 260, delay: lies, composite: 'add' });
  };
  /** The likeness of one that is gone comes down in pieces, from where it is by then. */
  const falls = (id: string, b: Body, way: Spot, much: number, late: number, off: Spot = { x: 0, y: 0 }) => {
    const picture = b.e.querySelector<HTMLCanvasElement>('.hs-on')!, r = { x: b.at.x - b.w / 2 + off.x, y: b.at.y - b.h / 2 + off.y, w: b.w, h: b.h };
    const lies = d.ashes.get(id), burns = lies === undefined ? late + 8 : lies - THEIRS_BORN * slow, at = mid(r);
    if (lies === undefined) sheet.add(acts.breaks(r, picture, way, 170 + Math.min(12, much) * 34, [...id].reduce((n, c) => n + c.charCodeAt(0), 0), t0 + late), acts.glow(at, 150 * pane, '#fff2c4', t0 + late + acts.STANDS_MS, 360));
    else { // it burns there, and is a stone when it comes to its bed
      const who = board.you.hearth.includes(id) ? 'you' as const : 'foe' as const, c = cardIn(d, id), [w, h] = l.trough[who].bed;
      sheet.add(acts.embers({ x: at.x, y: r.y + r.h * 0.9 }, l.phone ? 12 : 22, pane, t0 + burns, { up: 420, wide: 0.9, from: 60, cool: who === 'foe', ms: 760 }),
        acts.melts(r, bedOf(who, board[who].hearth.indexOf(id)), picture, (c && stoneOf(c.art, who)?.on) || null, [w * u, h * u], t0 + burns, lies - burns, who === 'you'));
      settles(id, who, lies);
    }
    if (much > 0) tells(id, { x: b.at.x + off.x, y: b.at.y + off.y }, -much, late, true);
    setTimeout(() => b.e.remove(), burns);
  };
  const drawn = (look: Look, from: Spot, to: Spot, id: string, much: number, thrown: boolean, late: number) => {
    const blow: Blow = { look, from, to, u: u * (0.78 + Math.min(Math.abs(much), 10) * 0.055) * (isHero(id) ? 1.15 : 1), thrown, seed: Math.floor(Math.random() * 99) };
    sheet.add({ t0: t0 + late - HIT_MS, ms: LONG, draw: (x, t) => drawBlow(x, blow, t) });
  };
  // ---- what they held up goes from there
  const eye = heldUp !== null && heldUp.id === d.source ? heldUp : null;
  const sprung = heldUp && !heldUp.gone && !d.born && d.kind !== 'trap' ? cardIn(d, heldUp.id) : undefined;
  if (heldUp && typeof sprung?.trap === 'string') { // a trap has been read: its glass goes out there, and it strikes from its bed
    const glass = baked((before.you.hearth.includes(heldUp.id) ? readJob : upJob)(sprung))?.on, { width: w, height: h } = heldUp.rect, at = centre(heldUp.rect);
    if (glass) sheet.add({ t0, ms: 240, draw(x, t) {
      x.globalAlpha = (1 - t) ** 1.4;
      x.translate(at.x, at.y);
      x.scale(1 - 0.12 * t, 1 - 0.12 * t);
      x.drawImage(glass, -w / 2, -h / 2, w, h);
    } });
    heldUp.gone = true;
  }
  if (eye) eye.gone = true;
  /** Where a card's doing comes from: itself where it stands, the fire that burns it, where it was let go, or the hero who casts it. */
  const origin = (id: string): Spot | undefined => {
    if (d.born === id) return by === 'you' ? mouth : heldUp?.id === id ? centre(heldUp.rect) : bedOf('foe', board.foe.hearth.length - 1);
    if (d.kind === 'power' && eye?.id === id) return centre(eye.rect);
    const lay = (['you', 'foe'] as const).find((w) => before[w].hearth.includes(id));
    const self = [...d.rises].find(([, stone]) => stone === id)?.[0];
    if (self) return spot(self); // it has stepped out of the fire, and does what it does from where it stands
    if (lay && d.kind === 'hit') return bedOf(lay, before[lay].hearth.indexOf(id)); // a trap strikes out of its bed, whoever has read it
    if (d.set !== id && source?.kind === 'spell') { if (card) return centre(card); if (letGo) return centre(letGo); if (heldUp?.id === id) return centre(heldUp.rect); }
    return lay ? bedOf(lay, before[lay].hearth.indexOf(id)) : spot(id) ?? middle(el(`thing:${id}`)) ?? spot(board[by].hero);
  };

  // ---- the heroes' numbers
  for (const who of ['you', 'foe'] as const) {
    const [was, now, hero] = [before[who], board[who], el(`thing:${board[who].hero}`)], late = throws || d.threw ? 0 : (d.hits.get(now.hero)?.at ?? HIT_MS) + 10, lost = dealt(before, board, who), r = hero?.getBoundingClientRect();
    // Over his breast, where the blow is; what only his Armor took flies off that.
    if (lost && now.life < was.life && over && r?.width) {
      const float = flies(over, { of: `${now.hero} breast`, by: -lost, late, much: 0.2 + Math.min(12, lost) / 14 }, r.top + r.height * 0.5, () => r.left + r.width / 2);
      if (float) float.dataset.on = 'hero';
    } else says(hero, lost ? '.hs-armor' : '.hs-health', lost ? -lost : now.life - was.life, late);
    if (now.armor > was.armor) says(hero, '.hs-armor', now.armor - was.armor, 0);
  }

  // ---- Armor that is thrown: the shield lifts off the hero, with its number on it, and is there as the blow
  if (d.flung) {
    const { who, leaves, at } = d.flung, gem = el(`thing:${board[who].hero}`)?.querySelector<HTMLElement>('.hs-armor'), r = gem?.getBoundingClientRect(), to = spot(d.targets[0] ?? '');
    if (gem && r?.width && to) {
      const like = copyOf(gem), from = centre(r), ms = at - leaves, far = { x: to.x - from.x, y: to.y - from.y }, big = l.phone ? 1.9 : 1.6, side = far.x < 0 ? -1 : 1;
      const way = (s: number) => ({ x: far.x * s, y: far.y * s - Math.sin(Math.PI * s) * 70 * u }), LIFTS = 0.3;
      like.querySelector('.hs-will')?.remove(); // the 0 it was foreseen to go to stays behind
      Object.assign(like.style, { position: 'fixed', margin: '0', left: `${r.left}px`, top: `${r.top}px`, right: 'auto', bottom: 'auto', width: `${r.width}px`, height: `${r.height}px`, zIndex: '45' });
      root.append(like);
      go(like, [{ opacity: 0 }, { opacity: 0 }], { duration: leaves });
      go(like, [{ transform: 'none', easing: 'cubic-bezier(.2,.8,.4,1)' }, ...Array.from({ length: 9 }, (_, i) => {
        const t = i / 8, { x, y } = way(t ** 1.7);
        return { transform: `translate(${x}px, ${y - 14 * u * (1 - t)}px) rotate(${side * 340 * t ** 1.4}deg) scale(${big})`, offset: LIFTS + (1 - LIFTS) * t };
      })], { duration: ms, delay: leaves, fill: 'backwards' });
      setTimeout(() => like.remove(), at);
      sheet.add(acts.glow(from, 110 * u * (l.phone ? 0.6 : 1), '#cfe0f4', t0 + leaves, 300), acts.trails((t) => { const p = way(Math.max(0, t) ** 1.7); return { x: from.x + p.x, y: from.y + p.y }; }, r.width * 0.5 * big, '#dbe8f5', t0 + leaves + ms * LIFTS, ms * (1 - LIFTS)));
    }
  }

  // ---- the day goes over to the other side
  if (before.active !== board.active || (before.phase === 'mulligan' && board.phase === 'main')) {
    const day = board.active, warm = day === 'you';
    sheet.add(acts.sweeps(box(l.half[day]), leads, warm ? '#ffe9a6' : '#a9cdff', warm ? 1 : -1, t0 + 60, 640));
    if (warm) sheet.add(acts.glow(mouth, l.kiln.w * 0.6 * u, '#ff8a2a', t0 + 260, 620, 0.6), acts.embers(mouth, l.phone ? 9 : 16, l.phone ? u * 0.55 : u, t0 + 260, { up: 420, wide: 0.6, from: 40, ms: 900 }));
  }

  // ---- a stone thrown at a hero leaves its bed, and lands as the next one leaves: with this beat's end
  if (throws) {
    const { beat } = d, id = beat!.source!, who = before.you.hearth.includes(id) ? 'you' : 'foe', stone = cardIn(d, id), hero = String(beat!.into), to = spot(hero);
    const ms = Math.min(beatMs, 520), nth = Number(beat!.of), [w, h] = l.trough[who].bed;
    if (!to) return;
    const thrown: Thrown = { from: bedOf(who, before[who].hearth.indexOf(id)), to, picture: (stone && stoneOf(stone.art, who)?.on) || null, size: [w * u, h * u], bend: ((board[who].hearth.length % 3) - 1) * 0.16 };
    const blow: Blow = { look: 'Dragon', from: to, to, u: u * (l.phone ? 0.25 : 0.6), thrown: false, seed: nth + board[who].hearth.length * 7 };
    sheet.add({ t0, ms, draw: (x, t) => drawThrown(x, thrown, t) }, { t0: t0 + ms - HIT_MS, ms: LONG, draw: (x, t) => drawBlow(x, blow, t) }, acts.embers(thrown.from, 7, u, t0, { ms: 500, up: 240 }));
    go(el(`thing:${hero}`), [{ transform: 'none' }, { transform: `translate(${(to.x > innerWidth / 2 ? 7 : -7) * u}px, ${-4 * u}px) rotate(.8deg)` }, { transform: 'none' }], { duration: 160, delay: ms, composite: 'add' });
    if (hero === board.you.hero) felt(2, ms);
    return;
  }

  // ---- mana that is spent goes over to what it pays for
  const lit = [before, board].map((b) => shining(b[by], b.active === by));
  const paid = (to: Spot) => {
    const bright = lit[0] - lit[1];
    if (bright > 0 && before.active === by && board.active === by) sheet.add(acts.motes(Array.from({ length: bright }, (_, i) => bedOf(by, lit[0] - 1 - i)), to, u, t0, cool, SET * 1.25 * slow));
  };

  // ---- a card goes into the fire, and its stone into the bed
  if (d.born) {
    const id = d.born, e = el(`thing:${id}`), stone = cardIn(d, id), i = board[by].hearth.indexOf(id), bed = bedOf(by, i), [w, h] = [l.trough[by].bed[0] * u, l.trough[by].bed[1] * u];
    const picture = (stone && stoneOf(stone.art, by)?.on) || null, lies = (by === 'you' ? BORN : THEIRS_BORN) * slow + d.farther, into = SWALLOWED * slow + d.farther;
    if (e && i >= 0) {
      const start = eye?.id === id ? centre(eye.rect) : by === 'you' ? (letGo ? centre(letGo) : mouth) : spot(board.foe.hero)!;
      settles(id, by, lies);
      if (by === 'you') {
        const big = l.phone ? 66 * u : 112 * u, off = eye?.id === id && stone ? { of: baked(readJob(stone))?.on ?? picture, size: [eye.rect.width, eye.rect.height] as const } : null; // held up, it goes as it is
        sheet.add(acts.swallowed(start, mouth, off?.of ?? picture, off?.size ?? [big, big * 1.12], t0, into), acts.glow(mouth, l.kiln.w * 0.72 * u, '#ff8a2a', t0 + into - 20, 440, 0.75),
          acts.embers(mouth, l.phone ? 18 : 34, l.phone ? u * 0.55 : u, t0 + into - 10, { up: 620, wide: 0.62, from: 44, ms: 1000 }), acts.molten(mouth, bed, picture, [w, h], t0 + into, lies - into));
      } else if (eye?.id === id && stone) { // the pane they held up burns together into the stone, on its way
        const pane = baked(upJob(stone)) ?? baked(jobOf(stone.art, 'pane', 'cool', k, l.pane)), r = eye.rect, foot = { x: start.x, y: r.bottom - r.height * 0.1 };
        sheet.add(acts.embers(foot, l.phone ? 16 : 30, l.phone ? u * 0.6 : u, t0, { up: 460, wide: 0.9, from: r.width * 0.42 / (l.phone ? u * 0.6 : u), cool: true, ms: 800 }),
          acts.melts({ x: r.x, y: r.y, w: r.width, h: r.height }, bed, pane?.on ?? null, picture, [w, h], t0, lies), acts.glow(start, r.width * 0.9, '#7fb8ff', t0, 420, 0.8));
      } else { // what nobody may see: a back out of their hand
        const held = [...root.querySelectorAll('.hs-piles[data-who=foe] .hs-behind > *')].pop()?.getBoundingClientRect(), r = held?.width ? held : new DOMRect(start.x - w / 2, start.y - h / 2, w, h);
        sheet.add(acts.glow(centre(r), 90 * u * (l.phone ? 0.6 : 1), '#7fb8ff', t0, 380), acts.melts({ x: r.x, y: r.y, w: r.width, h: r.height }, bed, baked(backOf(k))?.on ?? null, picture ?? baked(blindOf(k, l.trough.foe.bed))?.on ?? null, [w, h], t0, lies));
      }
    }
  }

  // ---- stones that leave their beds: back into the hand, or melted for something
  if (!throws && !d.threw) for (const who of ['you', 'foe'] as const) for (const [i, id] of before[who].hearth.entries()) {
    if (board[who].hearth.includes(id)) {
      // Those behind one that melts move up when its bed is empty.
      const last = Math.max(0, ...before[who].hearth.slice(0, i).map(leaves)), e = last ? el(`thing:${id}`) : null, stood = came(e), there = stood && `${stood.x}px ${stood.y}px`, holds = last + 200;
      if (there) go(e, [{ translate: there }, { translate: there, offset: holds / (holds + 240), easing: 'cubic-bezier(.5,0,.2,1)' }, { translate: '0 0' }], { duration: holds + 240 });
      continue;
    }
    if (d.kind === 'trap' && id === d.source) continue;
    const from = bedOf(who, i), cold = who === 'foe', hand = board[who].hand.includes(id) ? middle(el(`thing:${id}`)) : undefined, small = l.phone ? 0.6 : 1;
    const goes = t0 + leaves(id);
    if (melted.has(id) && who !== by && source && d.melts) drawn(lookOf(source), origin(d.source!) ?? from, from, id, 1, true, d.melts);
    const bears = Math.max(0, (rose.get(id)?.weight ?? 0) - HEAVY); // the fire that a giant steps out of leaps higher
    sheet.add(acts.glow(from, (74 + bears * 9) * u * small, cold ? '#9fc8ff' : '#ffb04a', goes, 420 + bears * 20), acts.embers(from, 12 + Math.round(bears * 3), u * small, goes, { up: 260 + bears * 30, wide: 1.2, ms: 640 + bears * 25, cool: cold }));
    if (hand) {
      const carried = who === 'you' && letGo; // it is in the hand already
      if (!carried) sheet.add(acts.motes([from, from, from], hand, u, t0, cold, 260));
      sheet.add(acts.glow(carried ? centre(carried) : hand, 120 * u * small, '#ffe2a0', t0 + (carried ? 0 : 230), 420, 0.7));
      go(el(`thing:${id}`)?.querySelector('.hs-glass'), [{ filter: 'brightness(2)' }, { filter: 'brightness(1)' }], { duration: 460, delay: carried ? 0 : 200, fill: 'backwards' });
    }
  }

  // ---- a trap springs: its grille flies open, and whoever strikes stops in the middle of it until it has been read
  if (d.kind === 'trap' && d.source) {
    const a = going?.kind === 'attack' ? body(going.source) : null, at = going?.targets[0] ? spot(going.targets[0]) : undefined;
    if (a && !a.gone && at) {
      const far = Math.hypot(at.x - a.at.x, at.y - a.at.y) || 1, x = (at.x - a.at.x) / far, y = (at.y - a.at.y) / far, side = x < 0 ? -1 : 1, back = (n: number) => `translate(${-x * n * pane}px, ${-y * n * pane - 6 * pane}px) rotate(${-side * n * 0.55}deg) scale(${1 + n * 0.004})`;
      go(a.e, [{ transform: 'none', easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: back(25), offset: 0.12 }, { transform: back(30), offset: 0.93, easing: 'ease-in' }, { transform: 'none' }], { duration: beatMs });
    }
    const who = before.you.hearth.includes(d.source) ? 'you' as const : 'foe' as const, i = before[who].hearth.indexOf(d.source);
    if (i >= 0) {
      const at = bedOf(who, i), small = l.phone ? 0.6 : 1;
      sheet.add(acts.glow(at, 130 * u * small, '#ffb04a', t0, 460), acts.splinters(at, { n: 16, colours: ['#2b2830', '#5b5762', '#8d8896', '#ffce7a'], u: u * small, speed: 460, size: 7 }, t0, 620), acts.embers(at, 14, u * small, t0, { up: 220, wide: 1.6, ms: 620 }));
    }
  }

  // ---- stones that shine again in the middle of a turn: one after the other
  if (d.kindles) for (const [i, at] of d.kindles.at.entries()) {
    const { who, from } = d.kindles, bed = bedOf(who, from + i), cold = who === 'foe', small = l.phone ? 0.6 : 1;
    sheet.add(acts.glow(bed, 92 * u * small, cold ? '#bfe0ff' : '#ffd98a', t0 + at, 340), acts.embers(bed, 5, u * 0.7 * small, t0 + at, { up: 200, wide: 1.1, ms: 420, cool: cold }));
    go(el(`thing:${board[who].hearth[from + i]}`), [{ transform: 'none' }, { transform: `translateY(${-5 * u}px) scale(1.2)`, offset: 0.35 }, { transform: 'none' }], { duration: 260, delay: at, composite: 'add' });
  }

  /** What lies on a thing goes with it: it may be on its way to another place in its row, or grow, while that is seen. */
  const rides = (e: HTMLElement, at: Spot, w: number) => (act: Act): Act => ({ ...act, draw(x, t, s) {
    const r = e.getBoundingClientRect(), now = centre(r), size = r.width / w;
    x.translate(now.x, now.y);
    x.scale(size, size);
    x.translate(-at.x, -at.y);
    act.draw(x, t, s);
  } });
  /** A great one has a moment: while it hangs there the day behind the window goes, for a breath; it comes down, the day is back with a blow, the table knocks, and the country of
   * whoever's window it is answers. Theirs is felt at the edges of the room as well. */
  const greatOne = (to: Spot, lies: number, who: 'you' | 'foe') => {
    const goes = Math.min(lies, 520 * slow), from = lies - goes, panes = [...document.querySelectorAll<HTMLElement>('.hs-half > .hs-dim')];
    for (const e of panes) go(e, [{ opacity: 0, easing: 'ease-out' }, { opacity: 1, offset: 0.45 }, { opacity: 1, offset: 0.94, easing: 'ease-in' }, { opacity: 0 }], { duration: goes + 40, delay: from });
    for (const e of document.querySelectorAll<HTMLElement>('.hs-half > .hs-field')) go(e, [{ filter: 'brightness(1.55) saturate(1.1)', easing: 'cubic-bezier(.1,.6,.3,1)' }, { filter: 'none' }], { duration: 760, delay: lies });
    for (const other of standing(board)) if (stands.get(other) !== to) go(el(`thing:${other}`)?.querySelector('.hs-glass'), [{ filter: 'none' }, { filter: 'brightness(.62)', offset: 0.45 }, { filter: 'brightness(.62)', offset: 0.94 }, { filter: 'none' }], { duration: goes + 40, delay: from });
    // The knock goes through the table: what is near feels it first.
    for (const e of document.querySelectorAll<HTMLElement>('.hs-window, .hs-hero, .hs-kiln, .hs-trough, .hs-mana, .hs-power, .hs-piles, .hs-disc, .t-hand > .t-hand-card')) {
      const r = e.getBoundingClientRect(), far = Math.hypot(r.left + r.width / 2 - to.x, r.top + r.height / 2 - to.y), hop = (e.matches('.t-hand-card') ? 11 : 6) * (who === 'foe' ? 1.5 : 1) * u / (1 + far / (1100 * u)) + 1;
      go(e, [{ translate: '0 0', easing: 'ease-out' }, { translate: `0 ${-hop}px`, offset: 0.3, easing: 'ease-in' }, { translate: `0 ${hop * 0.35}px`, offset: 0.62 }, { translate: `0 ${-hop * 0.18}px`, offset: 0.8 }, { translate: '0 0' }], { duration: 330, delay: lies + 10 + (far / u) * 0.02, composite: 'add' });
    }
    const half = box(l.half[who]), stand = [...board.you.minions, ...board.foe.minions].flatMap((m) => { const e = el(`thing:${m}`), at = stands.get(m); return e && at ? [{ x: at.x - e.offsetWidth / 2, y: at.y - e.offsetHeight / 2, w: e.offsetWidth, h: e.offsetHeight }] : []; });
    sheet.add(acts.answers(ANSWERS[board[who].class] ?? 'dust', half, stand, to, t0 + lies + 60), acts.dust(glass.x, glass.x + glass.w, glass.y, 34, u, t0 + lies + 60));
    if (who === 'foe') go(root.querySelector('.hs-loom'), [{ opacity: 0, easing: 'ease-out' }, { opacity: 1, offset: 0.45 }, { opacity: 1, offset: 0.86 }, { opacity: 0 }], { duration: goes * 1.5, delay: from }); // red is for a wound
  };
  /** It comes down in its frame, out of a hand or out of the fire: that gives under it, light runs out along the leads, splinters and dust jump, and what is near rattles. */
  const comesDown = (id: string, e: HTMLElement, to: Spot, weighs: number, lies: number, who: 'you' | 'foe', on = (act: Act) => act, great = false) => {
    const wide = e.offsetWidth, foot = { x: to.x, y: to.y + e.offsetHeight * 0.46 }, heft = heftOf(weighs), weight = heft ? [0, 6.5, 12][heft] : weighs;
    if (heft) { // its lead rings: a second light runs out after the first, and the pane trembles in its setting
      sheet.add(on(acts.ripple(to, box(l.half[who]), leads, '#fffdf2', t0 + lies + 120, (260 + heft * 150) * pane, 520, 0.4 + heft * 0.2)));
      go(e, [0, 0.9, -0.7, 0.45, -0.25, 0].map((a) => ({ transform: `rotate(${a * heft}deg)` })), { duration: 340, delay: lies + 60, composite: 'add' });
    }
    if (great) greatOne(to, lies, who);
    go(e, [{ transform: `translateY(${(2 + weight * 0.7) * pane}px) scale(${1.035 + weight * 0.006}, ${0.95 - weight * 0.008})` }, { transform: `translateY(${-(1 + weight * 0.3) * pane}px) scale(.99,1.014)`, offset: 0.42 }, { transform: 'none' }], { duration: 150 + weight * 9, delay: lies, composite: 'add' });
    go(e.querySelector('.hs-glass'), [{ filter: 'brightness(1.9)' }, { filter: 'brightness(1)' }], { duration: 300, delay: lies });
    sheet.add(on(acts.ripple(to, box(l.half[who]), leads, who === 'foe' ? '#cfe8ff' : '#fff0b0', t0 + lies, (150 + weight * 46) * pane, 420 + weight * 22, 0.45 + weight * 0.045)));
    for (const side of [-1, 1]) sheet.add(on(acts.splinters({ x: foot.x + side * wide * 0.46, y: foot.y }, { n: 5 + Math.round(weight * 1.2), colours: ['#fff6d6', '#ffd98a', '#d8c9b0'], u: pane, way: side > 0 ? -0.5 : Math.PI + 0.5, spread: 1.3, speed: 230 + weight * 26, size: 2.4 + weight * 0.12 }, t0 + lies, 420)));
    if (weight >= 3) sheet.add(acts.dust(to.x - wide, to.x + wide, glass.y, Math.round(weight * 2), u, t0 + lies + 70));
    rattle(to, heft ? [0, 6.5, 13][heft] : 1.4 + weight * 0.75, lies, [id], 13); // whoever stands beside it jumps, before a small one too
    if (!heft) return;
    // The table feels it: the stones hop in their beds.
    for (const w of ['you', 'foe'] as const) for (const [i, stone] of board[w].hearth.entries()) {
      const bed = bedOf(w, i), hop = ((weight - 3) * 1.1 * u) / (1 + Math.hypot(bed.x - to.x, bed.y - to.y) / (900 * u));
      if (d.born !== stone && !d.ashes.has(stone)) go(el(`thing:${stone}`), [{ transform: 'none', easing: 'ease-out' }, { transform: `translateY(${-hop}px) rotate(${i % 2 ? 3 : -3}deg)`, offset: 0.4, easing: 'ease-in' }, { transform: 'none', offset: 0.8 }, { transform: `translateY(${-hop * 0.2}px)`, offset: 0.9 }, { transform: 'none' }], { duration: 170 + weight * 8, delay: lies + 20 + i * 6, composite: 'add' });
    }
  };
  /** How high over its place one hangs before it comes down, and how large it is there. */
  const hangs = (weight: number, to: Spot, high: number) => {
    const heft = heftOf(weight), size = [1.15, 1.2, 1.55][heft], y = to.y - [34, 58, 96][heft] * pane;
    return { up: to.y - (heft === 2 ? Math.max(glass.y + (high * size) / 2, y) : y), size }; // a great one is seen whole: in the upper window it comes out of the room towards the glass, for over it their hearth would cut off its head
  };

  // ---- a minion is set into the window
  if (d.set) {
    const id = d.set, e = el(`thing:${id}`), out = letGo ?? eye?.rect ?? null, to = stands.get(id);
    if (e && to) {
      const { at: lies, weight, great } = d.lands.get(id)!, { up, size } = hangs(weight, to, e.offsetHeight), far = out ? { x: centre(out).x - to.x, y: centre(out).y - to.y, grown: Math.min(eye ? 4 : 1.6, out.width / e.offsetWidth) } : { x: 0, y: -50 * pane, grown: 1.15 };
      go(e, great ? [ // up it goes, hangs there while it grows dark, and falls
        { transform: `translate(${far.x}px, ${far.y}px) scale(${Math.max(0.6, far.grown)})`, zIndex: 40, easing: 'cubic-bezier(.2,.7,.3,1)' },
        { transform: `translate(0, ${-up}px) scale(${size})`, zIndex: 40, offset: 0.4, easing: 'ease-in-out' },
        { transform: `translate(0, ${-up}px) scale(${size * 1.05})`, zIndex: 40, offset: 0.78, easing: 'cubic-bezier(.6,0,.9,.55)' },
        { transform: 'none', zIndex: 40 },
      ] : [
        { transform: `translate(${far.x}px, ${far.y}px) scale(${Math.max(0.6, far.grown)})`, zIndex: 40, easing: 'cubic-bezier(.3,.6,.5,1)' },
        { transform: `translate(${far.x * 0.12}px, ${far.y * 0.12 - up}px) scale(${size})`, zIndex: 40, offset: 0.56, easing: 'cubic-bezier(.7,0,1,.6)' },
        { transform: 'none', zIndex: 40 },
      ], { duration: lies });
      if (eye) shines(e, lies);
      comesDown(id, e, to, weight, lies, by, undefined, great);
      paid(to);
    }
  }

  // ---- those that are called: their glass flies there and is put together; one with weight over its place, and it falls into it
  d.called.forEach((id) => {
    const e = el(`thing:${id}`), to = stands.get(id), c = cardIn(d, id), who = board.you.minions.includes(id) ? 'you' as const : 'foe' as const;
    if (!e || !to || !c) return;
    const { starts, at: stood, weight, great } = d.lands.get(id)!, heavy = weight >= HEAVY, { up, size } = heavy ? hangs(weight, to, e.offsetHeight) : { up: 0, size: 1 }, ms = stood - starts, joined = heavy ? Math.min(ms * 0.6, 290 * slow) : ms;
    const stone = d.rises.get(id), lay = stone && (['you', 'foe'] as const).find((w) => before[w].hearth.includes(stone)), from = (lay ? bedOf(lay, before[lay].hearth.indexOf(stone)) : d.source ? origin(d.source) : undefined) ?? spot(board[who].hero) ?? to;
    const job = jobOf(c.art, 'pane', who === 'you' ? 'warm' : 'cool', k, l.pane), w = e.offsetWidth, h = e.offsetHeight, on = rides(e, to, w), nth = [...d.lands.keys()].indexOf(id);
    const hides = go(e, [{ opacity: 0 }, { opacity: 0 }], { duration: 3000, fill: 'backwards' });
    const put = (picture: ImageBitmap | undefined, late: number) => {
      const gone = performance.now() - t0, begins = Math.max(gone, starts), shows = begins - gone + (picture ? joined : 0), lies = shows + ms - joined;
      if (picture) {
        const comes = on(acts.comes({ x: to.x - (w * size) / 2, y: to.y - (h * size) / 2 - up, w: w * size, h: h * size }, picture, from, nth + late, t0 + begins, joined));
        sheet.add({ ...comes, ms: joined + 100, draw(x, _, sec) { // it is there until the thing itself is, however late the browser shows that
          const t = Math.min(1, (sec * 1000) / joined);
          if (t < 1 || getComputedStyle(e).opacity === '0') comes.draw(x, t, sec);
        } });
      }
      hides?.cancel();
      go(e, [{ opacity: 0 }, { opacity: 0 }], { duration: shows, fill: 'backwards' });
      if (heavy) {
        go(e, [{ transform: `translateY(${-up}px) scale(${size})`, zIndex: 40, easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: 'none', zIndex: 40 }], { duration: ms - joined, delay: shows });
        sheet.add(on(acts.glow({ x: to.x, y: to.y - up }, 150 * pane, '#fff4cc', t0 + gone + shows - 20, 300)));
        comesDown(id, e, to, weight, gone + lies, who, on, great);
        return;
      }
      sheet.add(on(acts.ripple(to, box(l.half[who]), leads, who === 'foe' ? '#cfe8ff' : '#fff0b0', t0 + gone + lies, 240 * pane, 440, 0.6)), on(acts.glow(to, 130 * pane, '#fff4cc', t0 + gone + lies - 40, 300)));
      go(e, [{ transform: 'scale(1.06)' }, { transform: 'scale(.985)', offset: 0.5 }, { transform: 'none' }], { duration: 220, delay: lies, composite: 'add' });
    };
    const there = baked(job);
    if (there) put(there.on, 0);
    else void Promise.race([bake(job), new Promise<null>((late) => setTimeout(late, 340, null))]).then((made) => put(made?.on, 1)); // its glass is not cut yet
  });

  // ---- those that are sent home: smoke takes them where they stand, and out of it they are on their way
  for (const [id, { at, weight }] of d.home) {
    const like = gone.get(id), e = el(`thing:${id}`), b = body(id);
    if (!like || !b) continue;
    sheet.add(acts.smoke({ x: b.at.x - b.w / 2, y: b.at.y - b.h / 2, w: b.w, h: b.h }, Math.round(14 + weight * 1.5), pane, t0 + at - 30, SMOKES + 460 + weight * 18));
    rattle(b.at, (weight - 3) * 0.4, at + SMOKES, [id]);
    go(like, [{ transform: 'none' }, { transform: `translateY(${-4 * pane}px) scale(1.02)`, offset: 0.4 }, { transform: `translateY(${-10 * pane}px) scale(.9)` }], { duration: SMOKES, delay: at, easing: 'ease-in' });
    go(like, [{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }], { duration: SMOKES, delay: at, fill: 'forwards' });
    setTimeout(() => like.remove(), at + SMOKES + 20);
    const slid = came(e), there = slid && { translate: `${slid.x}px ${slid.y}px`, scale: String(slid.grown), zIndex: 40 }, ms = 320;
    if (!e || !there) continue;
    const waits = at + SMOKES - 30, whole = waits + ms;
    go(e, [{ ...there, opacity: 0 }, { ...there, opacity: 0, offset: waits / whole, easing: 'cubic-bezier(.4,0,.25,1)' }, { opacity: 1, offset: (waits + 60) / whole }, { translate: '0 0', scale: '1', opacity: 1, zIndex: 40 }], { duration: whole });
  }

  // ---- a spell: its round is held up to the sun
  if (source?.kind === 'spell' && !d.rest && !d.born && d.kind !== 'hit' && d.kind !== 'trap' && d.source && !before[by].hearth.includes(d.source) && !board[by].hand.includes(d.source)) {
    const at = origin(d.source)!, round = (eye && baked(upJob(source))) ?? baked(jobOf(source.art, 'round', 'warm', k)) ?? baked(jobOf(source.art, 'round', 'cool', k));
    sheet.add(acts.cast(at, round?.on ?? null, card ? card.width * 0.96 : eye?.rect.width ?? l.card[0] * u * 0.96, GLASS[lookOf(source)], t0, 460 * slow), acts.glow(at, 190 * u * (l.phone ? 0.6 : 1), GLASS[lookOf(source)][1], t0 + 60 * slow, 420, 0.8));
    paid(at);
  }
  // ---- a power: its disc is struck
  if (d.kind === 'power' && d.source) {
    const e = el(`thing:${d.source}`), home = middle(e), at = eye ? centre(eye.rect) : home, c = GLASS[lookOf(source!)];
    came(e);
    if (e && home && at && eye) { // it is struck where it was held up, does what it does from there, and goes home
      const there = `translate(${at.x - home.x}px, ${at.y - home.y}px)`, big = eye.rect.width / e.offsetWidth, z = { zIndex: 40 };
      go(e, [{ transform: `${there} scale(${big})`, ...z }, { transform: `${there} scale(${big * 0.93})`, offset: 0.1, easing: 'cubic-bezier(.2,.9,.3,1)', ...z }, { transform: `${there} scale(${big * 1.1})`, offset: 0.26, ...z },
        { transform: `${there} scale(${big})`, offset: 0.44, easing: 'cubic-bezier(.5,0,.25,1)', ...z }, { transform: 'none', ...z }], { duration: 760 * slow });
      shines(e, 560 * slow);
    } else go(e, [{ transform: 'none' }, { transform: 'scale(.84)', offset: 0.18, easing: 'cubic-bezier(.2,.9,.3,1)' }, { transform: 'scale(1.22)', offset: 0.46 }, { transform: 'scale(.97)', offset: 0.76 }, { transform: 'none' }], { duration: 420 });
    if (at) {
      sheet.add(acts.glow(at, 130 * u, c[1], t0 + 70, 460), acts.splinters(at, { n: 12, colours: c, u: u * (l.phone ? 0.6 : 1), speed: 330, size: 5, falls: 500 }, t0 + 70, 480));
      paid(at);
    }
  }

  // ---- the blow of one that goes there itself
  const struck = new Set<string>();
  let ran: { id: string; to: Spot } | null = null;
  if (d.kind === 'attack' && source && d.source) {
    const id = d.source, on = d.targets[0], a = body(id), b = body(on), look = lookOf(source), hero = source.kind === 'hero', thrown = hero, much = d.hits.get(on)?.much ?? 0, back = d.hits.get(id)?.much ?? 0;
    const C = (BLOW.back + BLOW.drive) * slow, held = (BLOW.held + Math.min(10, much) * 4) * slow, whole = C + held + BLOW.home * slow;
    if (a && b) {
      const dx = b.at.x - a.at.x, dy = b.at.y - a.at.y, far = Math.hypot(dx, dy) || 1, way = { x: dx / far, y: dy / far }, side = dx < 0 ? -1 : 1;
      const runs = Math.max(24 * pane, far - (reaches(a, way.x, way.y) + reaches(b, way.x, way.y)) * 0.82), edge = { x: b.at.x - way.x * reaches(b, way.x, way.y) * 0.72, y: b.at.y - way.y * reaches(b, way.x, way.y) * 0.72 };
      const to = (s: number, more = '') => `translate(${way.x * runs * s}px, ${way.y * runs * s}px) ${more}`, off = (n: number, more = '') => `translate(${-way.x * n * pane}px, ${-way.y * n * pane - 6 * pane}px) ${more}`;
      const at = (ms: number) => Math.min(1, ms / whole), z = { zIndex: 40 };
      const DRIVES = 'cubic-bezier(.75,0,1,.75)', HOME = 'cubic-bezier(.25,.6,.2,1)', DRAWS = 'cubic-bezier(.2,.7,.4,1)';
      const how: Keyframe[] = thrown ? [ // it stays, gathers itself, and lets go
        { transform: 'none', easing: DRAWS, ...z }, { transform: off(-7, `scale(${hero ? 1.03 : 1.12})`), offset: at(C - HIT_MS), easing: 'ease-out', ...z }, { transform: off(hero ? 4 : 17, `scale(${hero ? 1.01 : 1.05}) rotate(${hero ? 0 : -side * 5}deg)`), offset: at(C - HIT_MS + 70), ...z }, { transform: off(hero ? 2 : 8), offset: at(C + held), easing: HOME, ...z }, { transform: 'none', ...z }]
        : look === 'Rogue' ? [ // gone, and there from the side
          { transform: 'none', opacity: 1, easing: DRAWS, ...z }, { transform: off(16, 'scale(.94)'), opacity: 1, offset: at(BLOW.back * slow * 0.6), ...z }, { transform: off(30, 'scale(.8)'), opacity: 0, offset: at(BLOW.back * slow), ...z },
          { transform: to(1, `translate(${-way.y * 90 * pane}px, ${way.x * 90 * pane}px) rotate(${side * 24}deg)`), opacity: 0, offset: at(BLOW.back * slow + 4), easing: DRIVES, ...z }, { transform: to(1, `rotate(${-side * 12}deg) scale(1.06)`), opacity: 1, offset: at(C), ...z },
          { transform: to(1.02, `rotate(${-side * 15}deg) scale(1.06)`), opacity: 1, offset: at(C + held), easing: HOME, ...z }, { transform: 'none', opacity: 1, ...z }]
          : look === 'Beast' || look === 'Druid' ? [ // it crouches and leaps
            { transform: 'none', easing: DRAWS, ...z }, { transform: `translate(${-way.x * 16 * pane}px, ${10 * pane}px) scale(1.12,.86)`, offset: at(BLOW.back * slow * 0.72), easing: 'ease-in', ...z }, { transform: `translate(${-way.x * 18 * pane}px, ${8 * pane}px) scale(1.1,.89)`, offset: at(BLOW.back * slow), easing: 'cubic-bezier(.4,0,.9,.6)', ...z },
            { transform: `${to(0.62)} translateY(${-54 * pane}px) scale(1.16) rotate(${side * 9}deg)`, offset: at((BLOW.back + BLOW.drive * 0.62) * slow), easing: 'ease-in', ...z }, { transform: to(1, `scale(1.1) rotate(${-side * 6}deg)`), offset: at(C), ...z },
            { transform: to(1.03, `scale(1.08) rotate(${-side * 8}deg)`), offset: at(C + held), easing: HOME, ...z }, { transform: 'none', ...z }]
            : [ // it swings back, and strikes
              { transform: 'none', easing: DRAWS, ...z }, { transform: off(25, `rotate(${-side * 15}deg) scale(1.1)`), offset: at(BLOW.back * slow * 0.75), ...z }, { transform: off(29, `rotate(${-side * 18}deg) scale(1.11)`), offset: at(BLOW.back * slow), easing: DRIVES, ...z },
              { transform: to(1, `rotate(${side * 13}deg) scale(1.1)`), offset: at(C), ...z }, { transform: to(1.02, `rotate(${side * 16}deg) scale(1.09)`), offset: at(C + held), easing: HOME, ...z }, { transform: 'none', ...z }];
      go(a.e, how, { duration: whole });
      drawn(look, a.at, b.at, on, Math.max(1, much), thrown, C);
      lands(on, b, much, way, edge, C, look);
      if (b.gone) falls(on, b, way, much, C);
      struck.add(on).add(id);
      if (!thrown) ran = { id, to: { x: way.x * runs, y: way.y * runs } };
      if (back > 0) {
        const home = { x: -way.x, y: -way.y };
        if (a.gone) falls(id, a, home, back, C + 20, ran?.to);
        else sheet.add(acts.splinters(edge, { n: 4 + back, colours: [...tint(id)], u: pane, way: Math.atan2(home.y, home.x), spread: 1.8, speed: 380 + back * 40, size: 5 }, t0 + C, 480));
      } else if (a.gone) falls(id, a, { x: -way.x, y: -way.y }, 0, C + 30, ran?.to);
    }
  }

  // ---- those that have become stronger: gold runs round them, and they swell with it
  for (const [id, { by: grew, at }] of d.grown) {
    const b = body(id), e = b && !b.gone ? b.e : null, starts = Math.max(0, at - GROWS * slow), hard = Math.min(10, grew), small = l.phone ? 0.7 : 1;
    if (!b || !e) continue;
    const foot = { x: b.at.x, y: b.at.y + b.h * 0.48 };
    const on = rides(e, b.at, b.w); // it swells, and may be closing a gap meanwhile
    sheet.add(
      on(acts.gilds({ x: b.at.x - b.w / 2, y: b.at.y - b.h / 2, w: b.w, h: b.h }, pane, t0 + starts, at - starts, hard / 5)),
      acts.embers(foot, 5 + hard * 2, pane * small, t0 + starts, { up: 300 + hard * 24, wide: 0.7, from: b.w * 0.42 / (pane * small), ms: 760 }),
      on(acts.glow(b.at, (90 + hard * 14) * pane, '#ffcf6a', t0 + at - 20, 340, 0.5 + hard * 0.05)),
    );
    go(e, [{ transform: 'none', easing: 'ease-in' }, { transform: `translateY(${-(2 + hard) * pane}px) scale(${1.03 + hard * 0.014})`, offset: 0.52, easing: 'cubic-bezier(.3,.6,.4,1)' }, { transform: `translateY(${hard * 0.2 * pane}px) scale(.99)`, offset: 0.8 }, { transform: 'none' }], { duration: (at - starts) * 1.9, delay: starts, composite: 'add' });
    go(e.querySelector('.hs-glass'), [{ filter: 'brightness(1.8)' }, { filter: 'brightness(1)' }], { duration: 320, delay: at });
    says(e, '.hs-attack', Math.max(0, more(id, 'attack')), at);
    says(e, '.hs-health', Math.max(0, more(id, 'max_health')), at);
    for (const gem of ['.hs-attack', '.hs-health']) go(e.querySelector(`${gem} .hs-numeral`), [{ scale: '1' }, { scale: String(1.3 + hard * 0.05), offset: 0.2 }, { scale: '.95', offset: 0.65 }, { scale: '1' }], { duration: 340, delay: at });
  }
  // ---- what each that still stands has lost, or got back
  for (const id of [...board.you.minions, ...board.foe.minions]) {
    if (d.became.has(id)) continue; // another one's numbers
    const at = stood.has(id) ? stands.get(id) : undefined;
    if (at) tells(id, at, more(id, 'health') - Math.max(0, more(id, 'max_health')), d.hits.get(id)?.at ?? HIT_MS, false, ran?.id === id ? ran.to : undefined);
  }
  // ---- a weapon comes into the hero's hand, plates close over them, and what freezes is white for a moment
  for (const who of ['you', 'foe'] as const) {
    const [was, now] = [before[who], board[who]], armed = armedAt(d, who), small = l.phone ? 0.6 : 1;
    if (now.weapon && armed) {
      const e = el(`thing:${now.weapon}`), at = middle(e), side = at && at.x > innerWidth / 2 ? 1 : -1;
      const slid = came(e), shown = eye && at && now.weapon === eye.id ? { x: centre(eye.rect).x - at.x, y: centre(eye.rect).y - at.y, grown: eye.rect.width / e!.offsetWidth } : null;
      const from = shown ?? slid ?? { x: side * -60 * u, y: -90 * u, grown: 1.5 };
      const z = { zIndex: 40 }, whole = armed.comes + 50, seen = shown || (letGo && now.weapon === d.source); // over the window, and in the light it was read in
      go(e, [{ transform: `translate(${from.x}px, ${from.y}px) rotate(${seen ? 0 : side * -70}deg) scale(${from.grown})`, opacity: seen ? 1 : 0, easing: 'cubic-bezier(.5,0,.8,.6)', ...z }, { opacity: 1, offset: 0.3, ...z }, { transform: 'scale(1.06)', offset: armed.comes / whole, ...z }, { transform: 'none', ...z }], { duration: whole, delay: armed.at - armed.comes, fill: 'backwards' });
      if (e && shown) shines(e, armed.at);
      if (at) sheet.add(acts.glow(at, 90 * u * small, '#ffe3a0', t0 + armed.at, 380), acts.splinters(at, { n: 10, colours: ['#fff6d6', '#cfd6e0', '#ffd98a'], u: u * small, speed: 320, size: 3.4 }, t0 + armed.at, 420));
    }
    if (now.armor > was.armor) {
      const hero = el(`thing:${now.hero}`), at = middle(hero?.querySelector('.hs-armor') ?? null), late = d.kind === 'power' ? 90 : 0;
      go(hero?.querySelector('.hs-armor'), [{ scale: '1.7' }, { scale: '.92', offset: 0.5 }, { scale: '1' }], { duration: 260, delay: late });
      if (at) sheet.add(acts.glow(at, 100 * u * small, '#cfe0f4', t0 + late, 360), acts.splinters(at, { n: 9, colours: ['#e6edf5', '#9fb0c4', '#ffffff'], u: u * small, speed: 280, size: 3.6 }, t0 + late, 400));
    }
  }
  for (const id of standing(board)) {
    const was = before.cards[id], is = board.cards[id], at = known(was) && known(is) && is.frozen && !was.frozen ? spot(id) : undefined, late = (d.hits.get(id)?.at ?? 100) + 40;
    if (!at) continue;
    sheet.add(acts.glow(at, 150 * pane, '#cfeaff', t0 + late, 460), acts.splinters(at, { n: 14, colours: ['#ffffff', '#d8f0ff', '#9fd0f5'], u: pane, speed: 300, size: 4, falls: 200 }, t0 + late, 560));
    go(el(`thing:${id}`), [{ transform: 'none' }, ...[1, -1, 0.7, -0.5].map((k) => ({ transform: `translateX(${k * 3 * pane}px)` })), { transform: 'none' }], { duration: 220, delay: late, composite: 'add' });
  }

  // ---- those that are another now: what does it arrives, and in its light their glass is changed
  for (const [id, at] of d.became) {
    const b = body(id), was = before.cards[id];
    if (!b || b.gone) continue;
    const look = source ? lookOf(source) : 'Neutral', from = d.source === null || d.source === id ? spot(d.targets.find((t) => t !== id) ?? '') : origin(d.source), [hot, plain] = GLASS[look];
    if (from) drawn(look, from, b.at, id, 5, true, at);
    const mine = before.you.minions.includes(id), old = tintsOf(was.art, baked(jobOf(was.art, 'pane', mine ? 'warm' : 'cool', k, l.pane))?.small);
    sheet.add(acts.glow(b.at, 230 * pane, plain, t0 + at - 50, 420, 1.2), acts.glow(b.at, 150 * pane, '#ffffff', t0 + at - 30, 240), acts.splinters(b.at, { n: 26, colours: [...old, hot, '#ffffff'], u: pane, speed: 520, size: 7 }, t0 + at, 620));
    go(b.e, [{ transform: 'none' }, { transform: 'scale(1.1, .88)', offset: 0.18, easing: 'cubic-bezier(.2,.9,.3,1)' }, { transform: `translateY(${-6 * pane}px) scale(.95, 1.09)`, offset: 0.45 }, { transform: 'scale(1.02, .985)', offset: 0.74 }, { transform: 'none' }], { duration: 380, delay: Math.max(0, at - 30), composite: 'add' });
    go(b.e.querySelector('.hs-glass'), [{ filter: 'brightness(3) saturate(.4)' }, { filter: 'brightness(1.6)', offset: 0.4 }, { filter: 'brightness(1)' }], { duration: 360, delay: at });
    rattle(b.at, 2, at, [id]);
  }

  // ---- all else that is struck or healed is so from afar
  for (const [id, { much, at }] of d.hits) {
    if (struck.has(id) || d.threw) continue;
    const to = gone.has(id) ? body(id)!.at : spot(id), from = d.source ? origin(d.source) : undefined;
    if (!to) continue;
    if (much < 0) drawn('heals', to, to, id, 3, false, at);
    else {
      const b = body(id), start = from && source && Math.hypot(from.x - to.x, from.y - to.y) > 4 ? from : { x: to.x, y: to.y - 200 * pane }, far = Math.hypot(to.x - start.x, to.y - start.y) || 1, way = { x: (to.x - start.x) / far, y: (to.y - start.y) / far };
      if (d.flung) drawn('Warrior', to, to, id, much, false, at); // the shield has flown there
      else if (source) drawn(lookOf(source), start, to, id, much, true, at);
      if (b) lands(id, b, much, way, to, at, source ? lookOf(source) : 'Neutral');
      if (b?.gone) falls(id, b, way, much, at);
      struck.add(id);
    }
  }
  for (const [id] of gone) if (!struck.has(id) && !d.home.has(id)) falls(id, body(id)!, { x: 0, y: 0.4 }, 0, HIT_MS); // taken, not struck
}
