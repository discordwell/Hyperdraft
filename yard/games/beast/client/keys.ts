// The keys of his camera, one look on every page (2026-12-24, asked for so): white on dark glass in a white frame, square.
// On each page the one press that carries the game on has the white face, so it is found at once without any colour; and
// only what is pressed has a frame. What is picked or open now wears a thicker one, in his pink.

import type { CSSProperties } from "react";

/** The glass itself: near black, and a little of the room comes through it. */
export const GLASS = "color-mix(in srgb, var(--btn) 82%, transparent)";

/** On the button that carries the page on. */
export const MAIN_KEY = { "data-main-key": "" } as const;

/** A key's look and the main one's, for a part drawn as one inside a larger control, and for one with a style of its own. */
export const KEY_FACE: CSSProperties = { background: GLASS, color: "var(--on-btn)", border: "var(--stroke) solid var(--btn-frame)", borderRadius: 0 };
export const MAIN_FACE: CSSProperties = { background: "var(--paper)", color: "var(--on-paper)", border: "var(--stroke) solid var(--paper)", borderRadius: 0 };

/** The shell's own controls that carry a page on: a story's pictures, the first pages, and what takes the card picked. */
const SHELLS = ["intro-continue", "scene-continue", "start", "take-out"].map((c) => `button[data-control="${c}"]`);

/** The shell's drawers, its rules, which open as one, and the page's cards that stand small beside the open plan (its ui/Offered.tsx). */
const DRAWER = ':is(.ink[data-region^="drawer-"]:not([data-spread]), .ink[data-region="offered"], [data-region="wiki"] > .ink)';

/**
 * A drawer is his camera's menu over the picture that stands still, as the settings are (camera-menu.tsx): its glass, its
 * letters, and of a list the line that is pointed at lit white.
 */
export const DRAWER_CSS = `
${DRAWER} { background: color-mix(in srgb, var(--btn) 90%, transparent); border-radius: 0; }
${DRAWER} h2 { font-weight: 700; }
[data-scroll-more] { background: none !important; }
.ink[data-region="drawer-videos"] button[data-video]:is(:hover, :focus-visible) { background: var(--paper); color: var(--on-paper); }
`;

/** The way back (the shell's WayBack.tsx) in the look of his keys (2026-12-24, asked for so): white on dark glass in a white frame, the line one stands at marked in his pink. */
export const WAY_BACK_CSS = `
[data-region="way-back"] .tip { --line: var(--btn-frame); --shadow-hard: none; --radius: 0px; background: color-mix(in srgb, var(--btn) 90%, transparent); color: var(--on-btn); }
[data-region="way-back"] [data-way-where="here"] { box-shadow: inset 3px 0 0 var(--focus) !important; }
`;

/** Over the shell's sheet: every button is a key, but for one with a look of its own in its style. */
export const KEY_CSS = `
button { background: ${GLASS}; border-width: var(--stroke); border-radius: 0; }
button:disabled { background: ${GLASS}; }
button[data-selected="true"]:where(:not([data-stop])) { background: ${GLASS}; color: var(--on-btn); border-color: var(--focus); outline: 2px solid var(--focus); outline-offset: 0; }
button[data-danger="true"] { background: var(--hot); }
button:where([data-asking]) { background: var(--hot); }
/* The one to press, wherever the shell draws it. Regression (2026-12-26, PLAY SIDEWAYS on a phone held upright): the first rule here took the light ground from under its dark letters. */
button:where([data-lit]) { background: var(--paper); color: var(--on-paper); border-color: var(--paper); }
:is(${[...SHELLS, "button[data-main-key]"].join(", ")}):not(:disabled) { background: var(--paper); color: var(--on-paper); border-color: var(--paper); }
`;
