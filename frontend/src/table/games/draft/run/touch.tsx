/**
 * Cards in the hand on the pages of a draft: a press does the usual thing with a card, a drag carries it to a place, resting
 * on it or pressing it long holds it up to be read. A finger's tap on one that cannot be read where it lies shows it large first, over the
 * page or at the place the page has for that (`onLook`), and the next tap on it does the usual thing. A card is marked with `data-card` (`asCard`), a place with `data-drop`. A sign of the page is
 * told as at every table (`table/reading.ts`).
 */
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { isAside } from '../../../aside';
import { copyOf } from '../../../kit/motion';
import { say } from '../../../audio';
import type { Look } from '../../../here';
import { useReading } from '../../../reading';
import type { PackCard } from './api';
import { Air, DEAF_MS, comesDown, edgeOf, pan, shakes, still, useCovered } from './feel';
import { READABLE, Reading, type Does } from './reading';
import { Meaning } from './signs';

const SLACK = 7;
const REST_MS = 60; // so long the mouse has lain on a card
const PRESS_MS = 430;
const SPOT = 60; // px: so near is the same spot
const PULL = 12; // px: a card that is held up under the finger comes along from here on
const CARRIED = 150; // px: so wide hangs a card in the hand that lay there as a line, or was held up
/** What shows a part of a card only, with the whole of it under that. */
const LINE = '.dr-line, .dr-tile';
const NO_MS = 2600; // so long it stands there why not, unless something is pressed

/** What an element needs that is a card. (`data-look`: it is no sign of the page, whatever it is called.) */
export const asCard = (name: string, called = name) => ({ 'data-card': name, 'data-look': '', role: 'button', tabIndex: 0, 'aria-label': called });
/** One of those the tutorial means has a light round it. `how`: "cost", and round what it costs. */
export const asMeant = (lit: readonly string[], name: string, how = '') => ({ 'data-meant': lit.includes(name) ? how : undefined });
const isCard = () => true;
/** It lies in a list that goes on below. */
const inRoll = (at: HTMLElement): boolean => {
  for (let el = at.parentElement; el && !el.matches('.dr'); el = el.parentElement) if (el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true;
  return false;
};
const nothing = () => undefined;

interface Read {
  name: string;
  at: HTMLElement;
  /** The mouse rests on it, holds it open, or a finger does. */
  way: 'rests' | 'pinned' | 'finger';
  /** With what its words mean: held up by a finger to be read, and not on the way to somewhere. */
  told?: boolean;
}
interface Carried {
  name: string;
  /** The place under it. */
  over: string | null;
}
/** What the person has just moved. It flies from where it was let go (null: it was only pressed), and comes down with its weight. `card`: a
 * picture of the whole of it, which flies where only a line of it lies. */
interface Went { from: DOMRect | null; card?: HTMLElement }
const moved = new Map<string, Went>();
/** It goes to the next page of the run as what was taken here: it flies to its place there, and comes down with its weight. `from`: where it is
 *  now, if that is not where it lay. */
export function takeAlong(name: string, from: DOMRect | null = null): void {
  moved.set(name, { from });
  requestAnimationFrame(() => moved.delete(name));
}
/** Where everything lay on the page of the run that is just gone: on the next one it goes from there. */
let left: { stood: Map<string, DOMRect>; at: number } | null = null;
const NEXT_MS = 1000; // a slow machine takes its time to draw it
const Carry = createContext<Carried | null>(null);
/** What is being carried, and over what. */
export const useCarried = () => useContext(Carry);

export function Cards({ cards, came = '', does = () => null, why = () => undefined, note = () => undefined, no = () => undefined, onTap = () => undefined, onDrop = () => undefined, onShow, looked = null, onLook, children, className }: {
  cards: Record<string, PackCard>;
  /** Another word whenever all of it is laid out anew (the next pack): for a moment nothing of that is taken. */
  came?: string;
  /** What pressing a card does: it comes to what is yours, or goes from it. Null: it is only wanted closer. */
  does?: (name: string) => Does;
  /** Said of a card that is held up: why it lies there pale. */
  why?: (name: string) => string | undefined;
  /** And what else is to be known of it here, that does not stand on it. */
  note?: (name: string) => string | undefined;
  /** Why the usual thing cannot be done with it now. */
  no?: (name: string) => string | undefined;
  onTap?: (name: string) => void;
  onDrop?: (name: string, place: string) => void;
  /** The card a finger holds up, before it does anything with it. */
  onShow?: (name: string | null) => void;
  /** The page has a place where the card a finger has touched stands large (`data-large`); null: a press beside all cards. `looked`: the one it touched last. */
  onLook?: (name: string | null) => void;
  looked?: string | null;
  children: ReactNode;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const [carried, setCarried] = useState<Carried | null>(null);
  const [read, setRead] = useState<Read | null>(null);
  const [why_not, setNo] = useState<{ at: HTMLElement; words: string; n: number } | null>(null);
  const live = useRef({ does, no, onTap, onDrop, carried, read, looked, onLook });
  live.current = { does, no, onTap, onDrop, carried, read, looked, onLook };
  const press = useRef<(e: PointerEvent, at: HTMLElement | null, shown?: HTMLElement) => void>(() => undefined);
  const [page, setPage] = useState<HTMLElement | null>(null);
  const [sign, setSign] = useState<Look | null>(null);
  const pointer = useRef({ x: 0, y: 0, touch: false });
  const looks = useRef<{ hold: unknown; looking: Look | null }>({ hold: null, looking: null });
  looks.current = { hold: read ?? carried, looking: sign };
  useLayoutEffect(() => setPage(root.current), []);
  useReading({ parts: [page, null], live: looks, isCard, pointer, setLooking: setSign, setRaised: nothing, drop: nothing, taps: true });
  const shown = read?.way === 'finger' ? read.name : null;
  useEffect(() => onShow?.(shown), [shown, onShow]);
  /** Where a tap has just moved a card, and in which row: what lies there now has only come under the finger. */
  const went = useRef<{ at: number; x: number; y: number; row: Element | null } | null>(null);
  const lay = useRef(came);
  useLayoutEffect(() => {
    if (lay.current !== came) went.current = { at: performance.now(), x: NaN, y: NaN, row: root.current };
    lay.current = came;
  }, [came]);

  useEffect(() => {
    const el = root.current!;
    /** `shown`: the card held up, where it is that one which is pressed. `kept`: so long that it is held up now, under the finger. `held`: a button
     *  of its own, which only shows its card to a finger that stays. `again`: it is the one that is held up already. */

    let pressed: { pointer: number; name: string; el: HTMLElement; shown?: HTMLElement; x: number; y: number; touch: boolean; rolls: boolean; deaf: boolean; held: boolean; kept?: boolean; again?: boolean } | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let knob: Element | null = null; // the button it lies on
    let under: HTMLElement | null = null; // the card the pointer lies on
    let rests: { x: number; y: number } | null = null; // where the mouse has lain since it was let go: what comes under it by itself is not wanted closer
    let pressedLong = false; // the click that ends it is none
    const hand = { x: 0, y: 0, atX: 0, atY: 0, lean: 0, frame: 0 };
    /** The card hangs a hair behind the pointer and leans into the way it goes. */
    const hang = () => {
      hand.frame = requestAnimationFrame(hang);
      const dx = hand.x - hand.atX, k = still() ? 1 : 0.6;
      hand.atX += dx * k;
      hand.atY += (hand.y - hand.atY) * k;
      hand.lean += (Math.max(-15, Math.min(15, still() ? 0 : dx * 0.55)) - hand.lean) * 0.22;
      copy.current?.style.setProperty('transform', `translate(${hand.atX}px, ${hand.atY}px) rotate(${hand.lean}deg)`);
    };
    const cardAt = (t: EventTarget | null) => (t as Element | null)?.closest?.<HTMLElement>('[data-card]') ?? null;
    const placeAt = (x: number, y: number) => document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-drop]')?.dataset.drop ?? null;
    const deaf = (at: HTMLElement, x: number, y: number) => {
      const last = went.current;
      return !!last && performance.now() - last.at < DEAF_MS && (!!last.row?.contains(at) || Math.hypot(x - last.x, y - last.y) < SPOT);
    };
    const empty = () => {
      cancelAnimationFrame(hand.frame);
      copy.current?.replaceChildren();
    };
    /** It was not taken anywhere: back to where it was lifted, from where it was let go. */
    const home = (el: HTMLElement, from: DOMRect | undefined, card: HTMLElement | null | undefined) => {
      delete el.dataset.lifted;
      const to = el.getBoundingClientRect();
      if (!from || !to.width) return;
      say('back', { pan: pan(to.left + to.width / 2) });
      if (still()) return;
      if (card && el.matches(LINE)) return void intoLine(el, card, from, to, 280);
      el.animate([
        { transform: `translate(${from.left + from.width / 2 - to.left - to.width / 2}px, ${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${from.width / to.width})`, zIndex: 40 },
        { transform: 'scale(1.03)', zIndex: 40, offset: 0.78 }, { transform: 'none', zIndex: 40 },
      ], { duration: 280, easing: 'cubic-bezier(.3,.8,.3,1)' });
    };
    const held = () => copy.current?.firstElementChild as HTMLElement | null | undefined;
    const stop = () => {
      clearTimeout(timer);
      const card = held();
      if (pressed?.el.dataset.lifted !== undefined) home(pressed.el, card?.getBoundingClientRect(), card);
      pressed = null;
      empty();
      setCarried(null);
    };
    const begin = (e: PointerEvent, at: HTMLElement | null, shown?: HTMLElement) => {
      if (live.current.carried) {
        if (pressed?.pointer !== e.pointerId && !e.isPrimary) return; // another finger
        stop();
      }
      clearTimeout(timer);
      if (e.button !== 0) return;
      const again = !shown && live.current.read?.way === 'finger' && live.current.read.name === at?.dataset.card;
      if (live.current.read && !shown) setRead(null);
      pressedLong = false;
      setNo(null);
      if (!at) return e.pointerType !== 'mouse' ? live.current.onLook?.(null) : undefined;
      const touch = e.pointerType !== 'mouse';
      pressed = { pointer: e.pointerId, name: at.dataset.card!, el: at, shown, x: e.clientX, y: e.clientY, touch, rolls: touch && !shown && inRoll(at), deaf: !shown && deaf(at, e.clientX, e.clientY), held: !shown && at.matches('button'), again };
      if (touch) {
        timer = setTimeout(() => {
          if (!pressed) return;
          pressed.kept = true;
          setRead({ name: pressed.name, at: pressed.el, way: 'finger', told: true });
        }, PRESS_MS);
      }
    };
    const click = (e: MouseEvent) => {
      if (pressedLong && (e.target as Element).closest('button[data-card]')) e.stopPropagation();
      pressedLong = false;
    };
    press.current = begin;
    const down = (e: PointerEvent) => {
      if (!(e.target as Element).closest('button:not([data-card]), a')) begin(e, cardAt(e.target));
    };
    const wants = (at: HTMLElement) => { timer = setTimeout(() => at.isConnected && setRead({ name: at.dataset.card!, at, way: 'rests' }), REST_MS); };
    /** It comes along with the hand: the card itself where a line of it lay, or where it was held up. */
    const lift = (by: NonNullable<typeof pressed>, e: PointerEvent) => {
      setRead(null);
      const line = by.el.matches(LINE), whole = by.shown ?? (line ? by.el.querySelector<HTMLElement>('.dr-whole') : null);
      const r = by.el.getBoundingClientRect(), width = whole ? Math.min(CARRIED, innerHeight * 0.3) : r.width;
      const own = whole ? copyOf(whole) : by.el.cloneNode(true) as HTMLElement;
      for (const mark of ['data-card', 'data-glide', 'style', 'role', 'tabindex']) if (whole || mark.startsWith('data')) own.removeAttribute(mark);
      if (whole) own.className = 'dr-copy';
      under = null;
      by.el.dataset.lifted = '';
      Object.assign(hand, { x: e.clientX, y: e.clientY, atX: by.x, atY: by.y, lean: 0 });
      cancelAnimationFrame(hand.frame);
      hang();
      say('lift', { pan: pan(e.clientX) });
      Object.assign(own.style, { position: 'absolute', left: `${-width / 2}px`, top: `${-Math.min((whole ? width * 1.393 : r.height) / 2, 130)}px`, width: `${width}px`, height: `${width * 1.393}px`, margin: '0', transform: 'none', transformOrigin: '50% 130px', transition: 'transform .16s' });
      copy.current?.replaceChildren(own);
    };
    const move = (e: PointerEvent) => {
      if (rests && Math.hypot(e.clientX - rests.x, e.clientY - rests.y) > 3) {
        rests = null;
        if (under && !pressed && e.pointerType === 'mouse' && !live.current.read) wants(under);
      }
      if (pressed?.pointer !== e.pointerId) return;
      const far = Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y);
      if (!live.current.carried) {
        if (far <= (pressed.kept ? PULL : SLACK)) return;
        clearTimeout(timer);
        if (pressed.held) return;
        const aside = Math.abs(e.clientX - pressed.x), down = e.clientY - pressed.y;
        if (!pressed.kept && pressed.rolls && Math.abs(down) > aside * 0.9) { // the finger pushes the list up
          pressed = null;
          return;
        }
        lift(pressed, e);
      }
      const over = placeAt(e.clientX, e.clientY), own = held();
      [hand.x, hand.y] = [e.clientX, e.clientY];
      if (own) own.style.transform = over === 'mine' ? `scale(${Math.min(1, 84 / own.offsetWidth)})` : 'scale(1.05)'; // small over the pile: what it does there is to be seen
      if (live.current.carried?.over !== over || !live.current.carried) {
        if (over !== null && over !== pressed.el.closest<HTMLElement>('[data-drop]')?.dataset.drop) say('aim', { pan: pan(e.clientX) });
        setCarried({ name: pressed.name, over });
      }
    };
    /** It cannot be: it says so where it lies. */
    const refuses = (name: string, at: HTMLElement): boolean => {
      const words = live.current.no?.(name);
      if (!words) return false;
      say('refuse');
      shakes(at);
      setNo({ at, words, n: performance.now() });
      return true;
    };
    /** The usual thing is done with it. */
    const act = (name: string, from: Went) => {
      moved.set(name, from);
      live.current.onTap(name);
      requestAnimationFrame(() => moved.delete(name));
    };
    const up = (e: PointerEvent) => {
      if (pressed && pressed.pointer !== e.pointerId) return;
      clearTimeout(timer);
      const was = pressed;
      const carrying = live.current.carried;
      pressed = null;
      rests = { x: e.clientX, y: e.clientY };
      setCarried(null);
      if (!was) return;
      if (carrying) {
        const card = held(), from = card?.getBoundingClientRect(), place = placeAt(e.clientX, e.clientY);
        const goes = place !== null && !(place === 'mine' && live.current.does(was.name) === '+' && refuses(was.name, was.el));
        moved.set(was.name, { from: from ?? null, card: card ?? undefined });
        if (goes) live.current.onDrop(was.name, place);
        requestAnimationFrame(() => { // the page has drawn what came of it
          empty();
          if (moved.delete(was.name) && was.el.isConnected) home(was.el, from, card);
          else delete was.el.dataset.lifted;
        });
        return;
      }
      if (was.kept) pressedLong = true;
      if (was.deaf || was.kept || was.held) return;
      const does = live.current.does(was.name), { looked, onLook } = live.current, large = was.el.dataset.large !== undefined;
      if (onLook && was.touch && !was.shown && (large ? !does : !does || looked !== was.name)) {
        say('lift', { pan: pan(e.clientX), gain: -4 });
        return onLook(large ? null : was.name);
      }
      if (does && refuses(was.name, was.shown ?? was.el)) return;
      if (onLook && was.touch) { // it goes from where it stands large
        const face = was.shown ?? root.current?.querySelector<HTMLElement>('[data-large] > .mx-face');
        went.current = { at: performance.now(), x: e.clientX, y: e.clientY, row: null };
        setRead(null);
        say('take', { pan: pan(e.clientX) });
        return act(was.name, { from: face?.getBoundingClientRect() ?? null, card: face ?? undefined });
      }
      if (was.shown ? !does : !does || (was.touch && was.el.clientWidth <= READABLE && !was.again)) {
        say(was.shown ? 'back' : 'lift', { pan: pan(e.clientX), gain: -4 });
        return setRead(was.shown ? null : { name: was.name, at: was.el, way: was.touch ? 'finger' : 'pinned', told: !does });
      }
      went.current = { at: performance.now(), x: e.clientX, y: e.clientY, row: null };
      setRead(null);
      say('take', { pan: pan(e.clientX) });
      act(was.name, { from: was.shown?.getBoundingClientRect() ?? null, card: was.shown });
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.buttons) return;
      clearTimeout(timer);
      const at = cardAt(e.target), { read } = live.current, button = at ? null : (e.target as Element).closest('button:not(:disabled), a');
      if (button && button !== knob) say('over', { pan: pan(e.clientX) });
      knob = button;
      if (at !== under) {
        if (at) say('over', { pan: pan(e.clientX) });
        under = at;
      }
      if (read?.way === 'rests' && read.name !== at?.dataset.card) setRead(null);
      if (at && !rests && (!read || read.way === 'rests')) wants(at);
    };
    const menu = (e: MouseEvent) => {
      const at = cardAt(e.target);
      if (!at) return;
      e.preventDefault();
      if (pressed?.touch) return; // a finger that rests on it: `begin` has seen to it
      clearTimeout(timer);
      if (!live.current.carried && (live.current.read?.way ?? 'rests') === 'rests') setRead({ name: at.dataset.card!, at, way: 'pinned' });
    };
    const leave = () => {
      if (pressed) return;
      clearTimeout(timer);
      under = null;
      if (live.current.read?.way === 'rests') setRead(null);
    };
    const key = (e: KeyboardEvent) => {
      if (isAside()) return;
      if (e.key === 'Escape') {
        stop();
        setRead(null);
      } else if (e.key === 'Enter' || e.key === ' ') {
        const at = (document.activeElement as HTMLElement | null)?.closest<HTMLElement>('[data-card]:not(button)');
        if (at && el.contains(at)) {
          e.preventDefault();
          const name = at.dataset.card!;
          if (!live.current.does(name)) return setRead({ name, at, way: 'pinned' });
          if (refuses(name, at)) return;
          say('take');
          act(name, { from: null });
        }
      }
    };
    /** A finger that holds a card up or carries it does not push the page along. */
    const holds = (e: TouchEvent) => { if ((pressed?.kept || live.current.carried) && e.cancelable) e.preventDefault(); };
    el.addEventListener('click', click, true);
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerover', over);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('contextmenu', menu);
    window.addEventListener('touchmove', holds, { passive: false });
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', stop);
    window.addEventListener('keydown', key);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(hand.frame);
      el.removeEventListener('click', click, true);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointerover', over);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('contextmenu', menu);
      window.removeEventListener('touchmove', holds);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', stop);
      window.removeEventListener('keydown', key);
    };
  }, []);

  /** Beside the card that is held up: it goes, and what lies there is pressed. */
  const beside = (e: PointerEvent) => press.current(e, document.elementsFromPoint(e.clientX, e.clientY).map((at) => at.closest<HTMLElement>('[data-card]')).find((at) => at && root.current?.contains(at)) ?? null);
  return (
    <Carry.Provider value={carried}>
      <div ref={root} className={`dr ${className ?? ''}`} data-carrying={carried ? '' : undefined}>{children}<Air /></div>
      <div ref={copy} className="dr-carried" aria-hidden />
      {read && cards[read.name] && <Reading key={read.name} {...read} card={cards[read.name]} why={why(read.name)} note={note(read.name)} does={does(read.name)} onClose={() => setRead(null)} onBeside={beside} onPress={(e, face) => press.current(e, read.at, face)} />}
      {why_not && <No key={why_not.n} at={why_not.at} words={why_not.words} onOver={() => setNo(null)} />}
      {sign?.at && !read && !carried && <Meaning at={sign.at} finger={sign.pinned ? pointer.current : null} onClose={() => setSign(null)} />}
    </Carry.Provider>
  );
}

/** Why not, over the card it is about, until something is pressed. */
function No({ at, words, onOver }: { at: HTMLElement; words: string; onOver: () => void }) {
  const own = useRef<HTMLParagraphElement>(null), over = useRef(onOver);
  over.current = onOver;
  useLayoutEffect(() => {
    const box = own.current!, r = at.getBoundingClientRect(), low = innerHeight <= LOW, free = low ? 6 : (document.querySelector('.t-strip')?.getBoundingClientRect().bottom ?? 0) + 6;
    Object.assign(box.style, { left: `${Math.max(8, Math.min(innerWidth - 8 - box.offsetWidth, r.left + r.width / 2 - box.offsetWidth / 2))}px`, top: `${Math.max(free, r.top + r.height * 0.42 - box.offsetHeight / 2)}px` });
    const timer = setTimeout(() => over.current(), NO_MS);
    return () => clearTimeout(timer);
  }, [at]);
  return <p ref={own} className="t-note t-stuff" role="status">{words}</p>;
}

/** How cards come that were not there before: `out` of the packet they were in, `over` the table from the hand of a neighbour (both
 * from `at`), or laid `down` one after the other. */
export interface Coming {
  how: 'out' | 'over' | 'down';
  at?: DOMRect | null;
  /** The page begins with it. What is the person's own lies there already. */
  opens?: boolean;
  /** These catch the light as they come to lie. */
  shine?: readonly string[];
}

/**
 * Whatever is marked `data-glide` slides from where it stood to where it stands whenever `at` changes. What the person moved
 * flies there and comes down with its weight. What is new comes as `coming` says: from a stack, spread over its places.
 */
export function useGlide(root: RefObject<HTMLElement>, at: string, coming: () => Coming | null, cards: Record<string, PackCard>): void {
  const stood = useRef<Map<string, DOMRect> | null>(null), sliced = useRef(new Set<string>());
  const source = useRef(coming);
  source.current = coming;
  const before = useRef<Map<string, DOMRect> | null>(null);
  useLayoutEffect(() => {
    if (left && performance.now() - left.at < NEXT_MS) before.current = left.stood;
    left = null;
    return () => { if (stood.current) left = { stood: stood.current, at: performance.now() }; };
  }, []);
  const [measured, measure] = useState(''); // for what `at` it has been looked at twice
  const covered = useCovered();
  useLayoutEffect(() => {
    const page = root.current;
    const begins = (of: Coming | null) => of?.how === 'down' || !!of?.opens;
    if (page && covered) page.dataset.covered = begins(source.current()) ? 'lays' : '';
    if (covered) return;
    delete page?.dataset.covered;
    const all = [...root.current?.querySelectorAll<HTMLElement>('[data-glide]') ?? []];
    if (measured !== at && all.some((el) => !el.offsetWidth)) return measure(at); // a place that is only now being measured: in a moment it has its size
    const quiet = still();
    const now = new Map<string, DOMRect>(), fresh: [HTMLElement, DOMRect][] = [];
    const start = source.current();
    let slid = 0, flew = false;
    all.forEach((el) => {
      const key = el.dataset.glide!;
      const running = el.getAnimations().filter((a) => a.id === 'glide');
      const midway = running.length ? el.getBoundingClientRect() : undefined;
      running.forEach((a) => a.cancel());
      const to = el.getBoundingClientRect(), letGo = moved.get(key);
      now.set(key, to);
      const was = letGo?.from ?? midway ?? (stood.current ?? before.current)?.get(key);
      if (!to.width) return;
      if (!was) {
        if ((stood.current || before.current || begins(start)) && !(start?.opens && el.matches('.dr-slice'))) fresh.push([el, to]); // a page that is opened in the middle of it stands as it is
        return;
      }
      const [dx, dy] = [was.left + was.width / 2 - to.left - to.width / 2, was.top + was.height / 2 - to.top - to.height / 2], s = was.width / to.width;
      if (moved.has(key)) {
        flew = true;
        moved.delete(key);
        const flies = quiet ? 0 : 210 + Math.min(130, Math.hypot(dx, dy) * 0.16), all = flies + 170;
        const line = el.matches(LINE);
        comesDown(line ? new DOMRect(to.left + to.width / 2 - 30, to.top, 60, to.height) : to, edgeOf(cards[key]), flies);
        if (quiet) return;
        if (line && letGo?.card) return intoLine(el, letGo.card, was, to, flies);
        const flight = el.animate([
          { transform: `translate(${dx}px, ${dy}px) scale(${s})`, zIndex: 40, easing: 'cubic-bezier(.3,.6,.4,1)' },
          { transform: 'translateY(-14px) scale(1.16)', zIndex: 40, offset: (flies - 70) / all, easing: 'cubic-bezier(.6,0,1,.7)' },
          { transform: 'scale(.94)', zIndex: 40, offset: flies / all, easing: 'ease-out' }, { transform: 'scale(1.02)', zIndex: 40, offset: (flies + 90) / all }, { transform: 'none', zIndex: 40 },
        ], { duration: all, fill: 'backwards' });
        flight.id = 'glide';
        closes(el, flight, to, flies);
        return;
      }
      if (quiet || (Math.hypot(dx, dy) < 2 && Math.abs(s - 1) < 0.02)) return;
      slid++;
      const slides = el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${s})`, zIndex: 30 }, { transform: 'none', zIndex: 30 }], { duration: 300, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' });
      slides.id = 'glide';
      if (el.matches('.dr-slice') && !sliced.current.has(key)) closes(el, slides, to, 300);
    });
    stood.current = now;
    before.current = null;
    sliced.current = new Set(all.flatMap((el) => (el.matches('.dr-slice') ? [el.dataset.glide!] : [])));
    if (slid > 9 && !fresh.length && !flew) say('spread', { gain: -4 });
    if (fresh.length && start) comes(fresh, start, quiet);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [root, at, measured, covered]);
  // A room that is measured anew moves the places as well: the next one to go starts from where it is seen.
  useLayoutEffect(() => {
    root.current?.querySelectorAll<HTMLElement>('[data-glide]').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (stood.current && r.width && !el.getAnimations().some((a) => a.id === 'glide')) stood.current.set(el.dataset.glide!, r);
    });
  });
}

/** It flies until `way` has ended. One that goes into a slice of the pile flies as the whole card it was, and closes round its painting just before it comes down, in `ms`. */
function closes(el: HTMLElement, way: Animation, to: DOMRect, ms: number): void {
  const whole = el.matches('.dr-slice') ? el.querySelector<HTMLElement>('.dr-whole') : null;
  el.dataset.flies = '';
  let last = way;
  if (whole) {
    const wide = whole.offsetWidth, side = (1 - to.width / wide) * 50; // the numbers of `.dr-whole` in run.css
    const open = { transform: `translateY(-16.75%) scale(${to.width / wide})`, clipPath: 'inset(0% 0% 0% 0% round 5.5% / 3.95%)' }, shut = { transform: 'none', clipPath: `inset(11.3% ${side}% 44.8% ${side}% round 0%)` };
    last = whole.animate([open, { ...open, offset: 0.2, easing: 'cubic-bezier(.5,0,.4,1)' }, { ...shut, offset: 0.8 }, shut], { duration: ms });
  }
  last.onfinish = last.oncancel = () => { delete el.dataset.flies; };
}

/** The painting on a card as it is printed, in parts of its size: how far from its top its middle lies, and how wide it is. */
const PAINTED = { middle: 0.3325, wide: 0.912 };
/** A card goes into its line: it flies there as the whole card it was, closes round its painting as it comes, and lies in it after `ms`. */
function intoLine(el: HTMLElement, card: HTMLElement, from: DOMRect, to: DOMRect, ms: number): void {
  // The face keeps its own clothes: dressed as the copy it lost what makes a card of it, and a black box with letters a hand high flew to the pile (eleven picks of eleven, 2026-12-29).
  const own = document.createElement('div'), high = from.width * 1.393, scale = to.width / PAINTED.wide / from.width, half = to.height / high / scale / 2;
  const list = el.closest('.dr-two')?.getBoundingClientRect(), y = to.top + to.height / 2, to_y = list ? Math.max(list.top, Math.min(list.bottom, y)) : y; // under the edge of its list: it goes in there
  own.className = 'dr-copy dr-flight';
  const face = copyOf(card);
  face.removeAttribute('style');
  own.append(face);
  Object.assign(own.style, { left: `${from.left}px`, top: `${from.top}px`, width: `${from.width}px`, height: `${high}px`, transformOrigin: `50% ${PAINTED.middle * 100}%` });
  el.closest('.dr')!.parentElement!.append(own);
  const [dx, dy] = [to.left + to.width / 2 - from.left - from.width / 2, to_y - from.top - high * PAINTED.middle], side = (1 - PAINTED.wide) * 50;
  const whole = 'inset(0% 0% 0% 0% round 5.5% / 3.95%)', strip = `inset(${(PAINTED.middle - half) * 100}% ${side}% ${(1 - PAINTED.middle - half) * 100}% ${side}% round 0%)`;
  const flight = own.animate([
    { transform: 'none', clipPath: whole, easing: 'cubic-bezier(.4,0,.5,1)' },
    { transform: `translate(${dx * 0.55}px, ${dy * 0.55}px) scale(${1 + (scale - 1) * 0.5})`, clipPath: whole, offset: 0.45, easing: 'cubic-bezier(.4,0,.6,1)' },
    { transform: `translate(${dx}px, ${dy}px) scale(${scale})`, clipPath: strip },
  ], { duration: ms, fill: 'forwards' });
  flight.onfinish = flight.oncancel = () => own.remove();
  el.animate([{ opacity: 0 }, { opacity: 0 }], { duration: ms });
  el.animate([{ transform: 'scale(1.03, .9)' }, { transform: 'scale(1.01, 1.06)', offset: 0.5 }, { transform: 'none' }], { duration: 170, delay: ms }).id = 'glide';
}

function comes(cards: [HTMLElement, DOMRect][], { how, at, shine = [] }: Coming, quiet: boolean): void {
  const few = cards.length < 4, all = Math.min(how === 'over' ? 320 : how === 'out' ? 480 : 620, cards.length * 36), special = (el: HTMLElement) => shine.includes(el.dataset.glide!);
  if (how === 'over') say('slide', { pan: at ? pan(at.left) : 0 });
  if (!few) say('spread', { after: how === 'over' ? 0.17 : 0.04 });
  if (quiet) return;
  const [left, y0, right, y1] = cards.reduce(([a, b, c, d], [, r]) => [Math.min(a, r.left), Math.min(b, r.top), Math.max(c, r.right), Math.max(d, r.bottom)], [1e9, 1e9, 0, 0]);
  const [x0, x1] = [Math.max(0, left), Math.min(innerWidth, right)]; // on a phone most of a pack lies beyond the edge
  const inTurn = how === 'out' ? [...cards].reverse() : cards; // off the top of the stack: what is rare lies undermost
  cards.forEach((card, i) => {
    const [el, r] = card, wait = (inTurn.indexOf(card) / cards.length) * all + (special(el) ? 90 : 0), x = r.left + r.width / 2, y = r.top + r.height / 2, askew = ((i * 37) % 11) - 5;
    if (how === 'down') {
      el.animate([{ transform: `translateY(-34px) scale(1.08) rotate(${askew / 2}deg)`, opacity: 0 }, { opacity: 1, offset: 0.45 }, { transform: 'none', opacity: 1 }], { duration: 200, delay: wait, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' }).id = 'glide';
      return;
    }
    // The stack slides over the cloth, or stands where its packet was, and is spread from there.
    const from = (to: { left: number; top: number; width: number; height: number }) => `translate(${to.left + to.width / 2 - x}px, ${to.top + to.height / 2 - y}px)`;
    const middle = { left: x0 + i * 0.6, top: y0 - i * 0.6, width: x1 - x0, height: y1 - y0 }, stack = `${from(how === 'out' && at ? at : middle)} rotate(${askew}deg)${how === 'out' && at ? ` scale(${at.width / r.width})` : ''}`;
    const slides = how === 'over' && at ? 180 : 40, time = slides + wait + 300;
    if (special(el)) {
      if (inTurn.findIndex(([c]) => special(c)) === inTurn.indexOf(card)) say('rare', { after: (time - 60) / 1000, pan: pan(x) }); // once for all of them
      const light = document.createElement('i');
      light.className = 'dr-glint';
      light.style.animationDelay = `${time - 90}ms`;
      light.onanimationend = () => light.remove();
      el.append(light);
    }
    el.animate([
      how === 'over' && at ? { transform: `${from(at)} rotate(${askew * 3}deg) scale(${at.width / r.width})`, easing: 'cubic-bezier(.2,.7,.3,1)' } : { transform: stack },
      { transform: stack, offset: slides / time }, { transform: stack, offset: (slides + wait) / time, easing: 'cubic-bezier(.2,.8,.25,1)' }, { transform: 'none' },
    ], { duration: time, fill: 'backwards' }).id = 'glide';
  });
}

/** The room an element has. */
export function useRoom(own: RefObject<HTMLElement>): { w: number; h: number } {
  const [room, setRoom] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = own.current!;
    const measure = () => setRoom((was) => (was.w === el.clientWidth && was.h === el.clientHeight ? was : { w: el.clientWidth, h: el.clientHeight }));
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [own]);
  return room;
}

/** How wide `n` cards can be so that all lie in the room, side by side in as many rows as serve them best. */
export function fit(n: number, w: number, h: number, gap: number, most: number): { width: number; across: number } {
  let best = { width: 0, across: 1 };
  for (let rows = 1; rows <= n; rows++) {
    const across = Math.ceil(n / rows);
    const width = Math.floor(Math.min(most, (w - gap * (across - 1)) / across, (h - gap * (rows - 1)) / rows / 1.3934));
    if (width > best.width) best = { width, across };
  }
  return best;
}

const LOW = 500; // px: a window as low as that, and wider than high, is a phone on its side
/** A window for a finger: a phone upright, or on its `side` (the same questions as in run.css). */
type Phone = false | 'up' | 'side';
export const usePhone = (): Phone => {
  const now = (): Phone => (innerHeight <= LOW && innerWidth > innerHeight ? 'side' : innerWidth <= 700 ? 'up' : false);
  const [is, setIs] = useState(now);
  useEffect(() => {
    const look = () => setIs(now());
    addEventListener('resize', look);
    return () => removeEventListener('resize', look);
  }, []);
  return is;
};
