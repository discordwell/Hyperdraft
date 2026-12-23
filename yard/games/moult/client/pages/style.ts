// The pages between fights: words and cards on the vellum, a picture in its frame beside them, thin rules. Sizes are in
// `--u` (page.tsx).

import { MANNER } from "../book/manner.ts";
import { INK } from "../skin.tsx";
import { ACTED_CSS } from "./acted.tsx";
import { BREATH_CSS } from "./figures.tsx";
import { WHERE_CSS } from "./where.tsx";
import { LEAF_CSS } from "./leaf.ts";
import { OYSTER_CSS } from "./oyster.tsx";
import { PHONE_CSS } from "./phone.ts";
import { DEALS, GROWS_MS, SLEEPS, TAKES_MS } from "./times.ts";

const PAGE = `
.m-page { position: absolute; inset: 0; overflow: hidden; background: ${INK.chalk}; color: ${INK.iron}; }
.m-page h1, .m-page h2 { font-family: var(--font-display); font-weight: 600; margin: 0; line-height: 1; }
.m-page p { margin: 0; }
.m-beside { position: absolute; }
.m-beside > .m-picture { width: calc(100% - 2 * var(--in)); height: calc(100% - 2 * var(--in)); object-fit: cover; object-position: 100% 60%; user-select: none; }
/* A painted one stands on the lower edge, with as much cut at either side. */
.m-beside:not([data-drawn]) > .m-picture { object-position: 50% 100%; }
.m-beside > .m-picture[data-of="page/lost"] { object-fit: contain; }
/* She lies there all of her, from the sack to her feet. */
.m-beside:not([data-drawn]) > [data-of="page/rest-1"] { object-fit: contain; }
.m-beside > .m-there { display: grid; justify-items: center; align-items: end; padding-bottom: 14px; }
.m-there > .m-standing { position: static; }
.m-head { display: flex; flex-direction: column; gap: calc(8 * var(--u)); }
.m-head h1 { font-size: calc(58 * var(--u)); }
.m-head p { font-size: max(15px, calc(24 * var(--u))); max-width: 34em; }

.m-way, .m-way:hover, .m-way:active:not(:disabled) { background: none; border: none; box-shadow: none; translate: none; color: ${INK.iron}; font-family: var(--font-display); font-weight: 600; font-size: max(19px, calc(32 * var(--u))); line-height: 1; padding: calc(9 * var(--u)) calc(16 * var(--u)) calc(12 * var(--u)); min-height: 0; min-width: 0; text-align: left; border-radius: 0; }
.m-way.m-main { font-size: max(21px, calc(40 * var(--u))); padding: calc(15 * var(--u)) calc(30 * var(--u)) calc(19 * var(--u)); }
.m-way:hover:not(:disabled):not(.m-main) { text-decoration: underline; text-decoration-color: ${INK.horn}; text-decoration-thickness: 3px; text-underline-offset: 6px; }
.m-way:focus-visible { outline: 3px solid ${INK.iron}; outline-offset: 2px; }
[data-form="phone"] .m-way { min-height: 44px; }

.m-said { position: absolute; left: 50%; top: 50%; font-size: 4px; line-height: 1; color: transparent; white-space: nowrap; pointer-events: none; }
.m-opens, .m-opens:hover, .m-opens:active:not(:disabled) { display: inline-flex; align-items: center; gap: 7px; height: 100%; min-height: 0; padding: 0 9px; background: none; border: none; box-shadow: none; translate: none; font-family: var(--font-display); font-weight: 600; font-size: 20px; color: ${INK.iron}; }
.m-opens:hover, [data-region="run-bar"] > button:hover { background: ${INK.horn}; }
[data-region="run-bar"] > button { box-shadow: none; }
[data-region="run-bar"] > span > [data-value-of] { font-size: 20px; }
[data-form="phone"] .m-opens { min-height: 44px; }
[data-form="phone"] .m-opens span { display: none; }

.m-page button:hover:not(:disabled):not(:focus-visible) { outline: none; }

.m-opens[aria-pressed="true"], .m-opens[aria-pressed="true"]:hover { background: ${INK.hollow}; cursor: default; }
[data-region="run-bar"] > * { flex: none; }
[data-region="run-bar"] > .m-strip { flex: 0 1 auto; min-width: 0; height: 100%; display: flex; align-items: center; gap: 12px; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; }
.m-strip > * { flex: none; }
.m-kept { display: inline-flex; align-items: center; gap: 4px; }
[data-region="run-bar"] .m-strip > [data-region="relics"] { flex: 0 1 auto; min-width: 0; gap: 0; }
[data-region="run-bar"] .m-strip > [data-region="relics"] > .m-thing { flex: 0 1 36px; min-width: 10px; justify-content: start; position: relative; }
[data-region="run-bar"] .m-strip > [data-region="relics"] > .m-thing:last-child { flex: none; }
[data-region="run-bar"] .m-strip > [data-region="relics"] > .m-thing:hover { z-index: 1; }
.m-keeps { display: grid; grid-template-columns: repeat(auto-fill, minmax(max(300px, calc(392 * var(--u))), 1fr)); gap: 0 calc(36 * var(--u)); padding: 6px 0 24px; }
.m-keep { display: grid; grid-template-columns: max(48px, calc(84 * var(--u))) 1fr; grid-template-rows: auto 1fr; column-gap: max(10px, calc(16 * var(--u))); padding: max(8px, calc(16 * var(--u))) 0; border-top: 1.5px solid ${INK.line}; }
.m-keep > :first-child { grid-row: 1 / 3; width: 100% !important; height: auto !important; aspect-ratio: 1; }
.m-keep > svg { color: ${INK.lobster}; padding: 4px; box-sizing: border-box; }
.m-keep > b { display: flex; justify-content: space-between; font-family: var(--font-display); font-weight: 600; font-size: max(17px, calc(27 * var(--u))); line-height: 1.1; }
.m-keep > b > i { font-style: normal; padding: 0 6px; background: ${INK.iron}; color: ${INK.flake}; }
.m-keep > [data-words] { font-size: max(14px, calc(21 * var(--u))); font-weight: 500; line-height: 1.22; margin-top: 3px; }
.m-waits { display: inline-flex; align-items: center; gap: 6px; }
.m-owed { position: relative; display: inline-flex; align-items: center; gap: 5px; height: 34px; box-sizing: border-box; padding: 0 8px 5px; background: ${INK.flake}; box-shadow: inset 0 0 0 1.5px ${INK.line}; color: ${INK.lobster}; }
.m-owed b { font-family: var(--font-display); font-weight: 700; font-size: 19px; line-height: 1; color: ${INK.iron}; }
.m-owed i { position: absolute; left: 8px; right: 8px; bottom: 4px; display: flex; gap: 3px; }
.m-owed s { width: 6px; height: 4px; background: ${INK.iron}; }
.m-owed[data-foes] { background: ${INK.iron}; box-shadow: none; color: ${INK.horn}; }
.m-owed[data-foes] b { color: ${INK.flake}; }
.m-owed[data-foes] s { background: ${INK.flake}; }
.m-thing { display: inline-grid; place-items: center; width: 32px; height: 32px; }
.m-thing:has(> b) { position: relative; }
.m-thing > b { position: absolute; right: -3px; bottom: 0; padding: 0 3px; background: ${INK.iron}; color: ${INK.flake}; font-family: var(--font-display); font-size: 14px; line-height: 16px; }
.m-thing[data-empty] { width: 24px; height: 26px; margin: 0 4px; border: 1.5px dashed ${INK.line}; border-radius: 4px 4px 9px 9px; }
`;

const FRONT = `
.m-standing { position: absolute; z-index: 1; display: flex; align-items: flex-end; justify-content: center; pointer-events: none; }
.m-figure { position: relative; flex: none; }
.m-figure img { position: relative; height: 100%; width: auto; display: block; user-select: none; }
.m-figure[data-of="foe"] { margin-left: -4%; }
.m-figure[data-of="her"] { z-index: 1; }
.m-figure[data-of="cast"] { margin-right: -6%; }
.m-killed { display: block; } .m-killed > canvas { position: absolute; right: 0; bottom: 12%; } .m-killed > .m-figure { position: absolute; left: 1.5%; bottom: 0; }
.m-frieze { position: absolute; left: 0; right: 0; top: 0; }
.m-frieze > img { position: absolute; left: 27%; bottom: calc(24 * var(--u)); width: auto; }
.m-frieze > canvas { position: absolute; left: 38%; bottom: calc(26 * var(--u)); }
.m-name { position: absolute; left: calc(92 * var(--u)); top: calc(74 * var(--u)); font-size: calc(218 * var(--u)) !important; font-weight: 700 !important; letter-spacing: -.015em; height: 1em; }
.m-name span { position: absolute; left: 0; top: 0; line-height: 1; transform-origin: 0 72%; }
.m-name-cast { color: transparent; -webkit-text-stroke: calc(2.4 * var(--u)) ${INK.line}; transform: scale(.78); }
.m-name-new { color: ${INK.lobster}; transform: translateX(.44em); text-shadow: .075em .068em 0 ${INK.cast}; }
.m-name-new[data-climbs] { animation: m-climb 1s .25s cubic-bezier(.5, 0, .15, 1) backwards; }
@keyframes m-climb { from { transform: translateX(0) scale(.78); text-shadow: 0 0 0 ${INK.cast}; } 35% { transform: translateX(.03em) scale(.8, .74); } }
.m-side { position: absolute; z-index: 2; left: calc(96 * var(--u)); top: calc(404 * var(--u)); width: calc(640 * var(--u)); display: flex; flex-direction: column; align-items: flex-start; gap: calc(30 * var(--u)); }
.m-hook { font-size: max(15px, calc(26 * var(--u))); line-height: 1.32; text-wrap: pretty; }
.m-side nav { display: flex; flex-direction: column; align-items: flex-start; margin-left: calc(-16 * var(--u)); }
.m-side nav .m-main { margin: 0 0 calc(14 * var(--u)) calc(16 * var(--u)); }
.m-before { display: flex; flex-direction: column; gap: calc(8 * var(--u)); font-size: max(14px, calc(20 * var(--u))); }
.m-before p { text-align: left !important; }
.m-picks { display: flex; flex-direction: column; gap: calc(14 * var(--u)); align-self: stretch; }
.m-pick, .m-pick:hover { display: flex; flex-direction: column; align-items: flex-start; gap: calc(4 * var(--u)); text-align: left; background: none; color: ${INK.iron}; border: none; border-left: calc(9 * var(--u)) solid ${INK.cast}; border-radius: 0; box-shadow: none; padding: calc(6 * var(--u)) calc(20 * var(--u)) calc(9 * var(--u)); min-height: 0; }
.m-pick:active:not(:disabled) { translate: none; box-shadow: none; }
.m-pick b { font-family: var(--font-display); font-weight: 600; font-size: max(19px, calc(38 * var(--u))); line-height: 1; }
.m-pick span { font-family: var(--font-body); font-weight: 500; font-size: max(14px, calc(22 * var(--u))); line-height: 1.25; }
.m-pick:hover { border-left-color: ${INK.horn}; }
.m-pick[data-on] { border-left-color: ${INK.lobster}; }
.m-pick[data-on] b { color: ${INK.lobster}; }
[data-form="phone"].m-front .m-side { width: 46%; gap: 8px; }
[data-form="phone"].m-front nav { flex-direction: row; flex-wrap: wrap; align-items: baseline; }
[data-form="phone"].m-front .m-side { top: calc(400 * var(--u)); }
`;

const TOLD = `
.m-plate { position: absolute; z-index: 2; color: ${INK.iron}; }
.m-sheet { position: absolute; inset: 0; }
.m-told .m-plate { left: calc(96 * var(--u)); right: calc(64 * var(--u)); bottom: calc(34 * var(--u)); height: calc(200 * var(--u)); display: flex; align-items: center; justify-content: space-between; gap: calc(48 * var(--u)); }
body:has(.m-told, .m-front, .m-end) [data-region="page-rules"], .m-told [data-control="rules"], [data-region^="drawer-"]:not([data-region="drawer-settings"]) [data-control="rules"] { display: none; }
/* What lies under an open drawer is shut to the hand; it does not go pale for that. */
[inert] .m-page button:not(:disabled) { opacity: 1; }
.m-told .m-plate[data-bare] { height: calc(56 * var(--u)); justify-content: flex-end; }
.m-told .m-plate > div { max-width: 38em; display: grid; gap: calc(12 * var(--u)); font-size: max(15px, calc(30 * var(--u))); }
.m-told .m-plate[data-placed] > div { flex: 1; min-width: 0; max-width: none; align-items: start; }
/* The first said is read first, though it stand on the right: the answer begins a clear step lower, and comes a breath later. (The lead, 2026-12-23) */
.m-told .m-plate[data-placed] p { grid-area: 1 / 1; } .m-told .m-plate[data-placed] p + p { margin-top: calc(74 * var(--u)); animation: m-words .25s 1s both; }
.m-told p { line-height: 1.26; text-wrap: pretty; }
.m-told p b { display: block; color: ${INK.lobster}; font-size: .8em; }
.m-told nav { display: flex; flex: none; align-items: center; gap: calc(22 * var(--u)); margin-left: auto; }
.m-told nav button, .m-told nav button:hover { display: block; background: none; border: none; box-shadow: none; min-height: 0; padding: calc(8 * var(--u)) calc(14 * var(--u)) calc(12 * var(--u)); color: ${INK.iron}; font-family: var(--font-display); font-weight: 600; font-size: max(17px, calc(28 * var(--u))); line-height: 1; text-transform: lowercase; }
.m-told nav button::first-letter { text-transform: uppercase; }
.m-told nav > button:last-child { font-size: max(21px, calc(40 * var(--u))); padding: calc(15 * var(--u)) calc(30 * var(--u)) calc(19 * var(--u)); }
.m-told nav button:not(:last-child):hover { text-decoration: underline; text-decoration-color: ${INK.horn}; text-decoration-thickness: 4px; text-underline-offset: 7px; }
.m-upright .m-standing { left: 18px; bottom: 190px; }
.m-dots { display: flex; gap: 7px; }
.m-dots i { width: 9px; height: 9px; border: 1.5px solid ${INK.iron}; }
.m-dots i[data-on] { background: ${INK.iron}; }
[data-form="phone"].m-told .m-plate { left: 20px; right: 14px; bottom: 8px; height: 88px; gap: 16px; }
[data-form="phone"].m-told .m-plate[data-bare] { height: 46px; }
[data-form="phone"].m-told .m-plate[data-placed] p + p { margin-top: 34px; }
[data-form="phone"] .m-told nav button, [data-form="phone"].m-told nav button { min-height: 44px; }
`;

const MAP = `
.m-map { position: absolute; left: 0; top: 0; }
.m-tree { position: absolute; left: 0; top: 0; overflow: visible; }
.m-tree path { transition: stroke .14s; }
.m-tree [data-as="off"] { opacity: .34; }
/* The first time an act is seen its map grows from the foot up: a road, then the stop it comes to. */
@keyframes m-road { from { stroke-dasharray: 1 2; stroke-dashoffset: 1; } to { stroke-dasharray: 1 2; stroke-dashoffset: 0; } }
@keyframes m-comes { from { opacity: 0; } }
@keyframes m-bud { from { transform: scale(0); } }
@keyframes m-rises { from { clip-path: polygon(0 100%, 50% 100%, 100% 100%, 100% 100%, 0 100%); } to { clip-path: polygon(0 0, 50% -45%, 100% 0, 100% 100%, 0 100%); } }
.m-map[data-grows] .m-rises { animation: m-rises ${GROWS_MS * 0.8}ms cubic-bezier(.3, .2, .6, 1) backwards; }
@keyframes m-heaves { from { translate: 0 100%; } }
.m-ground { overflow: hidden; }
.m-map[data-grows] .m-heaves { animation: m-heaves ${GROWS_MS * 0.5}ms cubic-bezier(.2, .6, .3, 1) backwards; }
.m-map[data-grows] .m-tree path[pathLength] { animation: m-road ${GROWS_MS * 0.1}ms calc(var(--up) * ${GROWS_MS * 0.72}ms) linear backwards; }
.m-map[data-grows] .m-tree g[style] { animation: m-comes ${GROWS_MS * 0.1}ms calc(var(--up) * ${GROWS_MS * 0.72}ms + ${GROWS_MS * 0.08}ms) backwards; }
.m-map[data-grows] .m-stop i { animation: m-bud ${GROWS_MS * 0.16}ms calc(var(--up) * ${GROWS_MS * 0.72}ms + ${GROWS_MS * 0.07}ms) cubic-bezier(.3, 1.4, .6, 1) backwards; }
.m-map[data-grows] .m-boss { animation: m-comes ${GROWS_MS * 0.2}ms ${GROWS_MS * 0.8}ms backwards; }

.m-walker { position: absolute; left: 0; top: 0; width: 0; height: 0; pointer-events: none; z-index: 1; }
.m-walker > span { position: absolute; left: 0; bottom: 0; translate: -50% 0; transform-origin: 50% 100%; }
/* Cut out of vellum, so she stands clear of whatever she walks over. */
.m-walker img { width: 100%; height: 100%; user-select: none; filter: ${[[1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].map(([x, y]) => `drop-shadow(${x}px ${y}px 0 ${INK.flake})`).join(" ")}; }

.m-stop, .m-stop:hover, .m-stop:active:not(:disabled) { position: absolute; translate: -50% -50%; width: max(40px, calc(50 * var(--u))); height: max(40px, calc(50 * var(--u))); padding: 0; min-width: 0; min-height: 0; background: none; border: none; border-image: none; box-shadow: none; display: grid; place-items: center; border-radius: 50%; }
.m-map i { --ink: ${INK.iron}; --on: ${INK.flake}; }
.m-stop i, .m-ahead li i { display: grid; place-items: center; width: calc(38 * var(--u)); height: calc(38 * var(--u)); box-sizing: border-box; border-radius: 50%; background: var(--on); color: var(--ink); border: calc(2 * var(--u)) solid ${INK.iron}; transition: scale .12s, translate .12s, opacity .14s, background .14s; }
.m-stop i svg, .m-ahead li i svg { width: 76%; height: 76%; }
.m-map [data-stop-kind="hard"] i, .m-map [data-kind="hard"] i { --ink: ${INK.flake}; --on: ${INK.umber}; }
.m-stop[data-stop-kind="hard"] i { width: calc(46 * var(--u)); height: calc(46 * var(--u)); }
.m-stop[data-off] i { opacity: .42; }
.m-stop[data-stop-been="passed"] i { opacity: .3; }
/* Been there: painted, its ground blue in a ring of gold. */
.m-map .m-stop[data-stop-been="taken"] i { --on: ${INK.lobster}; opacity: 1; box-shadow: inset 0 0 0 calc(2 * var(--u)) ${INK.horn}; }
.m-stop[aria-current] i { width: calc(48 * var(--u)); height: calc(48 * var(--u)); outline: calc(2 * var(--u)) solid ${INK.iron}; outline-offset: calc(3 * var(--u)); }
/* Hers to go to now: on gold. */
.m-map .m-stop[data-stop-been="next"] i { --on: ${INK.horn}; --ink: ${INK.iron}; width: calc(54 * var(--u)); height: calc(54 * var(--u)); opacity: 1; border-width: calc(2.4 * var(--u)); box-shadow: inset 0 0 0 calc(2.4 * var(--u)) ${INK.flake}, inset 0 0 0 calc(3.8 * var(--u)) ${INK.iron}; }
.m-map .m-stop[data-stop-been="next"][data-stop-kind="hard"] i { --on: ${INK.umber}; box-shadow: inset 0 0 0 calc(3.4 * var(--u)) ${INK.horn}; }
.m-map .m-stop[data-stop-been="next"] i svg { width: 62%; height: 62%; }
.m-stop[data-mark] i { outline: calc(4 * var(--u)) solid ${INK.horn}; outline-offset: calc(2 * var(--u)); }
.m-stop:hover i, .m-stop:focus-visible i { scale: 1.16; translate: 0 calc(-4 * var(--u)); }
.m-stop:focus-visible { outline: none; }
.m-stop:focus-visible i { outline: 3px solid ${INK.iron}; outline-offset: 3px; }
.m-tells dl { margin: 6px 0 0; } .m-tells dl > div { margin-top: 5px; } .m-tells dt { font-weight: 700; } .m-tells dd { margin: 0; } .m-tells p { margin: 8px 0 0; }

.m-boss, .m-boss:hover, .m-boss:active:not(:disabled) { position: absolute; translate: -50% -100%; background: none; border: none; border-image: none; box-shadow: none; padding: 0; min-width: 0; min-height: 0; color: ${INK.iron}; width: calc(310 * var(--u)); height: calc(164 * var(--u)); }
.m-crown { position: absolute; inset: 0; } .m-crown.m-crown { --in: 14px; }
.m-boss img { position: absolute; left: 50%; translate: -50% 0; bottom: calc(15 * var(--u)); height: 82%; width: auto; user-select: none; }
.m-shape { position: absolute; left: 6%; right: 6%; bottom: calc(15 * var(--u)); height: 82%; background: ${INK.umber}; mask-size: contain; mask-repeat: no-repeat; mask-position: 50% 100%; }
.m-shape[data-on="deep"] { background: ${INK.flake}; }
.m-boss > svg { position: absolute; left: 50%; translate: -50% 0; bottom: 12%; height: 70%; width: auto; }
.m-boss b { position: absolute; left: calc(100% + 22 * var(--u)); top: 50%; translate: 0 -50%; font-family: var(--font-display); font-weight: 700; font-size: calc(44 * var(--u)); line-height: 1; white-space: nowrap; text-align: left; }
/* His name stands on vellum of its own. */
.m-map[data-form="desk"] .m-boss b { left: calc(100% + 12 * var(--u)); top: 24%; padding: calc(6 * var(--u)) calc(18 * var(--u)) calc(11 * var(--u)); background: ${INK.flake}; border: calc(2.4 * var(--u)) solid ${INK.iron}; font-size: calc(38 * var(--u)); }
.m-boss[data-stop-been="next"] .m-crown { outline: calc(4 * var(--u)) solid ${INK.horn}; }

.m-ahead { position: absolute; left: calc(84 * var(--u)); top: calc(34 * var(--u)); width: calc(330 * var(--u)); pointer-events: none; }
.m-ahead h1 { font-size: calc(60 * var(--u)); white-space: nowrap; }
.m-ahead p { margin-top: calc(26 * var(--u)); font-size: calc(22 * var(--u)); }
.m-ahead ul { list-style: none; margin: calc(12 * var(--u)) 0 0; padding: 0; border-top: calc(2 * var(--u)) solid ${INK.iron}; }
.m-ahead li { display: grid; grid-template-columns: calc(52 * var(--u)) 1fr auto; align-items: center; height: calc(56 * var(--u)); border-bottom: 1px solid ${INK.line}; font-size: calc(24 * var(--u)); }
.m-ahead li i { width: calc(40 * var(--u)); height: calc(40 * var(--u)); }
.m-ahead li b { font-family: var(--font-display); font-weight: 600; font-size: calc(30 * var(--u)); white-space: nowrap; }
.m-ahead li[data-none] { opacity: .45; }

.m-map[data-form="phone"] { --s: 30px; }
.m-map[data-form="phone"] .m-stop i { width: var(--s) !important; height: var(--s) !important; border-width: 1.5px; }
.m-map[data-form="phone"] .m-boss { translate: -50% -50%; width: 124px; height: 84px; }
.m-map[data-form="phone"] .m-boss b { left: auto; right: 0; top: calc(100% + 5px); translate: none; max-width: 124px; white-space: normal; text-align: right; font-size: 19px; line-height: .95; }
.m-map[data-form="phone"] .m-ahead { left: auto; right: 14px; top: 6px; width: auto; }
.m-map[data-form="phone"] .m-ahead h1 { font-size: 16px; }
`;

const OFFERS = `
.m-face { display: block; position: relative; }
.m-face > span { position: absolute; left: 0; top: 0; transform-origin: 0 0; display: block; text-align: left; }
.m-card, .m-card:hover, .m-card:active:not(:disabled) { display: block; padding: 0; min-width: 0; min-height: 0; background: none; border: none; box-shadow: none; border-radius: 0; color: inherit; font-weight: 500; transition: translate .12s ease-out; }
.m-card:not(:disabled):hover { translate: 0 calc(-10 * var(--u)); }
.m-card:active:not(:disabled) { translate: 0 calc(-4 * var(--u)); }
.m-card:focus-visible { outline: 4px solid ${INK.iron}; outline-offset: calc(6 * var(--u)); }
.m-card:hover, .m-card .card { outline: none; }
button.m-card.m-card:disabled { opacity: 1; cursor: default; border: none; background: none; box-shadow: none; }
.m-deal { display: flex; flex-wrap: wrap; justify-content: center; align-content: safe center; overflow-y: auto; overflow-x: hidden; padding: calc(12 * var(--u)) calc(12 * var(--u)) calc(16 * var(--u)); min-height: 0; margin: 0 auto; }
.m-dealt { display: flex; flex-direction: column; align-items: center; gap: calc(12 * var(--u)); }
.m-dealt[data-gone] .m-face { visibility: hidden; }
@keyframes m-deals { from { opacity: 0; transform: translate(calc(-150 * var(--u)), calc(40 * var(--u))) rotate(-7deg); } 40% { opacity: 1; } }
@keyframes m-drops { to { opacity: 0; transform: translateY(calc(130 * var(--u))) rotate(3deg); } }
.m-offer .m-dealt { animation: m-deals ${DEALS.comes}ms calc(${DEALS.after}ms + var(--nth) * ${DEALS.apart}ms) cubic-bezier(.2, .7, .3, 1) backwards; }
.m-offer .m-dealt[data-drops] { animation: m-drops ${TAKES_MS.goes * 0.7}ms cubic-bezier(.5, 0, .9, .6) forwards; }
/* A copy of what is on its way over the page (goes.tsx). */
.m-lifted { position: absolute; z-index: 3; pointer-events: none; transform-origin: 50% 50%; will-change: transform; }
.m-lifted > * { display: block; width: 100% !important; height: 100% !important; margin: 0 !important; }

.m-offer { display: flex; flex-direction: column; padding: calc(44 * var(--u)) calc(64 * var(--u)) calc(26 * var(--u)); gap: calc(16 * var(--u)); }
.m-frieze ~ .m-top { margin-top: calc(164 * var(--u)); }
.m-frieze ~ .m-top + .m-deal { margin-top: calc(-8 * var(--u)); }
.m-margin { position: absolute; right: 8px; bottom: 8px; }
.m-top { flex: none; height: calc(104 * var(--u)); display: flex; align-items: center; justify-content: space-between; gap: calc(40 * var(--u)); }
.m-offer .m-deal, .m-offer .m-things { flex: 1; }
/* Never a scroller: a card that did not fit was cut off by it unseen, by the player and by the checks, which take a scroller at its word. */
.m-offer .m-deal { overflow: visible; }
.m-foot { display: flex; justify-content: center; min-height: calc(62 * var(--u)); }
.m-paid { display: flex; align-items: center; gap: calc(32 * var(--u)); font-size: max(16px, calc(28 * var(--u))); white-space: nowrap; }
.m-paid [data-art], .m-paid .m-jar { flex: none; width: calc(58 * var(--u)); height: calc(58 * var(--u)); overflow: hidden; display: inline-grid; place-items: center; }
.m-paid span { display: inline-flex; align-items: center; gap: calc(8 * var(--u)); }
.m-paid span:first-child { font-family: var(--font-display); font-weight: 600; font-size: 1.3em; }

.m-things { display: flex; justify-content: center; align-items: center; gap: calc(40 * var(--u)); }
.m-tile, .m-tile:hover { position: relative; display: flex; flex-direction: column; align-items: flex-start; text-align: left; gap: calc(10 * var(--u)); background: ${INK.flake}; border: none; border-radius: 0;  color: ${INK.iron}; padding: calc(22 * var(--u)) calc(24 * var(--u)) calc(24 * var(--u)); width: calc(400 * var(--u)); min-height: calc(480 * var(--u)); white-space: normal; transition: translate .12s, box-shadow .12s; }
.m-tile > [data-art], .m-tile > img, .m-tile > :first-child { width: calc(210 * var(--u)) !important; height: calc(210 * var(--u)) !important; align-self: center; }
.m-tile b { font-family: var(--font-display); font-weight: 600; font-size: max(17px, calc(36 * var(--u))); line-height: 1.05; }
.m-tile [data-words] { font-family: var(--font-body); font-weight: 500; font-size: max(14px, calc(25 * var(--u))); line-height: 1.22; }
.m-tile:not(:disabled):hover { translate: calc(-3 * var(--u)) calc(-6 * var(--u));  }
.m-tile:active:not(:disabled) { translate: calc(4 * var(--u)) calc(4 * var(--u));  }
.m-tile:focus-visible { outline: 4px solid ${INK.iron}; outline-offset: calc(6 * var(--u)); }
button.m-tile.m-tile:disabled { opacity: 1; cursor: default; border: none; background: ${INK.flake};  }
.m-tile[data-gone] > * { visibility: hidden; }
button.m-tile.m-tile.m-tile[data-gone] { background: none; box-shadow: none; }
.m-tile[data-gone] .m-price { visibility: visible; margin-top: auto; }

.m-top .m-foot { min-height: 0; }
.m-top:has(~ [data-as="rows"]) { justify-content: flex-start; }
.m-things[data-as="rows"] ~ .m-foot { position: absolute; left: calc(610 * var(--u)); width: calc(200 * var(--u)); justify-content: flex-end; top: calc(66 * var(--u)); }
.m-things[data-as="rows"] { flex-direction: column; align-items: flex-start; justify-content: flex-start; gap: calc(24 * var(--u)); margin-top: calc(16 * var(--u)); }
[data-as="rows"] .m-tile { display: grid; grid-template-columns: calc(170 * var(--u)) 1fr; grid-template-rows: auto 1fr; column-gap: calc(30 * var(--u)); width: calc(720 * var(--u)); min-height: calc(200 * var(--u)); padding: calc(16 * var(--u)) calc(30 * var(--u)) calc(18 * var(--u)) calc(20 * var(--u)); }
[data-as="rows"] .m-tile > :first-child { grid-row: 1 / 3; width: calc(166 * var(--u)) !important; height: calc(166 * var(--u)) !important; }
[data-as="rows"] .m-tile b { align-self: end; margin-top: calc(14 * var(--u)); }

.m-price { display: inline-flex; align-items: center; gap: calc(8 * var(--u)); font-family: var(--font-display); font-weight: 600; font-size: max(17px, calc(32 * var(--u))); line-height: 1; color: ${INK.iron}; }
.m-price s { font-size: .72em; color: ${INK.umber}; }
.m-price b[data-half] { color: ${INK.verdigris}; font-size: inherit !important; }
.m-price b { font-size: inherit !important; }
.m-price.m-no { font-family: var(--font-body); font-weight: 700; font-size: max(13px, calc(20 * var(--u))); }
.m-price[data-short], .m-price[data-short] b[data-half] { color: ${INK.umber}; font-weight: 500; }
.m-price[data-short] svg { opacity: .4; }
.m-price { position: relative; }
/* What is missing stands in the price's own place, so nothing beside it moves. */
.m-price[data-asked] > :not(em) { visibility: hidden; }
.m-price > em { position: absolute; inset: 0; display: grid; place-content: center; white-space: nowrap; font-style: normal; font-weight: 600; font-size: .8em; color: ${INK.iron}; animation: m-shakes .3s linear; }
.m-remove .m-price { min-width: 4.8em; } .m-remove .m-price > em { place-content: center start; }
@keyframes m-shakes { 15%, 75% { transform: translateX(calc(-7 * var(--u))); } 40% { transform: translateX(calc(8 * var(--u))); } 90% { transform: translateX(calc(3 * var(--u))); } }
.m-price.m-sold { font-size: max(14px, calc(22 * var(--u))); color: ${INK.umber}; }
`;

const SHOP = `
.m-shop > .m-head { display: none; }
.m-shop .m-deal { flex-wrap: nowrap; position: absolute; left: calc(40 * var(--u)); top: calc(26 * var(--u)); justify-content: flex-start; overflow: visible; margin: 0; }
.m-shelf { position: absolute; left: calc(52 * var(--u)); top: calc(410 * var(--u)); display: flex; gap: calc(12 * var(--u)); align-items: stretch; }
.m-shelf .m-tile { width: calc(206 * var(--u)); min-height: calc(328 * var(--u)); padding: calc(12 * var(--u)) calc(14 * var(--u)) calc(14 * var(--u)); gap: calc(5 * var(--u)); }
.m-shelf .m-tile > :first-child { width: calc(92 * var(--u)) !important; height: calc(92 * var(--u)) !important; }
.m-shelf .m-tile b { font-size: max(14px, calc(24 * var(--u))); }
.m-shelf .m-tile [data-words] { font-size: max(12px, calc(21.5 * var(--u))); line-height: 1.14; flex: 1; }
.m-shelf .m-tile .m-price { align-self: center; }
.m-counter { position: absolute; left: calc(52 * var(--u)); top: calc(770 * var(--u)); width: calc(1078 * var(--u)); display: flex; align-items: stretch; justify-content: space-between; gap: calc(20 * var(--u)); }
.m-counter > button:first-child:disabled { opacity: 1; border: none; }
.m-counter > button:first-child { background: none; border: none; color: ${INK.iron};  padding: calc(16 * var(--u)) calc(28 * var(--u)); min-height: 0; }
.m-remove { display: flex; align-items: center; gap: calc(20 * var(--u)); }
.m-remove b { font-family: var(--font-display); font-weight: 600; font-size: max(17px, calc(30 * var(--u))); }
.m-remove > svg { width: calc(44 * var(--u)); height: calc(44 * var(--u)); }
`;

const REST = `
[data-region="take-out"] { --on-back: ${INK.iron}; --back: ${INK.chalk}; background: ${INK.chalk} !important; backdrop-filter: none !important; color: ${INK.iron} !important; }
[data-take-out-ask] h2 { font-size: calc(46 * var(--u, .9px)) !important; }

.m-rest > .m-head { position: absolute; left: calc(96 * var(--u)); top: calc(64 * var(--u)); }
/* Dusk falls over the whole page, and in the picture the gold goes blue (pages/sleeper.tsx). */
.m-dusk { position: absolute; inset: 0; pointer-events: none; background: ${MANNER.book.dusk}; mix-blend-mode: multiply; animation: m-dusk ${SLEEPS.dusk}ms ease-out both; }
.m-night { animation: m-dusk ${SLEEPS.dusk}ms ease-out both; } .m-night > * { position: absolute; inset: 0; }
@keyframes m-dusk { from { opacity: 0; } }
.m-acted.m-sleeper { overflow: visible; } .m-sleeper svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; transition: opacity .12s; } .m-sleeper svg[data-asleep] { opacity: 0; }
.m-doings { position: absolute; left: calc(96 * var(--u)); top: calc(210 * var(--u)); display: flex; flex-direction: column; gap: calc(30 * var(--u)); }
.m-doing, .m-doing:hover { display: flex; flex-direction: column; align-items: flex-start; justify-content: space-between; text-align: left; width: calc(450 * var(--u)); height: calc(290 * var(--u)); padding: calc(22 * var(--u)) calc(32 * var(--u)) calc(26 * var(--u)); background: ${INK.verdigris}; color: ${INK.flake}; border: none; border-radius: 0;  transition: translate .12s, box-shadow .12s; }
.m-doing[data-does="study"]:is(:not(:disabled), [data-held]) { background: ${INK.lobster}; }
button.m-doing.m-doing:disabled:not([data-held]) { opacity: 1; background: ${INK.flake}; color: ${INK.umber}; border: none;  cursor: default; }
button.m-doing.m-doing[data-held] { opacity: 1 !important; color: ${INK.flake} !important; }
.m-doing b { display: flex; align-items: center; gap: calc(18 * var(--u)); font-family: var(--font-display); font-weight: 700; font-size: max(26px, calc(84 * var(--u))); line-height: 1; white-space: nowrap; }
.m-doing b:last-child { margin: auto 0; font-size: max(22px, calc(54 * var(--u))); }
.m-doing b svg { width: calc(78 * var(--u)); height: calc(78 * var(--u)); }
.m-doing span { font-family: var(--font-body); font-weight: 500; font-size: max(14px, calc(26 * var(--u))); }
.m-doing > span:first-child { font-family: var(--font-display); font-weight: 600; font-size: max(18px, calc(42 * var(--u))); line-height: 1; }
.m-doing:not(:disabled):hover { translate: calc(-3 * var(--u)) calc(-6 * var(--u));  }
.m-doing:active:not(:disabled) { translate: calc(4 * var(--u)) calc(4 * var(--u));  }
.m-doing:focus-visible { outline: 4px solid ${INK.iron}; outline-offset: calc(6 * var(--u)); }
.m-healed { margin-left: -6px; padding: 1px 7px 3px; background: ${INK.verdigris}; color: ${INK.flake}; font-family: var(--font-display); font-weight: 600; font-size: 17px; line-height: 1.1; white-space: nowrap; }
`;

const RULES = `
[data-region="wiki"] > [role="dialog"] { font-family: var(--font-body); font-size: 18px; line-height: 1.3; color: ${INK.iron}; }
[data-region="wiki"] > [role="dialog"]:not([data-sheet]) { width: min(500px, 100%) !important; padding: 18px 22px 0 !important; }
[data-region="wiki"] h2 { font-size: 30px !important; text-transform: lowercase; }
[data-region="wiki"] h2::first-letter, [data-region="wiki"] [data-wiki-ask] button::first-letter { text-transform: uppercase; }
[data-region="wiki"] [data-wiki-ask] button { text-transform: lowercase; display: inline-block; font-size: 19px; }
[data-region="wiki"] [data-wiki-question] { font-family: var(--font-body); font-size: 18px; color: ${INK.iron}; background: ${INK.flake}; border: 1.5px solid ${INK.line}; border-radius: 0; padding: 4px 10px 6px; }
[data-region="wiki"] [data-wiki-question]:focus { outline: none; border-color: ${INK.iron}; box-shadow: inset 0 -3px 0 ${INK.lobster}; }
[data-region="wiki"] [data-wiki-question]::placeholder { color: ${INK.umber}; opacity: 1; }
[data-region="wiki"] .wiki-row { font-size: 17px; font-weight: 500; line-height: 1.25; box-shadow: none; padding: 8px 22px 9px 2px; }
[data-region="wiki"] .wiki-row .kw { display: inline-block; font-family: var(--font-display); font-size: 19px; font-weight: 600; color: ${INK.lobster}; margin-right: 3px; }
[data-region="wiki"] .wiki-row .kw::first-letter { text-transform: uppercase; }
[data-region="wiki"] [data-wiki-answer] { font-size: 19px; }
[data-region="wiki"] [data-wiki-link]:not(.wiki-row) { font-size: 17px; display: inline-block; }
[data-region="wiki"] :not(p) > [data-wiki-link]:not(.wiki-row)::first-letter { text-transform: uppercase; }
[data-region="wiki"] p [data-wiki-link]:not(.wiki-row) { display: inline; font-size: 1em; box-shadow: none; text-decoration: underline; text-decoration-color: ${INK.line}; text-decoration-thickness: 1.5px; text-underline-offset: 3px; }
[data-region="wiki"] article h3 { font-size: 26px !important; margin-top: 8px !important; }
[data-region="wiki"] article p { font-size: 18px; font-weight: 500 !important; }
`;

const EVENT = `
.m-event { display: flex; flex-direction: column; align-items: flex-start; padding: calc(44 * var(--u)) calc(72 * var(--u)) calc(40 * var(--u)); gap: calc(28 * var(--u)); overflow-y: auto; }
.m-event .m-head { width: calc(1096 * var(--u)); box-sizing: border-box; }
.m-event .m-head { gap: calc(18 * var(--u)); }
.m-event .m-head p { max-width: none; font-size: max(15px, calc(28 * var(--u))); line-height: 1.32; }
.m-event .m-head p b { display: block; margin-bottom: calc(8 * var(--u)); color: ${INK.lobster}; font-weight: 700; }
.m-event [data-region="choices"] { display: flex; align-items: stretch; gap: calc(26 * var(--u)); width: calc(1096 * var(--u)); }
.m-choice, .m-choice:hover { display: flex; flex-direction: column; align-items: stretch; justify-content: flex-start; text-align: left; gap: calc(18 * var(--u)); flex: 1 1 0; min-width: 0; max-width: calc(535 * var(--u)); min-height: calc(250 * var(--u)); padding: calc(20 * var(--u)) calc(24 * var(--u)) calc(24 * var(--u)); background: ${INK.flake}; color: ${INK.iron}; border: none; border-radius: 0;  white-space: normal; transition: translate .12s ease-out, box-shadow .12s ease-out; }
[data-took] .m-choice.m-choice.m-choice:not([data-picked]) { opacity: 0; transition: opacity .12s; } [data-took] ~ .m-foot { visibility: hidden; }
.m-choice > b { font-family: var(--font-display); font-weight: 600; font-size: max(18px, calc(34 * var(--u))); line-height: 1.05; }
.m-choice:not([data-shut]):hover { translate: calc(-3 * var(--u)) calc(-6 * var(--u));  }
.m-choice:not([data-shut]):hover > b { color: ${INK.lobster}; }
.m-choice:active:not(:disabled) { translate: calc(4 * var(--u)) calc(4 * var(--u));  }
.m-choice:focus-visible { outline: 4px solid ${INK.iron}; outline-offset: calc(6 * var(--u)); }
button.m-choice.m-choice:disabled { opacity: 1; cursor: default; }
.m-choice[data-shut] > :not(.m-not) { opacity: .5; }
.m-terms { display: flex; flex-direction: column; gap: calc(14 * var(--u)); border-top: calc(2 * var(--u)) solid ${INK.iron}; padding-top: calc(16 * var(--u)); }
.m-terms[data-side="pays"] { color: ${INK.umber}; }
.m-terms[data-side="gets"] { color: ${INK.verdigris}; }
.m-term { display: grid; grid-template-columns: calc(44 * var(--u)) 1fr; align-items: center; gap: calc(12 * var(--u)); font-family: var(--font-body); font-weight: 700; font-size: max(14px, calc(26 * var(--u))); line-height: 1.18; }
.m-term > svg { width: calc(38 * var(--u)); height: calc(38 * var(--u)); }
.m-term[data-of="card"] { grid-template-columns: auto 1fr; gap: calc(16 * var(--u)); }
.m-term[data-of="thing"] { grid-template-columns: calc(96 * var(--u)) 1fr; }
.m-term[data-of="thing"] > :first-child { width: calc(96 * var(--u)) !important; height: calc(96 * var(--u)) !important; }
.m-term[data-of="thing"] b { display: block; font-family: var(--font-display); font-weight: 600; font-size: 1.12em; }
.m-term[data-of="thing"] [data-words] { font-weight: 500; font-size: .88em; color: ${INK.iron}; }
.m-term[data-of="cards"] { grid-template-columns: 1fr; }
.m-term[data-of="cards"] > :first-child { display: flex; flex-wrap: wrap; gap: calc(12 * var(--u)); }
/* What a choice did: one plate where the choices were. */
.m-done { width: calc(1096 * var(--u)); box-sizing: border-box; background: ${INK.flake};  padding: calc(20 * var(--u)) calc(30 * var(--u)) calc(28 * var(--u)); display: flex; flex-wrap: wrap; align-items: center; gap: calc(20 * var(--u)) calc(44 * var(--u)); }
.m-done > b { flex: 0 0 100%; font-family: var(--font-display); font-weight: 600; font-size: max(18px, calc(34 * var(--u))); line-height: 1.05; border-bottom: calc(2 * var(--u)) solid ${INK.iron}; padding-bottom: calc(14 * var(--u)); }
.m-done > div { display: contents; }
.m-done > [data-side="pays"] > * { color: ${INK.umber}; }
.m-done > [data-side="gets"] > * { color: ${INK.verdigris}; }
.m-did { display: flex; flex-direction: column; gap: calc(10 * var(--u)); font-family: var(--font-body); font-weight: 700; font-size: max(15px, calc(26 * var(--u))); line-height: 1.18; }
.m-did > b { display: flex; align-items: center; gap: calc(14 * var(--u)); font-family: var(--font-display); font-weight: 700; font-size: max(30px, calc(72 * var(--u))); line-height: 1; font-variant-numeric: tabular-nums; }
.m-did > b svg { width: .72em; height: .72em; }
.m-did[data-of="waits"] { flex-direction: row; align-items: center; gap: calc(16 * var(--u)); max-width: calc(336 * var(--u)); }
.m-did[data-of="waits"] svg { flex: none; width: calc(48 * var(--u)); height: calc(48 * var(--u)); }
.m-did[data-of="thing"] { max-width: calc(500 * var(--u)); }
.m-did-faces { display: flex; flex-wrap: wrap; gap: calc(16 * var(--u)) calc(38 * var(--u)); }
.m-did-better { display: flex; align-items: center; gap: calc(12 * var(--u)); color: ${INK.iron}; }
.m-did-better > :not(:last-child) { opacity: .72; }
.m-did-better > svg { width: calc(30 * var(--u)); min-width: 18px; flex: none; }
.m-did[data-goes] .m-face { opacity: .28; filter: grayscale(1); transform: translateY(6%) rotate(-3deg); }
.m-came .m-did[data-goes] .m-face { animation: m-card-scrape ${TAKES_MS.goes}ms ease-out both; }
@keyframes m-card-scrape { from { opacity: .72; filter: saturate(.8); clip-path: inset(0); transform: translateY(0); } to { opacity: .16; filter: grayscale(1); clip-path: inset(0 0 100% 0); transform: translateY(9%); } }
.m-not { margin-top: auto; font-family: var(--font-body); font-weight: 700; font-size: max(13px, calc(22 * var(--u))); }
`;

const DECK = `
[data-region="drawer-deck"], [data-region="drawer-relics"], [data-region="drawer-map"], [data-region="drawer-draw"], [data-region="drawer-discard"] { width: 100% !important; border-left: none !important; background: ${INK.chalk}; color: ${INK.iron}; padding: 14px 40px 0 !important; }
[data-region^="drawer-"] h2 { font-size: 34px; text-transform: lowercase; }
[data-region^="drawer-"] h2::first-letter { text-transform: uppercase; }
/* The settings: what each is at the left, its choices beside it, so that all of them are in sight at once. */
[data-region="drawer-settings"] { width: min(640px, 72%) !important; padding: 18px 28px 0 !important; }
[data-region="drawer-settings"][data-sheet] { width: min(560px, 78%) !important; padding: 8px 16px 0 !important; }
[data-region="drawer-settings"] .col:has(> fieldset) { gap: 0 !important; }
[data-region="drawer-settings"] fieldset { display: grid !important; grid-template-columns: 150px 1fr; align-items: center; gap: 3px 16px !important; padding: 11px 0 !important; border-top: 1.5px solid ${INK.line} !important; }
[data-region="drawer-settings"][data-sheet] fieldset { grid-template-columns: 104px 1fr; padding: 7px 0 !important; }
[data-region="drawer-settings"] legend { float: left; grid-area: 1 / 1; font-size: 20px !important; font-weight: 600; }
[data-region="drawer-settings"][data-sheet] legend { font-size: 17px !important; }
[data-region="drawer-settings"] fieldset > .small { grid-area: 2 / 2; font-size: 16px; line-height: 1.25; }
[data-region="drawer-settings"][data-sheet] fieldset > .small { font-size: 14px; }
[data-region="drawer-settings"] fieldset > .row, [data-region="drawer-settings"] fieldset > button { grid-column: 2; grid-row: 1; justify-self: start; }
[data-region="drawer-settings"] fieldset button {  padding: 5px 12px 7px; min-height: 40px; }
[data-region="drawer-settings"][data-sheet] fieldset button { min-height: 44px; padding: 5px 10px 7px; }
@media (max-height: 820px) { [data-region="drawer-settings"]:not([data-sheet]) fieldset { padding: 8px 0 !important; } }
.m-spread { position: relative; margin: 0 auto; }
.m-spread-list { display: grid; width: 100%; height: 100%; box-sizing: border-box; justify-content: safe center; align-content: safe center; overflow: hidden; }
.m-spread-list[data-more] { overflow-y: auto; align-content: start; scrollbar-width: none; scroll-snap-type: y proximity; scroll-padding-top: 14px; user-select: none; }
.m-spread-list[data-more]::-webkit-scrollbar { display: none; }
.m-spread-card { position: relative; scroll-snap-align: start; }
.m-spread > .m-more, .m-spread > .m-more:hover { position: absolute; z-index: 2; right: calc(6 * var(--u)); bottom: calc(14 * var(--u)); display: flex; align-items: center; gap: calc(12 * var(--u)); min-height: 44px; padding: calc(8 * var(--u)) calc(22 * var(--u)) calc(11 * var(--u)); font-family: var(--font-display); font-weight: 600; font-size: max(17px, calc(30 * var(--u))); line-height: 1; }
.m-upgrade-pick { display: block; }
.m-upgrade-pair { display: inline-flex; align-items: flex-end; gap: calc(12 * var(--u)); padding: calc(12 * var(--u)); background: ${INK.flake}; box-shadow: 0 2px 0 ${INK.line}; }
.m-upgrade-pair:hover { box-shadow: 0 4px 0 ${INK.horn}; }
.m-upgrade-side { position: relative; display: flex; flex-direction: column; align-items: center; gap: calc(7 * var(--u)); }
.m-upgrade-side > i { font-family: var(--font-display); font-style: normal; font-size: max(14px, calc(24 * var(--u))); line-height: 1; }
.m-upgrade-old { opacity: .63; filter: saturate(.62); }
.m-upgrade-new { color: ${INK.verdigris}; }
.m-upgrade-new .m-face { outline: calc(3 * var(--u)) solid ${INK.horn}; outline-offset: calc(4 * var(--u)); }
.m-upgrade-arrow { align-self: center; color: ${INK.hornDark}; font-family: var(--font-display); font-size: max(24px, calc(54 * var(--u))); line-height: 1; }
.m-upgrade-stage { flex: 1; display: grid; place-items: center; min-height: 0; }
.m-upgrade-stage > .m-upgrade-confirm { position: absolute; bottom: calc(24 * var(--u)); left: 50%; transform: translateX(-50%); }
.m-upgrade-stage .m-upgrade-pair { gap: calc(34 * var(--u)); padding: calc(26 * var(--u)); background: transparent; box-shadow: none; }
.m-upgrade-stage .m-upgrade-side > i { font-size: max(18px, calc(32 * var(--u))); }
.m-upgrade-stage[data-upgrading] .m-upgrade-old { animation: m-upgrade-scrape 250ms ease-out both; }
.m-upgrade-stage[data-upgrading] .m-upgrade-new { animation: m-upgrade-write 450ms 250ms ease-out both; }
.m-upgrade-stage[data-upgrading] .m-upgrade-new .m-face { animation: m-upgrade-gild 150ms 700ms ease-out both; }
@keyframes m-upgrade-scrape { from { opacity: .76; filter: saturate(.7); } to { opacity: .08; filter: grayscale(1); } }
@keyframes m-upgrade-write { from { opacity: 0; transform: translateY(10px); clip-path: inset(0 100% 0 0); } to { opacity: 1; transform: none; clip-path: inset(0); } }
@keyframes m-upgrade-gild { from { outline-color: transparent; box-shadow: none; } to { outline-color: ${INK.horn}; box-shadow: 0 0 0 calc(8 * var(--u)) color-mix(in srgb, ${INK.horn} 32%, transparent); } }
.m-many { position: absolute; right: calc(-8 * var(--u)); bottom: calc(-10 * var(--u)); min-width: calc(48 * var(--u)); padding: calc(4 * var(--u)) calc(10 * var(--u)) calc(7 * var(--u)); text-align: center; font-family: var(--font-display); font-weight: 600; font-size: max(15px, calc(26 * var(--u))); line-height: 1; }
.m-out { position: absolute; left: 0; right: 0; bottom: 0; z-index: 3; background: ${INK.chalk}; color: ${INK.iron}; animation: m-leaf-cut 260ms ease-out both; transform-origin: 50% 100%; }
@keyframes m-leaf-cut { from { clip-path: inset(100% 0 0); opacity: .2; transform: translateY(10px); } to { clip-path: inset(0); opacity: 1; transform: none; } }
.m-out .m-top { justify-content: flex-start; align-items: center; min-height: calc(98 * var(--u)); }
.m-out .m-top p { font-size: max(14px, calc(24 * var(--u))); }
/* What goes is at the left, and the ways on stay at the right, however long its name is. */
.m-out .m-take { order: 1; margin-left: auto; } .m-out.m-offer .m-top .m-foot { order: 2; margin-left: 0; }
.m-out .m-take.m-take { display: inline-flex; align-items: center; gap: calc(16 * var(--u)); }
.m-take.m-take:disabled { opacity: .45; }
.m-take.m-take > span { text-transform: none; }
.m-take.m-take:not(:disabled):not(:hover) .m-price { color: inherit; }
.m-out .m-card { position: relative; }
.m-out .m-card[data-picked] { outline: calc(7 * var(--u)) solid ${INK.lobster}; outline-offset: calc(5 * var(--u)); }
.m-stays { position: relative; display: block; opacity: .4; }
.m-means { margin: 6px 0 0; display: flex; flex-direction: column; gap: 5px; font-size: var(--fs-sm); line-height: 1.25; }
.m-means dt { display: inline; font-weight: 700; margin-right: 6px; }
.m-means dd { display: inline; margin: 0; }

.m-end-side { position: absolute; z-index: 2; left: calc(56 * var(--u)); top: calc(26 * var(--u)); bottom: calc(30 * var(--u)); width: calc(762 * var(--u)); display: flex; flex-direction: column; gap: calc(22 * var(--u)); }
.m-end-side > * { flex: none; }
.m-end-how { display: grid; grid-template-columns: auto 1fr; align-items: center; column-gap: calc(30 * var(--u)); }
.m-end-how > :not(h1) { grid-column: 2; }
.m-end-how h1 { font-size: calc(92 * var(--u)); line-height: 1; }
.m-end-how p { text-align: left !important; }
.m-where { margin-top: calc(6 * var(--u)); font-size: max(15px, calc(29 * var(--u))); line-height: 1.25; text-wrap: balance; }
.m-numbers { display: flex; border: solid ${INK.line}; border-width: 1.5px 0; }
.m-numbers > div { flex: 1 0 auto; padding: calc(8 * var(--u)) calc(16 * var(--u)) calc(12 * var(--u)); border-left: 1.5px solid ${INK.line}; }
.m-numbers > div:first-child { border-left: none; padding-left: 0; }
.m-numbers b { display: block; font-family: var(--font-display); font-weight: 700; font-size: calc(50 * var(--u)); line-height: 1; }
.m-numbers span { font-size: max(13px, calc(21 * var(--u))); line-height: 1.2; white-space: nowrap; }
.m-numbers [data-blow] { flex: 1.9 1 0; display: grid; grid-template-columns: auto 1fr; align-items: center; column-gap: calc(18 * var(--u)); }
.m-numbers [data-blow] b { color: ${INK.lobster}; font-size: calc(78 * var(--u)); }
.m-numbers [data-blow] span { white-space: normal; }
.m-numbers small { display: block; margin-top: calc(4 * var(--u)); font-size: .92em; color: ${INK.umber}; }
.m-end nav { display: flex; align-items: stretch; justify-content: flex-start; gap: calc(12 * var(--u)); }
.m-end nav .m-way { white-space: nowrap; font-size: max(17px, calc(28 * var(--u))); }
.m-end nav .m-way.m-main { font-size: max(19px, calc(32 * var(--u))); }
.m-end-side > .m-end-deck { flex: 1 1 0; min-height: 0; display: grid; grid-template: auto minmax(0, 1fr) / auto 1fr; align-items: center; gap: calc(10 * var(--u)) calc(24 * var(--u)); }
.m-end-deck h2 { font-size: calc(32 * var(--u)); white-space: nowrap; }
.m-end-deck .m-kept { display: flex; flex-wrap: wrap; row-gap: 6px; }
/* Every card of the deck with its painting: in one column, or in two, and as high as there is room for; more than that turns with the wheel or a finger. */
.m-end-deck ul { grid-column: 1 / -1; align-self: stretch; list-style: none; margin: 0; padding: 0; min-height: 0; overflow-y: auto; display: grid; grid-auto-rows: minmax(calc(40 * var(--u)), calc(60 * var(--u))); align-content: start; column-gap: calc(26 * var(--u)); border-top: calc(2 * var(--u)) solid ${INK.iron}; }
.m-end-deck[data-many] ul { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.m-end-deck li { display: flex; align-items: center; gap: calc(12 * var(--u)); min-width: 0; padding: calc(4 * var(--u)) 0; box-sizing: border-box; border-bottom: 1px solid ${INK.line}; font-size: max(15px, calc(24 * var(--u))); line-height: 1.1; white-space: nowrap; }
.m-end-deck[data-many] li { font-size: max(15px, calc(21 * var(--u))); }
.m-end-deck li [data-art] { flex: none; outline: 1.5px solid ${INK.iron}; outline-offset: -1.5px; }
.m-end-deck li i { flex: none; display: grid; place-items: center; width: max(18px, calc(27 * var(--u))); height: max(18px, calc(27 * var(--u))); background: var(--kind); color: ${INK.flake}; font-family: var(--font-display); font-style: normal; font-weight: 600; }
.m-end-deck li span { overflow: hidden; text-overflow: ellipsis; } .m-end-deck li b { margin-left: auto; font-weight: 600; }
${(["attack", "skill", "habit", "junk"] as const).map((k) => `:is(.m-end-deck, .m-wares) [data-kind="${k}"] { --kind: ${MANNER.book.initial[k]}; }`).join(" ")}
.m-end-deck .m-kept .m-thing { width: 40px; height: 40px; }
`;

export const PAGES_CSS = `${PAGE}\n${LEAF_CSS}\n${RULES}\n${OFFERS}\n${ACTED_CSS}\n${OYSTER_CSS}\n${SHOP}\n${REST}\n${EVENT}\n${WHERE_CSS}\n${DECK}\n${FRONT}\n${BREATH_CSS}\n${TOLD}\n${MAP}\n${PHONE_CSS}\n@media (prefers-reduced-motion: reduce) { .m-page *, .m-page *::before { animation: none !important; transition: none !important; scroll-behavior: auto !important; } }`;
