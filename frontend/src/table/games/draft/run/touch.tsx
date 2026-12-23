/**
 * Cards in the hand on the pages of a draft: a tap does the usual thing with a card, a drag carries it to a place, resting
 * on it or pressing it long holds it up to be read. A card is marked with `data-card` (its name), a place with `data-drop`.
 */
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
import { splitAtTerms } from '../../../kit/Words';
import { MagicFace, magic, withSigns } from '../../../magic';
import type { PackCard } from './api';

const SLACK = 7;
const HOVER_MS = 420;
const PRESS_MS = 430;

interface Carried {
  name: string;
  /** The place under it. */
  over: string | null;
}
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
    const cardAt = (t: EventTarget | null) => (t as Element | null)?.closest?.<HTMLElement>('[data-card]') ?? null;
    const placeAt = (x: number, y: number) => document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-drop]')?.dataset.drop ?? null;
    const stop = () => {
      clearTimeout(timer);
      press = null;
      copy.current?.replaceChildren();
      setCarried(null);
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
        Object.assign(own.style, { position: 'absolute', left: `${-r.width / 2}px`, top: `${-Math.min(r.height / 2, 130)}px`, width: `${r.width}px`, height: `${r.width * 1.393}px`, margin: '0', transform: 'none', transformOrigin: '50% 130px', transition: 'transform .16s' });
        copy.current?.replaceChildren(own);
      }
      const over = placeAt(e.clientX, e.clientY);
      const own = copy.current?.firstElementChild as HTMLElement | null | undefined;
      if (copy.current) copy.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px) rotate(2deg)`;
      if (own) own.style.transform = over === 'mine' ? `scale(${Math.min(1, 84 / own.offsetWidth)})` : 'none'; // small over the pile: what it does there is to be seen
      if (live.current.carried?.over !== over || !live.current.carried) setCarried({ name: press.name, over });
    };
    const up = (e: PointerEvent) => {
      if (press && press.pointer !== e.pointerId) return;
      clearTimeout(timer);
      const was = press;
      const carrying = live.current.carried;
      stop();
      if (!was) return;
      if (carrying) {
        const place = placeAt(e.clientX, e.clientY);
        if (place !== null) live.current.onDrop(was.name, place);
      } else if (live.current.onTap(was.name) === 'read') setRead({ name: was.name, at: was.el.getBoundingClientRect(), pinned: true });
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.buttons) return;
      clearTimeout(timer);
      const at = cardAt(e.target);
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
          live.current.onTap(at.dataset.card!);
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
      <div ref={root} className={`dr ${className ?? ''}`} data-carrying={carried ? '' : undefined}>{children}</div>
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

/**
 * Whatever is marked `data-glide` slides from where it stood to where it stands whenever `at` changes. What is new is laid
 * down in its own place, one after the other, a little from the side of `from`: nothing passes over its neighbours.
 */
export function useGlide(root: RefObject<HTMLElement>, at: string, from: () => DOMRect | null): void {
  const stood = useRef<Map<string, DOMRect> | null>(null);
  const source = useRef(from);
  source.current = from;
  useLayoutEffect(() => {
    const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const now = new Map<string, DOMRect>();
    const start = stood.current ? source.current() : null;
    let nth = 0;
    root.current?.querySelectorAll<HTMLElement>('[data-glide]').forEach((el) => {
      const key = el.dataset.glide!;
      const running = el.getAnimations().filter((a) => a.id === 'glide');
      const midway = running.length ? el.getBoundingClientRect() : undefined;
      running.forEach((a) => a.cancel());
      const to = el.getBoundingClientRect();
      now.set(key, to);
      const was = midway ?? stood.current?.get(key);
      if (quiet || !to.width || (!was && !start)) return;
      const off = (r: DOMRect) => [r.left + r.width / 2 - to.left - to.width / 2, r.top + r.height / 2 - to.top - to.height / 2];
      let own: Animation;
      if (was) {
        const [dx, dy] = off(was), s = was.width / to.width;
        if (Math.hypot(dx, dy) < 2 && Math.abs(s - 1) < 0.02) return;
        own = el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${s})`, zIndex: 30 }, { transform: 'none', zIndex: 30 }], { duration: 300, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' });
      } else {
        const [dx, dy] = off(start!), k = 60 / Math.max(60, Math.hypot(dx, dy));
        own = el.animate([{ transform: `translate(${dx * k}px, ${dy * k}px) scale(.94)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 260, delay: 24 * nth++, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' });
      }
      own.id = 'glide';
    });
    stood.current = now;
  }, [root, at]);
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
