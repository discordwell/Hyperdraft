// The hand the client writes in, on the paintings that leave their words blank (story v3 section 7, BUILD.md K10):
// names and marks in one hand face the client hosts itself (hand/hand.css, loaded from main.tsx; no font service),
// printed words in the client's display type. Each ink is the one that wrote on that paper. A carbon copy shows every
// hand in the carbon's violet, whatever wrote the original; on the stove's original the X is the fountain pen's black
// ink; the Ragman's pages are pencilled. Printed words are the form's own black.

/** The hand face, with what stands in for it before it loads. */
export const HAND_FACE = `"Kalam", "Segoe Print", "Bradley Hand", cursive`;

/** Who wrote a run of set words, and so its colour. */
export type Ink = "print" | "carbon" | "pen" | "pencil";

export const INK: { readonly [I in Ink]: string } = {
  // A form's printing, a little worn: on the lilac carbon at about 6 to 1, on the stove's cream form about 13.
  print: "#2A2523",
  // Carbon-paper violet, darker than the carbon's lilac (median L* 65 to 72) to read on it at about 5 to 1.
  carbon: "#3F2F7C",
  // The fountain pen's black on the cream original (panel.intro.stove).
  pen: "#15100E",
  // A soft pencil on the ledger's cream, like the pencilled names beside it, at about 6 to 1.
  pencil: "#55575C",
};
