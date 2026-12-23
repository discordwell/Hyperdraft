/**
 * Cards in the hand on the pages of a draft: a tap does the usual thing with a card, a drag carries it to a place, resting
 * on it or pressing it long holds it up to be read. A card is marked with `data-card` (its name), a place with `data-drop`.
 */
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { splitAtTerms } from '../../../kit/Words';
import { MagicFace, magic, withSigns } from '../../../magic';
import { say } from '../../../audio';
import type { PackCard } from './api';
import { Air, comesDown, edgeOf, pan, still, useCovered } from './feel';

const SLACK = 7;
const HOVER_MS = 420;
const PRESS_MS = 430;

interface Carried {
  name: string;
  /** The place under it. */
  over: string | null;
}
/** What the person has just moved: where it was let go, null where it was only pressed. It flies from there, and comes down with its weight. */
const moved = new Map<string, DOMRect | null>();
const Carry = createContext<Carried | null>(null);
/** What is being carried, and over what. */
export const useCarried = () => useContext(Carry);

export function Cards({ cards, onTap, onDrop, children, className }: {
  cards: Record<string, PackCard>;
  /** 'read': the tap means only that it is wanted closer. */
  onTap: (name: string) => 'read' | void;
  onDrop: (name: string, place: string) => void;
  children: ReactNode;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const [carried, setCarried] = useState<Carried | null>(null);
  const [read, setRead] = useState<{ name: string; at: DOMRect; pinned: boolean } | null>(null);
  const live = useRef({ onTap, onDrop, carried, read });
  live.current = { onTap, onDrop, carried, read };

  useEffect(() => {
    const el = root.current!;
    let press: { pointer: number; name: string; el: HTMLElement; x: number; y: number; leafs: boolean } | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let leans: HTMLElement | null = null; // the card the pointer lies on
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
    const empty = () => {
      cancelAnimationFrame(hand.frame);
      copy.current?.replaceChildren();
    };
    /** It was not taken anywhere: back to where it was lifted, from where it was let go. */
    const home = (el: HTMLElement, from: DOMRect | undefined) => {
      delete el.dataset.lifted;
      const to = el.getBoundingClientRect();
      if (!from || !to.width) return;
      say('back', { pan: pan(to.left + to.width / 2) });
      if (still()) return;
      el.animate([
        { transform: `translate(${from.left + from.width / 2 - to.left - to.width / 2}px, ${from.top + from.height / 2 - to.top - to.height / 2}px) scale(${from.width / to.width})`, zIndex: 40 },
        { transform: 'scale(1.03)', zIndex: 40, offset: 0.78 }, { transform: 'none', zIndex: 40 },
      ], { duration: 280, easing: 'cubic-bezier(.3,.8,.3,1)' });
    };
    const stop = () => {
      clearTimeout(timer);
      if (press && live.current.carried) home(press.el, copy.current?.firstElementChild?.getBoundingClientRect());
      press = null;
      empty();
      setCarried(null);
    };
    const flat = () => {
      leans?.style.removeProperty('--tx');
      leans?.style.removeProperty('--ty');
      leans = null;
    };
    const down = (e: PointerEvent) => {
      if (live.current.carried) {
        if (press?.pointer !== e.pointerId && !e.isPrimary) return; // another finger
        stop();
      }
      clearTimeout(timer);
      if (e.button !== 0 || (e.target as Element).closest('button, a')) return;
      const at = cardAt(e.target);
      if (live.current.read) setRead(null);
      if (!at) return;
      const touch = e.pointerType !== 'mouse';
      press = { pointer: e.pointerId, name: at.dataset.card!, el: at, x: e.clientX, y: e.clientY, leafs: touch && at.closest('[data-leaf]') !== null };
      if (touch) {
        timer = setTimeout(() => {
          if (!press) return;
          setRead({ name: press.name, at: press.el.getBoundingClientRect(), pinned: true });
          press = null;
        }, PRESS_MS);
      }
    };
    const move = (e: PointerEvent) => {
      if (leans && !press && e.pointerType === 'mouse') { // it leans to the pointer that lies on it
        const r = leans.getBoundingClientRect();
        leans.style.setProperty('--tx', `${((e.clientX - r.left) / r.width - 0.5) * 2}`);
        leans.style.setProperty('--ty', `${((e.clientY - r.top) / r.height - 0.5) * 2}`);
      }
      if (press?.pointer !== e.pointerId) return;
      const far = Math.hypot(e.clientX - press.x, e.clientY - press.y);
      if (!live.current.carried) {
        if (far <= SLACK) return;
        clearTimeout(timer);
        if (press.leafs && Math.abs(e.clientX - press.x) > (e.clientY - press.y) * 0.9) { // the finger leafs through the pack
          press = null;
          return;
        }
        setRead(null);
        const r = press.el.getBoundingClientRect();
        const own = press.el.cloneNode(true) as HTMLElement;
        own.removeAttribute('data-card');
        own.removeAttribute('data-glide');
        own.style.removeProperty('--tx');
        own.style.removeProperty('--ty');
        flat();
        press.el.dataset.lifted = '';
        Object.assign(hand, { x: e.clientX, y: e.clientY, atX: press.x, atY: press.y, lean: 0 });
        cancelAnimationFrame(hand.frame);
        hang();
        say('lift', { pan: pan(e.clientX) });
        Object.assign(own.style, { position: 'absolute', left: `${-r.width / 2}px`, top: `${-Math.min(r.height / 2, 130)}px`, width: `${r.width}px`, height: `${r.width * 1.393}px`, margin: '0', transform: 'none', transformOrigin: '50% 130px', transition: 'transform .16s' });
        copy.current?.replaceChildren(own);
      }
      const over = placeAt(e.clientX, e.clientY);
      const own = copy.current?.firstElementChild as HTMLElement | null | undefined;
      [hand.x, hand.y] = [e.clientX, e.clientY];
      if (own) own.style.transform = over === 'mine' ? `scale(${Math.min(1, 84 / own.offsetWidth)})` : 'scale(1.05)'; // small over the pile: what it does there is to be seen
      if (live.current.carried?.over !== over || !live.current.carried) {
        if (over !== null && over !== press.el.closest<HTMLElement>('[data-drop]')?.dataset.drop) say('aim', { pan: pan(e.clientX) });
        setCarried({ name: press.name, over });
      }
    };
    const up = (e: PointerEvent) => {
      if (press && press.pointer !== e.pointerId) return;
      clearTimeout(timer);
      const was = press;
      const carrying = live.current.carried;
      press = null;
      setCarried(null);
      if (!was) return;
      if (carrying) {
        const from = copy.current?.firstElementChild?.getBoundingClientRect(), place = placeAt(e.clientX, e.clientY);
        moved.set(was.name, from ?? null);
        if (place !== null) live.current.onDrop(was.name, place);
        requestAnimationFrame(() => { // the page has drawn what came of it
          empty();
          if (moved.delete(was.name) && was.el.isConnected) home(was.el, from);
          else delete was.el.dataset.lifted;
        });
      } else {
        moved.set(was.name, null);
        if (live.current.onTap(was.name) === 'read') setRead({ name: was.name, at: was.el.getBoundingClientRect(), pinned: true });
        else say('take', { pan: pan(e.clientX) });
        requestAnimationFrame(() => moved.delete(was.name));
      }
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.buttons) return;
      clearTimeout(timer);
      const at = cardAt(e.target);
      if (at !== leans) {
        flat();
        if (at) say('over', { pan: pan(e.clientX) });
        leans = at;
      }
      if (live.current.read && !live.current.read.pinned && live.current.read.name !== at?.dataset.card) setRead(null);
      if (at && !live.current.read?.pinned) timer = setTimeout(() => at.isConnected && setRead({ name: at.dataset.card!, at: at.getBoundingClientRect(), pinned: false }), at.clientWidth > 200 ? 3 * HOVER_MS / 2 : HOVER_MS);
    };
    const menu = (e: MouseEvent) => {
      const at = cardAt(e.target);
      if (!at) return;
      e.preventDefault();
      clearTimeout(timer);
      if (!live.current.carried && !live.current.read?.pinned) setRead({ name: at.dataset.card!, at: at.getBoundingClientRect(), pinned: true });
    };
    const leave = () => {
      clearTimeout(timer);
      flat();
      if (!live.current.read?.pinned) setRead(null);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stop();
        setRead(null);
      } else if (e.key === 'Enter' || e.key === ' ') {
        const at = (document.activeElement as HTMLElement | null)?.closest<HTMLElement>('[data-card]');
        if (at && el.contains(at)) {
          e.preventDefault();
          moved.set(at.dataset.card!, null);
          if (live.current.onTap(at.dataset.card!) !== 'read') say('take');
          requestAnimationFrame(() => moved.clear());
        }
      }
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointerover', over);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('contextmenu', menu);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', stop);
    window.addEventListener('keydown', key);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(hand.frame);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointerover', over);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('contextmenu', menu);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', stop);
      window.removeEventListener('keydown', key);
    };
  }, []);

  return (
    <Carry.Provider value={carried}>
      <div ref={root} className={`dr ${className ?? ''}`} data-carrying={carried ? '' : undefined}>{children}<Air /></div>
      <div ref={copy} className="dr-carried" aria-hidden />
      {read && cards[read.name] && <Reading card={cards[read.name]} at={read.at} pinned={read.pinned} onClose={() => setRead(null)} />}
    </Carry.Provider>
  );
}

/** A card held up: the whole face, large, and what its words mean. */
function Reading({ card, at, pinned, onClose }: { card: PackCard; at: DOMRect; pinned: boolean; onClose: () => void }) {
  const own = useRef<HTMLDivElement>(null);
  const about = magic.about!(card, card.name, null as never);
  const terms = magic.terms!;
  const words = useMemo(() => [...new Set([...(about.terms ?? []), ...splitAtTerms(about.text ?? '', Object.keys(terms)).flatMap((p) => (p.term ? [p.term] : []))])], [about, terms]);
  const plain = !pinned && at.width > 200; // it can be read where it lies: only what its words mean stands beside it
  useLayoutEffect(() => {
    const box = own.current!;
    const { offsetWidth: w, offsetHeight: h } = box;
    const [W, H] = [window.innerWidth, window.innerHeight];
    const right = at.right + 12 + w <= W - 8;
    box.style.left = W < 700 ? `${(W - w) / 2}px` : `${right ? at.right + 12 : Math.max(8, at.left - 12 - w)}px`;
    box.style.top = W < 700 ? `${Math.max(8, (H - h) / 2)}px` : `${Math.min(Math.max(48, at.top + at.height / 2 - h / 2), Math.max(8, H - h - 8))}px`;
  }, [at, card]);
  return (
    <>
      {pinned && <div className="t-shade" onPointerDown={(e) => { e.stopPropagation(); onClose(); }} />}
      <div ref={own} className="dr-reading" data-pinned={pinned ? '' : undefined} data-words={plain ? '' : undefined} role="tooltip">
        <div className="dr-reading-face"><MagicFace id={card.name} card={card} size="large" /></div>
        <div className="dr-reading-words">
          <strong>{card.name}</strong><small>{card.line}</small>
          {about.text && <p>{about.text.split('\n').map((line, i) => <span key={i}>{withSigns(line)}</span>)}</p>}
          {words.length > 0 && <dl>{words.map((t) => <div key={t}><dt>{t}</dt><dd>{terms[t]}</dd></div>)}</dl>}
        </div>
      </div>
    </>
  );
}

/** How cards come that were not there before: `out` of the packet they were in, `over` the table from the hand of a neighbour (both
 * from `at`), or laid `down` one after the other. */
export interface Coming { how: 'out' | 'over' | 'down'; at?: DOMRect | null }

/**
 * Whatever is marked `data-glide` slides from where it stood to where it stands whenever `at` changes. What the person moved
 * flies there and comes down with its weight. What is new comes as `coming` says: from a stack, spread over its places.
 */
export function useGlide(root: RefObject<HTMLElement>, at: string, coming: () => Coming | null, cards: Record<string, PackCard>): void {
  const stood = useRef<Map<string, DOMRect> | null>(null);
  const source = useRef(coming);
  source.current = coming;
  const [measured, measure] = useState(''); // for what `at` it has been looked at twice
  const covered = useCovered();
  useLayoutEffect(() => {
    const page = root.current;
    if (page && covered) page.dataset.covered = source.current()?.how === 'down' ? 'lays' : '';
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
      const was = letGo ?? midway ?? stood.current?.get(key);
      if (!to.width) return;
      if (!was) {
        if (stood.current || start?.how === 'down') fresh.push([el, to]); // a page that is opened in the middle of it stands as it is
        return;
      }
      const [dx, dy] = [was.left + was.width / 2 - to.left - to.width / 2, was.top + was.height / 2 - to.top - to.height / 2], s = was.width / to.width;
      if (moved.has(key)) {
        flew = true;
        moved.delete(key);
        const flies = quiet ? 0 : 210 + Math.min(130, Math.hypot(dx, dy) * 0.16), all = flies + 170;
        comesDown(to, edgeOf(cards[key]), flies);
        if (quiet) return;
        el.dataset.flies = '';
        const flight = el.animate([
          { transform: `translate(${dx}px, ${dy}px) scale(${s})`, zIndex: 40, easing: 'cubic-bezier(.3,.6,.4,1)' },
          { transform: 'translateY(-14px) scale(1.16)', zIndex: 40, offset: (flies - 70) / all, easing: 'cubic-bezier(.6,0,1,.7)' },
          { transform: 'scale(.94)', zIndex: 40, offset: flies / all, easing: 'ease-out' }, { transform: 'scale(1.02)', zIndex: 40, offset: (flies + 90) / all }, { transform: 'none', zIndex: 40 },
        ], { duration: all, fill: 'backwards' });
        flight.id = 'glide';
        flight.onfinish = flight.oncancel = () => { delete el.dataset.flies; };
        return;
      }
      if (quiet || (Math.hypot(dx, dy) < 2 && Math.abs(s - 1) < 0.02)) return;
      slid++;
      el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${s})`, zIndex: 30 }, { transform: 'none', zIndex: 30 }], { duration: 300, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' }).id = 'glide';
    });
    stood.current = now;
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

function comes(cards: [HTMLElement, DOMRect][], { how, at }: Coming, quiet: boolean): void {
  const few = cards.length < 4, all = Math.min(how === 'down' ? 620 : 320, cards.length * 26);
  if (how === 'over') say('slide', { pan: at ? pan(at.left) : 0 });
  if (!few) say('spread', { after: how === 'over' ? 0.17 : 0.04 });
  if (quiet) return;
  const [left, y0, right, y1] = cards.reduce(([a, b, c, d], [, r]) => [Math.min(a, r.left), Math.min(b, r.top), Math.max(c, r.right), Math.max(d, r.bottom)], [1e9, 1e9, 0, 0]);
  const [x0, x1] = [Math.max(0, left), Math.min(innerWidth, right)]; // on a phone most of a pack lies beyond the edge
  cards.forEach(([el, r], i) => {
    const wait = (i / cards.length) * all, x = r.left + r.width / 2, y = r.top + r.height / 2, askew = ((i * 37) % 11) - 5;
    if (how === 'down') {
      el.animate([{ transform: `translateY(-34px) scale(1.08) rotate(${askew / 2}deg)`, opacity: 0 }, { opacity: 1, offset: 0.45 }, { transform: 'none', opacity: 1 }], { duration: 200, delay: wait, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' }).id = 'glide';
      return;
    }
    // The stack slides over the cloth, or stands where its packet was, and is spread from there.
    const from = (to: { left: number; top: number; width: number; height: number }) => `translate(${to.left + to.width / 2 - x}px, ${to.top + to.height / 2 - y}px)`;
    const middle = { left: x0 + i * 0.6, top: y0 - i * 0.6, width: x1 - x0, height: y1 - y0 }, stack = `${from(how === 'out' && at ? at : middle)} rotate(${askew}deg)`;
    const slides = how === 'over' && at ? 180 : 40, time = slides + wait + 300;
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

export const usePhone = (): boolean => {
  const [is, setIs] = useState(() => innerWidth <= 700);
  useEffect(() => {
    const look = () => setIs(innerWidth <= 700);
    addEventListener('resize', look);
    return () => removeEventListener('resize', look);
  }, []);
  return is;
};
