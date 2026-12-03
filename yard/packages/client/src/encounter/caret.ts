// The scry tray's caret (SPEC §6.6): which gap Left and Right have moved to,
// as a tiny store so the tray draws it and the keys move it.

import type { Store } from "../shared/app/store.ts";

export class Caret {
  private at = 0;
  private readonly listeners = new Set<() => void>();
  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  get = (): number => this.at;
  set(n: number): void {
    if (n === this.at) return;
    this.at = n;
    for (const fn of this.listeners) fn();
  }
}

const carets = new WeakMap<Store, Caret>();

export function caretOf(store: Store): Caret {
  let c = carets.get(store);
  if (c === undefined) {
    c = new Caret();
    carets.set(store, c);
  }
  return c;
}
