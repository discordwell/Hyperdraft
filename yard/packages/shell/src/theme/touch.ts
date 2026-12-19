// The page under a finger (the YARD kit's touch rules, DESIGN 1.1 rule 5): inside a game no page pans, zooms,
// rubber-bands or pulls to refresh, a long press selects no text and calls up no menu, and a tap flashes no highlight;
// a drawer or a list that scrolls still scrolls by touch (its own pan is the one touch-action leaves). A card a press
// drags takes no pan at all (Card.tsx). Hover styles hold only where a pointer can rest (`hover: hover`): on a finger a
// hover sticks after the tap. Included in the skin's stylesheet by theme/css.ts, where the button's hover rule stood.
// What a desk would feel is left as it was: the overscroll rule holds only where a finger can touch the page (a
// trackpad's swipe back stays), and selection is taken only while a finger was the last input.

import { INPUT_ATTR } from "../app/input.ts";

/** The touch rules' stylesheet, part of every skin's (theme/css.ts `skinCss`). */
export const TOUCH_CSS = `html, body { touch-action: pan-x pan-y; -webkit-tap-highlight-color: transparent; -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
@media (any-pointer: coarse) { html, body { overscroll-behavior: none; } }
[data-region="app"] { -webkit-touch-callout: none; }
:root[${INPUT_ATTR}="touch"] [data-region="app"] { -webkit-user-select: none; user-select: none; }
:root[${INPUT_ATTR}="touch"] [data-region="app"] :is(input, textarea, [contenteditable="true"]) { -webkit-user-select: text; user-select: text; -webkit-touch-callout: default; }
@media (hover: hover) { button:hover:not(:disabled) { outline: 2px solid var(--focus); } }`;

/**
 * Stops the page's own pinch zoom where the browser zooms past `touch-action` (iOS Safari's gesture events, which no
 * other browser sends); returns the uninstall. A no-op without a document (Node).
 */
export function installTouchPage(doc: Document | undefined = globalThis.document): () => void {
  if (doc === undefined) return () => {};
  const stop = (e: Event) => e.preventDefault();
  for (const t of ["gesturestart", "gesturechange"]) doc.addEventListener(t, stop, { passive: false });
  return () => {
    for (const t of ["gesturestart", "gesturechange"]) doc.removeEventListener(t, stop);
  };
}
