/** Both sides' monsters and set cards on the floor, each in its hollow; and the monster you hold, which follows your hand. */
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type RefObject } from 'react';
import { MoveButton, Place, Thing, useArrival, usePlay } from '../../kit';
import { say } from '../../audio';
import { still } from '../../kit/motion';
import { COMES } from './element';
import { dust, footOf, jolt } from './grit';
import { hollow, laid, flat, type Block } from './layout';
import { artWidth } from './first';
import { isHeld, isUp, pointsOut, worksThere } from './held';
import { useLifted, useLifts, type Lifted } from './Rises';
import { SPIRAL, Sign } from './signs';
import { Becomes, Breaks, Chip, EndsSays, panOf, Passed, Stone, Strength, Top, Waits, boxStyle, toneOf, useCourt, useEnds, useSolid, useStopped } from './Slab';
import { FALLS, airOf, comesOut, great, quakes, rank, towers } from './towers';
import { stirOf, useWait } from './wait';
import type { Step } from '../../types';
import type { Card, DuelBoard, Side } from './types';

/** An attack that is being looked at, asked about or carried out. */
export interface Fight {
  a: string;
  /** Null: straight at the player. */
  t: string | null;
}

export function useFight(): Fight | null {
  const { board, aimed, sent, table } = usePlay<DuelBoard>();
  const on = (id: string | null) => id !== null && (board.you.monsters.includes(id) || board.foe.monsters.includes(id));
  // Let go, and on its way there and back: it does not run home first.
  const last = useRef(aimed), awaits = sent || (table.watching && !table.thinking && !table.coming);
  if (aimed || !awaits) last.current = aimed;
  const made = last.current ?? (table.coming && !table.beats.length ? table.coming : null);
  if (made?.kind === 'attack' && made.source && on(made.source)) return { a: made.source, t: made.targets[0] ?? null };
  const m = board.moment;
  if (m?.kind === 'attack' && m.cards?.length && on(m.cards[0])) return { a: m.cards[0], t: m.target && on(m.target) ? m.target : null };
  return null;
}

const sideOf = (board: DuelBoard, id: string): Side => (board.you.monsters.includes(id) ? 'you' : 'foe');

/** Yours that comes for what is just being given up: until that is gone it hangs over its hollow. */
function useAwaited(): Step<DuelBoard> | null {
  const { table } = usePlay<DuelBoard>(), next = table.coming;
  return next?.by === 'you' && next.source && ['summon', 'set'].includes(next.kind) && (table.beat as { what?: string } | null)?.what === 'tribute' ? next : null;
}

/** The rows as they would be with the previewed newcomers in them. */
export function useRow(side: Side, row: 'monsters' | 'backs'): { id: string; ghost: boolean }[] {
  const { board, preview, zone } = usePlay<DuelBoard>(), awaited = useAwaited();
  const now = board[side][row], then = (awaited ? awaited.board : (preview?.board as DuelBoard | undefined))?.[side]?.[row];
  const ghosts = new Set(awaited ? [awaited.source] : zone(`${side}.${row}`).filter((c) => c.ghost).map((c) => c.id));
  return now.map((id, i) => {
    const comes = Array.isArray(then) && typeof then[i] === 'string' ? (then[i] as string) : null;
    return id !== null ? { id, ghost: false } : comes && ghosts.has(comes) ? { id: comes, ghost: true } : { id: '', ghost: false };
  });
}

/** A card of the field; a newcomer that is only looked at, as it would come to stand there. */
function useCard(id: string, ghost: boolean): Card | undefined {
  const { card, preview, aimed } = usePlay<DuelBoard>(), now = card(id), awaited = useAwaited();
  if (!ghost || !now) return now;
  if (awaited) return { ...now, ...awaited.board.cards[id] };
  const stands = aimed?.placement as Card['stands'];
  return { ...now, ...(stands ? { stands } : {}), ...(preview?.board as DuelBoard | undefined)?.cards[id] };
}

export function useBlock(): (id: string) => Block | null {
  const court = useCourt(), { board, card } = usePlay<DuelBoard>();
  return (id) => {
    const side = sideOf(board, id), row = board[side].monsters, slot = row.indexOf(id), c = card(id);
    return slot < 0 || !c ? null : court.monster(side, slot, row, c.stands ?? 'atk', typeof c.atk === 'number' ? c.atk : 0);
  };
}

export const NOBODY = [null, null, null, null, null];

/** Where a life stands on the page: its middle, and how large it is. */
export function lifeAt(court: ReturnType<typeof useCourt>, side: Side): { x: number; y: number; w: number; h: number } {
  const [a, b, c, d] = flat(court, court.life[side]);
  return { x: (a[0] + b[0] + c[0] + d[0]) / 4, y: (a[1] + c[1]) / 2, w: b[0] - a[0], h: c[1] - a[1] };
}

/** How high the number is that stands over your life, in units (`.yg-danger`). */
const OVER_LIFE = 62;

/** How much of the front of theirs is seen under its top, px: with that it would stand on your life. */
export const frontOf = (court: ReturnType<typeof useCourt>, from: Block, side: Side): number => (side === 'you' ? 0 : flat(court, from, 0)[2][1] - flat(court, from, from.h)[2][1]);

/** How far the attacker goes from its place, in pixels, to stand before what it attacks. `asks`: you are asked about it first, and what it is about is
 *  your life: it stands clear of all of it until you have answered. */
export function reach(court: ReturnType<typeof useCourt>, from: Block, to: Block | null, side: Side, asks = false): [number, number] {
  const a = flat(court, from, from.h), [x, top, bottom] = [(a[0][0] + a[1][0] + a[2][0] + a[3][0]) / 4, a[0][1], a[2][1]];
  if (!to) { // before the life of the player itself, close enough to run into it
    const life = lifeAt(court, side === 'you' ? 'foe' : 'you'), half = (a[2][0] - a[3][0]) / 2 + 6 * court.s, gap = 14 * court.s + frontOf(court, from, side) + (asks ? life.h * 0.08 + OVER_LIFE * court.s : 0);
    return [Math.max(half, life.x) - x, side === 'you' ? life.y + life.h * 0.42 + gap - top : life.y - life.h * 0.42 - gap - bottom];
  }
  const t = flat(court, to, to.h), gap = 12 * court.s;
  return [(t[0][0] + t[1][0] + t[2][0] + t[3][0]) / 4 - x, side === 'you' ? t[2][1] + gap - top : t[0][1] - gap - bottom - frontOf(court, from, side)]; // with its front it lay on the face of whom it struck
}

/** How far back from its target one stands whose attack may be answered, in pixels: at the water, so that what lies face-down there is
 *  seen between the two. It stays there, whatever comes up, until it strikes or goes home. */
export function useBack(): number {
  const court = useCourt(), { board, table } = usePlay<DuelBoard>(), fight = useFight(), wait = useWait(), blockOf = useBlock(), held = useRef<string | null>(null);
  if (!fight || (!fight.t && !court.staged) || (table.beat as { what?: string } | null)?.what === 'clash') held.current = null;
  else if (wait) held.current = fight.a;
  const from = held.current && fight ? blockOf(fight.a) : null, to = fight?.t ? blockOf(fight.t) : null;
  if (!from || (!to && !court.staged)) return 0;
  const side = sideOf(board, fight!.a), dy = reach(court, from, to, side)[1], top = flat(court, from, from.h), row = flat(court, court.back(side === 'you' ? 'foe' : 'you', 0, NOBODY, true)), gap = 34 * court.s;
  return Math.max(0, side === 'you' ? row[2][1] + gap - top[0][1] - dy : top[2][1] + dy + gap - row[0][1]);
}

/** Puts the body of a monster where it is held: under the pointer, before its target, or at home. */
function useCarry(id: string, block: Block, side: Side, fight: Fight | null, ghost: boolean) {
  const own = useRef<HTMLDivElement>(null);
  const court = useCourt(), { board, hold, by, pointer, sent, ways, aim, aimed } = usePlay<DuelBoard>(), blockOf = useBlock();
  const held = !ghost && hold?.source === id, goes = fight?.a === id;
  // Whatever it does to another, it stands before that one, and never on it: who is meant is seen, and what will become of them (29 December 2026).
  const onto = held && !goes && aim?.startsWith('thing:') ? blockOf(aim.slice(6)) : null, ontoSide = onto && board.you.monsters.includes(aim!.slice(6)) ? 'foe' : side;
  const follows = held && !goes && !onto && !sent && !ways && by !== 'tap' && hold!.picked.length === 0 && aim !== 'table' && !(aimed && !aim); // what it does itself is looked at: it stands where it does that
  const wasAt = useRef<'thing' | 'life' | false>(false);
  const [dx, dy] = goes ? reach(court, block, fight.t ? blockOf(fight.t) : null, side, side === 'foe' && board.moment?.asked === 'you') : onto ? reach(court, block, onto, ontoSide) : held ? [0, -10 * court.s] : [0, 0];
  useLayoutEffect(() => {
    const el = own.current;
    if (!el) return;
    el.parentElement!.style.setProperty('--away', goes && !follows ? `${dx.toFixed(1)}px ${dy.toFixed(1)}px` : '0 0'); // what is foreseen of it stands where it is now
    if (!follows) {
      el.style.transition = wasAt.current && !goes ? `transform .34s cubic-bezier(.4, 0, .2, 1) ${wasAt.current === 'life' ? 0.3 : 0.1}s` : ''; // it looks on what it has done, and goes home
      wasAt.current = goes && (fight.t ? 'thing' : 'life');
      el.style.transform = dx || dy ? `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)` : '';
      return;
    }
    const home = el.parentElement!.getBoundingClientRect(), from = { ...pointer.current };
    const grab = { x: Math.min(home.width / 2, Math.max(-home.width / 2, from.x - (home.left + home.width / 2))), y: Math.min(home.height / 2, Math.max(-home.height / 2, from.y - (home.top + home.height / 2))) };
    let frame = 0, lean = 0, last = from.x;
    const start = performance.now();
    const follow = () => {
      const p = pointer.current, k = Math.min(1, (performance.now() - start) / 160);
      lean += (Math.max(-7, Math.min(7, (p.x - last) * 0.6)) - lean) * 0.2;
      last = p.x;
      el.style.transition = 'none';
      el.style.transform = `translate(${(p.x - (home.left + home.width / 2) - grab.x * k).toFixed(1)}px, ${(p.y - (home.top + home.height / 2) - grab.y * k - 12).toFixed(1)}px) rotate(${lean.toFixed(2)}deg)`;
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [follows, goes, dx, dy, pointer]);
  return { own, held, goes };
}

/** How long a stone falls that you let go over its hollow. */
const DROPS = 100;

/** The one that last hung over its hollow. The answer to a move may take it away for a moment before it lies there: it is still the same stone. */
const hung = { id: '', at: 0, fell: true };
const wasHung = (id: string) => hung.id === id && performance.now() - hung.at < 1500;

/** How heavy it comes down, 0 to 1: a monster by its attack, a card that is only laid there hardly. */
export const heavy = (card: Card | undefined): number => (card?.kind !== 'monster' ? 0.12 : card.hidden || card.stands === 'set' ? 0.3 : Math.min(1, Math.max(0.25, Number(card.atk) / 3000 || 0)));

/** What a stone and its two shadows do while it is in the air: they stay on the floor, away from the sun. */
function inAir(body: HTMLElement, s: number, far = 1): [Element, string][] {
  const of = (sun: string) => body.querySelector(`.yg-shade path[data-sun=${sun}]`), high: [Element | null, string][] = [
    [body, `translateY(${-20 * far * s}px) scale(${1 + 0.03 * far})`], [of('noon'), `translate(${15 * far * s}px, ${4 * far * s}px)`], [of('dusk'), `translate(${9 * far * s}px, ${36 * far * s}px)`],
  ];
  return high.filter((h): h is [Element, string] => h[0] !== null);
}

const TURNS = 210;

/** Until it stands on its edge the back of a stone is seen that turns up. */
function backOf(body: HTMLElement, ms: number, edge: number) {
  const back = document.createElement('i');
  back.className = 'yg-over';
  back.innerHTML = `<svg viewBox="0 0 100 100"><path d="${SPIRAL}" /></svg>`; // the back of a card, and no blank tile
  back.style.opacity = '0'; // as a copy has it that is made while it turns
  body.querySelector('.yg-top')?.append(back);
  const goes = back.animate([{ opacity: 1 }, { opacity: 1, offset: edge }, { opacity: 0, offset: edge + 0.01 }, { opacity: 0 }], { duration: ms });
  goes.onfinish = goes.oncancel = () => back.remove();
}

/** What is struck face-down comes up, turns over, is seen, and falls back to be broken; a small stone comes up the further. In parts of its beat. */
const EDGE = 0.24, SEEN = 0.46, FALLS_BACK = 0.84;
function bared(body: HTMLElement, s: number, ms: number, unknown: boolean) {
  const block = body.parentElement!, wide = block.getBoundingClientRect().width, k = Math.min(1.7, Math.max(1.16, (250 * s) / Math.max(1, wide))), air = `0 ${(-26 * s).toFixed(1)}px`;
  block.animate([{ zIndex: 30 }, { zIndex: 30 }], { duration: ms });
  body.animate([
    { scale: '1 1', translate: '0 0', easing: 'cubic-bezier(.4, 0, .7, .6)' }, { scale: `.05 ${((1 + k) / 2).toFixed(2)}`, translate: air, offset: EDGE, easing: 'cubic-bezier(.2, .5, .3, 1.25)' },
    { scale: k.toFixed(2), translate: air, offset: SEEN }, { scale: k.toFixed(2), translate: air, offset: FALLS_BACK, easing: 'cubic-bezier(.6, 0, .9, .6)' }, { scale: '1 1', translate: '0 0' },
  ], { duration: ms });
  if (unknown) backOf(body, ms, EDGE); // yours lay there with its picture in the shade: that only comes to light
}

/** It is turned: a face-down stone over its edge, one that stands to the other stance half round; and it comes down as it is. A spell or trap is
 *  `set` until it is `up`; undefined: it is not seen here. When the match is over, what of theirs still lies face-down turns over too. */
function useTurned(id: string, own: RefObject<HTMLElement>, card: Card | undefined, stands: 'atk' | 'def' | 'set' | 'up' | undefined) {
  const { s } = useCourt(), { table } = usePlay<DuelBoard>(), was = useRef(stands), hid = useRef(!!card?.hidden), beat = table.beat as { what?: string; on?: string[] } | null;
  useLayoutEffect(() => {
    const from = was.current, unknown = hid.current, body = own.current;
    was.current = stands;
    const shows = from === 'set' && stands === 'set' && unknown && !card?.hidden && !!table.over;
    if (!from || !stands || (from === stands && !shows) || !body || still() || typeof body.animate !== 'function') return;
    if (beat?.what === 'bare' && beat.on?.includes(id)) return bared(body, s, table.beatMs, unknown);
    if (from === 'set') body.querySelector('.yg-strength')?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1, offset: 0.6 }, { opacity: 1 }], { duration: TURNS }); // its number comes with its face
    const over = from === 'set' || stands === 'set', air = `0 ${(-24 * s).toFixed(1)}px`, weight = heavy(card);
    body.animate(over ? [
      { scale: '1 1', translate: '0 0', easing: 'cubic-bezier(.3, .4, .6, 1)' }, { scale: '.05 1.04', translate: air, offset: 0.45, easing: 'cubic-bezier(.4, 0, .9, .6)' }, { scale: '1 1', translate: '0 0' },
    ] : [{ rotate: '-32deg', translate: '0 0', scale: '.94', easing: 'cubic-bezier(.2, .7, .4, 1)' }, { rotate: '-8deg', translate: air, scale: '1.02', offset: 0.55, easing: 'cubic-bezier(.4, 0, .9, .6)' }, { rotate: '0deg', translate: '0 0', scale: '1' }], { duration: TURNS });
    if (over && (stands !== 'set' || shows)) backOf(body, TURNS, 0.44);
    setTimeout(() => {
      dust(footOf(body), weight * 0.8); // an attacker is away from its place
      jolt([0, 1], weight * 5);
    }, TURNS - 8);
  }, [stands, card?.hidden]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { hid.current = !!card?.hidden; });
}

/** Yours hangs over its hollow while it is held there and falls when you let it go; any other is brought down by the frame, which
 *  says when it is there, but for the greatest (towers.ts). Gives whether it goes its own way: one that you hold does, there and back (`useCarry`). */
function useLanding(id: string, own: RefObject<HTMLElement>, card: Card | undefined, ghost: boolean, stands?: Block): boolean {
  const court = useCourt(), { s } = court, { sent, table, pointer, hold } = usePlay<DuelBoard>(), held = !ghost && hold?.source === id, hangs = useRef<Animation[]>([]), gave = useRef(false), [mine, setMine] = useState(() => !ghost && (wasHung(id) || great(card)));
  const awaited = useAwaited(), theirs = table.coming?.by === 'foe', over = ghost && (!sent || !!awaited), falls = ghost && !!sent, beat = table.beat as { what?: string; card?: string } | null, last = !table.coming && !table.lookingBack && table.step?.by === 'you' ? table.step.beats : null; // yours has no beat of its own
  const comes = !ghost && ((beat?.what === 'land' || beat?.what === 'lay') && beat.card === id || last?.[last.length - 2]?.what === 'comes' && last[last.length - 2].card === id);
  const lands = (after = 0, theirs = false) => {
    const weight = heavy(card), block = own.current?.parentElement, foot = footOf(block);
    if (great(card) && stands && block) {
      const pan = foot ? panOf(court, foot.x) : 0, voice = card?.attribute && COMES[card.attribute];
      say('towers', { after: Math.max(0, after / 1000 - FALLS), gain: (rank(card) - 1) * 7, pan, theirs });
      if (voice) say(voice, { after: after / 1000, pan, theirs });
      if (!still()) setTimeout(() => quakes(court, block, stands, card!), after);
      return;
    }
    say(weight > 0.75 ? 'settles' : weight > 0.2 ? 'land' : 'lay', { after: after / 1000, gain: weight > 0.75 ? (weight - 1) * 8 : weight > 0.2 ? (weight - 0.6) * 9 : 0, pan: foot ? panOf(court, foot.x) : 0, theirs });
    if (!still()) setTimeout(() => {
      dust(foot, weight);
      if (weight > 0.42) jolt([0, 1], (weight - 0.3) * 8);
    }, after);
  };
  const now = useRef(lands);
  now.current = lands;
  useLayoutEffect(() => {
    const body = own.current, block = body?.parentElement;
    if (!body || !block) return;
    if (over || held) setMine(true);
    if (over) Object.assign(hung, { id, fell: false });
    const drops = !over && (hangs.current.length > 0 || (!ghost && !hung.fell && wasHung(id)));
    if (awaited) gave.current = true;
    if (still() || typeof body.animate !== 'function') {
      if (falls ? !awaited : gave.current) {
        gave.current = false;
        now.current();
      }
      return;
    }
    if (over) {
      const p = pointer.current, at = block.getBoundingClientRect(), from = p && `translate(${p.x - at.left - at.width / 2}px, ${p.y - at.top - at.height / 2}px)`;
      hangs.current = inAir(body, s, awaited ? 2 : 1).map(([el, transform], i) => el.animate([...(from && i === 0 && !awaited ? [{ transform: from }] : [{ transform }]), { transform }], { duration: 130, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'forwards' }));
      if (awaited) body.animate([{ opacity: 0 }, { opacity: 0, offset: 0.8 }, { opacity: 1 }], 300); // out of the light of what is given up
    } else if (drops || (!ghost && comesOut.id === id)) {
      const high = inAir(body, s, gave.current ? 2 : 1), from = drops ? null : comesOut.rect, air = airOf(from, comes ? table.beatMs : 0);
      hung.fell = true;
      gave.current = false;
      comesOut.id = '';
      hangs.current.forEach((a) => a.cancel());
      hangs.current = [];
      if (great(card)) {
        towers(block, body, from, s, air, card!);
        now.current(air, theirs);
        return;
      }
      high.forEach(([el, transform]) => el.animate([{ transform }, { transform: 'none' }], { duration: DROPS, easing: 'cubic-bezier(.55, 0, 1, .55)' }));
      now.current(DROPS - 10);
    }
  }, [over, falls, held]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    if (ghost) hung.at = performance.now();
  });
  useEffect(() => {
    if (comes && !mine && still()) now.current(0, theirs);
  }, [comes]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const block = own.current?.parentElement, down = () => now.current(0, theirs);
    block?.addEventListener('t-lands', down);
    return () => block?.removeEventListener('t-lands', down);
  }, [own, theirs]);
  useEffect(() => {
    if (ghost || held || table.coming) return;
    const end = setTimeout(() => setMine(false), 500); // where it stands now it stands like any other
    return () => clearTimeout(end);
  }, [ghost, held, table.coming]);
  return mine || ghost || held;
}

/** On a card of the table a finger means that card, and not the place it stands on: the first touch on a monster laid down the trap that was up (29 December 2026).
 * What is pulled still goes to the place, whoever stands there. */
export function useMeant(): '' | undefined {
  const { by, hold, table } = usePlay();
  if (by === 'drag' || by === 'click') return undefined;
  // Where two places are lit, over whoever stands there too, nothing is aimed at yet: there the first touch only shows, and the second does it.
  const ways = new Set(by === 'tap' && hold ? table.moves.filter((m) => m.source === hold.source && m.why_not === null).map((m) => m.placement) : []);
  return ways.size > 1 && !ways.has(null) ? undefined : '';
}

function Monster({ id, side, slot, row, ghost, fight, lift }: { id: string; side: Side; slot: number; row: (string | null)[]; ghost: boolean; fight: Fight | null; lift?: Lifted }) {
  const meant = useMeant(), court = useCourt(), { board, lands, table } = usePlay<DuelBoard>(), card = useCard(id, ghost), stopped = useStopped().includes(id), costs = useEnds(ghost ? card?.stands ?? null : null);
  const high = useArrival(typeof card?.atk === 'number' ? card.atk : 0, null, lands === null || ghost ? null : lift?.late ?? 0).now; // as high as it is strong, and it grows as the light gets there
  const block = court.monster(side, slot, row, card?.stands ?? 'atk', high), s = useSolid(block);
  const { own, held, goes } = useCarry(id, block, side, ghost ? null : fight, ghost), ownWay = useLanding(id, own, card, ghost, block);
  useTurned(id, own, card, ghost ? undefined : card?.stands);
  useLifted(own, ghost ? undefined : lift);
  if (!card) return null;
  const down = card.stands === 'set';
  const done = side === board.active && board.phase !== 'after' && card.stands === 'atk' && card.ready === false;
  const late = ghost && side === 'you' && card.stands === 'atk' && card.ready === false, waits = card.frozen || late;
  return (
    <Thing
      id={id} ghost={ghost} exact className="yg-block yg-mon" style={{ ...boxStyle(s), '--w': `${s.box.width}px` } as CSSProperties}
      data-side={side} data-tone={down && card.hidden ? side : toneOf(undefined, side)} data-stands={card.stands} data-fights={fight && (goes || fight.t === id) ? '' : undefined}
      data-done={done ? '' : undefined} data-own-way={ownWay ? '' : undefined} data-works={!ghost && worksThere(board, id) ? '' : undefined} data-meant={meant}
    >
      <div ref={own} className="yg-body" data-held={held ? '' : undefined} data-goes={goes ? '' : undefined} data-line-end={goes ? '' : undefined}>
        <Stone of={s}><Top card={card} width={artWidth(court.phone)} faded={down && !(side === 'foe' && table.over)} />{!ghost && <Breaks id={id} />}</Stone>
        <i className="yg-aim" data-line-end="" aria-hidden />
        <span className="yg-edge">
          <Strength id={id} card={card} late={lift?.late} reached={typeof card.atk === 'number' ? high : undefined} />
          {!ghost && <Becomes id={id} card={card} side={side} />}
          {costs || stopped ? <Chip className="yg-ends" say={costs ?? 'After that it cannot attack any more this turn.'}><Sign name="ended" /></Chip> : waits && <Chip className="yg-sleeps"><Sign name="waits" /></Chip>}
          {!!card.charge && <Chip className="yg-charge"><Sign name="charge" />{card.charge > 1 && <b>{card.charge}</b>}</Chip>}
        </span>
      </div>
    </Thing>
  );
}

export function SetCard({ id, side, slot, row, ghost }: { id: string; side: Side; slot: number; row: (string | null)[]; ghost: boolean }) {
  const court = useCourt(), play = usePlay<DuelBoard>(), { board, table } = play, card = useCard(id, ghost), wait = useWait(), meant = useMeant(), costs = useEnds(ghost && !card?.up ? 'set' : null);
  const own = useRef<HTMLDivElement>(null), ownWay = useLanding(id, own, card, ghost);
  const up = !!card?.up, link = board.chain.find((l) => l.card === id), away = up && (table.shows?.id === id || !!link) && (link ? isUp(board, link) : isHeld(card, side, board)) && !(play.sent && play.aimed?.targets.includes(id)), live = up || !!card?.live, s = useSolid(court.back(side, slot, row, live));
  useTurned(id, own, card, ghost || away ? undefined : up ? 'up' : 'set');
  if (!card) return null;
  const guess = side === 'foe' && !!card?.hidden && board.guess.at.includes(id) && !board.guess.done && board.active === 'you';
  return (
    <Thing
      id={id} ghost={ghost} data-meant={meant} className="yg-block yg-back" style={{ ...boxStyle(s), '--w': `${s.box.width}px` } as CSSProperties}
      data-side={side} data-tone={card.hidden ? side : toneOf(card, side)} data-up={up ? '' : undefined} data-live={live ? '' : undefined}
      data-guess={guess ? '' : undefined} data-own-way={ownWay || away ? '' : undefined} data-away={away && !pointsOut(play) ? '' : undefined} data-works={!ghost && worksThere(board, id) ? '' : undefined} data-stirs={ghost ? undefined : stirOf(board, wait, id)}
    >
      <i className="yg-glim" />
      <div ref={own} className="yg-body">
        <Stone of={s}><Top card={card} width={artWidth(court.phone)} faded={!up && !(side === 'foe' && table.over)} />{!ghost && <Breaks id={id} />}</Stone>
        <span className="yg-edge">
          {costs && <Chip className="yg-ends" say={costs}><Sign name="ended" /></Chip>}
          {!up && !live && <Chip className="yg-sleeps"><Sign name="waits" /></Chip>}
          {!up && !card.hidden && card.answers.length > 0 && <Chip className="yg-waits"><Waits answers={card.answers} most={3} /></Chip>}
          {guess && <Chip className="yg-ask"><Sign name="asks" /></Chip>}
          {link?.undone && !away && <Sign name="no" className="yg-undone" />}
          {up && !!card.charge && <Chip className="yg-charge"><Sign name="charge" /><b>{card.charge}</b></Chip>}
          {up && !!card.count && <Chip className="yg-charge"><Sign name="clock" /><b>{card.count}</b></Chip>}
        </span>
        {side === 'foe' && <Passed card={card} />}
      </div>
    </Thing>
  );
}

type Way = 'atk' | 'set' | 'play';
const WAYS: Record<Way, { label: string; word: string }> = {
  atk: { label: 'Standing in attack', word: 'Attack' }, set: { label: 'Face-down', word: 'Face-down' }, play: { label: 'Play it now', word: 'Play' },
};

/** Where what you hold out of the hand can be put, from left to right, and the free hollow each stands for (at a desk, when there are enough). */
interface Pads {
  /** Whose row it comes to: one that is given to them has its place over there. */
  side: Side;
  row: 'monsters' | 'backs';
  ways: Way[];
  slots: number[] | null;
  /** It has one way only and may be let go anywhere in its row: the hollow it comes to is lit, and it goes there. */
  loose?: boolean;
  /** Only one hollow is left: the farther half of it is for one way, the nearer for the other. */
  halves?: boolean;
}

/** Face-up on the left and face-down on the right, always. A trap has one way only, and on a phone its whole row for it: null. */
function usePads(): Pads | null {
  const court = useCourt(), { open, board, hold, asked } = usePlay<DuelBoard>();
  const held = hold?.source && !hold.picked.length && board.you.hand.includes(hold.source) ? board.cards[hold.source] : undefined;
  if (!held) return null;
  const row = held.kind === 'monster' ? 'monsters' : 'backs', side = held.given ? 'foe' : 'you', [up, down] = held.given ? [0, 0] : board.you.next[row];
  const now = row === 'backs' && open('place:set') && (open('table') || [...asked.spots.keys()].some((s) => s.startsWith('thing:')));
  const ways: Way[] = row === 'monsters' ? (['atk', 'set'] as const).filter((way) => open(`place:${way}`)) : now ? [...(open('table') ? ['play' as const] : []), 'set'] : [];
  if (!ways.length) return row === 'backs' && !court.phone && down >= 0 && open('place:set') ? { side, row, ways: ['set'], slots: [down], loose: true } : null;
  return { side, row, ways, slots: court.phone || up < 0 ? null : ways.map((way) => (way === 'set' ? down : up)), halves: !court.phone && ways.length > 1 && up === down };
}

/** A piece of the floor to put a card on, with what it means there. */
function Pad({ way, at, card, wide, loose, half }: { way: Way; at: Block; card: Card; wide: number; loose?: boolean; half?: boolean }) {
  const court = useCourt(), { aim, board, hold } = usePlay<DuelBoard>(), monster = card.kind === 'monster', costs = useEnds(way), late = costs || way !== 'atk' ? undefined : board.no_attack?.[hold?.source ?? ''];
  const quad = flat(court, at, 4), box = { left: Math.min(quad[0][0], quad[3][0]), top: quad[0][1] };
  const size: [number, number] = [at.w * court.s, at.d * 0.91 * court.s];
  const sign = way === 'atk' ? 'blade' : way === 'play' ? 'spell' : monster ? 'shield' : 'waits';
  const own = {
    className: 'yg-pad', 'data-say': costs ?? (late && `${late}.`), 'data-way': way, 'data-row': monster ? 'monsters' : 'backs', 'data-half': half ? '' : undefined,
    style: { left: box.left, top: box.top, width: Math.max(quad[1][0], quad[2][0]) - box.left, height: quad[2][1] - box.top },
  };
  const top = (
    <span className="yg-pad-top" style={{ width: size[0], height: size[1], transform: laid(size[0], size[1], quad.map(([x, y]) => [x - box.left, y - box.top])), fontSize: `${Math.min(wide * court.s * (half ? 0.17 : 0.26), 52)}px` }}>
      <span data-tone={way === 'atk' ? 'attack' : 'guard'}><Sign name={sign} />{monster && (way === 'atk' ? card.atk : card.def)}{late && <Sign name="waits" className="yg-late" />}{costs && <Sign name="ended" className="yg-late" />}</span>
      <small>{WAYS[way].word}</small>
    </span>
  );
  // To play a spell it may be let go anywhere on the open table: this only says so.
  if (way === 'play' || loose) return <div {...own} data-open-board={loose ? undefined : ''} data-aimed={aim === (loose ? 'place:set' : 'table') ? '' : undefined}>{top}</div>;
  return <Place name={way} exact={way === 'set'} label={WAYS[way].label} {...own}>{top}</Place>;
}

/** With what it will stand there, once all that raises it does: the place said 1600 as the card does, and it landed as 1900 (29 December 2026). */
function useRaised(card: Card): Card {
  const { table, hold } = usePlay<DuelBoard>(), id = hold?.source, [then, seen] = useState<{ id: string; n: number | undefined; atk?: unknown } | null>(null), n = table.step?.n;
  const lands = card.kind === 'monster' ? table.moves.find((m) => m.source === id && m.why_not === null && m.placement === 'atk') : undefined;
  useEffect(() => {
    if (!lands || !id) return;
    let live = true;
    void table.look(lands).then((look) => { if (live && look.ok) seen({ id, n, atk: (look.board as DuelBoard).cards[id]?.atk }); });
    return () => { live = false; };
  }, [lands?.id, n]); // eslint-disable-line react-hooks/exhaustive-deps
  return then && then.id === id && then.n === n && typeof then.atk === 'number' ? { ...card, atk: then.atk } : card;
}

function PadsOf({ pads, card: printed }: { pads: Pads; card: Card }) {
  const court = useCourt(), card = useRaised(printed), { board } = usePlay<DuelBoard>(), { side, row, ways, slots } = pads, monsters = row === 'monsters';
  const mid = monsters ? court.monster(side, 0, NOBODY, 'atk', 0) : court.back(side, 0, NOBODY, true), pits = slots && court.pits(side, row, board[side][row]);
  // Without a hollow for each they lie over the row: on a phone always. A spell is played straight above your hand, and laid face-down beside that.
  const over = (way: Way, i: number): [x: number, w: number] => (monsters
    ? [(i - (ways.length - 1) / 2) * (court.phone ? 330 : 480), court.phone ? 304 : 440]
    : way === 'play' ? court.phone ? [-98, 438] : [0, 280] : court.phone ? [232, 170] : [300, 280]);
  return ways.map((way, i) => {
    const [x, w] = over(way, i);
    const pit = pits && slots ? pits[slots[i]] : null, part = pit && pads.halves ? { ...pit, z: pit.z + (i - 0.5) * pit.d * 0.5, d: pit.d * 0.47 } : pit;
    return (
      <Pad key={way} way={way} card={card} loose={pads.loose} half={pads.halves} wide={court.phone ? (monsters ? 176 : 116) : monsters ? 222 : 132}
        at={part ?? { x, y: 0, z: mid.z, w, h: 0, d: monsters && !court.phone ? 226 : mid.d }} />
    );
  });
}

/** What a flip does, without the word that says when. */
export const flips = (card: Pick<Card, 'text'>): string | undefined => card.text?.replace(/^Flip: ./, (c) => c.slice(-1).toUpperCase());

/** What a monster of yours that you hold can do without aiming at a card: strike at the other player, whose whole side is the
 * place for it, or turn to the other stance, on a small slab beside it. One that a finger has touched to turn it up has that on the slab. */
function Acts() {
  const court = useCourt(), { board, hold, open, aim, card, table, again } = usePlay<DuelBoard>(), id = hold?.source && board.you.monsters.includes(hold.source) ? hold.source : null;
  const block = useBlock()(id ?? ''), own = id ? card(id) : undefined, costs = useEnds(id && 'turn');
  if (!id || !own || !block) return null;
  const river = flat(court, court.back('you', 0, NOBODY, true))[0][1] - 10 * court.s, top = flat(court, block, block.h), guards = own.stands === 'atk';
  const no = table.moves.some((m) => m.source === id && m.why_not !== null && m.placement === 'foe'); // it cannot strike now: drawn there it says why
  // Beside it, where nobody stands if there is such a side: on its own place the plate lay in the way of every attack, showed what turning would do, and covered the number (29 December 2026).
  const wide = court.phone ? 60 : Math.max(66, 96 * court.s), high = (top[0][1] + top[2][1]) / 2;
  const others = board.you.monsters.flatMap((other, i) => (other && other !== id ? [flat(court, court.monster('you', i, board.you.monsters, card(other)?.stands ?? 'atk', 0), 0)] : []));
  const life = flat(court, court.life.you); // the number of your own life is no free place either
  if (high > life[0][1] - 40 && high < life[2][1] + 40) others.push(life);
  const sides = [Math.max(top[1][0], top[2][0]) + wide + 8, Math.min(top[0][0], top[3][0]) - wide - 8].filter((x) => x > wide + 4 && x < court.W - wide - 4);
  const beside = sides.find((x) => others.every((q) => x + wide < Math.min(q[0][0], q[3][0]) || x - wide > Math.max(q[1][0], q[2][0]))) ?? sides[0] ?? (top[0][0] + top[1][0]) / 2;
  return (
    <>
      {(no || open('place:foe')) && <Place name="foe" className="yg-foe" label="The other player" style={{ left: 0, top: 0, width: court.W, height: river }} />}
      {open('place:turn') && (aim === null || aim === 'place:turn') && (
        <Place name="turn" className="yg-stance yg-beside" data-say={costs ?? undefined} label={guards ? 'Turn to defence' : 'Turn to attack'} style={{ left: beside, top: high }}>
          <Chip tone={guards ? 'guard' : 'attack'}><Sign name={guards ? 'shield' : 'blade'} />{guards ? own.def : own.atk}{costs && <Sign name="ended" className="yg-late" />}</Chip>
          <small>{guards ? 'To defence' : 'To attack'}</small>
        </Place>
      )}
      {again?.kind === 'flip' && (
        <div className="yg-stance yg-turns" style={{ left: (top[0][0] + top[1][0] + top[2][0] + top[3][0]) / 4, top: top[0][1] }}>
          <MoveButton move={again}><Chip tone="attack"><Sign name="blade" />{own.turned_up ?? own.atk}</Chip><small>Turn it up</small>{own.sub === 'flip' && <i>{flips(own)}</i>}</MoveButton>
        </div>
      )}
    </>
  );
}

/** Cards that hold a monster: a cord on the floor between the two. */
function Cords({ block, away }: { block: (id: string) => Block | null; away: string | null | undefined }) {
  const court = useCourt(), { board } = usePlay<DuelBoard>();
  const cords = (['foe', 'you'] as const).flatMap((side) => board[side].backs.flatMap((id, slot) => {
    const on = id === null ? null : board.cards[id]?.holds, to = on ? block(on) : null;
    if (!id || !to) return [];
    const from = court.back(side, slot, board[side].backs, true), a = court.project(from.x, 0, from.z), b = court.project(to.x, 0, to.z);
    return [{ id, slack: on === away, ties: `${id} ${on}`, tone: board.cards[id].kind, d: `M${a.join(' ')}L${b.join(' ')}` }];
  }));
  return <svg className="yg-cords" aria-hidden>{cords.map((c) => <path key={c.id} d={c.d} data-tone={c.tone} data-ties={c.ties} data-slack={c.slack ? '' : undefined} />)}</svg>;
}

export function Field({ risen }: { risen: readonly string[] }) {
  const court = useCourt(), { board, hold } = usePlay<DuelBoard>();
  const fight = useFight(), block = useBlock(), pads = usePads(), lifts = useLifts();
  const rows = { foe: { monsters: useRow('foe', 'monsters'), backs: useRow('foe', 'backs') }, you: { monsters: useRow('you', 'monsters'), backs: useRow('you', 'backs') } };
  const inHand = hold?.source && board.you.hand.includes(hold.source) && !hold.picked.length ? board.cards[hold.source] : undefined;
  const monster = inHand?.kind === 'monster';
  const ids = (row: { id: string }[]) => row.map((c) => c.id || null);
  const pits = (['foe', 'you'] as const).flatMap((side) => (['monsters', 'backs'] as const).flatMap((row) => court.pits(side, row, ids(rows[side][row])).map((b, i) => ({ key: `${side}${row}${i}`, side, row, i, ...hollow(court, b) }))));
  const lies = (side: Side) => {
    const cards = ids(rows[side].backs);
    return rows[side].backs.map(({ id, ghost }, i) => id && !risen.includes(id) && <SetCard key={id} {...{ id, side, ghost }} slot={i} row={cards} />);
  };
  const stands = (side: Side) => {
    const cards = ids(rows[side].monsters);
    return rows[side].monsters.map(({ id, ghost }, i) => id && <Monster key={id} {...{ id, side, ghost, fight }} lift={lifts.get(id)} slot={i} row={cards} />);
  };
  /** A row of yours as one place, with what stands in it: wherever in the row a card is let go, it goes there. */
  const lane = (row: 'monsters' | 'backs') => {
    const all = court.pits('you', row, ids(rows.you[row])).sort((p, q) => p.x - q.x), a = flat(court, all[0]), b = flat(court, all[all.length - 1]), s = court.s;
    const left = Math.min(a[0][0], a[3][0]) - 14 * s, top = a[0][1] - 8 * s;
    return { left, top, width: Math.max(b[1][0], b[2][0]) - left + 14 * s, height: a[2][1] - top + 8 * s };
  };
  const mine = { monsters: lane('monsters'), backs: lane('backs') };
  const open = risen.map((id) => board.you.backs.indexOf(id));
  return (
    <>
      <svg className="yg-pits" aria-hidden>
        {pits.map((p) => <g key={p.key} data-side={p.side} data-open={p.side === 'you' && p.row === 'backs' && !court.phone && open.includes(p.i) ? '' : undefined}><path className="yg-bed" d={p.bed} /><path className="yg-bank" d={p.bank} /><path className="yg-lit" d={p.lit} /></g>)}
      </svg>
      <Cords block={block} away={fight?.a ?? hold?.source} />
      {stands('foe')}
      {lies('foe')}
      {pads?.side === 'foe' && inHand && <div className="yg-home yg-given"><PadsOf pads={pads} card={inHand} /></div>}
      <Acts />
      <EndsSays />
      {/* What has two ways to go has a place for each; a trap has all of your rows, and nothing else: elsewhere it goes back. */}
      <div className="yg-around" data-place={monster ? 'set' : undefined}><Place name={pads && !pads.loose ? undefined : 'set'} exact className="yg-lane" data-quiet={pads?.loose ? '' : undefined} style={mine.backs} label={hold ? 'Your set cards' : undefined}>
        <div className="yg-home" style={{ left: -mine.backs.left, top: -mine.backs.top }}>{pads?.row === 'backs' && inHand && <PadsOf pads={pads} card={inHand} />}{lies('you')}</div>
      </Place></div>
      <div className="yg-around" data-place={monster ? 'atk' : inHand && (!pads || pads.loose) ? 'set' : undefined}><Place name={monster ? undefined : 'atk'} className="yg-lane" data-quiet="" style={mine.monsters} label={hold ? 'Your monsters' : undefined}>
        <div className="yg-home" style={{ left: -mine.monsters.left, top: -mine.monsters.top }}>{pads?.row === 'monsters' && pads.side === 'you' && inHand && <PadsOf pads={pads} card={inHand} />}{stands('you')}</div>
      </Place></div>
    </>
  );
}
