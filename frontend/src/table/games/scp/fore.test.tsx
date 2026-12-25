/** The curtain that closes over the door and opens on the table: whatever becomes of the match, nobody is left behind it. */
import { render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { closeFore, leaveFore, openFore } from './fore';
import { DoorPicture } from './Front';

const hangs = () => document.querySelector('.scp-fore')?.hasAttribute('data-shut') ?? null;
let calm = false;
beforeEach(() => {
  calm = false;
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: calm && query.includes('reduce'), addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => {
  vi.runAllTimers();
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('is gone a moment after it has opened, and at once when somebody presses', () => {
  closeFore();
  expect(hangs()).toBe(true);
  openFore();
  expect(hangs()).toBe(false);
  vi.advanceTimersByTime(1000);
  expect(hangs()).toBeNull();
  closeFore();
  openFore();
  window.dispatchEvent(new Event('pointerdown'));
  expect(hangs()).toBeNull();
});

it('hangs as long as the match is on its way, and opens by itself when nobody opens it after that', () => {
  const page = render(<><div className="t-door" /><DoorPicture you="corridor" foe="graves" /></>), door = (going: boolean, failed = false) => page.rerender(<><div className="t-door">{failed && <p role="alert">The match did not open. Try again.</p>}</div><DoorPicture you="corridor" foe="graves" going={going} /></>);
  door(true);
  vi.advanceTimersByTime(20_000);
  expect(hangs()).toBe(true);
  door(false);
  expect(hangs()).toBe(true); // the page turns behind it
  vi.advanceTimersByTime(7000);
  expect(hangs()).toBeNull();
  door(true);
  door(false, true); // and at once when there is no match: the door has something to say
  expect(hangs()).toBe(false);
});

it('is not there for who wants less motion', () => {
  calm = true;
  closeFore();
  expect(hangs()).toBeNull();
  leaveFore();
  openFore();
});
