import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { countWords } from '../../test/wordsAtRest';
import { ActionLog, LOG_COLORS, LOG_ICONS, LOG_LINES_AT_REST, appendedCount, type LogEntry } from './ActionLog';

const ME = 'p-me';
const BOT = 'p-bot';

let clock = 0;
function entry(player: string | null, text: string, over: Partial<LogEntry> = {}): LogEntry {
  clock += 1;
  return { turn: 3, text, event_type: 'x', player, icon: 'play', timestamp: clock, ...over };
}

const lines = () => screen.queryAllByRole('listitem').map((li) => li.textContent);
const logLines = () => Array.from(document.querySelectorAll('[data-log-line]'), (li) => li.textContent);
const shown = (es: readonly LogEntry[]) => es.map((e) => `🂠${e.text}`);
const step = (ms = 400) => act(() => { vi.advanceTimersByTime(ms); });

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('ActionLog', () => {
  it('shows every existing entry of both seats at once on the first render, newest last', () => {
    const onStep = vi.fn();
    const start = [entry(ME, 'You played Biscuit'), entry(BOT, 'Bot played Duchess Velvet'), entry(null, 'Round 2')];
    render(<ActionLog entries={start} viewer={ME} onStep={onStep} />);
    expect(lines()).toEqual(['🂠You played Biscuit', '🂠Bot played Duchess Velvet', '🂠Round 2']);
    expect(screen.getByRole('button', { name: 'Log' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull();
    expect(onStep).not.toHaveBeenCalled();
  });

  it('replays three bot entries in three steps of 400 ms, calling onStep for each', () => {
    const onStep = vi.fn();
    const start = [entry(ME, 'You played Biscuit')];
    const { rerender } = render(<ActionLog entries={start} viewer={ME} onStep={onStep} />);
    const bot = [entry(BOT, 'Bot played Duchess Velvet'), entry(BOT, 'Bot attacked'), entry(BOT, 'Bot drew 1')];
    rerender(<ActionLog entries={[...start, ...bot]} viewer={ME} onStep={onStep} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(onStep.mock.calls.map(([e]) => e.text)).toEqual(['Bot played Duchess Velvet']);
    step(399);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    step(1);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    step();
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull();
    step(2000);
    expect(onStep.mock.calls.map(([e]) => e.text)).toEqual(['Bot played Duchess Velvet', 'Bot attacked', 'Bot drew 1']);
  });

  it('Skip reveals the rest at once and calls onStep for none of them', () => {
    const onStep = vi.fn();
    const opening = [entry(null, 'Round 1')];
    const { rerender } = render(<ActionLog entries={opening} viewer={ME} onStep={onStep} />);
    const bot = [entry(BOT, 'one'), entry(BOT, 'two'), entry(BOT, 'three')];
    rerender(<ActionLog entries={[...opening, ...bot]} viewer={ME} onStep={onStep} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    fireEvent.click(screen.getByRole('button', { name: 'Skip' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull();
    step(2000);
    expect(onStep).toHaveBeenCalledTimes(1);
  });

  it('shows the viewer\'s own entry at once, and everything before it', () => {
    const onStep = vi.fn();
    const start = [entry(BOT, 'Bot played Duchess Velvet')];
    const { rerender } = render(<ActionLog entries={start} viewer={ME} onStep={onStep} />);
    const mine = entry(ME, 'You played Biscuit');
    rerender(<ActionLog entries={[...start, mine]} viewer={ME} onStep={onStep} />);
    expect(lines()).toEqual(['🂠Bot played Duchess Velvet', '🂠You played Biscuit']);
    expect(onStep).not.toHaveBeenCalled();

    const bot = [entry(BOT, 'one'), entry(BOT, 'two')];
    rerender(<ActionLog entries={[...start, mine, ...bot]} viewer={ME} onStep={onStep} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    const again = entry(ME, 'You attacked');
    rerender(<ActionLog entries={[...start, mine, ...bot, again]} viewer={ME} onStep={onStep} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    expect(onStep).toHaveBeenCalledTimes(1);
  });

  it('shows a line of neither seat with the step before it, not a step of its own', () => {
    const onStep = vi.fn();
    const opening = [entry(null, 'Round 1')];
    const { rerender } = render(<ActionLog entries={opening} viewer={ME} onStep={onStep} />);
    rerender(<ActionLog entries={[...opening, entry(BOT, 'Bot cast Shock'), entry(null, 'Shock dealt 2'), entry(BOT, 'Bot passed')]} viewer={ME} onStep={onStep} />);
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    step();
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    expect(onStep).toHaveBeenCalledTimes(2);
  });

  it('replays only the new entry when the server\'s window of 50 slides', () => {
    const onStep = vi.fn();
    const window = Array.from({ length: 50 }, (_, i) => entry(i % 2 ? BOT : ME, `line ${i}`));
    const { rerender } = render(<ActionLog entries={window} viewer={ME} onStep={onStep} />);
    const next = entry(BOT, 'Bot drew 1');
    rerender(<ActionLog entries={[...window.slice(1), next]} viewer={ME} onStep={onStep} />);
    expect(lines()).toEqual(shown([...window.slice(-5), next]));
    expect(onStep.mock.calls.map(([e]) => e.text)).toEqual(['Bot drew 1']);
    expect(appendedCount(window, [...window.slice(1), next])).toBe(1);
    expect(appendedCount(window, [...window])).toBe(0);
  });

  it('shows the first entries it receives as history when mounted with none, then replays what follows', () => {
    const onStep = vi.fn();
    const { rerender } = render(<ActionLog entries={[]} viewer={ME} onStep={onStep} />);
    const first = Array.from({ length: 12 }, (_, i) => entry(BOT, `Bot line ${i}`));
    rerender(<ActionLog entries={first} viewer={ME} onStep={onStep} />);
    expect(onStep).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull();
    step(12 * 400 * 3);
    expect(onStep).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull();
    expect(logLines()).toEqual(shown(first.slice(-6)));

    const next = entry(BOT, 'Bot drew 1');
    rerender(<ActionLog entries={[...first, next]} viewer={ME} onStep={onStep} />);
    expect(onStep).toHaveBeenCalledTimes(1);
    expect(onStep).toHaveBeenCalledWith(next);
    expect(logLines()).toEqual(shown([...first.slice(-5), next]));
  });

  it('shows the same 6 lines and steps none when mounted with the 12 entries', () => {
    const onStep = vi.fn();
    const first = Array.from({ length: 12 }, (_, i) => entry(BOT, `Bot line ${i}`));
    render(<ActionLog entries={first} viewer={ME} onStep={onStep} />);
    step(12 * 400 * 3);
    expect(onStep).not.toHaveBeenCalled();
    expect(logLines()).toEqual(shown(first.slice(-6)));
  });

  it(`shows at most ${LOG_LINES_AT_REST} lines, while a replay runs and after 20 entries are revealed`, () => {
    expect(LOG_LINES_AT_REST).toBe(6);
    const onStep = vi.fn();
    const opening = [entry(ME, 'You played Biscuit')];
    const { rerender } = render(<ActionLog entries={opening} viewer={ME} onStep={onStep} />);
    const bot = Array.from({ length: 19 }, (_, i) => entry(BOT, `Bot line ${i}`));
    rerender(<ActionLog entries={[...opening, ...bot]} viewer={ME} onStep={onStep} />);
    for (let i = 0; i < 19; i++) {
      expect(logLines().length).toBeLessThanOrEqual(6);
      step();
    }
    expect(onStep).toHaveBeenCalledTimes(19);
    expect(logLines()).toEqual(shown(bot.slice(-6)));
  });

  it('draws the icon, the text and the amount, with the card ids on the line', () => {
    render(
      <ActionLog
        entries={[entry(BOT, 'Bot attacked your Lapras', { icon: 'attack', card_ids: ['c1', 'c2'], amount: 120 })]}
        viewer={ME}
      />,
    );
    const line = screen.getByRole('listitem');
    expect(line).toHaveAttribute('data-log-line');
    expect(line).toHaveAttribute('data-card-ids', 'c1 c2');
    expect(screen.getByRole('img', { name: 'Attack' })).toHaveTextContent(LOG_ICONS.attack);
    expect(line).toHaveTextContent('Bot attacked your Lapras120');
  });

  it('draws no icon for an unknown key, and takes a board\'s own map', () => {
    const { rerender } = render(<ActionLog entries={[entry(BOT, 'Bot sparkled', { icon: 'sparkle' })]} viewer={ME} />);
    expect(screen.queryByRole('img')).toBeNull();
    expect(screen.getByRole('listitem')).toHaveTextContent(/^Bot sparkled$/);
    rerender(<ActionLog entries={[entry(BOT, 'Bot sparkled', { icon: 'sparkle' })]} viewer={ME} icons={{ sparkle: '✦' }} />);
    expect(screen.getByRole('img', { name: 'Sparkle' })).toHaveTextContent('✦');
  });

  it('covers every icon key the server writes', () => {
    const keys = ['play', 'cast', 'attack', 'block', 'damage', 'heal', 'death', 'draw', 'discard', 'set', 'turn', 'ability'];
    expect(Object.keys(LOG_ICONS).sort()).toEqual([...keys].sort());
  });

  it('counts each line as a log line, apart from the screen\'s own two words', () => {
    const { container } = render(
      <ActionLog entries={[entry(BOT, 'Bot played Duchess Velvet onto the couch'), entry(ME, 'You drew 1')]} viewer={ME} />,
    );
    const count = countWords(container);
    expect(count.logLines.map((l) => l.words.length)).toEqual([7, 2]);
    expect(count.outside).toEqual(['Log']);
  });

  it('closes and opens on Log', () => {
    render(<ActionLog entries={[entry(BOT, 'Bot played Duchess Velvet')]} viewer={ME} />);
    fireEvent.click(screen.getByRole('button', { name: 'Log' }));
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'Log' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
  });
});

describe('ActionLog on any board', () => {
  // CATS-8: the log's colours were made for a dark ground, so on a light board it could not be read.
  it('draws every colour at 4.5:1 or more against its own ground', () => {
    for (const [name, color] of Object.entries(LOG_COLORS)) {
      if (name === 'ground') continue;
      expect(contrast(color, LOG_COLORS.ground), name).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each([['white', '#ffffff'], ['black', '#000000']])('reads on a %s board: each line, Log and Skip on the log\'s own ground', (_, board) => {
    const opening = [entry(ME, 'You played Biscuit', { amount: 2 }), entry(BOT, 'Bot played Duchess Velvet'), entry(null, 'Round 2')];
    const { container, rerender } = render(
      <div style={{ background: board }}>
        <ActionLog entries={opening} viewer={ME} className="bg-[#3e2c1c] text-black" />
      </div>,
    );
    rerender(
      <div style={{ background: board }}>
        <ActionLog entries={[...opening, entry(BOT, 'Bot attacked'), entry(BOT, 'Bot drew 1')]} viewer={ME} className="bg-[#3e2c1c] text-black" />
      </div>,
    );
    const section = container.querySelector('section')!;
    const lines = Array.from(container.querySelectorAll<HTMLElement>('[data-log-line]'));
    expect(new Set(lines.map((l) => l.getAttribute('data-seat')))).toEqual(new Set(['you', 'other', 'none']));
    const drawn = [...lines, screen.getByRole('button', { name: 'Log' }), screen.getByRole('button', { name: 'Skip' })];
    for (const el of drawn) {
      const ground = groundOf(el);
      expect(ground, el.textContent ?? '').toBe(section);
      expect(el.style.color, el.textContent ?? '').not.toBe('');
      expect(contrast(el.style.color, ground!.style.background), el.textContent ?? '').toBeGreaterThanOrEqual(4.5);
    }
  });
});

// ---------------------------------------------------------------------------
// WCAG contrast, as games/cats.test.tsx reads it
// ---------------------------------------------------------------------------

/** The nearest element, from `el` up, with an inline background. */
function groundOf(el: HTMLElement): HTMLElement | null {
  for (let e: HTMLElement | null = el; e; e = e.parentElement) if (e.style.background) return e;
  return null;
}

function rgb(color: string): [number, number, number] {
  const hex = color.match(/#([0-9a-f]{6})/i);
  if (hex) return [0, 2, 4].map((i) => parseInt(hex[1].slice(i, i + 2), 16)) as [number, number, number];
  const parts = color.match(/rgba?\(([^)]+)\)/);
  if (!parts) throw new Error(`no color in ${JSON.stringify(color)}`);
  return parts[1].split(',').slice(0, 3).map((p) => Number(p.trim())) as [number, number, number];
}

function luminance(color: string): number {
  const [r, g, b] = rgb(color).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
