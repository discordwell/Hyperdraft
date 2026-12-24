// The shell's panels in the game's own hand (credits, the rules, the plan, the deck): the night
// the pages stand on, their buttons (boards.ts), and gold for what is chosen. The shell writes their words in capitals; here only the
// first letter is.

const NIGHT = "7, 13, 34";
const LAMP = "255, 207, 120";
const MOON = "214, 236, 246";

export const PANEL = `:is([data-region^="drawer-"]:not(.lamp-room, [data-spread]), [data-region="wiki"] > [role="dialog"])`;
const WORDS = `${PANEL} :is(h2, h3, legend, button:not(.wiki-row, .kw-link, [data-wiki-body] *, .deck *))`;
/** A sign alone: close, back, and the question mark that opens the rules. */
export const SIGN = `[data-control="drawer-close"], [data-wiki-close], [data-wiki-back], [data-control="rules"]`;
export const PRESS = `${PANEL} button:not(.wiki-row, .kw-link, .deck *, ${SIGN})`;
/** What an explanation asks to be pressed. */
export const TIP_PRESS = ".tip button:not(.kw-link, [data-tip-close], [data-tip-back], [data-card], [data-card] *)";

export const PANEL_CSS = `
${PANEL} { background: linear-gradient(200deg, #12294c, rgb(${NIGHT}) 70%); border-left: none !important; border-radius: 0; box-shadow: 0 0 60px 20px rgba(${NIGHT}, 0.8) !important; }
/* The plan is a page of its own on one flat dark: the panel round it is that dark too. */
${PANEL}:has(iframe) { background: var(--ink); }
${PANEL}:not([data-sheet]) { padding: 16px 22px 0 !important; }
${WORDS} { text-transform: lowercase; letter-spacing: 0.005em; }
${WORDS}::first-letter { text-transform: uppercase; }
${PANEL}:not([data-sheet]) h2 { font-size: 30px !important; }
${PANEL} legend { font-size: 19px !important; color: rgb(${LAMP}); }
${PANEL} fieldset { border-top-color: rgba(${MOON}, 0.16) !important; }
${PRESS} { padding-inline: 25px !important; }
${PANEL} { transition: translate 180ms ease-out, opacity 180ms ease-out; }
@starting-style { ${PANEL} { translate: 48px 0; opacity: 0; } }
${PANEL} :is(${SIGN}) { flex: none; align-self: center !important; width: 40px; height: 40px; min-width: 40px !important; min-height: 40px !important; padding: 0 !important; font-size: 17px; line-height: 1; }
${PANEL} [data-wiki-question] { border-radius: 2px; padding: 0 16px !important; background: linear-gradient(#efe3c8, #fdf7ea 30%); border: 0; box-shadow: inset 0 2px 3px rgba(60, 38, 20, 0.4), 0 1px 0 rgba(${LAMP}, 0.35); color: #221a26; font-family: var(--font-body); }
${PANEL} [data-wiki-question]::placeholder { color: #5b4d49; opacity: 1; }
${PANEL} [data-wiki-question]:focus { outline: 2px solid rgb(${LAMP}); outline-offset: 1px; }
${PANEL} [data-scroll-more] { background: none !important; border-top: 1px solid rgba(${MOON}, 0.16) !important; }
:root:not([data-input="keys"]) ${PANEL}:focus-visible, :root:not([data-input="keys"]) ${PRESS}:focus-visible { outline: none; box-shadow: none; }
${TIP_PRESS} { text-transform: lowercase; padding-inline: 24px; }
${TIP_PRESS}::first-letter { text-transform: uppercase; }
`;
