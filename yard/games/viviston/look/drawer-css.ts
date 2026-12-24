// The settings in the new look: the black she lies in comes over the right of the page, without an edge; letters of bone, thin lines, and what is chosen filled (asked for so, 2026-12-23).
const D = '[data-look="new"] [data-region^="drawer-"]:not([data-spread])';
export const LOOK_DRAWER_CSS = `
${D} { --game-ink: #f6e9dd; --game-ash: #45283f; --game-linen: #45283f; --game-faded: #cdb3b4; --line: #45283f; --focus: #f0a096; background: #0d0310 !important; border-left: none !important; box-shadow: -34px 0 34px #0d0310 !important; color: #f6e9dd !important; scrollbar-color: #5b3a54 transparent; }
${D} button { border-color: #6d5560; } ${D} button:hover { background: #2a1328; border-color: #cdb3b4; } ${D} button[aria-checked="true"] { background: #6f1d3b; border-color: #a2505a; color: #fbefe3; }
${D} input[type="range"] { accent-color: #b4606a !important; } ${D} [data-scroll-more] { background: linear-gradient(transparent, #0d0310 60%) !important; border-top: none !important; color: #f6e9dd; }
`;
