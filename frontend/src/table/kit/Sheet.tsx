/**
 * A panel over the board, sent away by a click outside it or Escape. What it is made of is the game's (`games/<id>/read.css`, on
 * `.t-stuff`; it never scrolls, `.t-sheet-body` in it does). One that belongs to a pile stands beside it, comes out of it and goes
 * back into it. Any other stands in the middle of a desk and at a phone's foot, and comes out of the button of the strip that opens it.
 */
import { useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { isAside } from '../aside';
import { useMaybePlay } from '../here';
import { keepTabInside } from '../../components/draft/focus';
import { say } from '../audio';
import { CloseSign } from './icons';
import { useOpens } from './opens';
import { besidePile, laid, roomBeside } from './tray';

const PHONE = 700;
/** Narrower than this a card of an open pile is not drawn, px: rather the pile is scrolled. */
const LEAST = { desk: 150, phone: 100 };

export function Sheet({ title, count, onClose, children, className = '', side, from, lies = 0, opened }: {
  title: string;
  count?: number;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  /** Stand along the right edge and leave the board in view. */
  side?: boolean;
  /** The pile it is the inside of, by the key it is bound to: "zone:you.graveyard". */
  from?: string;
  /** So many cards lie in it (`.t-sheet-cards`), each as large as there is room for. */
  lies?: number;
  /** The button of the strip that opens it, by its `data-opens`. */
  opened?: string;
}) {
  const own = useRef<HTMLDivElement>(null);
  const play = useMaybePlay();
  const live = useRef({ close: onClose, reading: false });
  live.current = { close: onClose, reading: !!play?.looking?.pinned };
  const pile = () => (from ? play?.el(from) : null);

  useLayoutEffect(() => {
    if (!from) return;
    const lay = () => own.current && layBeside(own.current, pile() ?? null, lies);
    lay();
    window.addEventListener('resize', lay);
    return () => window.removeEventListener('resize', lay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, lies]);
  useOpens(own, () => pile() ?? (opened ? document.querySelector(`.t-strip [data-opens="${opened}"]`) : null), from ? 'draw' : undefined);

  useEffect(() => {
    const before = document.activeElement as HTMLElement | null, byKey = !!before?.matches?.(':focus-visible'); // who opened it with the mouse and closes it with Escape finds no frame about the button (Finance, 2026-12-28)
    own.current?.querySelector<HTMLElement>('[autofocus], .t-close')?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || live.current.reading || isAside()) return; // first the card held up over it is put away
      e.stopImmediatePropagation();
      say('back');
      live.current.close();
    };
    window.addEventListener('keydown', key, true);
    return () => {
      window.removeEventListener('keydown', key, true);
      if (byKey) before?.focus?.({ preventScroll: true });
    };
  }, []);
  const beside = () => {
    say('back');
    onClose();
  };
  const sheet = (
    <div className="t-shade" data-side={side ? '' : undefined} data-from={from ? '' : undefined} onPointerDown={(e) => e.target === e.currentTarget && beside()}>
      <div ref={own} className={`t-sheet t-stuff t-large ${className}`} data-lies={lies || undefined} data-of={from} role="dialog" aria-label={title} aria-modal={!side} onKeyDown={(e) => !side && keepTabInside(e, own.current)}>
        <div className="t-sheet-head">
          <strong>{title}</strong>
          {count !== undefined && <span>{count}</span>}
          <button type="button" className="t-icon t-close" aria-label="Close" onClick={onClose}><CloseSign /></button>
        </div>
        <div className="t-sheet-body">{children}</div>
        {lies > 0 && <i className="t-lie-gauge" />}
      </div>
    </div>
  );
  const root = play?.el('root');
  return root ? createPortal(sheet, root) : sheet;
}

/** Lays the cards out and puts the panel beside its pile. */
function layBeside(sheet: HTMLElement, pile: HTMLElement | null, n: number): void {
  const phone = window.innerWidth < PHONE, edge = phone ? 6 : 16, strip = document.querySelector('.t-strip')?.getBoundingClientRect().bottom ?? 0;
  const page = { left: edge, top: strip + 8, width: window.innerWidth - 2 * edge, height: window.innerHeight - strip - 8 - edge };
  const at = pile?.getBoundingClientRect(), room = at?.width ? roomBeside(at, page, phone) : page;
  sheet.style.maxWidth = `${room.width}px`;
  sheet.style.maxHeight = 'none';
  room.height -= parseFloat(getComputedStyle(sheet).marginBottom) || 0; // a slab has a front under it
  const cards = sheet.querySelector<HTMLElement>('.t-sheet-cards'), one = cards?.querySelector<HTMLElement>('.t-sheet-card'), most = sheet.querySelector<HTMLElement>('.t-lie-gauge')?.offsetWidth || LEAST.desk;
  if (cards && one) {
    const lie = (columns: number, width: number) => {
      cards.style.setProperty('--lie-n', String(columns));
      cards.style.setProperty('--lie-w', `${width}px`);
    };
    lie(1, most);
    const tall = one.offsetHeight / one.offsetWidth || 1.4, gap = parseFloat(getComputedStyle(cards).columnGap) || 0;
    const inside = { width: room.width - sheet.offsetWidth + cards.offsetWidth, height: room.height - sheet.offsetHeight + cards.offsetHeight };
    const { columns, width } = laid({ n, tall, room: inside, gap, most, least: phone ? LEAST.phone : LEAST.desk });
    lie(columns, width);
  }
  sheet.style.maxHeight = `${room.height}px`;
  if (!at?.width) return;
  const { left, top } = besidePile({ width: sheet.offsetWidth, height: sheet.offsetHeight }, at, room, phone);
  Object.assign(sheet.style, { left: `${left}px`, top: `${top}px` });
}
