import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkAtRest, countWords } from '../../test/wordsAtRest';
import { Inspector, LONG_PRESS_MS, placePanel, useInspector, type Box, type InspectorCard, type Point, type Size } from './Inspector';

const VIEWPORT: Size = { width: 1000, height: 800 };
const PANEL: Size = { width: 200, height: 100 };
const GAP = 8;

/** Whether the panel at `p` stays inside the viewport and at least GAP from every box. */
function fits(p: Point, size: Size, viewport: Size, avoid: readonly Box[]): boolean {
  const inside = p.x >= GAP && p.y >= GAP && p.x + size.width <= viewport.width - GAP && p.y + size.height <= viewport.height - GAP;
  const clear = avoid.every(
    (b) =>
      p.x + size.width <= b.left - GAP ||
      p.x >= b.left + b.width + GAP ||
      p.y + size.height <= b.top - GAP ||
      p.y >= b.top + b.height + GAP,
  );
  return inside && clear;
}

describe('placePanel', () => {
  it('opens below and right of the anchor when there is room', () => {
    expect(placePanel({ x: 100, y: 100 }, PANEL, VIEWPORT, [])).toEqual({ x: 108, y: 108 });
  });

  it('flips left at the right edge and up at the bottom edge', () => {
    expect(placePanel({ x: 950, y: 100 }, PANEL, VIEWPORT, [])).toEqual({ x: 742, y: 108 });
    expect(placePanel({ x: 100, y: 780 }, PANEL, VIEWPORT, [])).toEqual({ x: 108, y: 672 });
    expect(placePanel({ x: 950, y: 780 }, PANEL, VIEWPORT, [])).toEqual({ x: 742, y: 672 });
  });

  it('moves off a primary button where it would open', () => {
    const endTurn: Box = { left: 150, top: 150, width: 100, height: 40 };
    const p = placePanel({ x: 100, y: 100 }, PANEL, VIEWPORT, [endTurn]);
    expect(fits(p, PANEL, VIEWPORT, [endTurn])).toBe(true);
  });

  it('keeps above a full-width row of primary buttons at the bottom', () => {
    const bar: Box = { left: 0, top: 720, width: 1000, height: 80 };
    const p = placePanel({ x: 980, y: 760 }, PANEL, VIEWPORT, [bar]);
    expect(fits(p, PANEL, VIEWPORT, [bar])).toBe(true);
    expect(p.y + PANEL.height).toBeLessThanOrEqual(720 - GAP);
  });

  it('shifts to the free side when buttons sit around the anchor', () => {
    const around: Box[] = [
      { left: 300, top: 250, width: 300, height: 40 },
      { left: 300, top: 410, width: 300, height: 40 },
      { left: 610, top: 250, width: 40, height: 200 },
    ];
    const p = placePanel({ x: 450, y: 350 }, PANEL, VIEWPORT, around);
    expect(fits(p, PANEL, VIEWPORT, around)).toBe(true);
  });

  it('finds a free place whenever a grid search finds one (200 seeded layouts)', () => {
    let seed = 7;
    const rand = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    };
    const int = (lo: number, hi: number) => lo + Math.floor(rand() * (hi - lo));
    let withRoom = 0;
    for (let n = 0; n < 200; n++) {
      const viewport = { width: int(400, 900), height: int(300, 700) };
      const size = { width: int(120, 300), height: int(80, 250) };
      const avoid: Box[] = Array.from({ length: int(1, 6) }, () => ({
        left: int(0, viewport.width - 40),
        top: int(0, viewport.height - 30),
        width: int(30, 260),
        height: int(20, 120),
      }));
      const at = { x: int(0, viewport.width), y: int(0, viewport.height) };
      let room = false;
      for (let y = GAP; y <= viewport.height - size.height - GAP && !room; y += 4) {
        for (let x = GAP; x <= viewport.width - size.width - GAP && !room; x += 4) {
          room = fits({ x, y }, size, viewport, avoid);
        }
      }
      if (!room) continue;
      withRoom += 1;
      expect(fits(placePanel(at, size, viewport, avoid), size, viewport, avoid)).toBe(true);
    }
    expect(withRoom).toBeGreaterThan(100);
  });
});

const LAPRAS: InspectorCard = {
  id: 'c-lapras',
  name: 'Lapras',
  cost: '{W}{C}',
  stats: 'HP 100/130',
  subtitle: 'Basic Pokémon',
  text: 'Icy Wind 30: Flip a coin. If heads, the Defending Pokémon is now Asleep.',
  flavor: 'It ferries people across the sea on its back.',
  keywords: [{ term: 'Asleep', reminder: 'An Asleep Pokémon cannot attack or retreat.' }],
};

function Board({ card = LAPRAS }: { card?: InspectorCard }) {
  const inspector = useInspector();
  return (
    <div>
      <div data-card={card.id} {...inspector.bind(card)}>
        <span>{card.name}</span>
        <span>{card.stats}</span>
      </div>
      <button type="button" data-primary-action="">
        End turn
      </button>
      <p>Outside</p>
      <Inspector target={inspector.target} onClose={inspector.close} game="pokemon" />
    </div>
  );
}

const face = () => document.querySelector('[data-card]')!;
const panel = () => document.querySelector('[data-inspector]');

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Inspector', () => {
  it('has no flavor in the DOM at rest, and opens on right-click with the full card', () => {
    render(<Board />);
    expect(checkAtRest(document.body, { flavors: [LAPRAS.flavor!] })).toEqual([]);
    const shown = fireEvent.contextMenu(face(), { clientX: 40, clientY: 40 });
    expect(shown).toBe(false); // the browser's menu is prevented
    const dialog = screen.getByRole('dialog', { name: 'Lapras' });
    expect(dialog).toHaveAttribute('data-inspector');
    for (const text of ['{W}{C}', 'HP 100/130', 'Basic Pokémon', LAPRAS.text!, 'An Asleep Pokémon cannot attack or retreat.', LAPRAS.flavor!]) {
      expect(dialog).toHaveTextContent(text);
    }
    expect(screen.getByRole('link', { name: 'Asleep' })).toHaveAttribute('href', '/draft/pokemon/wiki#glossary-asleep');
  });

  it('is left out of the word count while open', () => {
    render(<Board />);
    const before = countWords(document.body);
    fireEvent.contextMenu(face());
    expect(countWords(document.body)).toEqual(before);
  });

  it('closes on Escape, and the flavor leaves the DOM', () => {
    render(<Board />);
    fireEvent.contextMenu(face());
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(panel()).toBeNull();
    expect(checkAtRest(document.body, { flavors: [LAPRAS.flavor!] })).toEqual([]);
  });

  it('closes on a click outside and stays open on a click inside', () => {
    render(<Board />);
    fireEvent.contextMenu(face());
    fireEvent.mouseDown(panel()!.querySelector('h2')!);
    expect(panel()).not.toBeNull();
    fireEvent.mouseDown(screen.getByText('Outside'));
    expect(panel()).toBeNull();
    expect(document.body.innerHTML).not.toContain(LAPRAS.flavor);
  });

  it('opens on a touch held 500 ms that does not move, and keeps that touch from clicking the card', () => {
    vi.useFakeTimers();
    render(<Board />);
    fireEvent.touchStart(face(), { touches: [{ clientX: 50, clientY: 60 }] });
    act(() => { vi.advanceTimersByTime(LONG_PRESS_MS - 1); });
    expect(panel()).toBeNull();
    act(() => { vi.advanceTimersByTime(1); });
    expect(panel()).not.toBeNull();
    expect(fireEvent.touchEnd(face(), { touches: [] })).toBe(false);
  });

  it('does not open on a moved touch or a short tap', () => {
    vi.useFakeTimers();
    render(<Board />);
    fireEvent.touchStart(face(), { touches: [{ clientX: 50, clientY: 60 }] });
    fireEvent.touchMove(face(), { touches: [{ clientX: 80, clientY: 60 }] });
    act(() => { vi.advanceTimersByTime(LONG_PRESS_MS * 2); });
    expect(panel()).toBeNull();

    fireEvent.touchStart(face(), { touches: [{ clientX: 50, clientY: 60 }] });
    act(() => { vi.advanceTimersByTime(200); });
    expect(fireEvent.touchEnd(face(), { touches: [] })).toBe(true);
    act(() => { vi.advanceTimersByTime(LONG_PRESS_MS); });
    expect(panel()).toBeNull();
  });

  it('opens clear of the primary buttons on the page', () => {
    // happy-dom has no layout, so the button and the panel are given rectangles.
    const endTurn = { left: 100, top: 100, width: 160, height: 40 };
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
      const r = this.hasAttribute('data-primary-action')
        ? endTurn
        : this.hasAttribute('data-inspector')
          ? { left: 0, top: 0, ...PANEL }
          : { left: 0, top: 0, width: 0, height: 0 };
      return { ...r, x: r.left, y: r.top, right: r.left + r.width, bottom: r.top + r.height, toJSON: () => r } as DOMRect;
    });
    render(<Board />);
    fireEvent.contextMenu(face(), { clientX: 90, clientY: 90 });
    const style = (panel() as HTMLElement).style;
    const at = { x: parseFloat(style.left), y: parseFloat(style.top) };
    expect(at).not.toEqual({ x: 98, y: 98 });
    expect(fits(at, PANEL, { width: window.innerWidth, height: window.innerHeight }, [endTurn])).toBe(true);
  });
});
