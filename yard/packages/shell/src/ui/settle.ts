// A press meant for one control never lands on another that has just come up in its place (`GameClient.settleMs`).
//
// Regression (the Beast's fresh player, 2026-12-22): a card asked him to pick one card of his hand and drew DONE where END
// TURN had stood. The pick alone closed the choice, END TURN came back under the click he meant for DONE, and his turn
// ended with the cage a few bars short: 22 health, with nothing to undo.
//
// The same waits wherever a panel closes over a page or a page follows another: a scene's CONTINUE, a drawer's close mark,
// a reward's next offer. So the page notes when each element came into it or came out from under what covered it, and a
// control that moves the game on takes no press until it has stood in the open for `settleMs`. The control just pressed,
// drawn again for the next page of the same telling (CONTINUE, CONTINUE), takes the next press at once.
//
// Regression (on a phone, 2026-12-22): with the page busy, both presses of a double tap on a chart's Back came
// down on Back before the first tap's click closed the chart; the second's click then landed on End turn beneath it, whose
// own press had never been asked. So a click is asked too, where its press came down on something else. And what has come
// is not in the open until it is drawn: a press made on the page before, while the next one is still being built, is a
// press on what was seen.

/** An element as the rule reads it: itself and what it stands in. */
export type Standing = { readonly parentElement: Standing | null };

export class Settling {
  private readonly since = new WeakMap<object, number>();
  private last: { readonly name: string; readonly at: number } | null = null;
  /** The control that took the last press. */
  private taken: object | null = null;

  private readonly ms: number;

  constructor(ms: number) {
    this.ms = ms;
  }

  /** An element came into the page, or out from under what covered it, or became another action's, at `at`. */
  came(el: object, at: number): void {
    this.since.set(el, at);
  }

  /** Whether `control`, and all it stands in, has stood in the open long enough at `at`. */
  settled(control: Standing, at: number): boolean {
    for (let x: Standing | null = control; x !== null; x = x.parentElement) {
      const since = this.since.get(x);
      if (since !== undefined && at - since < this.ms) return false;
    }
    return true;
  }

  /** Whether a press at `at` on `control` goes to it; `turns`: its name where it only turns a page (it sends no action). */
  takes(control: Standing, turns: string | null, at: number): boolean {
    const again = turns !== null && this.last?.name === turns && at - this.last.at < this.ms;
    this.taken = null;
    if (!again && !this.settled(control, at)) return false;
    this.taken = control;
    this.last = turns === null ? null : { name: turns, at };
    return true;
  }

  /** Whether a click at `at` on `control` goes to it: the one its press came down on, or one long enough in the open. */
  clicks(control: Standing, at: number): boolean {
    return control === this.taken || this.settled(control, at);
  }
}

/** The controls the rule is for: one that sends an action or moves the game on. Not a hand's cards, nor where a card picked up can go (`data-at-once`, by ui/hand/Hand.tsx or the game): a card is picked up and played as fast as he can. */
const MOVES = "[data-action-key], [data-move-on]";
const EXEMPT = '[data-zone="hand"], [data-at-once]';

/** Notes what comes into `root`, or comes uncovered in it, until the returned stop is called: at no time yet, and then at the time it is drawn. */
export function watchSettling(root: Element, s: Settling): () => void {
  let coming: Node[] = [];
  const drawn = () => {
    const at = performance.now();
    for (const x of coming) s.came(x, at);
    coming = [];
  };
  const came = (x: Node) => {
    // The frame that draws it is the next one: the one after that begins once it stands on the glass.
    if (coming.length === 0) requestAnimationFrame(() => requestAnimationFrame(drawn));
    coming.push(x);
    s.came(x, Infinity);
  };
  const seen = new MutationObserver((all) => {
    for (const m of all) {
      if (m.type === "childList") m.addedNodes.forEach(came);
      else if (m.attributeName === "inert" ? !(m.target as Element).hasAttribute("inert") : m.oldValue !== null && (m.target as Element).hasAttribute("data-action-key") && (m.target as Element).getAttribute("data-action-key") !== m.oldValue) came(m.target);
    }
  });
  seen.observe(root, { childList: true, subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ["inert", "data-action-key"] });
  return () => seen.disconnect();
}

/** Whether every such control under `root` takes a press at `at`: what a press made by a test waits for (page.ts `ShellHooks.pressable`). */
export function allSettled(s: Settling, root: ParentNode, at: number): boolean {
  return [...root.querySelectorAll(MOVES)].every((el) => el.closest(EXEMPT) !== null || s.settled(el, at));
}

/** Whether a press at `at` on `target` would go to it, asked without making one. */
export function wouldTake(s: Settling, target: Element | null, at: number): boolean {
  const el = target?.closest(MOVES) ?? null;
  return el === null || el.closest(EXEMPT) !== null || s.settled(el, at);
}

/** Whether a click on `target` at `at` goes where it landed, as `pressSettled` says of its press. */
export function clickSettled(s: Settling, target: EventTarget | null, at: number): boolean {
  const el = target instanceof Element ? target.closest<HTMLElement>(MOVES) : null;
  return el === null || el.closest(EXEMPT) !== null || s.clicks(el, at);
}

/** Whether a press on `target` at `at` goes where it landed: always where it landed on no such control. */
export function pressSettled(s: Settling, target: EventTarget | null, at: number): boolean {
  const el = target instanceof Element ? target.closest<HTMLElement>(MOVES) : null;
  if (el === null || el.closest(EXEMPT) !== null) return true;
  return s.takes(el, el.hasAttribute("data-action-key") ? null : (el.getAttribute("data-control") ?? el.getAttribute("data-move-on")), at);
}
