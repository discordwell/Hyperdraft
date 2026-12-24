/** The cloth that unrolls over the door: whatever becomes of the match, nobody is left behind it. */
import { render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { championOf, dyesOf, EVERY } from './cut';
import { Door } from './Doorway';
import { layout } from './layout';
import { rolledOut, unrolls } from './unrolls';

const hangs = () => document.querySelector('.ty-fore')?.hasAttribute('data-gone') === false;
const there = () => !!document.querySelector('.ty-fore');
let calm = false;
beforeEach(() => {
  calm = false;
  vi.useFakeTimers();
  vi.stubGlobal('matchMedia', (query: string) => ({ matches: calm && query.includes('reduce'), addEventListener() {}, removeEventListener() {} }));
});
afterEach(() => {
  rolledOut();
  vi.runOnlyPendingTimers();
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const DECKS = { you: 'mono_red_netdeck', foe: 'azorius_simulacrum_netdeck' };
const comesDown = () => unrolls(document.body.appendChild(document.createElement('div')), layout(1728, 894), { you: dyesOf(DECKS.you), foe: dyesOf(DECKS.foe) }, 40);

it('is gone a moment after the table stands, and at once for who pressed', () => {
  comesDown();
  expect(hangs()).toBe(true);
  rolledOut();
  expect(hangs()).toBe(false);
  vi.advanceTimersByTime(1000);
  expect(there()).toBe(false);
  comesDown();
  window.dispatchEvent(new Event('pointerdown'));
  rolledOut();
  vi.advanceTimersByTime(0);
  expect(there()).toBe(false);
});

it('hangs as long as the match is on its way, and goes by itself when nobody takes it away after that', () => {
  const of = (going: boolean, failed = false) => <div className="t-door">{failed && <p role="alert">The match did not open. Try again.</p>}<Door {...DECKS} going={going} /></div>;
  const page = render(of(false));
  page.rerender(of(true));
  vi.advanceTimersByTime(20_000);
  expect(hangs()).toBe(true);
  page.rerender(of(false));
  expect(hangs()).toBe(true); // the page turns behind it
  expect(document.querySelector('.t-door')?.hasAttribute('data-left')).toBe(true); // both stand on the cloth, and not under it as well
  vi.advanceTimersByTime(7000);
  expect(there()).toBe(false);
  page.rerender(of(true));
  expect(hangs()).toBe(true);
  page.rerender(of(false, true)); // and at once when there is no match: the door has something to say
  expect(hangs()).toBe(false);
  expect(document.querySelector('.t-door')?.hasAttribute('data-left')).toBe(false);
});

it('is not there for who wants less motion', () => {
  calm = true;
  comesDown();
  expect(there()).toBe(false);
});

it('has a creature of its own for every deck', () => {
  expect(new Set(EVERY.map((deck) => championOf(deck)?.name)).size).toBe(EVERY.length);
  expect(EVERY.filter((deck) => dyesOf(deck)[0] === 'C')).toEqual([]);
});
