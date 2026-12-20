// The page under a finger (the YARD kit's touch rules, DESIGN 1.1 rule 5), as the shell's theme/touch.ts has it: inside
// the game no page pans, zooms, rubber-bands or pulls to refresh, a long press selects no text and calls up no menu, and
// a tap flashes no highlight; a drawer or a list that scrolls still scrolls by touch (its own pan is the one
// touch-action leaves). A card a press drags takes no pan at all (encounter/styles.ts `.enc-hand-card`). Hover styles
// hold only where a pointer can rest (`hover: hover`): on a finger a hover sticks after the tap. A desk feels nothing:
// the overscroll rule holds only where a finger can touch the page, and selection is taken only while a finger was the
// last input. Copied, not imported: the shell's button hover draws in its own token (--focus), this fork's in --spot.

import { INPUT_ATTR } from "../app/input.ts";

export { installTouchPage } from "../../../../shell/src/theme/touch.ts";

/** The touch rules' stylesheet, part of the skin's (theme/css.ts `skinCss`), where the button's hover rule stood. */
export const TOUCH_CSS = `html, body { touch-action: pan-x pan-y; -webkit-tap-highlight-color: transparent; -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
@media (any-pointer: coarse) { html, body { overscroll-behavior: none; } }
[data-region="app"] { -webkit-touch-callout: none; }
:root[${INPUT_ATTR}="touch"] [data-region="app"] { -webkit-user-select: none; user-select: none; }
:root[${INPUT_ATTR}="touch"] [data-region="app"] :is(input, textarea, [contenteditable="true"]) { -webkit-user-select: text; user-select: text; -webkit-touch-callout: default; }
@media (hover: hover) { button:hover:not(:disabled) { outline: 2px solid var(--spot); } }`;
