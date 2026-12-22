/**
 * How a match ended (PLAN §3.3 item 5), generalized from PKMEndOverlay: who won, the cause in words,
 * the final numbers, Rematch and Back to Draft. Escape is Back to Draft, focus starts on Rematch and
 * Tab stays on the buttons. The overlay is z-[70], above the header strip (z-30) and a pinned card
 * panel (z-[60]), and covers the whole page, so nothing behind it stays live.
 */

import { useEffect, useId, useRef, useState } from 'react';
import { keepTabInside } from './focus';

export type Outcome = 'win' | 'loss' | 'none';

const HEADING: Record<Outcome, string> = { win: 'You win', loss: 'You lose', none: 'Game over' };

export interface EndNumber {
  label: string;
  value: string | number;
}

export interface EndScreenProps {
  /** From the viewer's seat; 'none' when the game ended with no winner. */
  outcome: Outcome;
  /** The cause in words, from the board ("Blastoise ex took your last Prize"). */
  cause?: string | null;
  numbers?: readonly EndNumber[];
  /**
   * Starts the same match again; the board posts the state's `match_config` (SRV-2). While it runs,
   * Rematch shows it is pending; a rejection's message shows under the buttons. Omitted when the
   * state has no `match_config`.
   */
  onRematch?: (() => Promise<unknown>) | null;
  onBack: () => void;
}

export function EndScreen({ outcome, cause, numbers = [], onRematch, onBack }: EndScreenProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;
  const mounted = useRef(true);
  const titleId = useId();

  useEffect(() => {
    mounted.current = true;
    dialogRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onBackRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      mounted.current = false;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const rematch = async () => {
    if (!onRematch) return;
    setPending(true);
    setError(null);
    try {
      await onRematch();
    } catch (e) {
      if (mounted.current) setError(e instanceof Error && e.message ? e.message : 'Rematch failed');
    } finally {
      if (mounted.current) setPending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={(e) => keepTabInside(e, dialogRef.current)}
        className="min-w-[18rem] max-w-md rounded-xl border border-gray-600 bg-gray-800 p-8 text-center text-gray-100"
      >
        <h2 id={titleId} className="mb-3 text-3xl font-bold text-white">
          {HEADING[outcome]}
        </h2>
        {cause && <p className="mb-4 text-gray-300">{cause}</p>}
        {numbers.length > 0 && (
          <dl className="mx-auto mb-6 grid w-fit grid-cols-[auto_auto] gap-x-6 gap-y-1 text-left text-sm">
            {numbers.map((n) => (
              <div key={n.label} className="contents">
                <dt className="text-gray-400">{n.label}</dt>
                <dd className="text-right font-semibold tabular-nums">{n.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-6 flex justify-center gap-3">
          {onRematch && (
            <button
              type="button"
              onClick={rematch}
              disabled={pending}
              aria-busy={pending}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              {pending ? 'Starting…' : 'Rematch'}
            </button>
          )}
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg bg-gray-700 px-4 py-2 text-sm font-bold text-gray-200 hover:bg-gray-600"
          >
            Back to Draft
          </button>
        </div>
        {error && (
          <p role="alert" className="mt-4 text-sm text-red-300">
            {error}
          </p>
        )}
      </div>
    </div>
  );
}
