import { render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Rows } from './Cards';

afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

/** A box of 412 by 340 with cards in it whose words wrap: a card of 54 px is higher for its width than one of 53. Gives back how often the page's cards got another size. */
function laid(n: number): { wide: () => number; rounds: () => number } {
  const watched: { box: HTMLElement; of: string; then: () => void; was: string }[] = [];
  const px = (box: HTMLElement, name: string) => parseFloat(box.style.getPropertyValue(name)) || 0;
  const size = (e: HTMLElement, of: string) => (of === 'border-box' ? '412 340' : `${412 - 2 * px(e, '--gap')} ${340 - 2 * px(e, '--gap')}`);
  const wide = (e: HTMLElement) => px(e.closest<HTMLElement>('.rd-rows')!, '--w');
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(412);
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(340);
  vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) { return wide(this); });
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) { return wide(this) * (wide(this) > 53 ? 1.5 : 1.35); });
  vi.stubGlobal('ResizeObserver', class {
    constructor(private then: () => void) {}
    observe(box: HTMLElement, how?: { box?: string }) { const of = how?.box ?? 'content-box'; watched.push({ box, of, then: this.then, was: size(box, of) }); }
    disconnect() {}
  });
  const { container, rerender } = render(<Rows n={n}><i className="rd-face" /></Rows>);
  return {
    wide: () => px(container.querySelector<HTMLElement>('.rd-rows')!, '--w'),
    rounds: () => {
      for (let round = 0; round < 50; round++) {
        const changed = watched.filter((w) => w.was !== size(w.box, w.of));
        if (!changed.length) return round;
        for (const w of changed) { w.was = size(w.box, w.of); w.then(); }
        rerender(<Rows n={n}><i className="rd-face" /></Rows>);
      }
      return Infinity;
    },
  };
}

// On an upright phone every card of a deck flickered between 53 and 54 px, thirty times a second and without end: the size changed the
// box's own rim, and the rim asked for the size again (SCP's cards, seen while its road was tried out, 2026-12-28).
it('the cards of a deck get one size and keep it', () => {
  for (const n of [18, 24, 30, 36]) {
    const box = laid(n);
    expect(box.rounds(), `${n} cards`).toBeLessThan(3);
    expect(box.wide()).toBeGreaterThan(30);
    vi.restoreAllMocks();
  }
});
