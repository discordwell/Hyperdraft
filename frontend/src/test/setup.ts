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
import { beforeEach } from 'vitest';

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
