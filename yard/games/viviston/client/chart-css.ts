// How the chart is drawn: bone type and thin lines straight on the night, no paper. What the page brings of its own, so
// that `css.ts` holds only what the pages share.

export const CHART_CSS = `
.pl-ground, .pl-ground > canvas { position: absolute; inset: 0; width: 100%; height: 100%; } .pl-ground > canvas + canvas { animation: pl-clears .4s; } @keyframes pl-clears { from { opacity: 0; } }
body[data-page-kind="title"] .pl-ground { display: none; }
/* The layer the ground lies in has the name of an old line of words, which was faint. */
#hf-under > .hf-sheet { opacity: 1; }
.pl, .pl-told { --night: #04060a; --bone: #ece5d8; --dim: #98a0a6; --rule: rgb(236 229 216 / .2); --cold: #a9c9d6; --threat: #ff6a52; --cost: #e58a7c; --does: #a9d3c6; --hers: #f6c9bd; --lit: #ffcf87; }
.pl { position: absolute; left: 0; width: 100%; height: calc(100% + var(--bar)); color: var(--bone); }
.hf[data-page="chart"] .hf-undo.hf-undo { color: var(--game-chalk); max-width: 158px; text-align: left; bottom: 74px; } .hf[data-page="chart"][data-form="phone"] .hf-undo.hf-undo { bottom: 4px; }

.pl-head { position: absolute; display: flex; align-items: baseline; gap: 16px; } .pl-head h1 { font-size: 34px; white-space: nowrap; } .pl-head > span { color: var(--dim); font-size: 16px; white-space: nowrap; }
.pl-says { position: absolute; font-family: var(--font-display); font-style: italic; font-size: 19px; line-height: 1.25; }

.pl-ways { position: absolute; inset: 0; } .pl-ways path { fill: none; }
.pl-ways .under { stroke: rgb(4 6 10 / .62); stroke-width: 6; }
.pl-ways .way { stroke: var(--cold); stroke-width: 1.4; opacity: .82; }
.pl-ways .day { stroke: var(--cold); stroke-width: 2; }
.pl-ways g { transition: opacity .18s; } .pl-ways g[data-spent="true"] { opacity: .42; }
.pl-ways[data-pointed="true"] g { opacity: .34; }
.pl-ways g[data-lit="true"], .pl-ways[data-pointed="true"] g[data-lit="true"] { opacity: 1; }
.pl-ways g[data-lit="true"] .under { stroke-width: 11; stroke: rgb(4 6 10 / .8); }
.pl-ways g[data-lit="true"] .way { stroke: var(--hers); stroke-width: 3.2; opacity: 1; } .pl-ways g[data-lit="true"] .day { stroke: var(--hers); stroke-width: 3.6; }
/* Beyond a stop she has to make first. */
.pl-ways[data-pointed="true"] g[data-lit="later"] { opacity: 1; } .pl-ways g[data-lit="later"] .way { stroke: var(--hers); stroke-width: 2; stroke-dasharray: 5 6; } .pl-ways g[data-lit="later"] .day { stroke: var(--hers); stroke-width: 2.6; }
.pl-ways .far { stroke: rgb(255 207 135 / .5); stroke-width: 1; } .pl-ways .there { fill: var(--lit); }
.pl-ways .lies { stroke: var(--hers); stroke-width: 1.2; opacity: .8; }

.pl-stop-at, .hf .pl-stop { position: absolute; display: grid; place-items: center; }
.pl-stop-at > .pl-stop { inset: 0; width: 100%; height: 100%; }
.pl-stop > * { pointer-events: none; } .pl-stop :is(.hf-mark, .pl-ships) { transition: opacity .18s; }
.pl-stop[data-open="false"] .hf-mark { opacity: .68; } .pl-stop[data-open="false"] .pl-ships { opacity: .84; }
.pl-stop[data-off="true"] .hf-mark, .pl-stop[data-off="true"] .pl-ships { opacity: .26; }
.pl-stop[data-next="true"] .hf-mark, .pl-stop[data-next="true"] .pl-ships, .pl-stop[data-lit="true"] .hf-mark, .pl-stop[data-lit="true"] .pl-ships { opacity: 1; }
.pl-sign { position: absolute; left: 50%; top: 50%; display: grid; place-items: center; border-radius: 50%; background: radial-gradient(circle, rgb(2 3 6 / .86) 54%, transparent 71%); transform: translate(-50%, -50%); transition: transform .15s; color: var(--cold); }
.pl-stop[data-kind="fight"] .pl-sign { color: var(--threat); }
.pl-stop[data-kind="lifeboat"] .pl-sign { color: var(--hers); } .pl-stop[data-kind="graveyard"] .pl-sign { color: #a8afb2; } .pl-stop[data-kind="signal"] .pl-sign { color: #f4f8fa; } .pl-stop[data-kind="quiet"] .pl-sign { color: #86b2c6; }
.pl-stop[data-lit="true"] .pl-sign, .pl-stop:hover:not(span) .pl-sign { transform: translate(-50%, -50%) scale(1.22); }
.pl-ships { position: absolute; left: 50%; display: flex; justify-content: center; align-items: center; transform: translateX(-50%); width: max-content; }
/* A picture of a black ship on a black sky: a little more light on it, and an edge. */
img.pl-craft { filter: brightness(1.25) drop-shadow(0 0 1px rgb(190 208 218 / .5)); } img.pl-craft[data-dead] { filter: brightness(.72) saturate(.25); }
.pl-been { width: 11px; height: 11px; border-radius: 50%; border: 1.6px solid rgb(169 201 214 / .6); background: var(--night); }
.pl-stop[data-here="true"] .pl-been { width: 20px; height: 20px; border: 3px solid var(--hers); }
.pl-tag { position: absolute; z-index: 2; transform: translate(-50%, -100%); padding: 1px 9px 3px; white-space: nowrap; background: rgb(4 6 10 / .86); pointer-events: none; text-align: center; font-size: 15px; } .pl-tag b { font-family: var(--font-display); font-size: 19px; font-weight: 700; margin-right: 7px; }
.pl-tag[data-beside="1"] { transform: translate(0, -50%); } .pl-tag[data-beside="-1"] { transform: translate(-100%, -50%); }

.pl-city { position: absolute; text-align: center; } .pl-city b { display: block; font-family: var(--font-display); font-size: 21px; line-height: 1.05; margin-top: 2px; white-space: nowrap; } .pl-city small { display: block; color: var(--dim); font-size: 14px; line-height: 1.2; margin-top: 3px; text-wrap: balance; }
.pl-viviston { overflow: visible; margin: 0 auto; } .pl-viviston path { fill: none; stroke-linecap: round; transition: opacity .8s; }
.pl-viviston .limb { stroke: #4b5a63; stroke-width: 1.5; opacity: .75; } .pl-viviston .lamps { stroke: #3a454d; stroke-width: 1.5; } .pl-viviston .glow { stroke: var(--lit); stroke-width: 15; opacity: .22; filter: blur(4px); }
.pl-viviston [data-lit="true"] .limb { stroke: #8a6a45; } .pl-viviston [data-lit="true"] .lamps, .pl-viviston [data-comes="true"] .lamps { stroke: var(--lit); stroke-width: 2.1; }
.pl-viviston [data-goes="true"], .pl-viviston [data-comes="true"] { animation: pl-goes .55s infinite alternate; } @keyframes pl-goes { from { opacity: 1; } to { opacity: .22; } }

.pl-told { position: absolute; left: 196px; right: 30px; bottom: 16px; height: 190px; padding: 14px 0 0; display: flex; gap: 30px; align-items: stretch; border-top: 1px solid var(--rule); color: var(--bone); }
:is(.pl, .pl-told) .hf-bad { color: var(--cost); } :is(.pl, .pl-told) .hf-good { color: var(--does); }
.pl-told section { min-width: 0; } .pl-told h2 { font-size: 30px; } .pl-told h3 { font-family: var(--font-body); font-size: 15px; font-weight: 400; color: var(--dim); margin-bottom: 7px !important; }
.pl-there { flex: 0 0 256px; display: flex; flex-direction: column; gap: 6px; font-size: 16px; } .pl-there[data-full="true"] { flex-basis: 340px; gap: 4px; }
.pl-days { font-size: 18px; } .pl-days span { color: var(--dim); } .pl-days .hf-good { color: var(--does); }
.pl-own { font-family: var(--font-display); font-size: 19px; }
.pl-who { flex: 0 0 auto; display: flex; align-items: center; justify-content: center; gap: 4px 14px; } .pl-who > span { display: flex; flex-direction: column; align-items: center; } .pl-who b { font-family: var(--font-display); font-size: 16px; max-width: 130px; text-align: center; line-height: 1.1; } .pl-who i { font-style: normal; }
.pl-who[data-crowd="true"] { flex-wrap: wrap; align-content: center; justify-content: flex-start; gap: 4px 10px; } .pl-who[data-crowd="true"] > span { width: 111px; } .pl-who[data-crowd="true"] b { font-size: 14px; line-height: 1; }
.pl-may { flex: 1 1 auto; } .pl-may .hf-row { flex-wrap: wrap; justify-content: flex-start; align-items: flex-start; gap: 4px 8px; } .pl-may .hf-stamp { color: var(--bone); }
.pl-pays { flex: 0 0 214px; font-size: 16px; } .pl-last { align-self: center; max-width: 330px; font-family: var(--font-display); font-size: 21px; line-height: 1.3; } .pl-last p + p { margin-top: 8px; }
.pl-told[data-tight="true"] { gap: 20px; } .pl-told[data-tight="true"] .pl-there { flex-basis: 214px; font-size: 14.5px; } .pl-told[data-tight="true"] .pl-there[data-full="true"] { flex-basis: 300px; } .pl-told[data-tight="true"] .pl-days { font-size: 16.5px; } .pl-told[data-tight="true"] .pl-pays { flex-basis: 180px; font-size: 14.5px; }
.pl-told[data-tight="true"] .pl-who[data-crowd="true"] { gap: 4px 6px; } .pl-told[data-tight="true"] .pl-who[data-crowd="true"] > span { width: 104px; }
.pl-legend { flex: 1; list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: .9fr .95fr 1.2fr 1fr; gap: 10px 26px; align-content: space-evenly; } .pl-legend li { display: flex; align-items: center; gap: 16px; } .pl-legend .pl-stop { flex: 0 0 34px; height: 34px; position: relative; } .hf .pl-legend .pl-stop { position: relative; }
.pl-legend b { display: block; font-family: var(--font-display); font-size: 19px; line-height: 1.15; } .pl-legend small { display: block; color: var(--dim); font-size: 14.5px; line-height: 1.25; }
.pl-legend li.pl-next { grid-column: 1 / -1; display: flex; flex-wrap: wrap; gap: 0 26px; padding-left: 50px; } .pl-next > b + b, .pl-next:has(> :nth-child(3)) > b { margin-top: 0; } .pl-next > b { font-family: var(--font-body); font-size: 15.5px; line-height: 1.25; } .pl-next > b + b { margin-top: 5px; } .pl-next:has(> :nth-child(3)) > b { font-size: 14px; } .pl-next > b:nth-child(3) { margin-top: 3px; }

.hf[data-form="phone"] .pl-says { font-size: 13px; } .hf[data-form="phone"] .pl-been { width: 9px; height: 9px; } .hf[data-form="phone"] .pl-stop[data-here="true"] .pl-been { width: 14px; height: 14px; border-width: 2px; }
.hf[data-form="phone"] .pl-city b { font-size: 11.5px; } .hf[data-form="phone"] .pl-city small { font-size: 10.5px; }
.hf[data-form="phone"] .pl-ways .way { stroke-width: 1.1; } .hf[data-form="phone"] .pl-ways .day { stroke-width: 1.5; } .hf[data-form="phone"] .pl-ways g[data-lit="true"] .way { stroke-width: 2.4; } .hf[data-form="phone"] .pl-ways g[data-lit="true"] .day { stroke-width: 2.6; }
.hf[data-form="phone"] .pl-told { width: 470px; height: auto; max-height: 292px; left: auto; right: 10px; bottom: auto; top: 6px; padding: 10px 14px; flex-direction: column; gap: 6px; background: rgb(4 6 10 / .95); border: 1px solid var(--rule); } .hf[data-form="phone"] .pl-told[data-left="true"] { right: auto; left: 10px; }
.hf[data-form="phone"] .pl-told h2 { font-size: 18px; } .hf[data-form="phone"] .pl-told h3 { font-size: 12px; margin-bottom: 2px !important; } .hf[data-form="phone"] .pl-days { font-size: 14px; } .hf[data-form="phone"] .pl-own { font-size: 14px; }
.hf[data-form="phone"] .pl-there { flex: none; gap: 2px; font-size: 12.5px; } .hf[data-form="phone"] .pl-there .hf-go { align-self: flex-start; margin-top: 4px; }
.hf[data-form="phone"] .pl-last { align-self: flex-start; max-width: none; font-size: 14px; } .hf[data-form="phone"] .pl-last p + p { margin-top: 1px; } .hf[data-form="phone"] .pl-who { gap: 2px 10px; justify-content: flex-start; } .hf[data-form="phone"] .pl-who > span { flex-direction: row; gap: 5px; } .hf[data-form="phone"] .pl-who b { font-size: 12px; } .hf[data-form="phone"] .pl-may .hf-row { gap: 4px 8px; }
@media (prefers-reduced-motion: reduce) { .pl-ground > canvas + canvas { animation: none; } .pl *, .pl-told * { transition: none !important; } .pl-viviston [data-goes="true"], .pl-viviston [data-comes="true"] { animation: none; opacity: .45; } }
`;
