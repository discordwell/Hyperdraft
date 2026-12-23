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
//
// What comes up because he pressed something else waits only under that press: he saw it come and went to it. Regression
// (the same page's own player, 2026-12-22): TAKE on the sheet a card opened, and START on the page NEW RUN opened, went
// nowhere for half a second though neither lay where he had pressed. A card of his hand is not such a press: the pick
// that closed the choice above was one, and DONE was still where he was going.
//
// However late it comes, while he has pressed nothing else. Regression (2026-12-23, the Beast played by mouse): the
// trophies after a card reward came 533 ms after the press that took the card, past a limit of 500 on this rule, so they
// were held as if they had come by themselves, and took no press until 1194 ms after it.

/** An element as the rule reads it: itself and what it stands in. */
export type Standing = { readonly parentElement: Standing | null };

export class Settling {
  private readonly since = new WeakMap<object, { readonly at: number; readonly by: number }>();
  private last: { readonly name: string; readonly at: number } | null = null;
  /** The control that took the last press. */
  private taken: object | null = null;
  /** When he last pressed something that is not a card of his hand (`EXEMPT`); null where his last press was one. */
  private opened: number | null = null;

  private readonly ms: number;

  constructor(ms: number) {
    this.ms = ms;
  }

  /** An element came into the page, or out from under what covered it, or became another action's: drawn at `at`, put there at `by`. */
  came(el: object, at: number, by = at): void {
    this.since.set(el, { at, by });
  }

  /** He pressed the page at `at`; `hand`: a card of his hand, or where one picked up can go. */
  pressed(at: number, hand: boolean): void {
    this.opened = hand ? null : at;
  }

  /** Whether `control`, and all it stands in, has stood in the open long enough at `at`; `under`: his last press was where it stands now. */
  settled(control: Standing, at: number, under = true): boolean {
    for (let x: Standing | null = control; x !== null; x = x.parentElement) {
      const since = this.since.get(x);
      if (since === undefined || at - since.at >= this.ms) continue;
      if (!under && since.at <= at && this.opened !== null && since.by >= this.opened) continue;
      return false;
    }
    return true;
  }

  /** Whether a press at `at` on `control` goes to it; `turns`: its name where it only turns a page (it sends no action). */
  takes(control: Standing, turns: string | null, at: number, under = true): boolean {
    const again = turns !== null && this.last?.name === turns && at - this.last.at < this.ms;
    this.taken = null;
    if (!again && !this.settled(control, at, under)) return false;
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
  let coming: { readonly x: Node; readonly by: number }[] = [];
  const drawn = () => {
    const at = performance.now();
    for (const c of coming) s.came(c.x, at, c.by);
    coming = [];
  };
  const came = (x: Node) => {
    // The frame that draws it is the next one: the one after that begins once it stands on the glass.
    if (coming.length === 0) requestAnimationFrame(() => requestAnimationFrame(drawn));
    const by = performance.now();
    coming.push({ x, by });
    s.came(x, Infinity, by);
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

/** Whether a press on `target` at `at` goes where it landed: always where it landed on no such control. `last`: where on the page he pressed before. */
export function pressSettled(s: Settling, target: EventTarget | null, at: number, last: { readonly x: number; readonly y: number } | null): boolean {
  const on = target instanceof Element ? target : null;
  const el = on?.closest<HTMLElement>(MOVES) ?? null;
  const hand = on !== null && on.closest(EXEMPT) !== null;
  const goes = el === null || hand || s.takes(el, el.hasAttribute("data-action-key") ? null : (el.getAttribute("data-control") ?? el.getAttribute("data-move-on")), at, last === null || holds(el.getBoundingClientRect(), last));
  if (goes) s.pressed(at, hand);
  return goes;
}

const holds = (r: DOMRect, p: { readonly x: number; readonly y: number }): boolean => p.x >= r.left && p.x <= r.right && p.y >= r.top && p.y <= r.bottom;
