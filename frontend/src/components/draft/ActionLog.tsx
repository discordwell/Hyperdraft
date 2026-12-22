/**
 * The log of both seats, visible by default, that replays the other seat's actions one at a time
 * (PLAN §3.3 item 2).
 *
 * The first entries are history: until the log has received a non-empty list, every list it
 * receives shows at once, with no step and no Skip. So a board may mount the log with `[]` before
 * its state loads or with its first state's entries, and both show the same. (A game whose first
 * loaded log is empty shows its first entries at once too: the log cannot tell which `[]` it got.)
 *
 * After that, entries new to the list (found by overlap, `appendedCount`) that belong to the other
 * seat are revealed every `stepMs`, and `onStep` is called for each so the board can highlight the
 * acting cards and float a number. The viewer's own entries show at once, with everything before
 * them. Skip reveals the rest at once and steps none of them.
 *
 * At rest the log shows at most its last `LOG_LINES_AT_REST` revealed lines (PLAN §3.2 rule 7);
 * older lines are not in the DOM.
 *
 * The log paints its own ground, so it reads on a light board and a dark one alike: every colour it
 * draws, the ground included, is an inline style from `LOG_COLORS`, and a board's own background or
 * text class on it does not show.
 */

import { useEffect, useRef, useState, type ReactNode } from 'react';

/** SRV-2's GameLogEntry with its three new fields, declared here until types/game.ts carries them. */
export interface LogEntry {
  turn: number;
  text: string;
  event_type: string;
  /** The acting seat; none for a line that belongs to neither seat. */
  player?: string | null;
  icon?: string;
  card_ids?: string[];
  amount?: number | null;
  timestamp?: number;
}

/** The icon keys the server writes (SRV-2). */
export type LogIconKey =
  | 'play'
  | 'cast'
  | 'attack'
  | 'block'
  | 'damage'
  | 'heal'
  | 'death'
  | 'draw'
  | 'discard'
  | 'set'
  | 'turn'
  | 'ability';

export const LOG_ICONS: Readonly<Record<LogIconKey, string>> = {
  play: '🂠',
  cast: '✨',
  attack: '⚔️',
  block: '🛡️',
  damage: '🔥',
  heal: '❤️',
  death: '💀',
  draw: '📜',
  discard: '🗑️',
  set: '📌',
  turn: '⏱️',
  ability: '⚙️',
};

export interface ActionLogProps {
  entries: readonly LogEntry[];
  /** The viewer's seat; null for a spectator, who sees every seat's entries replayed. */
  viewer: string | null;
  stepMs?: number;
  onStep?: (entry: LogEntry) => void;
  /** Merged over LOG_ICONS; a key mapped to null, or one in neither map, draws no icon. */
  icons?: Readonly<Record<string, ReactNode>>;
  className?: string;
}

/**
 * The log's ground and the colours of its text, each at least 4.5:1 against the ground (WCAG AA):
 * the section's text, a line of the viewer, of the other seat and of neither, and the Log and Skip
 * buttons. The ground is the kit's gray-900, which the inspector and the tooltips use.
 */
export const LOG_COLORS = {
  ground: '#111827',
  text: '#e5e7eb',
  you: '#bae6fd',
  other: '#fef3c7',
  none: '#9ca3af',
  control: '#d1d5db',
} as const;

/** The most lines the log shows: the last ones revealed. */
export const LOG_LINES_AT_REST = 6;

const entryKey = (e: LogEntry): string =>
  JSON.stringify([e.turn, e.text, e.event_type, e.player ?? null, e.icon ?? null, e.card_ids ?? null, e.amount ?? null, e.timestamp ?? null]);

/**
 * How many entries at the end of `next` are not in `prev`. The server keeps the last 50 entries, so
 * the list is a sliding window: the longest tail of `prev` that starts `next` is the overlap.
 */
export function appendedCount(prev: readonly LogEntry[], next: readonly LogEntry[]): number {
  const a = prev.map(entryKey);
  const b = next.map(entryKey);
  for (let k = Math.min(a.length, b.length); k > 0; k--) {
    let same = true;
    for (let i = 0; i < k && same; i++) same = a[a.length - k + i] === b[i];
    if (same) return b.length - k;
  }
  return b.length;
}

const isOtherSeat = (e: LogEntry, viewer: string | null): boolean => !!e.player && e.player !== viewer;

const iconName = (key: string): string => key.charAt(0).toUpperCase() + key.slice(1);

export function ActionLog({ entries, viewer, stepMs = 400, onStep, icons, className = '' }: ActionLogProps) {
  // `hidden` is how many entries at the end of the list are not yet revealed; `started` is whether a
  // non-empty list has arrived (before then, every list is history).
  const [log, setLog] = useState({ entries, hidden: 0, started: entries.length > 0 });
  const [cooling, setCooling] = useState(false);
  const [open, setOpen] = useState(true);
  const onStepRef = useRef(onStep);
  onStepRef.current = onStep;
  const listRef = useRef<HTMLOListElement>(null);

  let hidden = log.hidden;
  if (log.entries !== entries) {
    if (log.started) {
      const added = appendedCount(log.entries, entries);
      hidden = Math.min(log.hidden + added, entries.length);
      for (let i = entries.length - 1; i >= entries.length - added; i--) {
        if (viewer !== null && entries[i].player === viewer) {
          hidden = entries.length - 1 - i;
          break;
        }
      }
    }
    setLog({ entries, hidden, started: log.started || entries.length > 0 });
  }

  // One step: entries that are not the other seat's show with no step of their own, up to and
  // including the next entry of the other seat, which is handed to onStep.
  useEffect(() => {
    if (cooling || log.hidden === 0) return;
    let left = log.hidden;
    let acted: LogEntry | null = null;
    while (left > 0 && !acted) {
      const entry = log.entries[log.entries.length - left];
      left -= 1;
      if (isOtherSeat(entry, viewer)) acted = entry;
    }
    setLog({ ...log, hidden: left });
    if (acted) {
      onStepRef.current?.(acted);
      setCooling(true);
    }
  }, [log, cooling, viewer]);

  useEffect(() => {
    if (!cooling) return;
    const timer = setTimeout(() => setCooling(false), stepMs);
    return () => clearTimeout(timer);
  }, [cooling, stepMs]);

  const revealed = entries.length - hidden;
  const first = Math.max(0, revealed - LOG_LINES_AT_REST);
  const visible = entries.slice(first, revealed);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [visible.length, open]);

  const iconMap: Readonly<Record<string, ReactNode>> = { ...LOG_ICONS, ...icons };

  return (
    <section
      className={`flex min-h-0 flex-col text-sm ${className}`}
      style={{ background: LOG_COLORS.ground, color: LOG_COLORS.text }}
    >
      <div className="flex items-center justify-between gap-2 px-2 py-1">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="font-semibold hover:underline"
          style={{ color: LOG_COLORS.control }}
        >
          Log
        </button>
        {hidden > 0 && (
          <button
            type="button"
            onClick={() => setLog((l) => ({ ...l, hidden: 0 }))}
            className="rounded px-2 py-0.5 text-xs ring-1 ring-gray-600 hover:bg-gray-700"
            style={{ color: LOG_COLORS.control }}
          >
            Skip
          </button>
        )}
      </div>
      {open && (
        <ol ref={listRef} aria-live="polite" className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
          {visible.map((entry, i) => {
            const glyph = entry.icon ? iconMap[entry.icon] : undefined;
            const seat = !entry.player ? 'none' : entry.player === viewer ? 'you' : 'other';
            return (
              <li
                key={first + i}
                data-log-line=""
                data-seat={seat}
                data-card-ids={entry.card_ids?.length ? entry.card_ids.join(' ') : undefined}
                className="flex items-baseline gap-2 py-0.5"
                style={{ color: LOG_COLORS[seat] }}
              >
                {glyph != null && entry.icon && (
                  <span role="img" aria-label={iconName(entry.icon)} title={iconName(entry.icon)} className="w-5 shrink-0 text-center">
                    {glyph}
                  </span>
                )}
                <span className="min-w-0 flex-1">{entry.text}</span>
                {entry.amount != null && <span className="shrink-0 font-semibold tabular-nums">{entry.amount}</span>}
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
