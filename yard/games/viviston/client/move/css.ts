// What moves over the pages and from one to the next (`flights.ts`).

import { TURN } from "./pace.ts";

export const MOVE_CSS = `
#hf-moves { position: fixed; inset: 0; z-index: 30; overflow: hidden; pointer-events: none; font-family: var(--font-body); }
#hf-moves > .hf-moving { position: absolute; left: 0; top: 0; translate: -50% -50%; will-change: transform, opacity; }
#hf-moves svg { display: block; } #hf-moves .hf-mark { color: #b03a5c; filter: drop-shadow(0 0 1px #ffd9d2) drop-shadow(0 2px 5px rgb(10 14 18 / .5)); } #hf-moves .hf-box { filter: drop-shadow(0 3px 5px rgb(10 14 18 / .55)); }
#hf-moves [data-torn] :is(.hf-words, .hf-grip-of, .hf-kin, .hf-way, .fill, .rim) { animation: hf-gone var(--torn) both; } @keyframes hf-gone { to { opacity: 0; } }
@property --hole { syntax: "<length>"; inherits: false; initial-value: 700px; }
#hf-moves [data-round] { --hole: var(--round); mask-image: radial-gradient(circle var(--hole) at var(--middle), #000 72%, transparent); animation: hf-hole var(--torn) ease-out; } @keyframes hf-hole { from { --hole: 460px; } }
#hf-moves .hf-took { width: 100px; height: 100px; border-radius: 50%; background: radial-gradient(circle, rgb(255 236 214 / .95), rgb(255 186 170 / .55) 34%, transparent 70%); mix-blend-mode: screen; }
#hf-moves .hf-comer { filter: drop-shadow(0 0 26px rgb(4 8 11 / .8)); }
#hf-leaving { position: fixed; inset: 0; z-index: 1; overflow: hidden; pointer-events: none; } #hf-leaving > * { position: absolute; left: 0; top: 0; width: 100%; height: 100%; transform-origin: 0 0; } #hf-leaving > * * { animation: none !important; transition: none !important; } /* The shell makes the buttons of a page that takes no press pale, and all of them went pale at once as the page turned, the one that was pressed as well (2026-12-24). */ #hf-leaving button:not(:disabled) { opacity: 1; }
/* A page comes as the last one goes, and can be pressed from the first moment on. */
.hf-main, .hf-foot { animation: hf-comes calc(.28s * var(--pace, 1)) cubic-bezier(.2, .7, .3, 1) backwards; } @keyframes hf-comes { from { opacity: 0; transform: translateY(9px); } }
.hf:is([data-page="chart"], [data-page="fight"]) > .hf-main { animation-name: hf-in-water; } body[data-came="title"] :is(.hf-bar, .hf-undo) { animation: hf-in-water calc(.5s * var(--pace, 1)) backwards; }
/* Two pages are never written over each other. A fight goes with its board and leaves no words. */
body[data-came]:not([data-came="fight"]) :is(.hf-main, .hf-foot) { animation-delay: calc(${TURN.goes}ms * var(--pace, 1)); animation-duration: calc(${TURN.comes}ms * var(--pace, 1)); } body[data-came] .hf-title { animation: hf-in-water calc(${TURN.comes}ms * var(--pace, 1)) calc(${TURN.goes}ms * var(--pace, 1)) backwards; } body[data-came="chart"] .hf-collars { animation: hf-in-water calc(.4s * var(--pace, 1)) calc(${TURN.goes}ms * var(--pace, 1)) backwards; }
/* While she goes from page to page all that comes on the next one waits until she is nearly there, and no edge is laid over her (travels.ts; asked for so, 2026-12-24). */
body:is([data-travels="waits"], [data-travels="goes"]) .hf:not(#hf-leaving *), body:is([data-travels="waits"], [data-travels="goes"]) .hf:not(#hf-leaving *) * { animation-play-state: paused !important; }
[data-travels] #hf-under > .hf-her { mask-image: none !important; } [data-travels="waits"] #hf-under > #hff { opacity: 0; } #hf-under > #hff, #hf-under:has(> #hff) > .hf-hold > canvas, .hf-signs { transition: opacity calc(.3s * var(--pace, 1)) calc(.2s * var(--pace, 1)); }
/* Of her arms in a fight a part is drawn behind her: with the board out of sight she stood on the title and on the chart with the stumps of them. And the title has a corner of its own, on which the signs of the run came to lie (found 2026-12-24). */
[data-travels="waits"] #hf-under:has(> #hff) > .hf-hold > canvas, body[data-came="title"][data-travels="waits"] .hf-signs { opacity: 0; transition: none; }
/* The chart's own sheet goes with its page: its ground is still seen for a moment after that. */
#hf-under .pl-ground, #hf-under .pl-ground > canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
/* She comes to lie where the name of the stop is written. */
.pl-tag { transition: opacity calc(.3s * var(--pace, 1)); } .pl-tag[data-sails="true"] { opacity: 0; }
/* What is laid over a page comes as a page does. */
.hb, .hf[data-page="pair"] { animation: hf-in-water calc(.2s * var(--pace, 1)); }
/* A fight's ships, numbers and hands come as she grows to her place among them. */
/* what falls there falls on from the last board */ #hf-under > #hff:not([data-after]) { animation: hf-in-water calc(.45s * var(--pace, 1)) calc(.12s * var(--pace, 1)) backwards; } .hff-note { animation: hf-in-water calc(.3s * var(--pace, 1)) calc(.5s * var(--pace, 1)) backwards; }
@property --band-top { syntax: "<length>"; inherits: false; initial-value: -100px; } @property --band-foot { syntax: "<length>"; inherits: false; initial-value: 4000px; }
@property --lit-x { syntax: "<length>"; inherits: true; initial-value: 0px; } @property --lit-y { syntax: "<length>"; inherits: true; initial-value: 0px; } @property --lit-r { syntax: "<length>"; inherits: true; initial-value: 40px; } @property --lit { syntax: "<number>"; inherits: true; initial-value: 0; }
#hf-under > .hf-her { transition: --band-top calc(.5s * var(--pace, 1)) ease-out, --band-foot calc(.5s * var(--pace, 1)) ease-out, --lit-x .22s ease-out, --lit-y .22s ease-out, --lit-r .22s ease-out, --lit .3s ease-out; mask-composite: intersect; }
#hf-under > .hf-her::after { content: ""; position: absolute; inset: 0; opacity: var(--lit); mix-blend-mode: color-dodge; background: radial-gradient(circle at var(--lit-x) var(--lit-y), rgb(255 222 196 / .42), rgb(255 206 178 / .24) calc(var(--lit-r) * 1.1), transparent calc(var(--lit-r) * 2.3)); }
/* Whatever can be pressed gives under the press, everywhere alike; what cannot be had leaves the press to what holds it, which says so. */
:is(.hf, .hb, [data-region^="drawer-"]) button { transition: transform .16s, translate .16s, scale .16s, background-color .16s, filter .3s; } :is(.hf, .hb, [data-region^="drawer-"]) button:active:not(:disabled) { scale: .965; transition-duration: .05s; }
.hf :is(.hf-go, .hf-plain, .hf-undo, .hf-open):hover:not(:disabled) { translate: 0 -2px; } .hf-choice[data-can="false"] button:disabled { pointer-events: none; }
/* A wreck that is dealt with goes pale, and what was still to be had of it with it. */
.hf-wreck { transition: opacity .3s; } .hf-offers { transition: opacity .16s, visibility 0s .16s; } .hf-offers[inert] { opacity: 0; } .hf-fate { animation: hf-in-water .5s; }
`;
