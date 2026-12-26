// The settings in the new look: the black she lies in comes over the right of the page, without an edge; letters of bone, thin lines, and what is chosen filled (asked for so, 2026-12-23).
import { INKS } from '../client/ink/inks.ts';
import { inked } from './dress.ts';

const D = '[data-look="new"] [data-region^="drawer-"]:not([data-spread])';
/** The page of a run he kept: the same black over all of the page, and the buttons over it as those of an ending are (asked for so, 2026-12-24). */
const K = '[data-look="new"] [data-region="drawer-kept"]';
export const LOOK_DRAWER_CSS = `
${K} { background: #0d0310; box-shadow: 0 0 0 60px #0d0310; } ${K} > div { --focus: #ffd98a; background: #0d0310 !important; border-color: transparent !important; color: #fbefe3 !important; }
${K} h2 { font-family: var(--font-display); font-weight: 700; letter-spacing: normal; text-transform: none; } ${K} header button, ${K} header button span > span { text-transform: lowercase; } ${K} header button::first-letter, ${K} header button span > span::first-letter { text-transform: uppercase; } ${K} header button { background: none; color: #fbefe3; border: 1.5px solid #6d5560; box-shadow: none; font-family: var(--font-display); font-weight: 700; letter-spacing: normal; } ${K} header button:is(:hover, :focus-visible) { border-color: #fbefe3; background: #2a1328; } ${K} header button[data-asking] { border-color: #f2907f; color: #f2907f; }
${K} header [data-past-run] { border-color: transparent; } ${K} header [data-past-run="lost"] { color: #cdb3b4; } ${K} header [data-past-run="won"] { color: #ffd98a; } ${K} [data-scroll-more] { background: linear-gradient(transparent, #0d0310 60%) !important; border-top: none !important; color: #f6e9dd; }
${D} { --game-ink: #f6e9dd; --game-ash: #45283f; --game-linen: #45283f; --game-faded: #cdb3b4; --line: #45283f; --focus: #f0a096; background: #0d0310 !important; border-left: none !important; box-shadow: -34px 0 34px #0d0310 !important; color: #f6e9dd !important; scrollbar-color: #5b3a54 transparent; }
${D} button { border-color: #6d5560; } ${D} button:hover { background: #2a1328; border-color: #cdb3b4; } ${D} button[aria-checked="true"] { background: #6f1d3b; border-color: #a2505a; color: #fbefe3; }
${D} input[type="range"] { accent-color: ${inked ? INKS.blue : '#b4606a'} !important; } ${D} [data-scroll-more] { background: linear-gradient(transparent, #0d0310 60%) !important; border-top: none !important; color: #f6e9dd; }
`;
