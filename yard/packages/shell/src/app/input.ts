// Which way the player last reached the page (ui-v2 D19, section 8): "Key
// hints show as keycaps only while the keyboard was the last input." A key
// press marks the page `data-input="keys"`; a pointer press marks it
// `"pointer"`. A keycap (`.keycap`) is drawn only while the keyboard was the
// last input, so a mouse or touch player never sees one (screen look 1: the
// slot numbers showed with no key ever pressed). A letter's keycap (`.keycap
// .letter`: D, X, S, Z, E) shows only on the control that has the keyboard's
// focus, and in its tooltip: five letters at rest on every screen were five
// words (screen look 2, defect 8). A number's keycap (a card's, a slot's)
// shows whenever the keyboard was the last input.

export type InputWay = "keys" | "pointer";

/** The attribute on the page's root that says the last input. */
export const INPUT_ATTR = "data-input";

/** The rule that hides every keycap until a key is used. Installed with the encounter's styles and the run screens'. */
export const KEYCAP_CSS = `:root:not([${INPUT_ATTR}="keys"]) .keycap { display: none !important; }
.keycap.letter { display: none !important; }
:root[${INPUT_ATTR}="keys"] :focus-visible .keycap.letter { display: inline-flex !important; }`;

/** Marks the page with the last input from now on; returns the uninstall. A no-op without a document (Node). */
export function trackInput(doc: Document | undefined = globalThis.document): () => void {
  if (doc === undefined) return () => {};
  const root = doc.documentElement;
  const set = (way: InputWay) => {
    if (root.getAttribute(INPUT_ATTR) !== way) root.setAttribute(INPUT_ATTR, way);
  };
  // Modifier keys alone (a screenshot shortcut, Shift held over a click) are not the keyboard being used.
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== "Shift" && e.key !== "Control" && e.key !== "Alt" && e.key !== "Meta") set("keys");
  };
  const onPointer = () => set("pointer");
  doc.addEventListener("keydown", onKey, true);
  doc.addEventListener("pointerdown", onPointer, true);
  return () => {
    doc.removeEventListener("keydown", onKey, true);
    doc.removeEventListener("pointerdown", onPointer, true);
  };
}
