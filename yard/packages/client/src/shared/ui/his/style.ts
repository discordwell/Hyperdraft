// How his things look (His.tsx). By itself: the title's first script carries every page's styles and nothing of the game
// (test/run/door.test.ts).
import { asText } from "../../theme/text.ts";

export const HIS_CSS = `
.fight-kept { position: absolute; top: 6px; right: calc(var(--his-tabs) + 10px); display: flex; align-items: center; gap: 8px; height: calc(var(--tab-h) - 8px); color: var(--paper); }
[data-form="phone"] .fight-kept { right: calc(var(--his-signs) + 10px); }
[data-form="phone"] .fight-kept .kit-slots, .fight-kept[data-rows="2"] .kit-slots { display: grid; grid-template-columns: auto auto; }
/* On a phone the picture runs up behind them: how many there are is read on a dark slip. */
[data-form="phone"] .fight-kept .his-kept:has([data-relic-count]) { padding: 0 5px 0 2px; font-size: 24px; background: color-mix(in srgb, var(--ink) 80%, transparent); }
.fight-kept .leaf-photo { position: relative; display: block; width: 46px; height: 46px; box-sizing: border-box; padding: 3px; background: var(--slip); }
[data-form="phone"] .fight-kept .leaf-photo { width: 40px; height: 40px; }
.fight-kept .paper-clip { width: 14px; left: 26px; top: -12px; }
.fight-purse { display: inline-flex; align-items: center; gap: 5px; padding: 3px 10px; background: var(--slip); color: var(--slip-ink); --cut: var(--slip); box-shadow: 3px 4px 0 color-mix(in srgb, var(--paper-shade) 50%, transparent); visibility: hidden; }
.fight-purse[data-out] { visibility: visible; }
.fight-purse .leaf-purse { font-size: 32px; }
[data-form="phone"] .fight-purse { padding: 3px 6px; }
[data-form="phone"] .fight-purse .leaf-purse { font-size: 20px; }

/* One page moves over another: neither has them, and the one pair lies over both (His.tsx HisGoes). */
[data-his="away"] :is([data-region="run-bar"], .wall-leaf, .desk-slip, .cal-fall) { visibility: hidden; }
.his-goes { position: absolute; inset: 0; z-index: calc(var(--z-flight) + 1); pointer-events: none; }
.his { position: absolute; inset: 0; pointer-events: none; color: var(--ink); font-family: var(--font-display); letter-spacing: 0.02em; }
.his > * { pointer-events: auto; }
/* The strip his things lie on in a fight is not one of them: on a phone it lay over the sign of the case's odd rule, and a finger held there read nothing (2026-12-24). */
.his > .fight-kept { pointer-events: none; }
.his > .fight-kept > * { pointer-events: auto; }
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
.leaf-hp b { font-size: 84em; line-height: 0.9; color: var(--slip-ink); font-variant-numeric: tabular-nums; }
.leaf-hp small { font-size: 32em; line-height: 1.37; align-self: flex-end; margin-left: -0.12em; color: var(--slip-soft); }
.leaf-hp[data-wide] { gap: 5em; }
.leaf-hp[data-wide] svg { width: 38em; height: 38em; }
.leaf-hp[data-wide] b { font-size: 70em; }
.leaf-purse svg { width: 0.72em; height: 0.72em; }
.leaf-purse { display: inline-flex; align-items: center; gap: 0.14em; --cut: var(--slip); width: max-content; font-size: 46em; line-height: 0.96; color: var(--slip-ink); font-variant-numeric: tabular-nums; }
.his-leaf > .leaf-photo { position: absolute; display: block; right: 10em; bottom: 10em; width: 58em; height: 58em; rotate: 4deg; box-sizing: border-box; padding: 3em; background: var(--slip); box-shadow: 3em 4em 0 color-mix(in srgb, var(--paper-shade) 45%, transparent); }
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
/* The leaf on the wall is small: the photograph hangs from its edge, clear of the money and of the days. */
.wall-leaf > .leaf-photo { right: -32em; bottom: 34em; }
.wall-leaf > .wall-off { position: absolute; right: 12em; top: 9em; color: var(--slip-ink); }
.wall-owes { position: absolute; display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
/* As high as its number, which on a phone's small desk stood out under it. */
.desk-slip { position: absolute; left: 25.7%; bottom: 19.6%; min-width: 2.5%; min-height: 2.9%; padding: 0 0.12em; box-sizing: border-box; display: grid; place-items: center; background: var(--slip); color: var(--slip-ink); font-family: var(--font-display); font-size: calc(var(--his-k) * 34px); line-height: 1; box-shadow: 2px 2px 0 color-mix(in srgb, var(--paper-shade) 50%, transparent); pointer-events: none; }
.his-under { position: absolute; display: flex; flex-direction: column; align-items: flex-start; gap: 6px; pointer-events: none; }
.his-under > * { pointer-events: auto; }
.leaf-card { margin-top: -10px; padding: 11px 10px 4px; background: var(--slip); color: var(--ink); border-bottom: 3px solid var(--aim-line); box-shadow: 3px 4px 0 color-mix(in srgb, var(--paper-shade) 45%, transparent); font-size: ${asText(17)}; line-height: 1; white-space: nowrap; }
/* On a phone the longest of the names grows no wider than his column, or it lies on the page's first card. */
[data-form="phone"] .leaf-card { padding-inline: calc(10px - 13px * var(--text-more, 0)); font-size: calc(17px + 8px * var(--text-more, 0)); }
.his-kept { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 8px; min-width: 0; min-height: 0; padding: 0; background: none; border: 0; color: var(--paper); font-size: 30px; }
button.his-kept:focus-visible { outline: 3px solid var(--paper); }
.his-kept > span, .his-kept [data-relic-id] { display: block; }
.his-block-at { position: absolute; }
.his-block { position: relative; display: block; width: 100%; height: 100%; min-width: 0; min-height: 0; padding: 0; border: 0; background-color: transparent; background-size: calc(205 / 200 * 100%) auto; background-repeat: no-repeat; container-type: size; }
.block-slip { position: absolute; left: 12%; bottom: 7%; min-width: 31cqw; padding: 0 5cqw; box-sizing: border-box; background: var(--slip); color: var(--slip-ink); font-family: var(--font-display); font-size: 23cqw; line-height: 24cqw; text-align: center; letter-spacing: 0.02em; box-shadow: 2px 3px 0 color-mix(in srgb, var(--paper-shade) 50%, transparent); }
button.undo-press { position: absolute; min-width: 0; min-height: 0; padding: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; --cut: var(--slip); background: var(--slip); color: var(--slip-ink); border: none; border-radius: 0; box-shadow: 3px 4px 0 color-mix(in srgb, var(--paper-shade) 50%, transparent); }
button.undo-press:hover { background: var(--slip-lit); }
.way-back { position: absolute; box-sizing: border-box; padding: 6px 0; overflow-y: auto; overscroll-behavior: contain; pointer-events: auto; background: var(--slip); color: var(--slip-ink); box-shadow: 4px 5px 0 color-mix(in srgb, var(--paper-shade) 55%, transparent); }
.way-back button { --cut: transparent; display: flex; align-items: baseline; gap: 10px; width: 100%; min-width: 0; min-height: 32px; padding: 4px 12px; border: 0; border-radius: 0; box-shadow: none; background: none; color: inherit; font: inherit; font-size: ${asText(17)}; line-height: 1.25; text-align: left; letter-spacing: 0; text-transform: none; }
.way-back button > b { flex: none; width: 54px; font-family: var(--font-display); font-weight: 400; font-size: ${asText(18)}; white-space: nowrap; }
.way-back button:is(:hover, :focus-visible) { background: color-mix(in srgb, var(--slip-ink) 12%, transparent); }
.way-back button[data-where="here"] { background: var(--slip-ink); color: var(--slip); }
.way-back button[data-where="ahead"] > span { opacity: 0.7; }
.way-back button > span { display: flex; flex-wrap: wrap; align-items: center; gap: 2px 10px; min-width: 0; }
.way-took { display: inline-flex; align-items: center; gap: 5px; min-width: 0; font-size: ${asText(15)}; }
.way-took > i { flex: none; width: 32px; height: 24px; overflow: hidden; }
.way-back p { margin: 4px 0 0; padding: 6px 12px 4px; border-top: 1px solid color-mix(in srgb, var(--slip-ink) 35%, transparent); font-size: ${asText(15)}; line-height: 1.3; }
[data-form="phone"] .way-back button { min-height: 44px; align-items: center; }
.paper-tabs { position: absolute; top: 0; right: var(--tabs-right); display: flex; gap: var(--tab-gap); }
.paper-tab { position: relative; flex: none; width: var(--tab-w); height: var(--tab-h); min-width: 0; min-height: 0; padding: 0; border: 0; background: none; color: var(--slip-ink); font-family: var(--font-display); font-size: calc(var(--tab-w) * 0.66); line-height: 1; }
.paper-tab::before, .paper-tab::after { content: ""; position: absolute; inset: 0; clip-path: polygon(0 0, 100% 0, 100% 80%, 86% 100%, 14% 100%, 0 80%); background: var(--slip); }
.paper-tab::before { translate: 4px 5px; background: color-mix(in srgb, var(--paper-shade) 50%, transparent); }
.paper-tab > span { position: relative; z-index: 1; display: grid; place-items: center; width: 100%; height: 92%; }
.paper-tab svg { width: 56%; height: auto; }
.paper-tab small { position: absolute; right: 7%; top: 5%; font-size: max(17px, 0.46em); line-height: 1; color: var(--mark); }
.paper-tabs[data-on-paper] .paper-tab::after { background: color-mix(in srgb, var(--slip) 86%, var(--ink)); }
.paper-tab.paper-tab:hover::after { background: var(--slip-lit); }
.paper-tab[data-open]::before, .paper-tab[data-open]::after { bottom: -7px; }
.his-unsaved { position: absolute; right: var(--tabs-right); top: calc(var(--his-head) + 12px); padding: 4px 10px; background: var(--slip); color: var(--slip-ink); letter-spacing: 0; font-family: var(--font-body); }
/* In a fight the signs over his foes hang there: it is said as each begins, and gives them back their place. */
.fight-kept ~ .his-unsaved { animation: unsaved-said 0.3s 10s forwards; }
@keyframes unsaved-said { to { opacity: 0; visibility: hidden; } }
`;
