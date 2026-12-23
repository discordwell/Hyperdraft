/** A panel over the board, sent away by a click outside it or Escape. It covers a phone's foot and stands in the middle of a desk. */
import { useEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useMaybePlay } from '../here';
import { keepTabInside } from '../../components/draft/focus';
import { CloseSign } from './icons';

export function Sheet({ title, count, onClose, children, className = '', side }: {
  title: string;
  count?: number;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  /** Stand along the right edge and leave the board in view. */
  side?: boolean;
}) {
  const own = useRef<HTMLDivElement>(null);
  const play = useMaybePlay();
  const live = useRef({ close: onClose, reading: false });
  live.current = { close: onClose, reading: !!play?.looking?.pinned };
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    own.current?.querySelector<HTMLElement>('[autofocus], .t-close')?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || live.current.reading) return; // first the card held up over it is put away
      e.stopImmediatePropagation();
      live.current.close();
    };
    window.addEventListener('keydown', key, true);
    return () => {
      window.removeEventListener('keydown', key, true);
      before?.focus?.({ preventScroll: true });
    };
  }, []);
  const sheet = (
    <div className="t-shade" data-side={side ? '' : undefined} onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={own} className={`t-sheet ${className}`} role="dialog" aria-label={title} aria-modal={!side} onKeyDown={(e) => !side && keepTabInside(e, own.current)}>
        <div className="t-sheet-head">
          <strong>{title}</strong>
          {count !== undefined && <span>{count}</span>}
          <button type="button" className="t-icon t-close" aria-label="Close" onClick={onClose}><CloseSign /></button>
        </div>
        {children}
      </div>
    </div>
  );
  const root = play?.el('root');
  return root ? createPortal(sheet, root) : sheet;
}
