// What one press of UNDO takes back, for a page's engine (packages/shell engine.ts `undoSpan`). What may be taken back at
// all is said by `Stepped.reveals`.

/** Asks for a card of the deck, and can be gone back from: a shop's removal, and what a rest does to a card. */
const opens = (key: string | undefined): boolean => key === "remove" || key?.startsWith("rest:") === true;

/**
 * `keys`: the steps undo can take back, the oldest first. A card picked goes with what asked for it: from the shop one
 * press leads back to the shop. And a page opened and shut again (its BACK) was no choice: UNDO goes past it, where it
 * would else open the page again, and BACK shut it, for ever.
 */
export function undoSpan(keys: readonly string[]): { readonly steps: number; readonly named: number } {
  let top = keys.length - 1;
  while (keys[top] === "back") top -= 2;
  // Nothing under it was chosen: the page stays as it is, and what was opened and shut is forgotten.
  if (top < 0) return { steps: keys.length, named: 0 };
  const from = keys[top]?.startsWith("pick:") && opens(keys[top - 1]) ? top - 1 : top;
  return { steps: keys.length - from, named: from };
}
