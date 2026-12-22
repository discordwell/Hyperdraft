// The number keys pick the hand's cards (the owner, 2026-12-22, for every game the shell draws): 1 to 9 the first nine,
// left to right, and 0 the tenth. A number does to a card what a click does, so it picks it; the same number again puts it
// back, as Escape does; and it never spends one, whatever the game's page does with a click (app/store.ts `onlyPicking`
// holds every action while a number presses). A card that answers a choice from the hand is given the keyboard, and Enter
// answers with it.
// theme/hand-keys.ts draws each card's number.

import { HAND_CARDS, HAND_KEYS } from "../theme/hand-keys.ts";
import { focusQuietly } from "./Tip.tsx";

/** A card of the hand as a number reaches it. */
export type HandCardOnPage = {
  readonly picked: boolean;
  /** What a click on it does. */
  press(): void;
  focus(): void;
  blur(): void;
};

/** The hand on the page now, in the order its cards are drawn; none where there is no page. */
export function handOnPage(doc: Document | undefined = globalThis.document): HandCardOnPage[] {
  if (doc === undefined) return [];
  return [...doc.querySelectorAll<HTMLElement>(HAND_CARDS)].map((card) => {
    const control = card.closest<HTMLElement>("button, [role=button]") ?? card;
    const on = (el: Element): boolean => el.getAttribute("data-selected") === "true" || el.getAttribute("aria-pressed") === "true";
    return {
      picked: on(card) || on(control),
      // A pointer's click (`detail` 1): a control that takes the keys alone (Button.tsx `keyboardOnly`) plays nothing.
      press: () => void card.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 })),
      focus: () => focusQuietly(control),
      blur: () => control.blur(),
    };
  });
}

/** What a number asks of the store (app/store.ts). */
type Picker = { onlyPicking(press: () => void): void; letGo(): boolean };

/** Picks the card a number stands for, or puts it back where it is the one picked. True when there is such a card. */
export function pickByNumber(store: Picker, key: string, hand: () => readonly HandCardOnPage[] = handOnPage): boolean {
  const n = key.length === 1 ? HAND_KEYS.indexOf(key) : -1;
  const card = n < 0 ? undefined : hand()[n];
  if (card === undefined) return false;
  if (card.picked) {
    if (store.letGo()) card.blur();
    return true;
  }
  // The keyboard goes to the card, so an Enter after it is the card's, never END TURN's still focused from a click.
  card.focus();
  store.onlyPicking(() => card.press());
  return true;
}
