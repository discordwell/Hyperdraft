// The old chart, drawn on water. It goes with `sea.ts` as soon as the new chart is in: nothing else uses a rule of it.

const T = (ink: string, share: number): string => `color-mix(in srgb, var(--game-${ink}) ${share}%, transparent)`;

export const OLD_CHART_CSS = `
.hf-sea { position: absolute; inset: 0; width: 100%; height: 100%; }
body[data-page-kind="title"] .hf-sea { display: none; }
.hf-paper { background: linear-gradient(172deg, #f6f1e6, #ece5d8 38%, #e0d7c8); color: #1c1f22; box-shadow: 0 14px 34px rgb(0 0 0 / .5); }
/* The chart. */
.hf-chart { position: absolute; left: 0; width: 100%; height: calc(100% + var(--bar)); color: #1c1f22; }
.hf-sheet { position: absolute; left: 28px; font-family: var(--font-display); font-style: italic; font-size: 17px; opacity: .8; }
.hf-act { position: absolute; text-align: center; font-family: var(--font-display); font-size: 21px; line-height: 1.25; }
.hf-lanes { position: absolute; inset: 0; }
.hf-lanes path { fill: none; stroke-linecap: round; }
.hf-lanes .under { stroke: ${T("chalk", 40)}; stroke-width: 6; }
.hf-lanes .lane { stroke: ${T("ink", 52)}; stroke-width: 1.7; stroke-dasharray: 1.5 6; }
.hf-lanes .tick { stroke: #1c1f22; stroke-width: 2.4; opacity: .7; }
.hf-lanes .rope { stroke: #5b1a33; stroke-width: 2.2; }
.hf-lanes g[data-lit="true"] .lane { stroke: #5b1a33; stroke-width: 4.5; stroke-dasharray: none; }
.hf-lanes g[data-lit="true"] .under { stroke: ${T("chalk", 85)}; stroke-width: 10; }
.hf-lanes g[data-lit="true"] .tick { stroke: #5b1a33; stroke-width: 4; opacity: 1; }
.hf-stop-at, .hf .hf-stop { position: absolute; display: grid; place-items: center; place-content: center; }
.hf-stop-at > .hf-stop { inset: 0; width: 100%; height: 100%; }
.hf-stop { color: #1c1f22; transition: transform .15s; }
.hf-stop[data-lit="true"], .hf-stop:hover:not(span) { transform: scale(1.14); }
.hf-stop[data-open="false"] { opacity: .74; }
.hf-spent { width: 15px; height: 15px; border-radius: 50%; border: 2px solid ${T("ink", 48)}; background: ${T("chalk", 40)}; }
.hf-stop[data-here="true"] .hf-spent { width: 19px; height: 19px; border: 3px solid #5b1a33; background: var(--game-chalk); box-shadow: 0 0 0 3px ${T("chalk", 60)}; }
.hf-buoy { display: grid; place-items: center; width: 50px; height: 50px; border-radius: 52% 48% 50% 50%; color: #1c6863; background: radial-gradient(circle at 36% 28%, #ffffff, var(--game-bone) 70%); box-shadow: 0 0 0 1.6px color-mix(in srgb, #1c6863 70%, transparent), 0 4px 9px color-mix(in srgb, #14211f 34%, transparent); }
.hf-stop[data-lit="true"] .hf-buoy { box-shadow: 0 0 0 3px #5b1a33, 0 5px 12px color-mix(in srgb, #14211f 40%, transparent); }
.hf-fleet { position: relative; display: flex; flex-wrap: wrap; justify-content: center; align-items: flex-end; gap: 0 2px; color: var(--game-steel); filter: drop-shadow(0 0 2px ${T("chalk", 90)}) drop-shadow(0 0 5px ${T("chalk", 70)}); width: max-content; max-width: 118px; }
/* A press on a fleet that is larger than its stop belongs to whatever lies there. */
.hf-stop > * { pointer-events: none; } .hf-fleet .hf-mark { position: absolute; right: 1px; bottom: -4px; color: #5b1a33; }
.hf-stop[data-lit="true"] .hf-fleet { color: var(--game-hurt); }
.hf-city { position: absolute; text-align: center; color: #1c1f22; } .hf-city b { display: block; font-family: var(--font-display); font-size: 21px; line-height: 1; margin-top: 2px; } .hf-city small { display: block; font-size: 14px; line-height: 1.15; margin-top: 3px; text-wrap: balance; }
.hf-city { padding: 6px 6px 5px; background: #ffffff; box-shadow: 0 5px 14px color-mix(in srgb, #14211f 42%, transparent); transform: rotate(1.6deg); } .hf-city > span { display: grid; overflow: hidden; background: #0c1216 58% 24% / 190%; } .hf-city > span > i { background: #06090c; opacity: 0; filter: blur(3px); margin: -3px; transition: opacity 1s; } .hf-city > span > i[data-lit="false"] { opacity: .86; } .hf-city > span > i[data-goes="true"] { animation: hf-goes .55s infinite alternate; } @keyframes hf-goes { from { opacity: .1; } to { opacity: .8; } }
.hf-strip { position: absolute; left: 190px; width: fit-content; min-width: 470px; max-width: calc(100% - 214px); bottom: 16px; height: 190px; padding: 16px 24px; display: flex; gap: 30px; align-items: stretch; border-radius: 14px 20px 12px 22px / 18px 12px 20px 14px; }
.hf[data-page="chart"] .hf-undo { color: #1c1f22; max-width: 158px; text-align: left; bottom: 74px; }
.hf-strip section { min-width: 0; } .hf-strip h2 { font-size: 27px; } .hf-strip h3 { font-size: 16px; opacity: .72; margin-bottom: 6px !important; }
.hf-there { flex: 0 0 240px; display: flex; flex-direction: column; gap: 6px; } .hf-there[data-full="true"] { flex-basis: 330px; gap: 4px; }
.hf-cost-days { font-family: var(--font-display); font-size: 19px; } .hf-cost-days span { opacity: .75; }
.hf-strip[data-tight="true"] { gap: 20px; padding: 16px 20px; } .hf-strip[data-tight="true"] .hf-there { flex-basis: 206px; font-size: 14px; } .hf-strip[data-tight="true"] .hf-there[data-full="true"] { flex-basis: 296px; } .hf-strip[data-tight="true"] .hf-cost-days { font-size: 17px; } .hf-strip[data-tight="true"] .hf-pays { flex-basis: 176px; font-size: 14px; }
.hf-who { flex: 0 0 auto; display: flex; align-items: center; justify-content: center; gap: 4px 14px; color: var(--game-steel); } .hf-who > span { display: flex; flex-direction: column; align-items: center; } .hf-who b { font-size: 14px; max-width: 130px; text-align: center; line-height: 1.1; } .hf-who .hf-times { opacity: 1; font-style: normal; font-size: 1em; }
.hf-own { font-size: 17px; margin-top: -5px !important; }
.hf-who[data-crowd="true"] { flex-wrap: wrap; align-content: center; justify-content: flex-start; gap: 4px 10px; } .hf-who[data-crowd="true"] > span { width: 111px; } .hf-strip[data-tight="true"] .hf-who[data-crowd="true"] { gap: 4px 6px; } .hf-strip[data-tight="true"] .hf-who[data-crowd="true"] > span { width: 104px; } .hf-who[data-crowd="true"] b { font-size: 13px; line-height: 1; }
.hf-may { flex: 1 1 auto; } .hf-may .hf-row { flex-wrap: wrap; justify-content: flex-start; align-items: flex-start; gap: 4px 8px; }
.hf-pays { flex: 0 0 210px; font-size: 15px; }
.hf-legend { width: 1400px; max-width: 100%; list-style: none; margin: 0; padding: 0; display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px 26px; flex: 1; } .hf-legend li { display: flex; align-items: center; gap: 12px; } .hf-legend li > :first-child { flex: 0 0 56px; justify-content: center; color: #1c6863; display: flex; } .hf-legend .hf-fleet { color: var(--game-steel) !important; } .hf-legend b { display: block; font-family: var(--font-display); font-size: 17px; } .hf-legend small { display: block; line-height: 1.2; }
.hf-legend li.hf-next { display: block; align-self: center; } .hf-legend li.hf-next > * { display: block; color: inherit; } .hf-legend .hf-next b { font-family: inherit; font-size: 16px; line-height: 1.2; color: #1c1f22; } .hf-legend .hf-next b + b { margin-top: 5px; } .hf-legend .hf-next:has(> :nth-child(3)) b { font-size: 14.5px; } .hf-legend .hf-next b:nth-child(3) { margin-top: 3px; } .hf-legend .hf-next .hf-bad { color: #5b1a33; } .hf-legend .hf-next small { font-size: 14px; opacity: .8; }

.hf[data-form="phone"] .hf-act { font-size: 13px; } .hf[data-form="phone"] .hf-buoy { width: 32px; height: 32px; } .hf[data-form="phone"] .hf-spent { width: 10px; height: 10px; } .hf[data-form="phone"] .hf-fleet { max-width: 76px; } .hf[data-form="phone"] .hf-city b { font-size: 12px; } .hf[data-form="phone"] .hf-city small { font-size: 10.5px; }
.hf[data-form="phone"] .hf-strip { width: 470px; height: auto; max-height: 292px; left: auto; right: 10px; bottom: auto; top: 6px; padding: 10px 14px; flex-direction: column; gap: 6px; } .hf[data-form="phone"] .hf-strip[data-left="true"] { right: auto; left: 10px; } .hf[data-form="phone"] .hf-strip h2 { font-size: 17px; } .hf[data-form="phone"] .hf-strip h3 { font-size: 12px; margin-bottom: 2px !important; } .hf[data-form="phone"] .hf-cost-days { font-size: 14px; } .hf[data-form="phone"] .hf-there { flex: none; gap: 2px; } .hf[data-form="phone"] .hf-who { gap: 2px 10px; max-width: none; } .hf[data-form="phone"] .hf-who > span { flex-direction: row; gap: 5px; } .hf[data-form="phone"] .hf-who b { font-size: 11px; } .hf[data-form="phone"] .hf-may .hf-row { gap: 4px 8px; }
`;
