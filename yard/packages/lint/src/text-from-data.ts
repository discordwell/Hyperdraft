// What the text says is what the game does: the engine renders a card's, a relic's and a foe's move's words from their
// effects, or a module does from its own data. A string of rules text written beside an effect goes stale the day the
// effect's number moves.

const AUTHORED = /^(text|description|rules|rulesText|body|tooltip)$/i;

/** Every string of rules text written by hand under `at`, with where it stands. */
export function authoredText(v: unknown, at: string): { readonly path: string; readonly text: string }[] {
  if (Array.isArray(v)) return v.flatMap((x, i) => authoredText(x, `${at}[${i}]`));
  if (typeof v !== "object" || v === null) return [];
  return Object.entries(v).flatMap(([k, x]) => [...(AUTHORED.test(k) && typeof x === "string" ? [{ path: `${at}.${k}`, text: x }] : []), ...authoredText(x, `${at}.${k}`)]);
}
