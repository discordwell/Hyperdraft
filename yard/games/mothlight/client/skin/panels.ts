// The shell's panels in the game's own hand (settings, credits, the rules, the plan, the deck), and the first fight's
// guide: the night the pages stand on, round buttons, and gold for what is chosen. The shell writes their words in
// capitals; here only the first letter is.

const NIGHT = "7, 13, 34";
const LAMP = "255, 207, 120";
const MOON = "214, 236, 246";

const PANEL = `:is([data-region^="drawer-"], [data-region="wiki"] > [role="dialog"])`;
const WORDS = `${PANEL} :is(h2, h3, legend, button:not(.wiki-row, .kw-link, [data-wiki-body] *, .deck *))`;
const PRESS = `${PANEL} button:not(.wiki-row, .kw-link, .deck *)`;

export const PANEL_CSS = `
${PANEL} { background: linear-gradient(200deg, #12294c, rgb(${NIGHT}) 70%); border-left: none !important; border-radius: 0; box-shadow: 0 0 60px 20px rgba(${NIGHT}, 0.8) !important; }
/* The plan is a page of its own on one flat dark: the panel round it is that dark too. */
${PANEL}:has(iframe) { background: var(--ink); }
${PANEL}:not([data-sheet]) { padding: 16px 22px 0 !important; }
[data-region="drawer-settings"]:not([data-sheet]) { width: 472px !important; }
${WORDS} { text-transform: lowercase; letter-spacing: 0.005em; }
${WORDS}::first-letter { text-transform: uppercase; }
${PANEL}:not([data-sheet]) h2 { font-size: 30px !important; }
${PANEL} legend { font-size: 19px !important; color: rgb(${LAMP}); }
${PANEL} fieldset { border-top-color: rgba(${MOON}, 0.16) !important; }
${PRESS} { border-radius: 999px; padding-inline: 16px !important; background: rgba(${NIGHT}, 0.5); border: 1px solid rgba(${MOON}, 0.3); color: rgb(${MOON}); transition: color 140ms, background 140ms, border-color 140ms; }
${PRESS}:hover { border-color: rgb(${LAMP}); color: rgb(${LAMP}); }
${PANEL} { transition: translate 180ms ease-out, opacity 180ms ease-out; }
@starting-style { ${PANEL} { translate: 48px 0; opacity: 0; } }
${PRESS}[data-selected="true"] { background: rgb(${LAMP}); border-color: rgb(${LAMP}); color: #1a1c33; outline: none; }
${PANEL} :is([data-control="drawer-close"], [data-wiki-close], [data-wiki-back]) { width: 40px; height: 40px; min-width: 40px !important; min-height: 40px !important; padding: 0 !important; font-size: 17px; line-height: 1; }
${PANEL} [data-wiki-question] { border-radius: 999px; padding: 0 16px !important; background: rgba(${NIGHT}, 0.6); border: 1px solid rgba(${MOON}, 0.3); color: rgb(${MOON}); font-family: var(--font-body); }
${PANEL} [data-wiki-question]::placeholder { color: rgba(${MOON}, 0.6); }
${PANEL} [data-wiki-question]:focus { outline: none; border-color: rgb(${LAMP}); }
${PANEL} [data-scroll-more] { background: none !important; border-top: 1px solid rgba(${MOON}, 0.16) !important; }
:root:not([data-input="keys"]) ${PANEL}:focus-visible, :root:not([data-input="keys"]) ${PRESS}:focus-visible { outline: none; box-shadow: none; }
[data-region="guide"] { background: rgba(${NIGHT}, 0.92); color: #f4ecd2; border: 1.5px solid rgb(${LAMP}) !important; border-radius: 14px !important; box-shadow: 0 0 26px rgba(${LAMP}, 0.28) !important; padding: 9px 12px 9px 16px !important; max-width: 340px !important; animation: guide-comes 260ms ease-out; }
[data-form="desk"] [data-region="guide"] > span { font-size: 19px !important; }
/* What it says of the energy stays between the energy and a hand of five, turn after turn. */
[data-form="desk"] [data-guide-step="save"] { max-width: 262px !important; text-wrap: balance; }
/* On a phone its words stand over its Skip, narrow enough for the water between Pip and the first of two foes. */
[data-form="phone"] [data-region="guide"] { flex-direction: column; gap: 5px !important; width: 134px; padding: 9px 9px 8px !important; text-align: center; text-wrap: balance; }
[data-form="phone"] [data-guide-skip] { position: relative; min-height: 34px !important; }
[data-form="phone"] [data-guide-skip]::after { content: ""; position: absolute; inset: -5px -14px; }
[data-guide-skip] { text-transform: lowercase; border-radius: 999px; padding: 0 13px !important; font-size: 16px; background: transparent; border: 1px solid rgba(${MOON}, 0.3); color: rgb(${MOON}); }
[data-guide-skip]::first-letter { text-transform: uppercase; }
[data-guide-skip]:hover { border-color: rgb(${LAMP}); color: rgb(${LAMP}); }
.tip button:not(.kw-link, [data-tip-close], [data-card], [data-card] *) { text-transform: lowercase; border-radius: 999px; padding-inline: 14px; }
.tip button:not(.kw-link, [data-tip-close], [data-card], [data-card] *)::first-letter { text-transform: uppercase; }
[data-guide-ring] { border: 2px solid rgb(${LAMP}) !important; border-radius: 12px !important; box-shadow: 0 0 18px rgba(${LAMP}, 0.45), inset 0 0 10px rgba(${LAMP}, 0.25); animation: guide-comes 260ms ease-out, guide-calls 1.8s ease-in-out 260ms infinite; }
/* A card under the hand rises out of the ring round its place. */
:has([data-hand-card]:hover) > [data-guide-ring]:has(+ [data-guide-step="play"]) { visibility: hidden; }
@keyframes guide-comes { from { opacity: 0; } }
@keyframes guide-calls { 50% { opacity: 0.55; } }
`;
