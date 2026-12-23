// How a ticket looks (ticket.tsx draws it), in the skin's stylesheet, so that it stands so wherever the shell draws a card:
// the grounds of its two parts, its name on the painting, its words, what an upgrade changes, and one she can't pay for.

import { CUT_WIDE, FAMILY, WORDS_HEAVY, WORDS_WIDE } from "./letters.ts";

const DEEP = "var(--game-ink-plum-deep)";
/** How far a ticket she can't pay for sinks in the hand's rack, in px (the others stand up over its edge: layout.tsx `RACK`). */
export const SINKS = 15;

export const CARD_CSS = `
.card:has(> [data-ticket]) { outline: none; }
[data-ticket] { --ground: var(--game-ink-plum); --stub: var(--stock); --ink: ${DEEP}; text-align: left; font-weight: ${WORDS_HEAVY.plain}; }
[data-ticket] .card-window { display: block; background: var(--ground); }
[data-ticket] [data-head] { z-index: 1; box-sizing: border-box; color: var(--on-card); }
[data-card-name] { font-stretch: ${CUT_WIDE.name}; }
/* The name lies on the painting in the game's cut letters, plum round and under them. */
[data-ticket] [data-card-name] { -webkit-text-stroke: .27em ${DEEP}; paint-order: stroke fill; stroke-linejoin: round; filter: drop-shadow(0 .1em 0 ${DEEP}); letter-spacing: .01em; text-transform: uppercase; }
[data-ticket] .card-cost { position: relative; background: ${DEEP}; color: var(--on-card); border: none; box-shadow: inset 0 0 0 .11em ${DEEP}, inset 0 0 0 .22em var(--on-card); }
[data-ticket] [data-cant-play] { position: absolute; left: -7%; right: -7%; top: 50%; height: 3px; margin-top: -1.5px; border-radius: 2px; background: var(--on-card); box-shadow: 0 0 0 1.5px ${DEEP}; rotate: -45deg; }
[data-ticket] .card-text { line-height: 1.17; font-stretch: ${WORDS_WIDE.ticket}; }
[data-ticket] [data-side] { box-sizing: border-box; padding: .42em var(--side) .48em; text-wrap: pretty; background: var(--ground); color: var(--on-card); }
[data-ticket] [data-side="0"] { border-top: 2.5px solid ${DEEP}; }
[data-ticket] :is([data-side="1"], [data-side="one"]) { background: var(--stub); color: ${DEEP}; padding-block: .56em; font-weight: 500; }
[data-ticket="one"] [data-side="one"] { border-top: 2.5px solid ${DEEP}; }
[data-ticket][data-narrow] [data-side] { padding: 5px 3px 6px; }
[data-ticket][data-narrow] [data-side="1"] { padding-block: 6px 5px; }
[data-form="phone"] [data-ticket] [data-side="0"] { border-top-width: 1.5px; }
/* At rest: what a half does outright first, as large signs; its words in a row beside them, or round them. */
[data-look] { display: flow-root; }
[data-look] [data-lead] { display: inline-flex; align-items: center; gap: .38em; }
[data-look="round"] [data-lead] { float: left; height: 2.2em; margin: .02em .5em 0 0; }
[data-look="row"] { display: flex; align-items: center; gap: .55em; min-height: 2.2em; }
[data-look="row"] [data-lead] { flex: none; }
[data-look] [data-rest] { display: block; min-width: 0; }
[data-look="round"] [data-rest] { display: inline; }
[data-outright] { display: inline-flex; align-items: center; gap: .34em; font-size: 1.95em; line-height: 1; }
[data-outright] [data-sign] { display: inline-flex; align-items: center; gap: .08em; white-space: nowrap; }
[data-outright] small { font-size: .62em; align-self: center; margin-right: .06em; }
[data-ticket] [data-couple-cost] { width: 1.55em; height: 1.55em; font-size: 1em; flex: none; }
/* A half that is a sign and nothing more takes no room from the painting: it stands on a tab of its ground, at the painting's foot. */
[data-ticket] [data-side="0"][data-pure] { position: absolute; left: 0; bottom: 100%; border-top: none; padding: .3em .7em .22em var(--side); border-radius: 0 .55em 0 0; min-height: 0; }
[data-ticket] [data-side="1"][data-look] { padding-top: .4em; }
/* Pointed at while it can be played, or taken up: lemon round it. */
[data-ticket] [data-glow] { opacity: 0; }
[data-ticket][data-lit] [data-glow] { opacity: 1; }
@media (hover: hover) { [data-form="desk"] [data-hand-card]:not([data-cant]):hover [data-ticket] [data-glow] { opacity: 1; } }
/* What she can't pay for: the paper goes into the shade, its letters keep their light, for she plans with them. */
[data-ticket][data-no] { --ground: color-mix(in srgb, var(--game-ink-plum) 62%, var(--game-ink-plum-deep)); --stub: color-mix(in srgb, var(--stock) 60%, var(--game-ink-slate-deep)); }
[data-ticket][data-no] [data-shade] { position: absolute; inset: 0; background: var(--game-ink-slate-deep); opacity: .6; }
[data-ticket][data-no] [data-rim] { opacity: .7; }
/* The hand is a rack: the tickets she can pay for stand up in it, the others sink. */
[data-form="desk"] [data-hand-card] { transition: translate 160ms ease-out; }
[data-form="desk"] [data-zone="hand"]:not([style*="overflow-x"]) > [data-cant] { translate: 0 ${SINKS}px; }
/* A card's words outside a ticket (a phone's sheet): one part under the other. */
[data-side="0"] + [data-side="1"] { margin-top: .3em; padding-top: .3em; }
[data-ticket] [data-tab-name] { font-stretch: ${CUT_WIDE.least}; text-transform: uppercase; }
[data-ticket] [data-side="0"] + [data-side="1"] { margin-top: 0; padding-top: .56em; }
[data-run] [data-side] { display: inline; }
[data-run] [data-side="0"] + [data-side="1"] { margin: 0 0 0 1.4em; padding: 0; }
[data-side-name] { font-family: ${FAMILY.cut}; font-style: italic; font-weight: 800; font-stretch: ${CUT_WIDE.most}; text-transform: uppercase; letter-spacing: .02em; word-spacing: .08em; margin-right: .3em; }
/* A number the page counts keeps its figures one width: what stands beside it stays where it is. */
[data-value-of], [data-region="run-bar"] { font-variant-numeric: tabular-nums; }
/* The game's own words: heavier, and underlined under the pointer, for they say what they mean. */
:root .kw { font-variant-caps: normal; letter-spacing: normal; font-weight: ${WORDS_HEAVY.own}; }
:root [data-side-name] .kw { font-weight: inherit; letter-spacing: inherit; }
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
