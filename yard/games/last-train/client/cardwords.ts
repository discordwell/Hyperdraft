// How a ticket looks (ticket.tsx draws it), in the skin's stylesheet, so that it stands so wherever the shell draws a card:
// the grounds of its two parts, its name on the painting, its words, what an upgrade changes, and one she can't pay for.

import { asText } from "../../../packages/shell/src/theme/text.ts";
import { CUT_WIDE, FAMILY, WORDS_HEAVY, WORDS_WIDE } from "./letters.ts";

const DEEP = "var(--game-ink-plum-deep)";
/** How far a ticket she can't pay for sinks in the hand's rack, in px (the others stand up over its edge: layout.tsx `RACK`). */
export const SINKS = 15;
/** What the plate PLAY's signs stand on in a desk's hand has over and under them, px. */
export const PLATE = { over: 5, under: 6 } as const;

/** The disc a price stands in, in the hand: it can be paid now, it can't, and before the turn is hers. */
export const PRICE = {
  can: { disc: "var(--game-ink-lemon)", figure: "var(--game-ink-plum)", ring: "var(--game-ink-lemon)" },
  no: { disc: DEEP, figure: "var(--game-ink-steel)", ring: "color-mix(in srgb, var(--game-ink-steel) 40%, var(--game-ink-slate))" },
  rest: { disc: DEEP, figure: "var(--game-ink-bone)", ring: "var(--game-ink-bone-dim)" },
} as const;
const inks = (of: keyof typeof PRICE): string => `--disc: ${PRICE[of].disc}; --figure: ${PRICE[of].figure}; --ring: ${PRICE[of].ring};`;

export const CARD_CSS = `
.card:has(> [data-ticket]) { outline: none; }
[data-ticket] { --ground: var(--game-ink-plum); --stub: var(--stock); --ink: ${DEEP}; text-align: left; font-weight: ${WORDS_HEAVY.plain}; }
[data-ticket] .card-window { display: block; background: var(--ground); }
/* It lies over the whole head of the painting and says nothing, so the pointer goes through it to the mark of the card's rarity. */
[data-ticket] [data-head] { z-index: 1; box-sizing: border-box; color: var(--on-card); pointer-events: none; }
[data-card-name] { font-stretch: ${CUT_WIDE.name}; }
/* The name lies on the painting in the game's cut letters, plum round and under them. */
[data-ticket] [data-card-name] { -webkit-text-stroke: .27em ${DEEP}; paint-order: stroke fill; stroke-linejoin: round; filter: drop-shadow(0 .1em 0 ${DEEP}); letter-spacing: .01em; text-transform: uppercase; }
[data-ticket] [data-lay-price] { background: ${DEEP}; color: var(--on-card); box-shadow: inset 0 0 0 .11em ${DEEP}, inset 0 0 0 .22em var(--on-card); }
[data-ticket] .card-cost { position: relative; background: ${DEEP}; color: var(--on-card); border: none; box-shadow: inset 0 0 0 .11em ${DEEP}, inset 0 0 0 .22em var(--on-card); }
/* In the hand a price tells what can be done: a lemon disc where it can be paid now, a dim ring where it can't. At rest, before the turn is hers, each is a ring of dim bone. */
:is([data-ticket], [data-region="sheet"]) [data-price], [data-drag-ghost] .card-cost { background: var(--disc); color: var(--figure); box-shadow: inset 0 0 0 .11em ${DEEP}, inset 0 0 0 .21em var(--ring); transition: background-color 180ms ease-out, color 180ms ease-out; }
[data-price="can"], [data-drag-ghost] .card-cost { ${inks("can")} }
[data-price="no"] { ${inks("no")} }
[data-price="rest"] { ${inks("rest")} }
[data-ticket] .card-text { line-height: 1.17; font-stretch: ${WORDS_WIDE.ticket}; }
[data-ticket] [data-side] { box-sizing: border-box; padding: .42em var(--side) .48em; text-wrap: pretty; background: var(--ground); color: var(--on-card); }
[data-ticket] [data-side="0"] { border-top: 2.5px solid ${DEEP}; }
/* What the card does by being in the deck lies above both parts on the dark of their edges, with no name to it: nothing there is played. */
[data-ticket] [data-side="above"] { background: ${DEEP}; color: var(--game-ink-bone); padding-block: .44em .4em; }
[data-ticket] :is([data-side="1"], [data-side="one"]) { background: var(--stub); color: ${DEEP}; padding-block: .56em; font-weight: 500; }
[data-ticket="one"] [data-side="one"] { border-top: 2.5px solid ${DEEP}; }
/* Signs for the sentences. In a desk's hand PLAY's stand on a plate over the painting's corner, its foot on the tear, and the carriage's have their wheels under them. */
[data-ticket][data-quiet] [data-side] { padding: 5px calc(3px + var(--covered, 0px)) 6px 3px; }
[data-ticket][data-quiet] [data-side="1"] { padding-block: 5px 6px; }
[data-ticket="two"][data-plate] [data-side="0"] { left: 0; bottom: 100%; border-top: none; border-radius: 0 9px 0 0; padding-block: ${PLATE.over}px ${PLATE.under}px; padding-right: 11px; }
[data-ticket="two"][data-plate] [data-side="1"] { padding-block: 5px 11px; }
[data-ticket] [data-card-marks] { justify-content: center; }
[data-ticket][data-plate] [data-card-marks] { justify-content: flex-start; }
[data-ticket] [data-fold] { fill: var(--game-ink-bone); stroke: ${DEEP}; }
[data-ticket]:is([data-no], [data-rest]) [data-fold] { fill: color-mix(in srgb, var(--game-ink-bone) 60%, var(--game-ink-slate-deep)); }
[data-form="phone"] [data-ticket] [data-side="0"] { border-top-width: 1.5px; }
/* Pointed at while it can be played, or taken up: lemon round it. */
[data-ticket] [data-glow] { opacity: 0; transition: opacity 90ms ease-out; }
[data-ticket][data-lit] [data-glow] { opacity: 1; }
@media (hover: hover) { [data-form="desk"] [data-hand-card]:not([data-cant]):hover [data-ticket] [data-glow] { opacity: 1; } }
/* What she can't pay for, and the whole hand before the turn is hers: the paper goes into the shade, its letters keep their light, for she plans with them. */
[data-ticket]:is([data-no], [data-rest]) { --ground: color-mix(in srgb, var(--game-ink-plum) 62%, var(--game-ink-plum-deep)); --stub: color-mix(in srgb, var(--stock) 60%, var(--game-ink-slate-deep)); }
[data-shade] { position: absolute; inset: 0; background: var(--game-ink-slate-deep); opacity: 0; }
[data-ticket]:is([data-no], [data-rest]) [data-shade] { opacity: .6; }
[data-ticket]:is([data-no], [data-rest]) [data-rim] { opacity: .7; }
/* Into the shade and out of it as a price turns, not at once. */
[data-zone="hand"] [data-ticket] :is([data-shade], [data-rim]) { transition: opacity 180ms ease-out; }
[data-zone="hand"] [data-ticket] :is([data-side], [data-foot]) { transition: background-color 180ms ease-out; }
/* The hand is a rack: the tickets she can pay for stand up in it, the others sink. */
[data-form="desk"] [data-hand-card] { transition: translate 180ms ease-out; }
[data-form="desk"] [data-zone="hand"]:not([style*="overflow-x"]) > :is([data-cant], [data-hand-card]:has([data-rest])) { translate: 0 ${SINKS}px; }
/* How many of it a stack holds: bone, over the foot of its painting, where it hides no word. */
[data-ticket] [data-many] { height: 32px; padding: 0 11px 0 9px; font-size: 28px; color: var(--game-ink-plum); }
[data-ticket] [data-many]::before { background: var(--game-ink-bone); border: 3px solid ${DEEP}; }
[data-form="phone"] [data-ticket] [data-many] { height: 20px; padding: 0 7px 0 6px; font-size: 17px; }
[data-form="phone"] [data-ticket] [data-many]::before { border-width: 2px; border-radius: 3px; }
/* What the card held over a foe leaves it. */
[data-aimed] [data-after-of] { color: var(--game-ink-lemon); }
/* A card's words outside a ticket (a phone's sheet): one part under the other. */
[data-side="0"] + [data-side="1"], [data-side="above"] + [data-side="0"] { margin-top: .3em; padding-top: .3em; }
/* On a phone's sheet, as low as it can be over what a card is held to strike, the two run on. */
[data-sheet-line] [data-side] { display: inline; }
[data-ticket] [data-tab-name] { font-stretch: ${CUT_WIDE.least}; text-transform: uppercase; }
[data-ticket] [data-side="0"] + [data-side="1"] { margin-top: 0; padding-top: .56em; }
[data-ticket] [data-side="above"] + [data-side="0"] { margin-top: 0; padding-top: .42em; }
[data-side-name] { font-family: ${FAMILY.cut}; font-style: italic; font-weight: 800; font-stretch: ${CUT_WIDE.most}; text-transform: uppercase; letter-spacing: .02em; word-spacing: .08em; margin-right: .3em; }
/* A number the page counts keeps its figures one width: what stands beside it stays where it is. */
/* The line a question is typed on is the game's too: its letters, on bone. */
[data-wiki-question] { font-family: var(--font-body); background: var(--game-ink-bone); color: ${DEEP}; border: 2px solid ${DEEP}; border-radius: 5px; }
[data-wiki-question]::placeholder { color: color-mix(in srgb, ${DEEP} 72%, var(--game-ink-bone)); opacity: 1; }
/* PLAN A RUN, wide enough for it: its small print and its tables at the size of its sentences. */
@media (min-width: 1400px) {
  :root .pl :is(.pl-gh, .pl-n, .pl-bar-head, .pl-ends small, .pl-step, .pl-chance p, .pl-figs, .pl-only, .pl-crowd b, .pl-met thead th, .pl-src thead th, .pl-gr[data-of] .pl-rh) { font-size: ${asText(15.5)}; }
  :root .pl :is(.pl-grid, .pl-rh, .pl-crew, .pl-sum, .pl-paid, .pl-name small, .pl-met th, .pl-tip, .pl-how) { font-size: ${asText(16)}; }
  :root .pl :is(.pl-press, .pl-type) { font-size: ${asText(16)} !important; }
}
/* No word of a note stands alone on its last line. */
.small { text-wrap: pretty; }
[data-value-of], [data-region="run-bar"] { font-variant-numeric: tabular-nums; }
/* The game's own words: heavier, and underlined under the pointer, for they say what they mean. */
:root .kw { font-weight: ${WORDS_HEAVY.own}; }
:root [data-side-name] .kw { font-weight: inherit; }
:root .kw:not(.kw-link, .kw-in) { border-bottom: none; }
@media (hover: hover) { :root .kw:not(.kw-link, .kw-in, .kw-chip):hover { text-decoration: underline; text-decoration-thickness: .09em; text-underline-offset: .16em; } }
/* What an upgrade changes in the words is heavier, and lemon on the dark part, with no ground of its own: the letters stand too close for one. */
.card-text .card-new { font-weight: ${WORDS_HEAVY.fresh}; color: var(--game-ink-lemon); background: none; box-shadow: none; }
[data-ticket] :is([data-side="1"], [data-side="one"]) .card-new { color: inherit; text-decoration: underline; text-decoration-thickness: .12em; text-underline-offset: .12em; }
/* In its place (the shed): what it was washed out, an arrow, and what it is now, a number in the cut letters: lemon on the dark part, on a patch of lemon on the stub. */
.card-text .card-was { color: var(--game-ink-wash); opacity: .72; }
.card-text .card-to { color: var(--game-ink-lemon); font-size: .8em; margin: 0 .16em; vertical-align: .06em; }
.card-text [data-change="number"] .card-new { font-family: ${FAMILY.cut}; font-weight: 800; font-size: 1.36em; line-height: .8; }
[data-ticket] :is([data-side="1"], [data-side="one"]) :is(.card-was, .card-to) { color: ${DEEP}; opacity: .62; }
[data-ticket] :is([data-side="1"], [data-side="one"]) [data-change] .card-new { background: var(--game-ink-lemon); text-decoration: none; border-radius: .16em; padding: 0 .16em; margin: 0 -.05em; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
.card-was.card-cost { opacity: .6; }
[data-change="cost"] .card-to { color: var(--game-ink-lemon); font-size: 12px; margin: 0; }
`;
