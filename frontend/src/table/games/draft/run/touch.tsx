/**
 * Cards in the hand on the pages of a draft: a tap does the usual thing with a card, a drag carries it to a place, resting
 * on it or pressing it long holds it up to be read. A card is marked with `data-card` (its name), a place with `data-drop`.
 */
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react';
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
  onTap: (name: string) => void;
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
    let press: { name: string; el: HTMLElement; x: number; y: number; touch: boolean; still: boolean } | null = null;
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
      clearTimeout(timer);
      if (e.button !== 0 || (e.target as Element).closest('button, a')) return;
      const at = cardAt(e.target);
      if (live.current.read) setRead(null);
      if (!at) return;
      const touch = e.pointerType !== 'mouse';
      press = { name: at.dataset.card!, el: at, x: e.clientX, y: e.clientY, touch, still: at.closest('[data-leaf]') !== null && touch };
      if (touch) {
        timer = setTimeout(() => {
          if (!press) return;
          setRead({ name: press.name, at: press.el.getBoundingClientRect(), pinned: true });
          press = null;
        }, PRESS_MS);
      }
    };
    const move = (e: PointerEvent) => {
      if (!press) return;
      const far = Math.hypot(e.clientX - press.x, e.clientY - press.y);
      if (!live.current.carried) {
        if (far <= SLACK) return;
        clearTimeout(timer);
        if (press.still && Math.abs(e.clientX - press.x) > (e.clientY - press.y) * 0.9) { // the finger leafs through the pack
          press = null;
          return;
        }
        setRead(null);
        const r = press.el.getBoundingClientRect();
        const own = press.el.cloneNode(true) as HTMLElement;
        own.removeAttribute('data-card');
        Object.assign(own.style, { position: 'absolute', left: `${-r.width / 2}px`, top: `${-Math.min(r.height / 2, 130)}px`, width: `${r.width}px`, height: `${r.width * 1.393}px`, margin: '0', transform: 'none' });
        copy.current?.replaceChildren(own);
      }
      if (copy.current) copy.current.style.transform = `translate(${e.clientX}px, ${e.clientY}px) rotate(2deg)`;
      const over = placeAt(e.clientX, e.clientY);
      if (live.current.carried?.over !== over || !live.current.carried) setCarried({ name: press.name, over });
    };
    const up = (e: PointerEvent) => {
      clearTimeout(timer);
      const was = press;
      const carrying = live.current.carried;
      stop();
      if (!was) return;
      if (carrying) {
        const place = placeAt(e.clientX, e.clientY);
        if (place !== null) live.current.onDrop(was.name, place);
      } else live.current.onTap(was.name);
    };
    const over = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.buttons) return;
      clearTimeout(timer);
      const at = cardAt(e.target);
      if (live.current.read && !live.current.read.pinned && live.current.read.name !== at?.dataset.card) setRead(null);
      if (at && !live.current.read?.pinned) timer = setTimeout(() => at.isConnected && setRead({ name: at.dataset.card!, at: at.getBoundingClientRect(), pinned: false }), HOVER_MS);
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
      <div ref={own} className="dr-reading" data-pinned={pinned ? '' : undefined} role="tooltip">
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

/** Whatever is marked `data-glide` slides from where it stood to where it stands; what is new comes from `from`. */
export function useGlide(root: RefObject<HTMLElement>, from?: () => DOMRect | null): void {
  const stood = useRef(new Map<string, DOMRect>());
  const quiet = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  useLayoutEffect(() => {
    const now = new Map<string, DOMRect>();
    const start = from?.() ?? null;
    let nth = 0;
    root.current?.querySelectorAll<HTMLElement>('[data-glide]').forEach((el) => {
      const key = el.dataset.glide!;
      const to = el.getBoundingClientRect();
      now.set(key, to);
      const was = stood.current.get(key) ?? start;
      if (quiet || !was || !to.width || typeof el.animate !== 'function') return;
      const [dx, dy, s] = [was.left + was.width / 2 - to.left - to.width / 2, was.top + was.height / 2 - to.top - to.height / 2, was.width / to.width];
      if (Math.hypot(dx, dy) < 2 && Math.abs(s - 1) < 0.02) return;
      const fresh = !stood.current.has(key);
      el.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${s})`, zIndex: 30 }, { transform: 'none', zIndex: 30 }],
        { duration: fresh ? 420 : 300, delay: fresh ? 24 * nth++ : 0, easing: 'cubic-bezier(.2,.75,.2,1)', fill: 'backwards' });
    });
    stood.current = now;
  });
}

/** Say it once React has painted. */
export const useLater = () => {
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return useCallback((ms: number, then: () => void) => {
    timers.current.push(setTimeout(then, ms));
  }, []);
};
