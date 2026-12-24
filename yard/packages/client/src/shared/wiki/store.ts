// The wiki over the game (Frame.tsx draws it): open or shut, and the places it has been to, which are the way back. One
// for the page, as the tooltips' is. Opening it changes nothing in the game: the moment under it stands as it was, and
// closing it gives the keyboard back to what held it.
//
// It is Harrow's own, for the shell's (packages/shell/src/wiki/store.ts) carries the shell's drag and its tooltips.

import { questionOf } from "../../../../shell/src/wiki/places.ts";
import { looked } from "../app/looks.ts";
import { tips } from "../ui/Tip.tsx";

/** Open: the places it has been to, the last the one drawn. Null is the page he was on, with its things lit; else an entry's page, `q:<question>`, or a path as its address says it (`/foes`). */
export type WikiState = { readonly stack: readonly (string | null)[] };

/** What of the page's keys the wiki takes, and whether the key that opened it is still down (keys.ts). */
export class WikiStore {
  private state: WikiState | null = null;
  private opener: HTMLElement | null = null;
  private before: ((page: string | null) => string | null) | null = null;
  private readonly listeners = new Set<() => void>();
  private readonly typers = new Set<() => void>();
  readonly subscribe = (l: () => void): (() => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  readonly get = (): WikiState | null => this.state;
  readonly isOpen = (): boolean => this.state !== null;
  /** Asked as it opens, while the page still stands as it was: where it opens, null the page itself. */
  asksFirst(before: ((page: string | null) => string | null) | null): void {
    this.before = before;
  }
  /** Opens at `page` (null: at the page he is on), or goes on to it when open. */
  open(asked: string | null = null): void {
    // The page he is on is no way on: a double click on WIKI would leave a way back that leads nowhere.
    if (this.state !== null && this.state.stack.at(-1) === asked) return;
    let page = asked;
    if (this.state === null) {
      const at = typeof document === "undefined" ? null : document.activeElement;
      this.opener = typeof HTMLElement !== "undefined" && at instanceof HTMLElement && at !== document.body ? at : null;
      tips.clear();
      if (this.before !== null) page = this.before(asked);
    }
    // What was typed is not kept: a look says a question was asked, not which.
    looked(`wiki:${page === null ? "page" : questionOf(page) === null ? page : "ask"}`);
    this.set({ stack: [...(this.state?.stack ?? []), page] });
  }
  /** Back a place; from the first, it shuts. */
  back(): void {
    const s = this.state;
    if (s === null) return;
    this.set(s.stack.length <= 1 ? null : { stack: s.stack.slice(0, -1) });
  }
  close(): void {
    if (this.state !== null) this.set(null);
  }
  /** What is typed from now on is meant for the search: the key that opened it is up again. */
  types(): void {
    for (const l of [...this.typers]) l();
  }
  readonly onTypes = (told: () => void): (() => void) => {
    this.typers.add(told);
    return () => void this.typers.delete(told);
  };
  /** What held the keyboard when it opened, where it is still on the page; asked for once, as it leaves. */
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

/** Opens the game's wiki at a page, or at the page he is on. */
export const openWiki = (page: string | null = null): void => wiki.open(page);
