// How his things look (His.tsx). By itself: the title's first script carries every page's styles and nothing of the game
// (test/run/door.test.ts).
export const HIS_CSS = `
.fight-kept { position: absolute; top: 6px; right: calc(var(--his-tabs) + 10px); display: flex; align-items: center; gap: 8px; height: calc(var(--tab-h) - 8px); color: var(--paper); }
.fight-kept .leaf-photo { position: relative; display: block; width: 46px; height: 46px; box-sizing: border-box; padding: 3px; background: #f3ecda; }
.fight-kept .paper-clip { width: 14px; left: 26px; top: -12px; }
.fight-purse { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; background: #f3ecda; color: #1d1a19; --cut: #f3ecda; box-shadow: 3px 4px 0 rgb(20 14 12 / 0.5); visibility: hidden; }
.fight-purse[data-out] { visibility: visible; }
.fight-purse .leaf-purse { font-size: 32px; }
[data-form="phone"] .fight-purse .leaf-purse { font-size: 20px; }

.his { position: absolute; inset: 0; pointer-events: none; color: var(--ink); font-family: var(--font-display); letter-spacing: 0.02em; }
.his > * { pointer-events: auto; }
.his-leaf { position: absolute; font-family: var(--font-display); letter-spacing: 0.02em; background-size: calc(276 / 270 * 100%) auto; background-repeat: no-repeat; font-size: calc(var(--his-k) * 1px); box-sizing: border-box; padding: 49em 14em 0 18em; }
.his-leaf > * { display: flex; align-items: center; }
.leaf-day { gap: 10em; height: 36em; color: var(--ink); }
.leaf-day b, .leaf-hp b { font-weight: 400; }
.leaf-day b { font-size: 44em; line-height: 0.9; }
.leaf-days { display: inline-flex; gap: 2em; }
.leaf-days i { box-sizing: border-box; width: 10em; height: 13em; border: max(1px, 1.6em) solid var(--ink); }
.leaf-days i[data-last] { background: var(--ink); }
.leaf-days i[data-gone] { background: color-mix(in srgb, var(--ink) 55%, transparent); }
.leaf-days i[data-today] { background: var(--mark); border-color: var(--mark); }
.leaf-hp { gap: 9em; height: 76em; color: var(--mark); --cut: var(--paper); }
.leaf-hp svg { width: 50em; height: 50em; }
.leaf-hp b { font-size: 84em; line-height: 0.9; color: #1d1a19; font-variant-numeric: tabular-nums; }
.leaf-hp small { font-size: 32em; line-height: 1.37; align-self: flex-end; margin-left: -0.12em; color: #6d5f52; }
.leaf-hp[data-wide] { gap: 5em; }
.leaf-hp[data-wide] svg { width: 38em; height: 38em; }
.leaf-hp[data-wide] b { font-size: 70em; }
.leaf-purse svg { width: 0.72em; height: 0.72em; }
.leaf-purse { display: inline-flex; align-items: center; gap: 0.14em; --cut: #f3ecda; width: max-content; font-size: 46em; line-height: 0.96; color: #1d1a19; font-variant-numeric: tabular-nums; }
.his-leaf > .leaf-photo { position: absolute; display: block; right: 10em; bottom: 10em; width: 58em; height: 58em; rotate: 4deg; box-sizing: border-box; padding: 3em; background: #f3ecda; box-shadow: 3em 4em 0 rgb(20 14 12 / 0.45); }
.leaf-photo > span { display: block; width: 100%; height: 100%; overflow: hidden; background: var(--ink); }
.paper-clip { position: absolute; width: 18em; left: 32em; top: -18em; fill: none; stroke-linecap: round; overflow: visible; }
/* At home: the wall's own calendar, a higher leaf, and the slip on the block that lies on the desk. */
.wall-leaf { background: none; padding: 6em 8em 0 13em; pointer-events: none; }
.wall-leaf > * { pointer-events: auto; }
.wall-leaf .leaf-day:first-child { height: 40em; margin-left: 2em; }
.wall-leaf .leaf-day b { font-size: 56em; }
.wall-leaf .leaf-hp { height: 100em; gap: 5em; }
.wall-leaf .leaf-hp svg { width: 42em; height: 42em; }
.wall-leaf .leaf-hp b { font-size: 92em; }
.wall-leaf .leaf-hp small { font-size: 26em; line-height: 1.9; }
.wall-leaf .leaf-hp[data-wide] svg { width: 28em; height: 28em; }
.wall-leaf .leaf-hp[data-wide] b { font-size: 68em; }
.wall-leaf .leaf-purse { width: auto; font-size: 54em; line-height: 1.2; border-top: 0.04em solid color-mix(in srgb, var(--ink) 45%, transparent); padding-top: 0.07em; }
.wall-leaf .leaf-day:last-of-type { height: 20em; }
.wall-leaf .leaf-days { gap: 1.5em; }
.wall-owes { position: absolute; display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
.desk-slip { position: absolute; left: 25.7%; top: 77.5%; width: 2.5%; height: 2.9%; display: grid; place-items: center; background: #f3ecda; color: #1d1a19; font-family: var(--font-display); font-size: calc(var(--his-k) * 34px); line-height: 1; box-shadow: 2px 2px 0 rgb(20 14 12 / 0.5); pointer-events: none; }
.his-under { position: absolute; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; pointer-events: none; }
.his-under > * { pointer-events: auto; }
.leaf-card { margin-top: -10px; padding: 11px 10px 4px; background: #f3ecda; color: var(--ink); border-bottom: 3px solid var(--aim-line); box-shadow: 3px 4px 0 rgb(20 14 12 / 0.45); font-size: 17px; line-height: 1; white-space: nowrap; }
.his-kept { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; min-width: 0; min-height: 0; padding: 0; background: none; border: 0; color: var(--paper); font-size: 30px; }
button.his-kept:focus-visible { outline: 3px solid var(--paper); }
.his-kept > span, .his-kept [data-relic-id] { display: block; }
.his-block-at { position: absolute; }
.his-block { position: relative; display: block; width: 100%; height: 100%; min-width: 0; min-height: 0; padding: 0; border: 0; background-color: transparent; background-size: calc(205 / 200 * 100%) auto; background-repeat: no-repeat; container-type: size; }
.block-slip { position: absolute; left: 12%; bottom: 7%; min-width: 31cqw; padding: 0 5cqw; box-sizing: border-box; background: #f3ecda; color: #1d1a19; font-family: var(--font-display); font-size: 23cqw; line-height: 24cqw; text-align: center; letter-spacing: 0.02em; box-shadow: 2px 3px 0 rgb(20 14 12 / 0.5); }
.paper-tabs { position: absolute; top: 0; right: var(--tabs-right); display: flex; gap: var(--tab-gap); }
.paper-tab { position: relative; flex: none; width: var(--tab-w); height: var(--tab-h); min-width: 0; min-height: 0; padding: 0; border: 0; background: none; color: #1d1a19; font-family: var(--font-display); font-size: calc(var(--tab-w) * 0.66); line-height: 1; }
.paper-tab::before, .paper-tab::after { content: ""; position: absolute; inset: 0; clip-path: polygon(0 0, 100% 0, 100% 80%, 86% 100%, 14% 100%, 0 80%); background: #f3ecda; }
.paper-tab::before { translate: 4px 5px; background: rgb(20 14 12 / 0.5); }
.paper-tab > span { position: relative; z-index: 1; display: grid; place-items: center; width: 100%; height: 92%; }
.paper-tab svg { width: 56%; height: auto; }
.paper-tab small { position: absolute; right: 7%; top: 5%; font-size: max(17px, 0.46em); line-height: 1; color: var(--mark); }
.paper-tab:hover::after { background: #fffaf0; }
.his-unsaved { position: absolute; right: var(--tabs-right); top: calc(var(--his-head) + 12px); padding: 4px 10px; background: #f3ecda; color: #1d1a19; letter-spacing: 0; font-family: var(--font-body); }
`;
