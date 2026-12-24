// How the chart is drawn: ink and wine on sand and blue-green, what it says on a cream card, its signs on round badges
// (the look of the first chart, asked for so, 2026-12-23). It has its colours here, so that it stands on its own paper
// whatever the other pages wear.

/** What the card of a stop has left for the parts its ships may carry, by the rules below: `w` is the page, `who` what the ships take, `locked` whether somebody is locked up there. */
export const partsRoom = (w: number, tight: boolean, full: boolean, who: number, locked: boolean): number => w - (tight ? 314 : 352) - (locked ? (tight ? 450 : 520) : tight ? 180 : 214) - (full ? (tight ? 300 : 340) : tight ? 214 : 256) - who;
/** How wide each part is where `n` stand side by side in it. */
export const partWide = (room: number, n: number): number => Math.floor(Math.min(122, room / Math.max(1, n) - 8));

export const CHART_CSS = `
.pl-ground, .pl-ground > canvas { position: absolute; inset: 0; width: 100%; height: 100%; } .pl-ground > canvas + canvas { animation: pl-clears .4s; } @keyframes pl-clears { from { opacity: 0; } }
body[data-page-kind="title"] .pl-ground { display: none; }
/* The layer the ground lies in has the name of an old line of words, which was faint. */
#hf-under > .hf-sheet { opacity: 1; }
.pl, .pl-told { --ink: #2a1620; --faded: #5c494e; --chalk: #f8f4ec; --cream: #ebe4d8; --wine: #6f1d3b; --teal: #1c6863; --steel: #1b1f25; --cost: #a8281a; --does: #1c6863; --melk: #b9561b; --bitaxi: #2f8a5b; --court: #a08d4a; --shade: rgb(20 33 31 / .36); }
.pl { position: absolute; isolation: isolate; left: 0; width: 100%; height: calc(100% + var(--bar)); color: var(--ink); }
.hf[data-page="chart"] .hf-undo.hf-undo { color: #2a1620; background: none; box-shadow: none; border-color: transparent; max-width: 158px; text-align: left; bottom: 74px; text-shadow: 0 0 2px rgb(248 244 236 / .95), 0 0 5px rgb(248 244 236 / .9), 0 0 12px rgb(248 244 236 / .8); } .hf[data-page="chart"] .hf-undo:disabled > :is(svg, b) { opacity: 1; } .hf[data-page="chart"][data-form="phone"] .hf-undo.hf-undo { bottom: 4px; }

.pl-head { position: absolute; display: flex; align-items: baseline; gap: 16px; } .pl-head h1 { font-size: 34px; white-space: nowrap; } .pl-head > span { font-family: var(--font-display); font-style: italic; font-size: 17px; white-space: nowrap; text-shadow: 0 0 3px rgb(248 244 236 / .7), 0 0 9px rgb(248 244 236 / .6); }
.pl-says { margin: 0 0 0 12px; font-family: var(--font-display); font-style: italic; font-size: 19px; line-height: 1.25; }

.pl-ways { position: absolute; inset: 0; } .pl-ways path { fill: none; }
.pl-ways .under { stroke: rgb(248 244 236 / .42); stroke-width: 6; stroke-linecap: round; }
.pl-ways .way { stroke: rgb(42 22 32 / .6); stroke-width: 1.8; stroke-dasharray: 1.5 5.5; stroke-linecap: round; }
.pl-ways .day { stroke: var(--ink); stroke-width: 2.4; stroke-linecap: round; opacity: .74; }
.pl-ways g { transition: opacity .18s; } .pl-ways g[data-spent="true"] { opacity: .55; }
.pl-ways[data-pointed="true"] g { opacity: .55; }
.pl-ways g[data-lit="true"], .pl-ways[data-pointed="true"] g[data-lit="true"] { opacity: 1; }
.pl-ways g[data-lit="true"] .under { stroke-width: 10; stroke: rgb(248 244 236 / .85); }
.pl-ways g[data-lit="true"] .way { stroke: var(--wine); stroke-width: 4.2; stroke-dasharray: none; } .pl-ways g[data-lit="true"] .day { stroke: var(--wine); stroke-width: 4; opacity: 1; }
/* Beyond a stop she has to make first. */
.pl-ways[data-pointed="true"] g[data-lit="later"] { opacity: 1; } .pl-ways g[data-lit="later"] .under { stroke-width: 9; stroke: rgb(248 244 236 / .7); } .pl-ways g[data-lit="later"] .way { stroke: var(--wine); stroke-width: 2.8; stroke-dasharray: 6 8; } .pl-ways g[data-lit="later"] .day { stroke: var(--wine); stroke-width: 3; opacity: 1; }
.pl-ways .far { stroke: rgb(42 22 32 / .5); stroke-width: 1; } .pl-ways .there { fill: var(--wine); }
.pl-ways .lies { stroke: var(--wine); stroke-width: 2; }

.pl-stop-at, .hf .pl-stop { position: absolute; display: grid; place-items: center; }
.pl-stop-at > .pl-stop { inset: 0; width: 100%; height: 100%; }
.pl-stop > * { pointer-events: none; } .pl-stop :is(.hf-mark, .pl-ships) { transition: opacity .18s; }
/* A badge is never seen through, or the way under it shows: what is far off is duller, not thinner (2026-12-23). */
.pl-stop[data-open="false"] .pl-sign { filter: saturate(.8) brightness(.95); } .pl-stop[data-open="false"] .pl-ships { opacity: .84; }
.pl-stop[data-off="true"] .hf-mark, .pl-stop[data-off="true"] .pl-ships { opacity: .3; } .pl-stop[data-off="true"] .pl-sign { filter: contrast(.6) brightness(1.14) saturate(.7); }
.pl-stop[data-next="true"] .pl-sign, .pl-stop[data-lit="true"] .pl-sign { filter: none; }
.pl-stop[data-next="true"] .hf-mark, .pl-stop[data-next="true"] .pl-ships, .pl-stop[data-lit="true"] .hf-mark, .pl-stop[data-lit="true"] .pl-ships { opacity: 1; }
.pl-sign { position: absolute; z-index: 1; left: 50%; top: 50%; transform: translate(-50%, -50%); transition: transform .15s; }
.pl-sign[data-whose] { --ring: 4px; } .pl-sign[data-whose="melk"] { --rim: var(--melk); } .pl-sign[data-whose="bitaxi"] { --rim: var(--bitaxi); } .pl-sign[data-whose="court"] { --rim: var(--court); }
.pl-stop[data-lit="true"] .pl-sign, .pl-stop:hover:not(span) .pl-sign { transform: translate(-50%, -50%) scale(1.14); } .pl-stop[data-lit="true"] .pl-sign:not([data-whose]) { --ring: 3px; --rim: var(--wine); }
.pl-ships { position: absolute; left: 50%; top: 50%; } .pl-ships > i { position: absolute; transform: translate(-50%, -50%); } .pl-ships > i > *, .pl-floats > * { display: block; max-width: none; }
.pl-craft { filter: drop-shadow(0 0 2px rgb(248 244 236 / .9)) drop-shadow(0 0 5px rgb(248 244 236 / .6)); } .pl-craft[data-dead] { filter: saturate(.25); }
/* What waits there drifts and turns, each in its own time (rocks.ts). The picture moves, its place does not. */
.pl-floats { animation: pl-rises 3s cubic-bezier(.37, 0, .63, 1) infinite alternate, pl-drifts 4s cubic-bezier(.37, 0, .63, 1) infinite alternate, pl-rolls 3.5s cubic-bezier(.37, 0, .63, 1) infinite alternate; }
@keyframes pl-rises { from { translate: 0 var(--up); } to { translate: 0 calc(-1 * var(--up)); } } @keyframes pl-drifts { from { transform: translateX(var(--over)); } to { transform: translateX(calc(-1 * var(--over))); } } @keyframes pl-rolls { from { rotate: var(--roll); } to { rotate: calc(-1 * var(--roll)); } }
.pl-been { width: 15px; height: 15px; border-radius: 50%; border: 2px solid rgb(42 22 32 / .5); background: #e4ded4; }
.pl-stop[data-here="true"] .pl-been { width: 20px; height: 20px; border: 3px solid var(--wine); background: var(--chalk); box-shadow: 0 0 0 3px rgb(248 244 236 / .6); }
.pl-tag { position: absolute; z-index: 2; transform: translate(-50%, -100%); padding: 1px 11px 4px; white-space: nowrap; background: linear-gradient(172deg, var(--chalk), var(--cream)); border-radius: 9px 12px 8px 13px / 11px 8px 12px 9px; box-shadow: 0 3px 9px var(--shade); pointer-events: none; text-align: center; font-size: max(var(--least), 15px); } .pl-tag b { font-family: var(--font-display); font-size: 19px; font-weight: 700; margin-right: 9px; } .pl-n { display: inline-flex; align-items: center; gap: 4px; font: 700 18px/1 var(--font-display); vertical-align: -1px; }
.pl-tag[data-beside="1"] { transform: translate(0, -50%); } .pl-tag[data-beside="-1"] { transform: translate(-100%, -50%); }

/* Where little blood is left: a press of its own, over Undo. */
.pl-feed { position: absolute; z-index: 3; left: 16px; bottom: 138px; } .hf .pl-feed .hf-plain { flex-direction: column; gap: 0; padding: 7px 14px 9px; width: 164px; font-size: 18px; line-height: 1.15; } .pl-feed small { font-family: var(--font-body); font-weight: 400; font-size: max(var(--least), 14px); line-height: 1.2; }
/* On the phone it stands in the band under the bar, where no stop, no ship and no way comes: beside Undo it covered a ship on every third or fourth chart (2026-12-23). A stop's card lies over it. */
.hf[data-form="phone"] .pl-feed { z-index: auto; left: 8px; top: 3px; bottom: auto; } .hf[data-form="phone"] .pl-feed .hf-plain { width: auto; font-size: 14px; padding: 3px 14px 5px; } .hf[data-form="phone"] .pl-feed small { font-size: 12px; }

.pl-city { position: absolute; text-align: center; padding: 6px 6px 5px; background: #fff; box-shadow: 0 5px 14px rgb(20 33 31 / .42); transform: rotate(1.6deg); } .pl-city b { display: flex; justify-content: center; align-items: center; gap: 6px; font-family: var(--font-display); font-size: 27px; line-height: 1; margin-top: 2px; }
.pl-city > span { display: block; position: relative; overflow: hidden; background: radial-gradient(150% 120% at 84% 161%, #16324a 62%, #4d86ad 62.6%, #17344b 63.6%, transparent 72%), radial-gradient(70% 70% at 52% 44%, #16232b, #080d13 90%); } .pl-city .hf-city { animation: none; }
/* Behind a lit window somebody moves: long still, then less light for a moment. */
.pl-city canvas[data-lit="true"] { animation-iteration-count: infinite; animation-timing-function: ease-in-out; } @keyframes pl-dims { 0%, 88%, 100% { opacity: 1; } 91%, 95% { opacity: calc(1 - var(--dims)); } 93% { opacity: calc(1 - .4 * var(--dims)); } } @keyframes pl-dips { 0%, 40%, 53%, 100% { opacity: 1; } 43% { opacity: calc(1 - var(--dims)); } 50% { opacity: calc(1 - .8 * var(--dims)); } }
.pl-city canvas[data-goes="true"] { animation: pl-goes .55s infinite alternate; } @keyframes pl-goes { from { opacity: 1; } to { opacity: .12; } } .pl-city canvas[data-comes="true"] { animation: pl-comes .55s infinite alternate; } @keyframes pl-comes { from { opacity: 0; } to { opacity: .8; } }
/* One goes out: up once more, and gone. */
.pl-city canvas[data-out="true"]:not([data-comes="true"]) { animation: pl-out calc(1.1s * var(--pace, 1)) ease-in; } @keyframes pl-out { 0% { opacity: 1; filter: none; } 14% { opacity: 1; filter: brightness(1.8); } 34% { opacity: .25; } 48% { opacity: .85; } 100% { opacity: 0; } }
.pl[data-still] :is(.pl-floats, .pl-city canvas:not([data-goes="true"], [data-comes="true"])) { animation: none !important; }

.pl-told { position: absolute; left: 190px; max-width: calc(100% - 214px); bottom: 16px; height: 190px; width: fit-content; min-width: 470px; padding: 16px 24px; display: flex; gap: 30px; align-items: stretch; color: var(--ink); background: linear-gradient(172deg, var(--chalk), var(--cream) 38%, #e0d7c8); border-radius: 14px 20px 12px 22px / 18px 12px 20px 14px; box-shadow: 0 1px 0 rgb(255 255 255 / .7) inset, 0 14px 34px rgb(20 33 31 / .42), 0 2px 5px var(--shade); box-sizing: border-box; }
:is(.pl, .pl-told) .hf-bad { color: var(--cost); } :is(.pl, .pl-told) .hf-good { color: var(--does); }
.pl-told section { min-width: 0; } .pl-told h2 { font-size: 30px; } .pl-told h3 { font-family: var(--font-body); font-size: max(var(--least), 15px); font-weight: 400; color: var(--faded); margin-bottom: 5px !important; }
.pl-there { flex: 0 0 256px; display: flex; flex-direction: column; gap: 6px; font-size: 16px; } .pl-there[data-full="true"] { flex-basis: 340px; gap: 4px; } .pl-there:only-child { flex: 1; }
.pl-days { font-size: 18px; } .pl-days span { color: var(--faded); } .pl-days .hf-good { color: var(--does); }
.pl-own { font-family: var(--font-display); font-size: 19px; }
.pl-who { flex: 0 0 auto; display: flex; align-items: center; justify-content: center; gap: 4px 14px; } .pl-who > span { display: flex; flex-direction: column; align-items: center; } .pl-who b { font-family: var(--font-display); font-size: 16px; max-width: 130px; text-align: center; line-height: 1.1; } .pl-who i { font-style: normal; }
.pl-who[data-crowd="true"] { flex-wrap: wrap; align-content: center; justify-content: flex-start; gap: 4px 10px; } .pl-who[data-crowd="true"] > span { width: 111px; } .pl-who[data-crowd="true"] b { font-size: max(var(--least), 14px); line-height: 1; }
.pl-may { flex: 1 1 auto; } .pl-may .hf-row { flex-wrap: wrap; justify-content: flex-start; align-items: flex-start; gap: 4px 8px; } .pl-may .hf-stamp { color: var(--ink); }
.pl-pays { flex: 0 0 214px; font-size: 16px; } .pl-back { display: flex; align-items: center; gap: 6px 14px; } .pl-back > span { display: grid; justify-items: center; } .pl-back b { font-family: var(--font-display); font-size: max(var(--least), 15px); line-height: 1.1; text-align: center; } .pl-back i { display: flex; align-items: center; gap: 4px; font: 700 17px/1.2 var(--font-display); color: #ff7f94; } .hf[data-form="phone"] .pl-back { gap: 2px 8px; } .hf[data-form="phone"] .pl-back b { font-size: 11px; } .hf[data-form="phone"] .pl-back i { font-size: 13px; } .pl-last { align-self: center; max-width: 330px; font-family: var(--font-display); font-size: 21px; line-height: 1.3; } .pl-last p + p { margin-top: 8px; }
.pl-told[data-tight="true"] { gap: 20px; padding: 16px 20px; } .pl-told[data-tight="true"] .pl-there { flex-basis: 214px; font-size: max(var(--least), 14.5px); } .pl-told[data-tight="true"] .pl-there[data-full="true"] { flex-basis: 300px; } .pl-told[data-tight="true"] .pl-days { font-size: 16.5px; } .pl-told[data-tight="true"] .pl-pays { flex-basis: 180px; font-size: max(var(--least), 14.5px); }
/* Somebody is locked up there: what a wreck gives runs on in a line, and they have the room under it. */
.pl-pays[data-locked="true"] { flex-basis: 520px; display: flex; flex-direction: column; } .pl-pays[data-locked="true"] br { display: none; } .pl-told[data-tight="true"] .pl-pays[data-locked="true"] { flex-basis: 450px; }
.pl-locked { display: grid; grid-template-columns: auto 1fr; column-gap: 12px; } .pl-pays .pl-locked { margin-top: auto; } .pl-locked > .hf-photo { grid-row: 1 / span 3; align-self: center; } .pl-locked b { align-self: end; } .pl-locked b, .pl-instead { font-family: var(--font-display); font-size: 19px; line-height: 1.1; } .pl-pays > .pl-instead { display: block; margin-top: 18px; } .pl-locked p { font-size: max(var(--least), 15px); line-height: 1.22; text-wrap: pretty; } .pl-locked .hf-costs { grid-template-columns: auto 1fr; gap: 0 6px; margin: 0; } .pl-locked .hf-costs > i { color: var(--cost); } .pl-locked [data-word] { text-decoration-color: var(--faded); } 
.pl-told[data-tight="true"] .pl-locked p { grid-column: 1 / -1; font-size: max(var(--least), 13.5px); } .pl-told[data-tight="true"] .pl-locked > .hf-photo { grid-row: 1; } .pl-told[data-tight="true"] .pl-locked b { align-self: center; }
.pl-who[data-stacked="true"] { flex-direction: column; align-items: flex-start; } .pl-who[data-stacked="true"] > span { flex-direction: row; gap: 7px; } .pl-who[data-stacked="true"] b { font-size: max(var(--least), 15px); }
.hf[data-form="phone"] .pl-locked { column-gap: 7px; margin-left: auto; } .hf[data-form="phone"] .pl-who > .pl-instead { margin-left: auto; font-size: 14px; } .hf[data-form="phone"] .pl-locked > .hf-photo { grid-row: 1; } .hf[data-form="phone"] .pl-locked b { align-self: center; } .hf[data-form="phone"] .pl-locked b { font-size: 14px; }
.pl-told[data-tight="true"] .pl-who[data-crowd="true"] { gap: 4px 6px; } .pl-told[data-tight="true"] .pl-who[data-crowd="true"] > span { width: 104px; }
.pl-legend { flex: 1; width: 1400px; max-width: 100%; list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: 1.16fr .98fr 1.33fr 1fr; gap: 6px 26px; align-content: space-evenly; } .pl-legend li { display: flex; align-items: center; gap: 12px; } .pl-legend .pl-stop { flex: 0 0 52px; height: 48px; position: relative; } .hf .pl-legend .pl-stop { position: relative; }
.pl-legend b { display: block; font-family: var(--font-display); font-size: 19px; line-height: 1.15; } .pl-legend small { display: block; color: var(--faded); font-size: max(var(--least), 14.5px); line-height: 1.18; }
.pl-legend li.pl-next { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 0 26px; padding-left: 50px; } .pl-next > b + b, .pl-next:has(> :nth-child(3)) > b { margin-top: 0; } .pl-next > b { font-family: var(--font-body); font-size: max(var(--least), 15.5px); line-height: 1.25; } .pl-next > b + b { margin-top: 5px; } .pl-next:has(> :nth-child(3)) > b { font-size: max(var(--least), 14px); } .pl-next > b:nth-child(3) { margin-top: 3px; }

.hf[data-form="phone"] .pl-says { font-size: 13px; margin: 0; } .hf[data-form="phone"] .pl-been { width: 9px; height: 9px; } .hf[data-form="phone"] .pl-stop[data-here="true"] .pl-been { width: 14px; height: 14px; border-width: 2px; }
.hf[data-form="phone"] .pl-city b { font-size: 16px; gap: 4px; }
.hf[data-form="phone"] .pl-ways .way { stroke-width: 1.5; stroke-dasharray: 1.2 4; } .hf[data-form="phone"] .pl-ways .day { stroke-width: 1.5; } .hf[data-form="phone"] .pl-ways g[data-lit="true"] .way { stroke-width: 2.8; stroke-dasharray: none; } .hf[data-form="phone"] .pl-ways .under { stroke-width: 4; } .hf[data-form="phone"] .pl-city { padding: 4px 4px 3px; } .hf[data-form="phone"] .pl-ways g[data-lit="true"] .day { stroke-width: 2.6; }
.hf[data-form="phone"] .pl-told { width: 470px; height: auto; max-height: 292px; left: auto; right: 10px; bottom: auto; top: 6px; padding: 10px 14px; flex-direction: column; gap: 6px; } .hf[data-form="phone"] .pl-told[data-left="true"] { right: auto; left: 10px; }
.hf[data-form="phone"] .pl-told h2 { font-size: 18px; } .hf[data-form="phone"] .pl-told h3 { font-size: 12px; margin-bottom: 2px !important; } .hf[data-form="phone"] .pl-days { font-size: 14px; } .hf[data-form="phone"] .pl-own { font-size: 14px; }
.hf[data-form="phone"] .pl-there { flex: none; gap: 2px; font-size: 12.5px; } .hf[data-form="phone"] .pl-there .hf-go { align-self: flex-start; margin-top: 4px; }
.hf[data-form="phone"] .pl-last { align-self: flex-start; max-width: none; font-size: 14px; } .hf[data-form="phone"] .pl-last p + p { margin-top: 1px; } .hf[data-form="phone"] .pl-who { gap: 2px 10px; justify-content: flex-start; } .hf[data-form="phone"] .pl-who > span { flex-direction: row; gap: 5px; } .hf[data-form="phone"] .pl-who b { font-size: 12px; } .hf[data-form="phone"] .pl-may .hf-row { gap: 4px 8px; }
@media (prefers-reduced-motion: reduce) { .pl-ground > canvas + canvas, .pl-floats { animation: none; } .pl *, .pl-told * { transition: none !important; } .pl-city canvas { animation: none !important; } .pl-city canvas:is([data-goes="true"], [data-comes="true"]) { opacity: .4; } }
`;
