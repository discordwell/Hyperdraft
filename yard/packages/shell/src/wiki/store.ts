// The in-game wiki's state (wiki/Layer.tsx draws it): open or shut, the pages it has been to (the way back), and what
// it asks. One for the page, as the tooltips' is (ui/Tip.tsx `tips`). Opening it changes no game state: it takes away a
// drag under way (the card springs back, nothing is dropped) and closes an open tooltip; closing it gives the keyboard's
// focus back to what held it.

import { cancelDrags } from "../ui/drag.ts";
import { focusQuietly, tips } from "../ui/Tip.tsx";

/** The page a run is planned from, as the panel's pages are named: `openWiki(PLAN_PAGE)` opens it for a game that has one. */
export const PLAN_PAGE = "plan";

/** The place in the panel where a refused action's Why is answered, its reason in the state beside it (`openWhy`). */
export const WHY_PAGE = "why";

const QUESTION = "q:";
/** The question a place in the panel answers, or null for a page. */
export const questionOf = (page: string | null): string | null => (page?.startsWith(QUESTION) === true ? page.slice(QUESTION.length) : null);

/** A question the panel asks when it opens: a refused action's Why (`openWhy`). */
export type WhyAsk = { readonly reason: string; readonly action: string | null };

/**
 * The panel open: the places it has been to, which are the way back, the last the one drawn (null: the list of the game's
 * words, and in the frame every game has the page itself with its things lit; `q:<question>`: the answer to one;
 * `WHY_PAGE`; in the frame also a path as its address says it, `/cards?group=heat`), and a Why it opened for.
 */
export type WikiState = { readonly stack: readonly (string | null)[]; readonly why: WhyAsk | null };

export class WikiStore {
  private state: WikiState | null = null;
  private opener: HTMLElement | null = null;
  private readonly listeners = new Set<() => void>();
  private before: ((page: string | null) => string | null) | null = null;
  readonly subscribe = (l: () => void): (() => void) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  readonly get = (): WikiState | null => this.state;
  readonly isOpen = (): boolean => this.state !== null;
  /**
   * Asked as it opens, while the page still stands as it was: what it opens at (wiki/Layer.tsx reads the page's things
   * then, and an empty page opens at its how-to-play). Null: nothing is asked any more.
   */
  asksFirst(before: ((page: string | null) => string | null) | null): void {
    this.before = before;
  }
  /** Opens the panel at `page` (null: the game's words), or goes on to it when open. */
  open(page: string | null = null, why: WhyAsk | null = null): void {
    if (this.state === null) {
      const at = typeof document === "undefined" ? null : document.activeElement;
      this.opener = at !== null && typeof HTMLElement !== "undefined" && at instanceof HTMLElement && at !== document.body ? at : null;
      cancelDrags();
      tips.clear();
      this.state = { stack: [this.before === null ? page : this.before(page)], why };
    } else if (page === this.state.stack.at(-1) && why === null) return; // The page that stands there, asked for by its own words: the way back led to it again.
    else this.state = { stack: [...this.state.stack, page], why: why ?? this.state.why };
    this.emit();
  }
  /**
   * Goes on to the answer to a question, a place of its own on the way back.
   * Regression (2026-12-22): an answer stood over every page opened after it, so on a phone a press on a page under an
   * answer showed the same answer again and the page out of sight beneath it.
   */
  ask(question: string): void {
    this.open(`${QUESTION}${question}`);
  }
  private readonly typers = new Set<() => void>();
  /** Told when what is typed next is meant for the search: the key that opened the wiki is up again (wiki/glance.ts). */
  onTypes(told: () => void): () => void {
    this.typers.add(told);
    return () => this.typers.delete(told);
  }
  types(): void {
    for (const t of [...this.typers]) t();
  }
  /** Back a page; from the first, the panel closes. */
  back(): void {
    const s = this.state;
    if (s === null) return;
    if (s.stack.length <= 1) return this.close();
    this.state = { ...s, stack: s.stack.slice(0, -1) };
    this.emit();
  }
  /** Closes the panel; the keyboard's focus goes back to what held it (`focusBack`, once the page under it is drawn live again). */
  close(): void {
    if (this.state === null) return;
    this.state = null;
    this.emit();
  }
  /**
   * Gives the keyboard's focus back to what held it when the panel opened, opening no tooltip: called by the panel as it
   * leaves the page, once the page under it is no longer inert (an inert element takes no focus).
   */
  focusBack(): void {
    const o = this.opener;
    this.opener = null;
    if (o !== null && o.isConnected) focusQuietly(o);
  }
  private emit(): void {
    for (const l of [...this.listeners]) l();
  }
}

export const wiki = new WikiStore();

/** Opens the game's wiki at a page (`t:<term>`, `c:<card>`, `r:<trophy>`, `e:<foe>`, `u:<rule>`, `v:<event>`, `s:<stop>`, `PLAN_PAGE`), or at its first. */
export const openWiki = (page: string | null = null): void => wiki.open(page);

/** Opens the panel on a refused action's Why: the reason at once, and on the hosted page the model's answer to it. */
export const openWhy = (reason: string, action: string | null = null): void => wiki.open(WHY_PAGE, { reason, action });
