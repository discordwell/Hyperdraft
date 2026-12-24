/**
 * Vitest setup file — runs before each test file.
 *
 * Adds @testing-library/jest-dom matchers (toBeInTheDocument, toHaveClass,
 * etc.) so component assertions read like Jest tests.
 *
 * Installs a fresh, empty in-memory `localStorage` when the file loads and
 * before each test. Under Node 25 with happy-dom 15, `window.localStorage` is
 * Node's own object with no methods, so `getItem` throws. A test that blocks
 * or replaces storage in its own `beforeEach` still wins: this hook runs first.
 */

import '@testing-library/jest-dom/vitest';
import { configure } from '@testing-library/react';
import { beforeEach } from 'vitest';

// What a `findBy…` or `waitFor` waits for may be a part of the page that is loaded only when it is asked for: on a full
// machine that took over the second it is given otherwise (the Cats wiki, 2026-12-22).
configure({ asyncUtilTimeout: 5_000 });

class MemoryStorage implements Storage {
  private items = new Map<string, string>();

  get length(): number {
    return this.items.size;
  }

  key(index: number): string | null {
    return Array.from(this.items.keys())[index] ?? null;
  }

  getItem(key: string): string | null {
    return this.items.get(String(key)) ?? null;
  }

  setItem(key: string, value: string): void {
    this.items.set(String(key), String(value));
  }

  removeItem(key: string): void {
    this.items.delete(String(key));
  }

  clear(): void {
    this.items.clear();
  }
}

function installLocalStorage() {
  const storage = new MemoryStorage();
  const targets = globalThis === (window as unknown) ? [window] : [window, globalThis];
  for (const target of targets) {
    Object.defineProperty(target, 'localStorage', { value: storage, configurable: true, writable: true });
  }
}

installLocalStorage();
beforeEach(installLocalStorage);

/** happy-dom holds the listener of a MutationObserver by nothing but a WeakRef: at the next collection it is gone, and the page or
 * the test hears of no change any more. "burns as the small one" went red that way on a busy machine, twice in one evening (2026-12-24). */
globalThis.WeakRef = class<T extends WeakKey> extends WeakRef<T> {
  readonly kept: T | null;
  constructor(of: T) {
    super(of);
    this.kept = typeof of === 'function' ? of : null;
  }
};

/** A browser refuses the style of what is not there; happy-dom gives one, and Depths' wiki was an empty page on the site with every test green
 * (2026-12-24: the sea of the door asked for a row that only the door has). */
const styleOf = window.getComputedStyle.bind(window);
window.getComputedStyle = (el, pseudo) => {
  if (!(el instanceof Element)) throw new TypeError("Failed to execute 'getComputedStyle' on 'Window': parameter 1 is not of type 'Element'.");
  return styleOf(el, pseudo);
};
if (globalThis !== (window as unknown)) globalThis.getComputedStyle = window.getComputedStyle;
