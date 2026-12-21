/**
 * The setup file gives every test a working, empty `localStorage`, with no shim of the test's own.
 */

import { describe, expect, it } from 'vitest';

describe('localStorage in a client test', () => {
  it('stores and reads a value through localStorage and window.localStorage', () => {
    localStorage.setItem('k', '1');
    expect(localStorage.getItem('k')).toBe('1');
    expect(window.localStorage.getItem('k')).toBe('1');
    window.localStorage.setItem('n', 2 as unknown as string);
    expect(localStorage.getItem('n')).toBe('2');
    expect(localStorage.length).toBe(2);
    expect([localStorage.key(0), localStorage.key(1)].sort()).toEqual(['k', 'n']);
    localStorage.removeItem('n');
    expect(localStorage.getItem('n')).toBeNull();
  });

  it('starts each test empty', () => {
    expect(localStorage.getItem('k')).toBeNull();
    expect(localStorage.length).toBe(0);
  });
});
