/**
 * Why a move is refused (PLAN §3.3 item 3), in two parts:
 * - `RefusalNote` shows a refused submit's reason next to its control. `useRefusal` clears it when
 *   the next submit starts, and the board can dismiss it.
 * - `DisabledReason` wraps a disabled control and shows its reason on hover and on keyboard focus, in
 *   a tooltip mounted only while shown. The wrapper listens, because a disabled button gets no mouse
 *   events in some browsers, and it takes the keyboard focus the disabled control cannot.
 */

import { useCallback, useId, useRef, useState, type ReactNode } from 'react';

/** What a board's submit resolves to: the engine's answer. */
export interface SubmitAnswer {
  ok: boolean;
  reason?: string | null;
}

/** Shown for a refusal that came with no reason, so that no refused move reads as a success. */
export const REFUSED_WITHOUT_REASON = 'Refused';

export function useRefusal(): {
  reason: string | null;
  /** Clears the note, runs the submit, and shows its reason if the engine refused it. */
  submit: <A extends SubmitAnswer>(send: () => Promise<A>) => Promise<A>;
  dismiss: () => void;
} {
  const [reason, setReason] = useState<string | null>(null);
  const latest = useRef(0);

  const submit = useCallback(async <A extends SubmitAnswer>(send: () => Promise<A>): Promise<A> => {
    const mine = ++latest.current;
    setReason(null);
    try {
      const answer = await send();
      if (mine === latest.current && !answer.ok) setReason(answer.reason || REFUSED_WITHOUT_REASON);
      return answer;
    } catch (error) {
      if (mine === latest.current) setReason(error instanceof Error && error.message ? error.message : REFUSED_WITHOUT_REASON);
      throw error;
    }
  }, []);

  const dismiss = useCallback(() => {
    latest.current += 1;
    setReason(null);
  }, []);

  return { reason, submit, dismiss };
}

export function RefusalNote({ reason, className = '' }: { reason: string | null; className?: string }) {
  if (!reason) return null;
  return (
    <p role="alert" className={`text-xs font-semibold text-amber-300 ${className}`}>
      {reason}
    </p>
  );
}

export interface DisabledReasonProps {
  /** Why the control inside is disabled; nothing is shown while it is null. */
  reason: string | null | undefined;
  children: ReactNode;
  className?: string;
}

export function DisabledReason({ reason, children, className = '' }: DisabledReasonProps) {
  const [shown, setShown] = useState(false);
  const id = useId();
  const show = () => setShown(true);
  const hide = () => setShown(false);
  const open = !!reason && shown;
  return (
    <span
      className={`relative inline-flex ${reason ? '[&_:disabled]:pointer-events-none' : ''} ${className}`}
      tabIndex={reason ? 0 : undefined}
      aria-describedby={open ? id : undefined}
      onMouseEnter={reason ? show : undefined}
      onMouseLeave={hide}
      onFocus={reason ? show : undefined}
      onBlur={hide}
    >
      {children}
      {open && (
        <span
          role="tooltip"
          id={id}
          className="pointer-events-none absolute bottom-full left-1/2 z-[80] mb-1 -translate-x-1/2 whitespace-nowrap rounded bg-gray-900 px-2 py-1 text-xs text-amber-200 shadow-lg ring-1 ring-gray-700"
        >
          {reason}
        </span>
      )}
    </span>
  );
}
