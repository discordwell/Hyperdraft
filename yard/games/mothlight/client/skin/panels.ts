// The shell's panels in the game's own hand (credits, the deck): the night
// the pages stand on, their buttons (boards.ts), and gold for what is chosen. The shell writes their words in capitals; here only the
// first letter is.

const NIGHT = "7, 13, 34";
const LAMP = "255, 207, 120";
const MOON = "214, 236, 246";

export const PANEL = `[data-region^="drawer-"]:not(.lamp-room, [data-spread])`;
const WORDS = `${PANEL} :is(h2, h3, legend, button:not(.kw-link, .deck *))`;
/** A sign alone: close, and the question mark that opens the wiki. */
export const SIGN = `[data-control="drawer-close"], [data-control="rules"]`;
export const PRESS = `${PANEL} button:not(.kw-link, .deck *, ${SIGN})`;
/** The page of a run that was kept (the shell's kept/Kept.tsx) lies over the whole window and has measures of its own. */
export const KEPT = `[data-region="drawer-kept"]`;
export const KEPT_PRESS = `${KEPT} button[data-control^="kept-"]`;
/** What an explanation asks to be pressed. */
export const TIP_PRESS = ".tip button:not(.kw-link, [data-tip-close], [data-tip-back], [data-way], [data-card], [data-card] *)";

export const PANEL_CSS = `
${PANEL} { background: linear-gradient(200deg, #12294c, rgb(${NIGHT}) 70%); border-left: none !important; border-radius: 0; box-shadow: 0 0 60px 20px rgba(${NIGHT}, 0.8) !important; }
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
${PANEL} [data-scroll-more] { background: none !important; border-top: 1px solid rgba(${MOON}, 0.16) !important; }
:root:not([data-input="keys"]) ${PANEL}:focus-visible, :root:not([data-input="keys"]) ${PRESS}:focus-visible { outline: none; box-shadow: none; }
${KEPT} > .ink { background: linear-gradient(200deg, #12294c, rgb(${NIGHT}) 70%) !important; border: 0 !important; box-shadow: 0 0 60px 20px rgba(${NIGHT}, 0.8); }
${KEPT_PRESS}, ${KEPT_PRESS} > span > span { text-transform: lowercase; letter-spacing: 0.005em; }
${KEPT_PRESS}::first-letter, ${KEPT_PRESS} > span > span::first-letter { text-transform: uppercase; }
${KEPT_PRESS} { padding-inline: 24px !important; }
${KEPT} [data-control^="why-lost"] { text-transform: none; }
${KEPT_PRESS}[role="tab"]:not([data-selected]) { border: 0 !important; background: var(--board) !important; color: #f3f0e4 !important; }
[data-form="phone"] ${KEPT_PRESS} { padding-inline: 14px !important; }
${KEPT} [data-control="drawer-close"] { width: 44px; height: 44px; min-width: 44px; padding: 0 !important; }
${TIP_PRESS} { text-transform: lowercase; padding-inline: 24px; }
${TIP_PRESS}::first-letter { text-transform: uppercase; }
`;
