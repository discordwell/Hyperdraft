// The runs he keeps, as they are drawn: the button on a run's end, the leaves of his last runs on the title, and the page of
// one (KeptPage.tsx), a casebook in the pad's paper and navy (../pocket/style.ts) with red pencil on it.

import { asText } from "../../shared/theme/text.ts";
import { OVER_WINDOW } from "../../shared/layout/screens.ts";

export const KEPT_CSS = `
/* On a run's end: beside the way on, quiet. */
.end-keep { position: relative; display: flex; }
.end-keep .front-choice[data-small] { min-height: max(56px, var(--tap)); padding: 0 18px; font-size: max(30px, calc(var(--small) * 1.1)); background: color-mix(in srgb, var(--ink) 80%, transparent); box-shadow: inset 0 0 0 var(--stroke-hair) var(--line); }
.end-keep > p { position: absolute; right: 0; bottom: calc(100% + 10px); box-sizing: border-box; width: 420px; margin: 0; padding: 14px 18px; font-size: var(--small); line-height: 1.25; letter-spacing: 0; background: var(--slip); color: var(--slip-ink); }
/* A run by the last day torn off its calendar. */
.run-leaf { position: relative; display: block; width: var(--w); height: calc(var(--w) * 1.28); background: var(--slip); color: var(--form-ink); overflow: hidden; font-family: var(--font-display); }
.run-leaf[data-won] { background: var(--form-bar); }
.run-leaf-top { position: absolute; inset: 0 0 auto; z-index: 1; height: calc(var(--w) * 0.2); display: flex; align-items: center; justify-content: center; gap: calc(var(--w) * 0.14); background: var(--form-ink); }
.run-leaf-top > i { width: calc(var(--w) * 0.1); height: calc(var(--w) * 0.1); border-radius: 50%; background: var(--slip); }
.run-leaf-face { position: absolute; left: 0; bottom: 0; }
.run-leaf b { position: absolute; left: 0; bottom: 0; min-width: calc(var(--w) * 0.36); padding: 0 calc(var(--w) * 0.06); box-sizing: border-box; font-weight: 400; font-size: calc(var(--w) * 0.44); line-height: 1; text-align: center; background: inherit; background: var(--slip); }
.run-leaf[data-won] b { background: var(--form-bar); }
.run-leaf svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.run-leaf path { fill: none; stroke: var(--form-stamp); stroke-width: 3.4; stroke-linecap: round; stroke-opacity: 0.9; }
/* In the strip the title's menu leaves at the page's foot, and on a phone over the picture's. */
.last-runs { position: absolute; display: flex; align-items: flex-end; gap: calc(7px * var(--k, 1)); }
.front-room > .last-runs { left: calc(64px * var(--k)); top: calc(100% + 3px * var(--k)); }
.front-beside { position: absolute; pointer-events: none; }
.front-beside > .last-runs { right: 14px; bottom: 10px; gap: 6px; pointer-events: auto; }
.last-run { position: relative; flex: none; display: block; padding: 0; min-width: 0; min-height: 0; border: 0; border-radius: 0; background: none; }
span.last-run { opacity: 0.72; }
span.last-run:hover, span.last-run:focus-visible { opacity: 1; }
button.last-run:is(:hover, :focus-visible) { translate: 0 -2px; filter: none; outline: 2px solid var(--spot); }
.last-run-pin { position: absolute; left: 50%; top: -4px; width: 11px; height: 11px; margin-left: -5.5px; z-index: 2; border-radius: 50%; background: radial-gradient(circle at 35% 30%, var(--slip-lit), var(--form-stamp) 45%); box-shadow: 1px 2px 0 color-mix(in srgb, var(--paper-shade) 60%, transparent); }
.last-run-more { align-self: center; padding: 0 6px; color: var(--paper); font-size: var(--fs-md); }
/* The page of one. */
.kept-let { position: absolute; inset: 0; z-index: var(--z-dialog); pointer-events: none; outline: none; }
.kept-let::before { content: ""; position: absolute; inset: ${OVER_WINDOW}; background: color-mix(in srgb, var(--paper-shade) 55%, transparent); }
.kept-let[data-drawer="open"]::before { animation: pad-dim calc(200ms * var(--pace)) linear; }
.kept-let[data-drawer="going"] { transition: opacity calc(130ms * var(--pace)) linear; opacity: 0; }
.kept { --pad: 30px; position: absolute; left: 0; top: 0; transform-origin: 0 0; color: var(--slip-ink); font-family: var(--font-type); font-size: var(--small); line-height: 1.3; }
.kept > * { pointer-events: auto; }
.kept-let[data-drawer="open"] > .kept { animation: pad-in calc(200ms * var(--pace)) var(--ease-out); }
.kept i { display: block; }
.kept > i, .kept-top, .kept-spread, .kept > .kept-note { position: absolute; }
.kept-under { inset: 34px 26px 14px 34px; background: var(--form-under); box-shadow: 9px 10px 0 color-mix(in srgb, var(--paper-shade) 55%, transparent); }
.kept-paper { inset: 60px 34px 22px; background-size: 100% 100%; }
/* The signs in the page's corner lie over it, as over every sheet (Corner.tsx): on a page that has them its own buttons stand beside them. Regression (2026-12-25): opened from a lost run's last page its cross lay under them, and a press on it opened the map. */
.kept-top { inset: 20px 30px auto; height: 80px; box-sizing: border-box; padding: 0 max(30px, calc(var(--corner) - 10px)) 0 30px; display: flex; align-items: center; gap: 22px; background-size: 100% 100%; color: var(--slip); }
.kept-top h2 { font-size: 50px; line-height: 1; letter-spacing: 0.02em; white-space: nowrap; }
.kept-top .serif { font-size: var(--small); white-space: nowrap; }
.kept-staples { left: 34px; right: 34px; top: 92px; height: 28px; background-size: 335px 28px; pointer-events: none; }
.kept button { min-width: 0; min-height: 0; padding: 0; border: 0; border-radius: 0; background: none; color: inherit; letter-spacing: inherit; }
.kept-does { margin-left: auto; display: flex; align-items: center; gap: 26px; }
.kept .kept-word { font-family: var(--font-display); font-size: max(28px, calc(var(--small) * 1.15)); line-height: 1; min-height: max(48px, var(--tap)); text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 6px; white-space: nowrap; }
.kept .kept-word:disabled { opacity: 0.4; background: none; filter: none; text-decoration: none; }
.kept .kept-others { display: flex; align-items: center; gap: 12px; font-size: var(--small); }
.kept .kept-others .kept-word { width: max(40px, var(--tap)); font-size: 40px; text-decoration: none; }
.kept-asks { display: grid; text-align: center; }
.kept-asks > span { grid-area: 1 / 1; }
.kept-asks > [aria-hidden] { visibility: hidden; }
.kept .kept-word[data-asks] { color: var(--form-bar); }
.kept .kept-shut { width: max(56px, var(--tap)); height: max(56px, var(--tap)); font-family: var(--font-body); font-size: 40px; line-height: 1; }
.kept button:focus-visible { outline: 3px solid var(--form-bar); outline-offset: 2px; box-shadow: none; }
.kept > .kept-note { inset: 45% 20% auto; margin: 0; text-align: center; font-size: calc(var(--small) * 1.2); text-wrap: balance; }
.kept-spread { inset: 122px 58px 34px; display: grid; grid-template-columns: 740px 1fr; gap: 34px; }
.kept-city, .kept-side { min-width: 0; min-height: 0; display: flex; flex-direction: column; }
.kept-side { padding-left: 32px; border-left: 2px solid color-mix(in srgb, var(--form-ink) 40%, transparent); }
.kept-acts { flex: none; display: flex; gap: 26px; height: 44px; align-items: center; }
.kept .kept-acts button { position: relative; min-height: max(40px, var(--tap)); font-family: var(--font-display); font-size: 30px; line-height: 1; color: var(--form-ink); opacity: 0.7; }
.kept .kept-acts button[aria-selected="true"] { opacity: 1; border-bottom: 5px solid var(--form-stamp); }
.kept-map { position: relative; flex: none; width: 100%; aspect-ratio: 1.6; overflow: hidden; background: var(--ink); box-shadow: inset 0 0 0 2px var(--form-ink); }
.kept-map > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.kept-map polyline { fill: none; stroke: var(--form-stamp); stroke-width: 7; stroke-linejoin: round; stroke-linecap: round; stroke-dasharray: 18 13; }
.kept .kept-pin { position: absolute; width: 38px; height: 42px; translate: -50% -50%; font-size: 30px; line-height: 42px; text-align: center; background: var(--slip); color: var(--form-ink); box-shadow: inset 0 7px 0 var(--form-ink), 2px 3px 0 color-mix(in srgb, var(--paper-shade) 60%, transparent); }
.kept .kept-pin:is(:hover, :focus-visible, [data-on]) { background: var(--form-bar); z-index: 1; }
.kept .kept-pin[data-last] { background: var(--form-stamp); color: var(--slip-lit); box-shadow: 2px 3px 0 color-mix(in srgb, var(--paper-shade) 60%, transparent); }
.kept-days { flex: 0 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; outline: none; padding-right: 10px; }
.kept h3 { font-size: 30px; line-height: 1.1; color: var(--form-ink); }
.kept p { margin: 0; }
.kept-day { display: flex; gap: 18px; padding: 12px 0 16px; }
.kept-day + .kept-day { border-top: 2px dotted color-mix(in srgb, var(--form-ink) 45%, transparent); }
.kept-date { flex: none; width: 48px; height: 54px; font-size: 40px; line-height: 56px; text-align: center; color: var(--form-ink); background: var(--slip-lit); box-shadow: inset 0 8px 0 var(--form-ink), 0 0 0 1.5px var(--form-ink); }
.kept-date[data-kind="boss"], .kept-date[data-kind="elite"] { box-shadow: inset 0 8px 0 var(--form-stamp), 0 0 0 1.5px var(--form-stamp); }
.kept-told { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
.kept h3 small { margin-left: 14px; font-family: var(--font-type); font-size: var(--small); letter-spacing: 0; text-transform: none; color: var(--slip-ink); }
.kept-else { display: flex; flex-wrap: wrap; gap: 2px 18px; opacity: 0.75; }
.kept-else s { text-decoration-color: var(--form-stamp); text-decoration-thickness: 2px; }
.kept-row { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
.kept-sum { display: inline-flex; align-items: center; gap: 6px; font-size: 28px; line-height: 1; color: var(--form-ink); --cut: var(--slip); }
.kept-sum[data-less] { color: var(--form-stamp); }
.kept-foe { position: relative; display: inline-flex; align-items: flex-end; }
.kept-foe b, .kept-card b { font-weight: 400; font-size: 24px; line-height: 1; color: var(--form-ink); }
.kept-lost { padding: 2px 12px; rotate: -4deg; font-family: var(--font-display); font-weight: 400; font-size: 30px; line-height: 1; text-transform: uppercase; color: var(--form-stamp); border: 4px solid var(--form-stamp); }
.kept-shelf { align-items: flex-start; }
.kept-priced { display: inline-flex; flex-direction: column; align-items: center; gap: 10px; }
[data-kept-offer] > .kept-row + .kept-row { margin-top: 10px; }
.kept-turns { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.kept-turn { box-sizing: border-box; min-width: 46px; height: 48px; padding: 3px 6px; display: inline-flex; flex-direction: column; align-items: center; justify-content: space-between; line-height: 1; color: var(--form-ink); border: 1.5px solid color-mix(in srgb, var(--form-ink) 60%, transparent); }
.kept-turn small { font-size: 17px; opacity: 0.8; }
.kept-turn b { font-weight: 400; font-size: 24px; color: var(--form-stamp); }
.kept-turn b[data-got] { color: var(--form-ink); }
.kept-card { position: relative; flex: none; display: inline-block; width: 92px; height: 70px; border: 2px solid var(--form-ink); background: var(--ink); }
.kept-card > b { position: absolute; right: 0; bottom: 0; padding: 1px 4px; background: var(--slip); }
.kept-relic { position: relative; display: inline-flex; }
.kept-relic > span { display: block; }
.kept [data-kept-card="left"] { opacity: 0.45; }
.kept-ring { position: absolute; inset: -7px -8px; width: calc(100% + 16px); height: calc(100% + 14px); fill: none; stroke: var(--form-stamp); stroke-width: 4; stroke-linecap: round; pointer-events: none; }
.kept-ring path { vector-effect: non-scaling-stroke; }
.kept-ends { flex: 1 1 0; min-height: 0; margin-top: 12px; display: flex; flex-direction: column; gap: 8px; }
.kept-ends .kept-sum { margin-left: 8px; }
.kept-ends .kept-row { flex: none; gap: 6px 10px; }
/* The whole deck in what the map leaves: the more cards, the smaller each. */
.kept-deck { display: flex; flex-wrap: wrap; gap: 5px; --card: 88px; }
.kept-deck[data-many="more"] { --card: 69px; }
.kept-deck[data-many="most"] { --card: 56px; }
.kept[data-kept="desk"] .kept-deck .kept-card { box-sizing: border-box; width: var(--card); height: calc(var(--card) * 0.76); }
/* The strip that says there is more, on this paper. */
.kept [data-scroll-more] { background: none !important; border-top: 2px dotted color-mix(in srgb, var(--form-ink) 45%, transparent) !important; color: var(--form-ink); }
.kept[data-kept="desk"] .kept-ends { overflow-y: auto; }
/* On a phone the days have most of the page, and what he had at the end lies under the last of them. */
.kept[data-kept="phone"] { font-size: ${asText(13)}; }
.kept[data-kept="phone"] :is(.kept-under, .kept-staples) { display: none; }
.kept[data-kept="phone"] .kept-paper { inset: 30px 0 0; }
.kept[data-kept="phone"] .kept-top { inset: 0 0 auto; height: 46px; padding: 0 max(14px, calc(var(--corner) + 8px)) 0 14px; gap: 12px; }
.kept[data-kept="phone"] .kept-top h2 { font-size: 24px; }
.kept[data-kept="phone"] .kept-does { gap: 14px; }
.kept[data-kept="phone"] .kept-word { font-size: 19px; min-height: 44px; min-width: 44px; text-underline-offset: 4px; }
.kept[data-kept="phone"] .kept-others { gap: 0; }
.kept[data-kept="phone"] .kept-others .kept-word { font-size: 26px; }
.kept[data-kept="phone"] .kept-shut { font-size: 24px; }
.kept[data-kept="phone"] .kept-spread { inset: 48px 12px 4px; grid-template-columns: 40% 1fr; gap: 12px; }
.kept[data-kept="phone"] .kept-side { padding-left: 12px; border-left-width: 1px; }
.kept[data-kept="phone"] .kept-acts { height: 44px; gap: 12px; }
.kept[data-kept="phone"] .kept-acts button { min-width: 44px; font-size: 20px; border-bottom-width: 3px; }
.kept[data-kept="phone"] .kept-pin { width: 24px; height: 26px; font-size: 18px; line-height: 27px; box-shadow: inset 0 4px 0 var(--form-ink); }
.kept[data-kept="phone"] .kept-pin::after { content: ""; position: absolute; inset: -9px -10px; }
.kept[data-kept="phone"] h3 { font-size: 19px; }
.kept[data-kept="phone"] h3 small { margin-left: 8px; font-size: ${asText(12)}; }
.kept[data-kept="phone"] .kept-day { gap: 10px; padding: 8px 0 10px; }
.kept[data-kept="phone"] .kept-date { width: 30px; height: 34px; font-size: 24px; line-height: 36px; box-shadow: inset 0 5px 0 var(--form-ink), 0 0 0 1px var(--form-ink); }
.kept[data-kept="phone"] .kept-told { gap: 6px; }
.kept[data-kept="phone"] .kept-sum { font-size: 20px; }
.kept[data-kept="phone"] .kept-turn { min-width: 40px; height: 40px; }
.kept[data-kept="phone"] .kept-turn small { font-size: 13px; }
.kept[data-kept="phone"] .kept-turn b { font-size: 18px; }
.kept[data-kept="phone"] .kept-card { width: 64px; height: 48px; }
.kept[data-kept="phone"] .kept-lost { font-size: 20px; border-width: 3px; }
`;
