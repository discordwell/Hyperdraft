// The wiki inside the game (Panel.tsx draws it): open or shut, and the pages it has been to, which are the way back. One
// for the page, as the tooltips' is. Opening it changes nothing in the game: the moment under it stands as it was, and
// closing it gives the keyboard back to what held it.

import { looked } from "../app/looks.ts";
import { tips } from "../ui/Tip.tsx";

/** The panel open: the pages it has been to, the last the one drawn. Null is the list of the game's words. */
export type WikiState = { readonly stack: readonly (string | null)[] };

export class WikiStore {
  private state: WikiState | null = null;
  private opener: HTMLElement | null = null;
  private readonly listeners = new Set<() => void>();
  readonly subscribe = (l: () => void): (() => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  readonly get = (): WikiState | null => this.state;
  readonly isOpen = (): boolean => this.state !== null;
  /** Opens the panel at `page` (null: the game's words), or goes on to it when open. */
  open(page: string | null = null): void {
    if (this.state === null) {
      const at = typeof document === "undefined" ? null : document.activeElement;
      this.opener = typeof HTMLElement !== "undefined" && at instanceof HTMLElement && at !== document.body ? at : null;
      tips.clear();
    }
    looked(`wiki:${page ?? "index"}`);
    this.set({ stack: [...(this.state?.stack ?? []), page] });
  }
  /** Back a page; from the first, the panel closes. */
  back(): void {
    const s = this.state;
    if (s === null) return;
    this.set(s.stack.length <= 1 ? null : { stack: s.stack.slice(0, -1) });
  }
  close(): void {
    if (this.state !== null) this.set(null);
  }
  /** What held the keyboard when the panel opened, where it is still on the page; asked for once, as the panel leaves. */
  takeOpener(): HTMLElement | null {
    const o = this.opener;
    this.opener = null;
    return o !== null && o.isConnected ? o : null;
  }
  private set(s: WikiState | null): void {
    this.state = s;
    for (const l of [...this.listeners]) l();
  }
}

export const wiki = new WikiStore();
// A click inside a held explanation opens its page here.
tips.setWiki((page) => wiki.open(page));

/** Opens the game's wiki at a page, or at its words. */
export const openWiki = (page: string | null = null): void => wiki.open(page);
