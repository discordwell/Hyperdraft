// The page under a finger (the YARD kit's touch rules, DESIGN 1.1 rule 5): inside a game no page pans, zooms,
// rubber-bands or pulls to refresh, a long press selects no text and calls up no menu, and a tap flashes no highlight;
// a drawer or a list that scrolls still scrolls by touch (its own pan is the one touch-action leaves). A card a press
// drags takes no pan at all (Card.tsx). Hover styles hold only where a pointer can rest (`hover: hover`): on a finger a
// hover sticks after the tap. Included in the skin's stylesheet by theme/css.ts, where the button's hover rule stood.
// What a desk would feel is left as it was: the overscroll rule holds only where a finger can touch the page (a
// trackpad's swipe back stays), and selection is taken only while a finger was the last input.

import { INPUT_ATTR } from "../app/input.ts";

/** The media query of a page a finger can touch: the overscroll rule's (`TOUCH_CSS`) and the pinch's (`installTouchPage`). */
export const FINGER_MEDIA = "(any-pointer: coarse)";

/** The touch rules' stylesheet, part of every skin's (theme/css.ts `skinCss`). */
export const TOUCH_CSS = `html, body { touch-action: pan-x pan-y; -webkit-tap-highlight-color: transparent; -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
@media ${FINGER_MEDIA} { html, body { overscroll-behavior: none; } }
[data-region="app"] { -webkit-touch-callout: none; }
:root[${INPUT_ATTR}="touch"] [data-region="app"] { -webkit-user-select: none; user-select: none; }
:root[${INPUT_ATTR}="touch"] [data-region="app"] :is(input, textarea, [contenteditable="true"]) { -webkit-user-select: text; user-select: text; -webkit-touch-callout: default; }
@media (hover: hover) { button:hover:not(:disabled) { outline: 2px solid var(--focus); } }`;

/** Whether a finger can touch the page now (`FINGER_MEDIA`); false with no `matchMedia` (Node). */
export const fingerCanTouch = (win: Pick<Window, "matchMedia"> | undefined = globalThis.window): boolean => win?.matchMedia?.(FINGER_MEDIA).matches === true;

/**
 * Stops the page's own pinch zoom where the browser zooms past `touch-action` (iOS Safari's gesture events, which no
 * other browser sends), only where a finger can touch the page (`touchable`, read at each event, as the overscroll rule
 * holds): a desk's trackpad pinch in Safari zooms as before. Returns the uninstall. A no-op without a document (Node).
 * Regression (shell-mend, 2026-12-20; shell-touch's verifier): the gesture events were cancelled on every device, a
 * Mac's trackpad pinch in Safari among them. Not measured on macOS: Linux WebKit sends no gesture events.
 */
export function installTouchPage(doc: Document | undefined = globalThis.document, touchable: () => boolean = () => fingerCanTouch()): () => void {
  if (doc === undefined) return () => {};
  const stop = (e: Event) => {
    if (touchable()) e.preventDefault();
  };
  for (const t of ["gesturestart", "gesturechange"]) doc.addEventListener(t, stop, { passive: false });
  return () => {
    for (const t of ["gesturestart", "gesturechange"]) doc.removeEventListener(t, stop);
  };
}
