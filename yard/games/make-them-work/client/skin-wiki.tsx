// Make Them Work! in the wiki every game has (packages/shell/src/wiki/frame/). It is dark as the plates of the game are, and only
// what is chosen has a colour: the green of a lawn that is mown, and of a day of somebody's week that is full. The shelf at the left
// is such a week of seven. What is written on paper is his list. It comes with the wiki and not before it.

import type { WikiFrame } from "../../../packages/shell/src/game.ts";
import { INK } from "./skin.tsx";
import { Still, stillOf } from "./stills.tsx";

const LEAF = "#2c2f35", RAISE = "#40444c", QUIET = "#c6cad1", HURTS = "#ef918a", STEEL = "#86a7bd", BRICK = "#d8695f";

export const CSS = `
.wk {
  --w-leaf: ${LEAF}; --w-deep: ${INK.dark}; --w-raise: ${RAISE}; --w-line: #636873; --w-ink: ${INK.paper}; --w-ink-2: ${QUIET};
  --w-paper: ${INK.listed}; --w-paper-2: ${INK.list}; --w-paper-ink: ${INK.pencil}; --w-hot: ${INK.lawn}; --w-hot-ink: ${INK.dark};
  --w-bad: ${HURTS}; --w-badge: ${INK.amber}; --w-badge-ink: ${INK.dark}; --w-link: ${INK.lawn}; --w-veil: ${INK.dark}; --w-veil-o: .74;
  --w-common: ${INK.line}; --w-starter: ${INK.list}; --w-uncommon: ${STEEL}; --w-rare: ${BRICK}; --w-boss: ${INK.amber}; --w-special: ${INK.line};
  --w-head-weight: 700; --w-head-space: .015em; --w-r: 3px;
}
.wk-root h1 { font-weight: 400; }
.wk-root .wk-rar { border-radius: 0; }
/* The shelf: seven days as under somebody's feet, and the chosen one is full. They had the letters of the week, and whoever read the page first took them for keys (2026-12-30). */
.wk-root .wk-tabs { justify-content: stretch; gap: 3px; padding: 3px 0 0; }
.wk-root .wk-tab { flex: 1 1 0; margin: 0 7px; padding-bottom: 4px; background: ${INK.paper}; color: ${INK.dark}; }
.wk-root .wk-tab .wk-pic, .wk-root .wk-tab.wk-on .wk-pic { filter: none; }
.wk-root .wk-tab .wk-glyph { color: ${INK.dark}; }
.wk-root .wk-tab-cards .wk-pic { border-radius: 0; background: ${INK.ground}; box-shadow: 0 0 0 2px ${INK.dark}, 6px 5px 0 -1px ${INK.line}, 6px 5px 0 1px ${INK.dark}; }
.wk-root .wk-tab.wk-on { background: ${INK.lawn}; }
.wk-root .wk-tab.wk-on::before { display: none; }
@media (hover: hover) { .wk-root .wk-tab:hover { background: ${INK.glass}; color: ${INK.dark}; } .wk-root .wk-tab.wk-on:hover { background: ${INK.lawn}; } }
[data-form="phone"].wk-root .wk-tabs { gap: 2px; }
[data-form="phone"].wk-root .wk-tab { margin: 0 4px; padding-bottom: 1px; }
[data-form="phone"].wk-root .wk-tab .wk-pic { transform: scale(.86); }
[data-form="tall"].wk-root .wk-tab { flex: 1 0 auto; min-width: 64px; margin: 5px 1px 0; padding: 0 7px 5px; }
/* Whoever stands there stands on the road of the town. */
.wk-root .wk-foe::before { filter: none; height: 7px; border-radius: 0; left: 26%; right: 26%; opacity: .55; }
.wk-root .wk-foe { max-width: 132px; }
.wk-root .wk-foe b { text-wrap: balance; }
.wk-root .wk-act .wk-ground { opacity: .5; }
.wk-root .wk-gang:has(em) { margin-bottom: 26px; }
.wk-root .wk-ground img { object-position: 50% 86% !important; }
/* In a fight two rows of people stand close, and a name between them could be either one's: each lies on whoever it is, at their knees. On a phone it would cover them, and whoever is pointed at is named. */
.wk-root .wk-lit-foe .wk-tag { left: 50% !important; top: auto !important; bottom: 21%; transform: translateX(-50%); width: max-content; max-width: 100%; white-space: normal; text-align: center; font-size: 15px; padding: 3px 6px; letter-spacing: 0; }
[data-form="phone"].wk-root .wk-lit-foe .wk-tag { display: none; }
/* A name stands over a street of lit windows, and whoever read the page first could hardly make it out (2026-12-30). */
.wk-root .wk-scene .wk-ground::after { background: linear-gradient(transparent 60%, var(--w-shade)), linear-gradient(90deg, ${INK.dark}e6, ${INK.dark}c4 45%, transparent 74%); }
/* What somebody does up there and in his row are two lines. */
.wk-root .wk-rule .wk-big { white-space: pre-line; }
.wk-root .wk-rule:not(:has(.wk-door)) { grid-template-columns: minmax(0, 1fr); }
/* Doug has no week. */
.wk-left p > span:has(> .wk-hp:empty) { display: none; }
.wk-root .wk-exact { border-left: 3px solid var(--w-line); padding-left: 16px; }
.wk-root .wk-told { margin-top: 22px; }
.wk-root .wk-told p { margin: 0 0 4px; font-style: italic; color: ${QUIET}; }
.wk-root .wk-relics h2 > span { flex: none; }
.wk-root .wk-relic .wk-pic, .wk-root .wk-shelf .wk-pic { background: #8791a0; }
.wk-root .wk-evt .wk-scenic, .wk-root .wk-one-event .wk-scenic { border-radius: 0; }
.wk-root .wk-evt .wk-scenic { aspect-ratio: 2.3; }
/* A city's rooms are many, and its street goes along beside them. */
.wk-root:not([data-form="tall"]) .wk-one-event > .wk-scenic { position: sticky; top: 0; }
.wk-root .wk-way .wk-rl { margin-top: 8px; }
.wk-root blockquote { border-left: 0; padding: 12px 16px; background: ${INK.listed}; color: ${INK.pencil}; }
.wk-root .wk-wrong > .wk-pic, .wk-root .wk-row .wk-pic { border-radius: 0; }
.wk-root .wk-ph { border-radius: 0; background: ${INK.dark}; }
.wk-root .wk-ph .wk-glyph { color: ${INK.lawn}; }
/* A name in the list of rules is one, and never goes on in the next column. */
.wk-root .wk-allw a { break-inside: avoid; }
/* A step's scene is seen whole. */
.wk-root .wk-steps:has(.wk-ph-scene) .wk-ph.wk-ph { min-height: 0; }
/* A rule's picture stands beside it and is not the page. */
.wk-root .wk-pictured > .wk-pic { width: 300px !important; height: 210px !important; margin-top: 8px; }
.wk-root .wk-pictured > .wk-glyph svg { width: 120px; height: 120px; color: ${INK.lawn}; }
[data-form="phone"].wk-root .wk-pictured > .wk-pic { width: 200px !important; height: 130px !important; }
[data-form="phone"].wk-root .wk-pictured > .wk-glyph svg { width: 84px; height: 84px; }
.wk-root .wk-ph-scene img { object-position: 50% 50% !important; }
/* The number of a step stands beside the card in it, and never on its cost. */
.wk-root .wk-ph:has(.wk-cardbox) { padding-left: 64px; }
[data-form="phone"].wk-root .wk-ph:has(.wk-cardbox) { padding-left: 42px; }
/* A way to win: its cards at the left, and beside them what it is. */
.wk-root:not([data-form="tall"]) .wk-aboutc { grid-template-columns: auto minmax(0, 1fr); align-items: start; }
`;

export const DRESS: WikiFrame = {
  css: CSS,
  // The cards are the game's own; everybody and everything else is a still file.
  Pic: ({ otherwise, ...look }) => (look.pic.startsWith("c:") || stillOf(look.pic) === null ? otherwise : <Still {...look} />),
};
