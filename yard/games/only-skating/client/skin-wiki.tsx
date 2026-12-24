// Only Skating in the wiki every game has (packages/shell/src/wiki/frame/): the page is the night over the road, what is
// read or pressed is a strip of paper, what hurts her is red, and her four signs stand as they do in a fight. It comes
// with the wiki and not before it (index.tsx).
//
// By the owner's sheet for the interface (2026-12-24; frame.md): no rounded box, no thin outline, no glow; an explanation
// is a name on a band of ink with its sentence on paper under it; mint is hers and marks nothing as pressed or chosen.

import type { WikiFrame } from "../../../packages/shell/src/game.ts";
import { art } from "./art.tsx";
import { PALETTE } from "./skin/inks.ts";
import { COSTS } from "./skin/palette.ts";

const BOOK = { leaf: "#1b212c", deep: "#0f131b", raise: "#2b3544", line: "#4a5868", quiet: "#c3ccd4", worn: "#cbbf9f", row: "#232b38" } as const;

const laid = (piece: string, how: string, ground: string): string => ((url) => (url === null ? ground : `url("${url}") ${how}, ${ground}`))(art.picture(`thing/${piece}`));
const PAPER = `background: ${laid("paper", "0 0 / 720px auto", COSTS.sheet)}; background-blend-mode: multiply`;
/** A strip's four edges, none quite straight: a short one, and one as wide as a page. */
const STRIP = "polygon(0 7%, 97.5% 0, 100% 94%, 2% 100%)", WIDE = "polygon(0 3%, .7% 0, 99.5% 1.5%, 100% 97%, 99.2% 100%, .4% 98%)";
const SHADOW = "0 4px 9px rgba(9, 11, 16, .55)";

const CSS = `
.wk {
  --w-leaf: ${BOOK.leaf}; --w-deep: ${BOOK.deep}; --w-raise: ${BOOK.raise}; --w-line: ${BOOK.line}; --w-ink: ${COSTS.bone}; --w-ink-2: ${BOOK.quiet};
  --w-paper: ${COSTS.sheet}; --w-paper-2: ${BOOK.worn}; --w-paper-ink: ${COSTS.ink}; --w-hot: ${COSTS.sheet}; --w-hot-ink: ${COSTS.ink};
  --w-bad: ${COSTS.rim}; --w-badge: ${COSTS.theirs}; --w-badge-ink: ${COSTS.bone}; --w-link: #ffffff; --w-veil: ${PALETTE.night}; --w-veil-o: .8;
  --w-common: ${PALETTE.pearl}; --w-starter: ${PALETTE.pearl}; --w-uncommon: ${PALETTE.brassDeep}; --w-rare: ${PALETTE.brass}; --w-boss: ${COSTS.rim}; --w-special: ${COSTS.gods};
  --w-head-space: .02em; --w-r: 0px; --w-faint: rgba(150, 178, 210, .09);
}
/* Paper: the line that is asked, what is found, an explanation, whatever is pressed and lit. */
.wk .wk-ask, .wk .wk-say, .wk .wk-tag { ${PAPER}; border-radius: 0; clip-path: ${WIDE}; }
.wk .wk-ask:focus-within { box-shadow: none; }
.wk .wk-found { ${PAPER}; border-radius: 0; }
.wk .wk-tag { clip-path: ${STRIP}; }
.wk .wk-btn::before, .wk .wk-switch button::before, .wk .wk-chip::before, .wk .wk-tab.wk-on::before { border-radius: 0; clip-path: ${STRIP}; }
.wk .wk-btn::before, .wk .wk-switch button[aria-pressed="true"]::before, .wk .wk-chip[aria-pressed="true"]::before, .wk .wk-tab.wk-on::before { ${PAPER}; }
.wk .wk-more .wk-chip:not([aria-pressed="true"])::before { box-shadow: none; background: ${BOOK.row}; }
/* An explanation: its name on ink, its words on paper. */
.wk .wk-peek { ${PAPER}; border-radius: 0; padding: 0 18px 12px; box-shadow: ${SHADOW}, 0 16px 34px rgba(9, 11, 16, .6); }
.wk .wk-peek h4 { margin: 0 -18px 10px; padding: 9px 18px 7px; background: ${COSTS.ink}; color: ${COSTS.bone}; }
/* On paper what is chosen is ink. */
.wk .wk-found .wk-row.wk-on { background: ${COSTS.ink}; color: ${COSTS.bone}; }
.wk .wk-row, .wk .wk-row .wk-pic, .wk .wk-relic, .wk .wk-evt, .wk .wk-trow, .wk .wk-then li, .wk .wk-way, .wk .wk-ph, .wk .wk-gang, .wk .wk-gang em, .wk .wk-asks, .wk .wk-sign .wk-gl, .wk .wk-many > b, .wk .wk-hole, .wk .wk-tab-cards .wk-pic, .wk .wk-wrong .wk-pic, .wk .wk-one-event .wk-scenic, .wk .wk-sorter select, .wk .wk-shut { border-radius: 0; }
.wk .wk-gang em, .wk .wk-asks { clip-path: ${STRIP}; padding-inline: 12px; }
.wk .wk-ph { background: ${BOOK.deep}; }
/* What a foe does in a turn: a hit is her health, and red. */
.wk .wk-sg { border-radius: 0; background: ${BOOK.deep}; clip-path: ${STRIP}; padding-inline: 9px; }
.wk .wk-sg-hurts { background: ${COSTS.theirs}; color: ${COSTS.bone}; }
.wk .wk-tn b, .wk .wk-ph > em { border-radius: 0; clip-path: ${STRIP}; font: 400 21px/1 var(--w-head); }
.wk .wk-ph > em { font-size: 29px; }
.wk .wk-tc.wk-nowt { background: none; }
.wk .wk-tray { background: ${laid("kerb_stone", "0 0 / 1200px 100%", BOOK.raise)}; }
[data-form="phone"].wk-root .wk-peek { padding: 0 14px 10px; }
[data-form="phone"].wk-root .wk-peek h4 { margin: 0 -14px 8px; padding: 8px 14px 6px; }
[data-form="phone"].wk-root .wk-tc .wk-sg { padding: 0 5px; }
`;

export const DRESS: WikiFrame = { css: CSS };
