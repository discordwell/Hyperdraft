// The words that matter on a card (LOUD, BARS, CALM), as large as the sentence they stand in, and bold (asked 2026-12-23).
// The shell sets them in small capitals (packages/shell/src/ui/card/style.ts `.kw`), which made them its smallest words.

const WORDS_CSS = "body .kw { font-variant-caps: normal; letter-spacing: 0; font-weight: 700; }";

/** Lays the words' sheet in the page, once. */
export function wearWords(doc: Document): void {
  if (doc.getElementById("beast-words") !== null) return;
  const el = doc.createElement("style");
  el.id = "beast-words";
  el.textContent = WORDS_CSS;
  doc.head.appendChild(el);
}
