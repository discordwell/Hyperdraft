// Only Skating in the wiki every game has (packages/shell/src/wiki/frame/): the page is the place's own wall with the light
// down, its shelf the kerb's stone behind an iron edge; what is read or pressed is a strip of paper, what hurts her is red,
// and her four signs stand as they do in a fight. It comes with the wiki and not before it (index.tsx).
//
// By the owner's sheet for the interface (2026-12-24; frame.md): no rounded box, no thin outline, no glow; an explanation
// is a name on a band of ink with its sentence on paper under it; mint is hers and marks nothing as pressed or chosen.

import type { WikiFrame } from "../../../packages/shell/src/game.ts";
import { art } from "./art.tsx";
import { HITS } from "./foe-signs.ts";
import { icons } from "./skin/flat.ts";
import { PALETTE } from "./skin/inks.ts";
import { COSTS } from "./skin/palette.ts";
import { splash } from "./skin/splash.ts";

const BOOK = { leaf: "#1b212c", deep: "#0f131b", raise: "#2b3544", line: "#4a5868", quiet: "#c3ccd4", worn: "#cbbf9f", row: "#232b38" } as const;

const laid = (piece: string, how: string, ground: string): string => ((url) => (url === null ? ground : `url("${url}") ${how}, ${ground}`))(art.picture(`thing/${piece}`));
const PAPER = `background: ${laid("paper", "0 0 / 720px auto", COSTS.sheet)}; background-blend-mode: multiply`;
/** A strip's four edges, none quite straight: a short one, and one as wide as a page. */
const STRIP = "polygon(0 7%, 97.5% 0, 100% 94%, 2% 100%)", WIDE = "polygon(0 3%, .7% 0, 99.5% 1.5%, 100% 97%, 99.2% 100%, .4% 98%)";
/** A picture under a sheet of the page's dark, `dark` hundredths of it. */
const under = (dark: number, piece: string, how: string): string => ((veil) => `linear-gradient(${veil}, ${veil}), ${laid(piece, how, BOOK.leaf)}`)(`color-mix(in srgb, ${BOOK.leaf} ${dark}%, transparent)`);
/** The signs of a turn in which he hits her (foe-signs.ts `HITS`), and the splash their number lies in, as wide as that is. */
const BLOWS = `:has(${[...HITS].map((g) => `[data-glyph="${g}"]`).join(", ")})`;
const SPLASH = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-58 -60 116 120" preserveAspectRatio="none">${splash()}</svg>`)}") 0 0 / 100% 100% no-repeat`;
/** What stands beside the splash of a hit that does more, as over his head (does.tsx): it takes coin, it comes twice if she rides. */
const WITH_IT = { hit_coin: "coin", cue: "ride" } as const;
const mark = (icon: string): string => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-15 -15 30 30"><path fill-rule="evenodd" d="${icons[icon]}"/></svg>`)}") 50% 50% / contain no-repeat`;
const SHADOW = "0 4px 9px rgba(9, 11, 16, .55)";

const CSS = `
.wk {
  --w-leaf: ${BOOK.leaf}; --w-deep: ${BOOK.deep}; --w-raise: ${BOOK.raise}; --w-line: ${BOOK.line}; --w-ink: ${COSTS.bone}; --w-ink-2: ${BOOK.quiet};
  --w-paper: ${COSTS.sheet}; --w-paper-2: ${BOOK.worn}; --w-paper-ink: ${COSTS.ink}; --w-hot: ${COSTS.sheet}; --w-hot-ink: ${COSTS.ink};
  --w-bad: ${COSTS.rim}; --w-badge: ${COSTS.theirs}; --w-badge-ink: ${COSTS.bone}; --w-link: #ffffff; --w-veil: ${PALETTE.night}; --w-veil-o: .8;
  --w-common: ${PALETTE.pearl}; --w-starter: ${PALETTE.pearl}; --w-uncommon: ${PALETTE.brassDeep}; --w-rare: ${PALETTE.brass}; --w-boss: ${COSTS.rim}; --w-special: ${COSTS.gods};
  --w-head-space: .02em; --w-r: 0px; --w-faint: rgba(150, 178, 210, .09);
}
.wk[data-wiki-ground] { background: ${under(84, "wall", "50% 50% / cover no-repeat")} !important; }
/* The shelf: the kerb's stone, and its iron along the edge. */
.wk .wk-rail { --w-ink-2: ${COSTS.bone}; background: ${under(34, "kerb_stone", "0 0 / 864px 104px")}; box-shadow: inset -1px 0 0 ${PALETTE.night}, inset -7px 0 0 ${PALETTE.iron}, inset -8px 0 0 ${PALETTE.ironEdge}, 6px 0 16px rgba(9, 11, 16, .6); }
.wk .wk-tab b { text-shadow: 0 1px 2px ${PALETTE.night}, 0 0 5px ${PALETTE.night}; }
.wk .wk-tab.wk-on b { text-shadow: none; }
/* Paper: the line that is asked, what is found, an explanation, whatever is pressed and lit. */
.wk .wk-ask, .wk .wk-say, .wk .wk-tag { ${PAPER}; border-radius: 0; clip-path: ${WIDE}; }
.wk .wk-ask:focus-within { box-shadow: none; }
.wk .wk-found { ${PAPER}; border-radius: 0; }
/* The foot of an answer lies over its words as they are scrolled: the same paper, not a paler piece. */
.wk[data-form="desk"] .wk-found .wk-shown:not(.wk-alone) .wk-leads { ${PAPER}; }
.wk .wk-tag { clip-path: ${STRIP}; }
.wk .wk-btn::before, .wk .wk-switch button::before, .wk .wk-chip::before, .wk .wk-tab.wk-on::before { border-radius: 0; clip-path: ${STRIP}; }
.wk .wk-btn::before, .wk .wk-switch button[aria-pressed="true"]::before, .wk .wk-chip[aria-pressed="true"]::before, .wk .wk-tab.wk-on::before { ${PAPER}; }
.wk .wk-more .wk-chip:not([aria-pressed="true"])::before { box-shadow: none; background: ${BOOK.row}; }
/* An explanation: its name on ink, its words on paper. */
.wk .wk-peek { ${PAPER}; border-radius: 0; padding: 0 18px 12px; box-shadow: ${SHADOW}, 0 16px 34px rgba(9, 11, 16, .6); }
.wk .wk-peek h4 { margin: 0 -18px 10px; padding: 9px 18px 7px; background: ${COSTS.ink}; color: ${COSTS.bone}; }
/* On paper what is chosen or pressed is ink, and a sign too. */
.wk .wk-found .wk-btn::before { background: ${COSTS.ink}; }
.wk .wk-found .wk-btn { color: ${COSTS.bone}; }
.wk .wk-found .wk-bigsign { color: ${COSTS.ink}; }
/* The multiplier's own yellow is not to be read on paper. */
.wk .wk-found .wk-row:not(.wk-on) [data-glyph="times"] g { color: ${COSTS.ink}; }
.wk .wk-found .wk-row.wk-on { background: ${COSTS.ink}; color: ${COSTS.bone}; }
.wk .wk-row, .wk .wk-row .wk-pic, .wk .wk-relic, .wk .wk-evt, .wk .wk-trow, .wk .wk-then li, .wk .wk-way, .wk .wk-ph, .wk .wk-gang, .wk .wk-gang em, .wk .wk-asks, .wk .wk-sign .wk-gl, .wk .wk-many > b, .wk .wk-hole, .wk .wk-tab-cards .wk-pic, .wk .wk-wrong .wk-pic, .wk .wk-one-event .wk-scenic, .wk .wk-sorter select, .wk .wk-shut { border-radius: 0; }
.wk .wk-gang em, .wk .wk-asks { clip-path: ${STRIP}; padding-inline: 12px; }
.wk .wk-ph { background: ${BOOK.deep}; }
/* What a foe does in a turn, as it stands over him (does.tsx): a hit is the red splash with its number in it and what comes with it beside that, the rest bone on ink. */
.wk .wk-sg { border-radius: 0; background: ${BOOK.deep}; color: ${COSTS.bone}; clip-path: ${STRIP}; padding-inline: 9px; }
.wk .wk-sg:is(${BLOWS}, :has([data-glyph="spares"])) { background: none; clip-path: none; padding: 0; color: inherit; }
.wk .wk-sg:is(${BLOWS}) b { display: inline-flex; align-items: center; justify-content: center; box-sizing: border-box; min-width: 44px; height: 35px; padding: 0 13px; color: ${COSTS.bone}; text-shadow: 0 2px 0 ${COSTS.under}; background: ${SPLASH}; }
.wk .wk-sg:has(b) :is(${[...HITS].map((g) => `[data-glyph="${g}"]`).join(", ")}) { display: none; }
${Object.entries(WITH_IT).map(([glyph, icon]) => `.wk .wk-sg:has(b):has([data-glyph="${glyph}"])::after { content: ""; width: 24px; height: 24px; background: currentColor; mask: ${mark(icon)}; }`).join("\n")}
.wk .wk-sg [data-glyph="spares"] { width: 35px; height: 35px; }
.wk .wk-tn b, .wk .wk-ph > em { border-radius: 0; clip-path: ${STRIP}; font: 400 21px/1 var(--w-head); }
.wk .wk-ph > em { font-size: 29px; }
.wk .wk-tc.wk-nowt { background: none; }
.wk .wk-tray { background: ${laid("kerb_stone", "0 0 / 1200px 100%", BOOK.raise)}; }
/* No page of this game writes a card's kind on it (test/looked.test.tsx). */
.wk .card-kind { display: none; }
[data-form="phone"].wk-root .wk-tab .wk-pic, [data-form="phone"].wk-root .wk-tab .wk-gl { scale: .86; }
[data-form="phone"].wk-root .wk-peek { padding: 0 14px 10px; }
[data-form="phone"].wk-root .wk-peek h4 { margin: 0 -14px 8px; padding: 8px 14px 6px; }
[data-form="phone"].wk-root .wk-tc .wk-sg:not(${BLOWS}) { padding: 0 5px; }
[data-form="phone"].wk-root .wk-tc .wk-sg:is(${BLOWS}) b { min-width: 34px; height: 29px; padding: 0 8px; }
[data-form="phone"].wk-root .wk-tc .wk-sg [data-glyph="spares"] { width: 29px; height: 29px; }
`;

/** What says its own name on the page: her health and her piles, the way on, the line and what lands it. */
const BARE = ["t:health", "t:draw-pile", "t:discard-pile", "t:land", "t:ride", "t:line", "t:bar"];

export const DRESS: WikiFrame = { css: CSS, bare: BARE };
