// The pages between fights: chalk ground, one hard shadow, thin rules, and horn yellow for what can be pressed now. Sizes
// are in `--u` (page.tsx).

import { INK } from "../skin.tsx";
import { PHONE_CSS } from "./phone.ts";

const PAGE = `
.m-page { position: absolute; inset: 0; overflow: hidden; background: ${INK.chalk}; color: ${INK.iron}; }
.m-page h1, .m-page h2 { font-family: var(--font-display); font-weight: 600; margin: 0; line-height: 1; }
.m-page p { margin: 0; }
.m-ground { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 0 50%; user-select: none; }
.m-head { display: flex; flex-direction: column; gap: calc(8 * var(--u)); }
.m-head h1 { font-size: calc(58 * var(--u)); }
.m-head p { font-size: max(15px, calc(24 * var(--u))); max-width: 34em; }

.m-page:has(> .m-ground[data-quiet]) { background: ${INK.vellum}; }
.m-ground[data-quiet] { opacity: .44; }
.m-page:has(> .m-ground) .m-head, .m-page:has(> .m-ground) .m-foot .m-way, .m-page:has(> .m-ground) .m-paid { background-color: ${INK.flake}; box-shadow: calc(8 * var(--u)) calc(8 * var(--u)) 0 ${INK.fall}; }
.m-page:has(> .m-ground) .m-head { padding: calc(16 * var(--u)) calc(32 * var(--u)) calc(24 * var(--u)); }
.m-page:has(> .m-ground) .m-foot .m-way { padding: calc(10 * var(--u)) calc(30 * var(--u)) calc(16 * var(--u)); }
.m-page:has(> .m-ground) .m-paid { padding: calc(10 * var(--u)) calc(26 * var(--u)) calc(14 * var(--u)); }

.m-way, .m-way:hover, .m-way:active:not(:disabled) { background: linear-gradient(${INK.horn}, ${INK.horn}) no-repeat 0 50% / 0% 100%; border: none; box-shadow: none; translate: none; color: ${INK.iron}; font-family: var(--font-display); font-weight: 600; font-size: max(19px, calc(32 * var(--u))); line-height: 1; padding: calc(9 * var(--u)) calc(16 * var(--u)) calc(12 * var(--u)); min-height: 0; min-width: 0; text-align: left; border-radius: 0; transition: background-size .16s ease-out; }
.m-way.m-main { font-size: max(24px, calc(48 * var(--u))); color: ${INK.lobster}; }
.m-way:hover:not(:disabled), .m-way:focus-visible { background-size: 100% 100%; color: ${INK.iron}; }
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
.m-figure .m-shade { position: absolute; inset: 0; filter: brightness(0); opacity: .26; transform-origin: 50% 99%; transform: skewX(-58deg) scaleY(.3); }
.m-figure[data-of="foe"] { margin-left: -7%; }
.m-figure[data-of="her"] { z-index: 1; }
.m-figure[data-of="cast"] { margin-right: -6%; }
.m-name { position: absolute; left: calc(92 * var(--u)); top: calc(74 * var(--u)); font-size: calc(240 * var(--u)) !important; font-weight: 700 !important; letter-spacing: -.015em; height: 1em; }
.m-name span { position: absolute; left: 0; top: 0; line-height: 1; transform-origin: 0 72%; }
.m-name-cast { color: transparent; -webkit-text-stroke: calc(2.4 * var(--u)) ${INK.line}; transform: scale(.78); }
.m-name-new { color: ${INK.lobster}; transform: translateX(.44em); text-shadow: .075em .068em 0 ${INK.cast}; animation: m-climb 1s .25s cubic-bezier(.5, 0, .15, 1) backwards; }
@keyframes m-climb { from { transform: translateX(0) scale(.78); text-shadow: 0 0 0 ${INK.cast}; } 35% { transform: translateX(.03em) scale(.8, .74); } }
.m-front:has(> .m-portrait) { background: ${INK.vellum}; }
.m-front[data-small] .m-name { font-size: calc(190 * var(--u)) !important; }
.m-front[data-small] .m-name-new { animation: none; }
.m-her { position: absolute; z-index: 1; pointer-events: none; right: calc(20 * var(--u)); bottom: calc(-30 * var(--u)); height: calc(860 * var(--u)); aspect-ratio: 794 / 860; }
.m-her img { position: absolute; inset: 0; width: 100%; height: 100%; user-select: none; }
.m-her .m-shade { filter: brightness(0); opacity: .2; transform-origin: 50% 99%; transform: skewX(-58deg) scaleY(.34); }
.m-portrait { position: absolute; right: 0; bottom: 0; height: 100%; width: auto; user-select: none; mask-image: linear-gradient(90deg, transparent, #000 5%); }
.m-side { position: absolute; z-index: 2; left: calc(96 * var(--u)); top: calc(404 * var(--u)); width: calc(640 * var(--u)); display: flex; flex-direction: column; align-items: flex-start; gap: calc(30 * var(--u)); }
.m-front[data-small] .m-side { top: calc(300 * var(--u)); }
.m-hook { font-size: max(15px, calc(26 * var(--u))); line-height: 1.32; text-wrap: pretty; }
.m-side nav { display: flex; flex-direction: column; align-items: flex-start; margin-left: calc(-16 * var(--u)); }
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
[data-form="phone"].m-front[data-small] .m-side { top: calc(290 * var(--u)); }
`;

const TOLD = `
.m-told:not(:has(> .m-ground)) { background: ${INK.vellum}; }
.m-told .m-standing { right: calc(20 * var(--u)); bottom: calc(26 * var(--u)); }
.m-plate { position: absolute; z-index: 2; background: ${INK.flake}; color: ${INK.iron}; box-shadow: calc(12 * var(--u)) calc(12 * var(--u)) 0 ${INK.fall}; outline: 1.5px solid ${INK.line}; outline-offset: calc(-12 * var(--u)); }
.m-told .m-plate { left: calc(84 * var(--u)); bottom: calc(96 * var(--u)); width: calc(640 * var(--u)); min-height: calc(340 * var(--u)); padding: calc(52 * var(--u)) calc(56 * var(--u)) calc(40 * var(--u)); display: flex; flex-direction: column; gap: calc(26 * var(--u)); }
.m-told p { font-size: max(16px, calc(36 * var(--u))); line-height: 1.28; text-wrap: pretty; }
.m-told p b { display: block; color: ${INK.lobster}; font-size: .72em; margin-bottom: calc(6 * var(--u)); }
.m-told nav { display: flex; justify-content: flex-end; align-items: center; gap: calc(22 * var(--u)); margin-top: auto; }
.m-told nav > .row:first-child { margin-right: auto; }
.m-told nav button, .m-told nav button:hover { display: block; background: none; border: none; box-shadow: none; min-height: 0; padding: calc(8 * var(--u)) calc(14 * var(--u)) calc(12 * var(--u)); color: ${INK.iron}; font-family: var(--font-display); font-weight: 600; font-size: max(17px, calc(28 * var(--u))); line-height: 1; text-transform: lowercase; }
.m-told nav > button:last-child { color: ${INK.lobster}; font-size: max(22px, calc(44 * var(--u))); }
.m-told nav button::first-letter { text-transform: uppercase; }
.m-told nav button:hover { background: ${INK.horn}; color: ${INK.iron}; }
.m-told nav button:focus-visible { outline: none; }
.m-told nav button:focus-visible:not(:last-child) { outline: 3px solid ${INK.iron}; }
.m-told .m-plate > div { display: grid; gap: calc(26 * var(--u)); }
.m-told .m-plate[data-low] { left: calc(56 * var(--u)); bottom: calc(44 * var(--u)); width: auto; max-width: calc(1360 * var(--u)); min-height: 0; padding: calc(20 * var(--u)) calc(24 * var(--u)) calc(22 * var(--u)) calc(34 * var(--u)); flex-direction: row; align-items: center; gap: calc(40 * var(--u)); outline: none; }
.m-told .m-plate[data-low] > div { max-width: calc(850 * var(--u)); gap: calc(8 * var(--u)); }
.m-told .m-plate[data-low] p { font-size: max(15px, calc(28 * var(--u))); }
.m-told .m-plate[data-low] nav { margin: 0; flex: none; gap: calc(16 * var(--u)); }
.m-told .m-plate[data-low] nav > button:last-child { font-size: max(20px, calc(36 * var(--u))); }
.m-told .m-plate[data-late] { animation: m-said .4s both; }
@keyframes m-said { from { opacity: 0; } }
.m-ground[data-of="scene/open-1"] { object-position: 50% 14%; }
.m-ground[data-of="scene/open-4"] { object-position: 50% 6%; }
.m-upright .m-standing { left: 18px; bottom: 190px; }
.m-dots { display: flex; gap: 7px; }
.m-dots i { width: 9px; height: 9px; border: 1.5px solid ${INK.iron}; }
.m-dots i[data-on] { background: ${INK.iron}; }
[data-form="phone"].m-told .m-plate { left: 16px; bottom: 16px; width: 54%; min-height: 0; padding: 18px 20px 12px; gap: 10px; }
[data-form="phone"].m-told .m-plate[data-low] { left: 12px; right: 12px; bottom: 10px; width: auto; max-width: none; padding: 6px 8px 6px 16px; gap: 14px; }
[data-form="phone"].m-told .m-plate[data-low] > div { flex: 1; max-width: none; }
[data-form="phone"] .m-told nav button, [data-form="phone"].m-told nav button { min-height: 44px; }
`;

const MAP = `
.m-map { position: absolute; left: 0; top: 0; }
.m-map > svg { position: absolute; left: 0; top: 0; }
.m-map path { transition: stroke .14s, opacity .14s; }
.m-track-edge { stroke: ${INK.line}; stroke-width: calc(11 * var(--u)); }
.m-track-chalk { stroke: ${INK.flake}; stroke-width: calc(7.5 * var(--u)); }
.m-track-edge[data-as="lit"] { stroke: ${INK.iron}; }
.m-track-chalk[data-as="lit"] { stroke: ${INK.horn}; }
.m-track-edge[data-as="been"], .m-track-chalk[data-as="been"] { stroke: ${INK.lobster}; }
.m-track-edge[data-as="off"] { opacity: .32; }
.m-track-chalk[data-as="off"] { opacity: .6; }

.m-stop, .m-stop:hover, .m-stop:active:not(:disabled) { position: absolute; translate: -50% -50%; width: max(40px, calc(50 * var(--u))); height: max(40px, calc(50 * var(--u))); padding: 0; min-width: 0; min-height: 0; background: none; border: none; box-shadow: none; display: grid; place-items: center; border-radius: 50%; }
.m-map i { --ink: ${INK.iron}; --on: ${INK.flake}; }
.m-stop i, .m-ahead li i { display: grid; place-items: center; width: calc(37 * var(--u)); height: calc(37 * var(--u)); border-radius: 50%; background: var(--on); color: var(--ink); border: calc(2 * var(--u)) solid var(--ink); box-shadow: calc(4 * var(--u)) calc(4 * var(--u)) 0 ${INK.fall}; transition: scale .12s, opacity .14s, background .14s; }
.m-stop i svg, .m-ahead li i svg { width: 74%; height: 74%; }
.m-map [data-stop-kind="event"] i, .m-map [data-kind="event"] i { --ink: ${INK.sky}; }
.m-map [data-stop-kind="shop"] i, .m-map [data-kind="shop"] i { --ink: ${INK.hornDark}; }
.m-map [data-stop-kind="rest"] i, .m-map [data-kind="rest"] i { --ink: ${INK.verdigris}; }
.m-map [data-stop-kind="chest"] i, .m-map [data-kind="chest"] i { --ink: ${INK.lobster}; }
.m-map [data-stop-kind="hard"] i, .m-map [data-kind="hard"] i { --ink: ${INK.flake}; --on: ${INK.umber}; border-color: ${INK.umber}; }
.m-stop[data-stop-kind="hard"] i { width: calc(46 * var(--u)); height: calc(46 * var(--u)); }
.m-stop[data-off] i { opacity: .34; box-shadow: none; }
.m-stop[data-stop-been="passed"] i { opacity: .26; box-shadow: none; }
.m-map .m-stop[data-stop-been="taken"] i { --ink: ${INK.flake}; --on: ${INK.lobster}; border-color: ${INK.lobster}; box-shadow: none; width: calc(32 * var(--u)); height: calc(32 * var(--u)); opacity: 1; }
.m-stop[aria-current] i { width: calc(46 * var(--u)); height: calc(46 * var(--u)); outline: calc(3 * var(--u)) solid ${INK.lobster}; outline-offset: calc(3 * var(--u)); }
.m-map .m-stop[data-stop-been="next"] i { --on: ${INK.horn}; --ink: ${INK.iron}; border-color: ${INK.iron}; width: calc(50 * var(--u)); height: calc(50 * var(--u)); opacity: 1; }
.m-map .m-stop[data-stop-been="next"][data-stop-kind="hard"] i { --on: ${INK.umber}; --ink: ${INK.horn}; }
.m-stop[data-mark] i { outline: calc(4 * var(--u)) solid ${INK.horn}; outline-offset: calc(2 * var(--u)); }
.m-stop:hover i, .m-stop:focus-visible i { scale: 1.16; }
.m-stop:focus-visible { outline: none; }
.m-stop:focus-visible i { outline: 3px solid ${INK.iron}; outline-offset: 3px; }

.m-boss, .m-boss:hover, .m-boss:active:not(:disabled) { position: absolute; translate: -50% -100%; background: none; border: none; box-shadow: none; padding: 0; min-width: 0; min-height: 0; color: ${INK.iron}; width: calc(560 * var(--u)); height: calc(150 * var(--u)); }
.m-boss img { position: absolute; right: 50%; bottom: 0; height: 100%; width: auto; user-select: none; filter: brightness(0) opacity(.82); }
.m-boss svg { position: absolute; right: 50%; bottom: 0; height: 90%; width: auto; }
.m-boss b { position: absolute; left: calc(50% + 24 * var(--u)); top: 50%; translate: 0 -50%; font-family: var(--font-display); font-weight: 600; font-size: calc(50 * var(--u)); line-height: 1; white-space: nowrap; }
.m-boss[data-stop-been="next"] img { filter: none; }
.m-boss[data-stop-been="next"] b { background: ${INK.horn}; padding: calc(6 * var(--u)) calc(14 * var(--u)) calc(10 * var(--u)); }

.m-ahead { position: absolute; left: calc(276 * var(--u)); top: calc(30 * var(--u)); width: calc(270 * var(--u)); pointer-events: none; }
.m-ahead h1 { font-size: calc(60 * var(--u)); white-space: nowrap; }
.m-ahead p { margin-top: calc(26 * var(--u)); font-size: calc(22 * var(--u)); }
.m-ahead ul { list-style: none; margin: calc(12 * var(--u)) 0 0; padding: 0; border-top: calc(2 * var(--u)) solid ${INK.iron}; }
.m-ahead li { display: grid; grid-template-columns: calc(48 * var(--u)) 1fr auto; align-items: center; height: calc(54 * var(--u)); border-bottom: 1px solid ${INK.line}; font-size: calc(24 * var(--u)); }
.m-ahead li i { width: calc(36 * var(--u)); height: calc(36 * var(--u)); box-shadow: none; }
.m-ahead li b { font-family: var(--font-display); font-weight: 600; font-size: calc(32 * var(--u)); white-space: nowrap; }
.m-ahead li[data-none] { opacity: .4; }

.m-map[data-form="phone"] { --s: 30px; }
.m-map[data-form="phone"] .m-stop i { width: var(--s) !important; height: var(--s) !important; border-width: 1.5px; box-shadow: 2px 2px 0 ${INK.fall}; }
.m-map[data-form="phone"] .m-track-edge { stroke-width: 7px; }
.m-map[data-form="phone"] .m-track-chalk { stroke-width: 4.5px; }
.m-map[data-form="phone"] .m-boss { translate: -50% -50%; width: 130px; height: 100px; }
.m-map[data-form="phone"] .m-boss img { right: auto; left: 0; bottom: 20px; width: 100%; height: 80px; object-fit: contain; }
.m-map[data-form="phone"] .m-boss b { left: auto; right: 0; top: calc(100% - 15px); translate: none; max-width: 104px; white-space: normal; text-align: right; font-size: 20px; line-height: .95; }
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

.m-offer { display: flex; flex-direction: column; padding: calc(44 * var(--u)) calc(64 * var(--u)) calc(26 * var(--u)); gap: calc(16 * var(--u)); }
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
.m-tile, .m-tile:hover { position: relative; display: flex; flex-direction: column; align-items: flex-start; text-align: left; gap: calc(10 * var(--u)); background: ${INK.flake}; border: none; border-radius: 0; box-shadow: calc(8 * var(--u)) calc(8 * var(--u)) 0 ${INK.fall}; color: ${INK.iron}; padding: calc(22 * var(--u)) calc(24 * var(--u)) calc(24 * var(--u)); width: calc(400 * var(--u)); min-height: calc(480 * var(--u)); white-space: normal; transition: translate .12s, box-shadow .12s; }
.m-tile > [data-art], .m-tile > img, .m-tile > :first-child { width: calc(210 * var(--u)) !important; height: calc(210 * var(--u)) !important; align-self: center; }
.m-tile b { font-family: var(--font-display); font-weight: 600; font-size: max(17px, calc(36 * var(--u))); line-height: 1.05; }
.m-tile [data-words] { font-family: var(--font-body); font-weight: 500; font-size: max(14px, calc(25 * var(--u))); line-height: 1.22; }
.m-tile:not(:disabled):hover { translate: calc(-3 * var(--u)) calc(-6 * var(--u)); box-shadow: calc(12 * var(--u)) calc(14 * var(--u)) 0 ${INK.fall}; }
.m-tile:active:not(:disabled) { translate: calc(4 * var(--u)) calc(4 * var(--u)); box-shadow: calc(4 * var(--u)) calc(4 * var(--u)) 0 ${INK.fall}; }
.m-tile:focus-visible { outline: 4px solid ${INK.iron}; outline-offset: calc(6 * var(--u)); }
button.m-tile.m-tile:disabled { opacity: 1; cursor: default; border: none; background: ${INK.flake}; box-shadow: calc(8 * var(--u)) calc(8 * var(--u)) 0 ${INK.fall}; }
.m-tile[data-gone] > * { visibility: hidden; }
button.m-tile.m-tile.m-tile[data-gone] { background: none; box-shadow: none; }
.m-tile[data-gone] .m-price { visibility: visible; margin-top: auto; }

.m-top .m-foot { min-height: 0; }
.m-things[data-as="rows"] ~ .m-foot { position: absolute; right: calc(64 * var(--u)); bottom: calc(40 * var(--u)); }
.m-ground[data-of="page/chest-1"] { object-position: 50% 84%; }
.m-things[data-as="rows"] { flex-direction: column; align-items: flex-start; justify-content: flex-start; gap: calc(24 * var(--u)); margin-top: calc(16 * var(--u)); }
[data-as="rows"] .m-tile { display: grid; grid-template-columns: calc(170 * var(--u)) 1fr; grid-template-rows: auto 1fr; column-gap: calc(30 * var(--u)); width: calc(720 * var(--u)); min-height: calc(200 * var(--u)); padding: calc(16 * var(--u)) calc(30 * var(--u)) calc(18 * var(--u)) calc(20 * var(--u)); }
[data-as="rows"] .m-tile > :first-child { grid-row: 1 / 3; width: calc(166 * var(--u)) !important; height: calc(166 * var(--u)) !important; }
[data-as="rows"] .m-tile b { align-self: end; margin-top: calc(14 * var(--u)); }

.m-price { display: inline-flex; align-items: center; gap: calc(8 * var(--u)); font-family: var(--font-display); font-weight: 600; font-size: max(17px, calc(32 * var(--u))); line-height: 1; color: ${INK.iron}; }
.m-price s { font-size: .72em; opacity: .7; }
.m-price b[data-half] { color: ${INK.verdigris}; font-size: inherit !important; }
.m-price b { font-size: inherit !important; }
.m-price.m-no { font-family: var(--font-body); font-weight: 700; font-size: max(13px, calc(20 * var(--u))); }
.m-price[data-short] { color: ${INK.line}; }
.m-price[data-short] b[data-half] { color: ${INK.line}; }
.m-price.m-sold { font-size: max(14px, calc(22 * var(--u))); color: ${INK.umber}; }
.m-page:has(> .m-ground) .m-dealt > .m-price { background: ${INK.flake}; box-shadow: calc(5 * var(--u)) calc(5 * var(--u)) 0 ${INK.fall}; padding: calc(4 * var(--u)) calc(18 * var(--u)) calc(8 * var(--u)); opacity: 1; }
.m-page:has(> .m-ground) .m-price.m-sold { background: ${INK.chalk}; box-shadow: none; padding: calc(3 * var(--u)) calc(14 * var(--u)) calc(6 * var(--u)); }
`;

const SHOP = `
.m-ground[data-of="page/shop-1"] { object-position: 100% 72%; }
.m-shop > .m-head { position: absolute; z-index: 1; right: calc(48 * var(--u)); bottom: calc(40 * var(--u)); padding: calc(16 * var(--u)) calc(32 * var(--u)) calc(24 * var(--u)); background: ${INK.flake}; box-shadow: calc(8 * var(--u)) calc(8 * var(--u)) 0 ${INK.fall}; }
.m-shop > .m-head h1 { font-size: calc(40 * var(--u)); }
.m-shop > .m-head p { font-size: max(14px, calc(23 * var(--u))); }
.m-shop .m-deal { flex-wrap: nowrap; position: absolute; left: calc(40 * var(--u)); top: calc(26 * var(--u)); justify-content: flex-start; overflow: visible; margin: 0; }
.m-wares { display: contents; }
.m-shelf { position: absolute; left: calc(52 * var(--u)); top: calc(410 * var(--u)); display: flex; gap: calc(12 * var(--u)); align-items: stretch; }
.m-shelf .m-tile { width: calc(206 * var(--u)); min-height: calc(328 * var(--u)); padding: calc(12 * var(--u)) calc(14 * var(--u)) calc(14 * var(--u)); gap: calc(5 * var(--u)); }
.m-shelf .m-tile > :first-child { width: calc(92 * var(--u)) !important; height: calc(92 * var(--u)) !important; }
.m-shelf .m-tile b { font-size: max(14px, calc(24 * var(--u))); }
.m-shelf .m-tile [data-words] { font-size: max(12px, calc(21.5 * var(--u))); line-height: 1.14; flex: 1; }
.m-shelf .m-tile .m-price { align-self: center; }
.m-counter { position: absolute; left: calc(52 * var(--u)); top: calc(770 * var(--u)); width: calc(1078 * var(--u)); display: flex; align-items: stretch; justify-content: space-between; gap: calc(20 * var(--u)); }
.m-counter > button:first-child:disabled { opacity: 1; border: none; }
.m-counter > button:first-child { background: ${INK.flake}; border: none; color: ${INK.iron}; box-shadow: calc(8 * var(--u)) calc(8 * var(--u)) 0 ${INK.fall}; padding: calc(16 * var(--u)) calc(28 * var(--u)); min-height: 0; }
.m-remove { display: flex; align-items: center; gap: calc(20 * var(--u)); }
.m-remove b { font-family: var(--font-display); font-weight: 600; font-size: max(17px, calc(30 * var(--u))); }
.m-remove > svg { width: calc(44 * var(--u)); height: calc(44 * var(--u)); }
`;

const REST = `
[data-region="take-out"] { --on-back: ${INK.iron}; --back: ${INK.chalk}; background: ${INK.chalk} !important; backdrop-filter: none !important; color: ${INK.iron} !important; }
[data-take-out-ask] h2 { font-size: calc(46 * var(--u, .9px)) !important; }

.m-ground[data-of="page/rest-1"] { object-position: 50% 74%; }
.m-rest > .m-head { position: absolute; left: calc(96 * var(--u)); top: calc(64 * var(--u)); }
.m-doings { position: absolute; left: calc(96 * var(--u)); top: calc(210 * var(--u)); display: flex; flex-direction: column; gap: calc(30 * var(--u)); }
.m-doing, .m-doing:hover { display: flex; flex-direction: column; align-items: flex-start; justify-content: space-between; text-align: left; width: calc(450 * var(--u)); height: calc(290 * var(--u)); padding: calc(22 * var(--u)) calc(32 * var(--u)) calc(26 * var(--u)); background: ${INK.verdigris}; color: ${INK.flake}; border: none; border-radius: 0; box-shadow: calc(10 * var(--u)) calc(10 * var(--u)) 0 ${INK.fall}; transition: translate .12s, box-shadow .12s; }
.m-doing[data-does="study"]:not(:disabled) { background: ${INK.lobster}; }
button.m-doing.m-doing:disabled { opacity: 1; background: ${INK.flake}; color: ${INK.umber}; border: none; box-shadow: calc(10 * var(--u)) calc(10 * var(--u)) 0 ${INK.fall}; cursor: default; }
.m-doing b { display: flex; align-items: center; gap: calc(18 * var(--u)); font-family: var(--font-display); font-weight: 700; font-size: max(26px, calc(84 * var(--u))); line-height: 1; white-space: nowrap; }
.m-doing b svg { width: calc(78 * var(--u)); height: calc(78 * var(--u)); }
.m-doing span { font-family: var(--font-body); font-weight: 500; font-size: max(14px, calc(26 * var(--u))); }
.m-doing > span:first-child { font-family: var(--font-display); font-weight: 600; font-size: max(18px, calc(42 * var(--u))); line-height: 1; }
.m-doing:not(:disabled):hover { translate: calc(-3 * var(--u)) calc(-6 * var(--u)); box-shadow: calc(14 * var(--u)) calc(16 * var(--u)) 0 ${INK.fall}; }
.m-doing:active:not(:disabled) { translate: calc(4 * var(--u)) calc(4 * var(--u)); box-shadow: calc(5 * var(--u)) calc(5 * var(--u)) 0 ${INK.fall}; }
.m-doing:focus-visible { outline: 4px solid ${INK.iron}; outline-offset: calc(6 * var(--u)); }
.m-note { position: absolute; translate: calc(34 * var(--u)) -50%; z-index: 2; padding: calc(4 * var(--u)) calc(14 * var(--u)) calc(7 * var(--u)); background: ${INK.verdigris}; color: ${INK.flake}; font-family: var(--font-display); font-weight: 600; font-size: max(16px, calc(28 * var(--u))); line-height: 1; white-space: nowrap; }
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
[data-region="wiki"] [data-wiki-link]:not(.wiki-row)::first-letter { text-transform: uppercase; }
[data-region="wiki"] p [data-wiki-link]:not(.wiki-row) { display: inline; font-size: 1em; box-shadow: none; text-decoration: underline; text-decoration-color: ${INK.line}; text-decoration-thickness: 1.5px; text-underline-offset: 3px; }
[data-region="wiki"] article h3 { font-size: 26px !important; margin-top: 8px !important; }
[data-region="wiki"] article p { font-size: 18px; font-weight: 500 !important; }
`;

const EVENT = `
.m-event { display: flex; flex-direction: column; align-items: flex-start; padding: calc(44 * var(--u)) calc(72 * var(--u)) calc(40 * var(--u)); gap: calc(28 * var(--u)); overflow-y: auto; }
.m-event .m-head { width: calc(1096 * var(--u)); box-sizing: border-box; }
.m-event .m-head p { max-width: none; font-size: max(15px, calc(28 * var(--u))); line-height: 1.32; }
.m-event .m-head p b { display: block; margin-bottom: calc(8 * var(--u)); color: ${INK.lobster}; font-weight: 700; }
.m-event [data-region="choices"] { display: flex; align-items: stretch; gap: calc(26 * var(--u)); width: calc(1096 * var(--u)); }
.m-page:has(> .m-event):not(:has(> .m-ground)) { background: ${INK.vellum}; }
.m-page > .m-event .m-foot .m-way { background-color: ${INK.flake}; box-shadow: calc(8 * var(--u)) calc(8 * var(--u)) 0 ${INK.fall}; padding: calc(10 * var(--u)) calc(30 * var(--u)) calc(16 * var(--u)); }
.m-shop > .m-standing { z-index: 0; right: calc(34 * var(--u)); bottom: calc(26 * var(--u)); }
.m-rest > .m-standing { z-index: 0; right: calc(60 * var(--u)); bottom: calc(56 * var(--u)); }
.m-event .m-standing { z-index: 0; right: calc(10 * var(--u)); bottom: calc(18 * var(--u)); }
.m-event > :not(.m-standing) { position: relative; z-index: 1; }
.m-choice, .m-choice:hover { display: flex; flex-direction: column; align-items: stretch; justify-content: flex-start; text-align: left; gap: calc(18 * var(--u)); flex: 1 1 0; min-width: 0; max-width: calc(535 * var(--u)); min-height: calc(250 * var(--u)); padding: calc(20 * var(--u)) calc(24 * var(--u)) calc(24 * var(--u)); background: ${INK.flake}; color: ${INK.iron}; border: none; border-radius: 0; box-shadow: calc(8 * var(--u)) calc(8 * var(--u)) 0 ${INK.fall}; white-space: normal; transition: translate .12s ease-out, box-shadow .12s ease-out; }
.m-choice.m-choice:not(:hover):not(:active) { box-shadow: calc(8 * var(--u)) calc(8 * var(--u)) 0 ${INK.fall}; }
.m-choice > b { font-family: var(--font-display); font-weight: 600; font-size: max(18px, calc(34 * var(--u))); line-height: 1.05; }
.m-choice:not([data-shut]):hover { translate: calc(-3 * var(--u)) calc(-6 * var(--u)); box-shadow: calc(12 * var(--u)) calc(14 * var(--u)) 0 ${INK.fall}; }
.m-choice:not([data-shut]):hover > b { color: ${INK.lobster}; }
.m-choice:active:not(:disabled) { translate: calc(4 * var(--u)) calc(4 * var(--u)); box-shadow: calc(4 * var(--u)) calc(4 * var(--u)) 0 ${INK.fall}; }
.m-choice:focus-visible { outline: 4px solid ${INK.iron}; outline-offset: calc(6 * var(--u)); }
button.m-choice.m-choice:disabled { opacity: 1; cursor: default; }
.m-choice[data-shut] > :not(.m-not) { opacity: .5; }
.m-terms { display: flex; flex-direction: column; gap: calc(14 * var(--u)); border-top: calc(2 * var(--u)) solid ${INK.iron}; padding-top: calc(16 * var(--u)); }
.m-terms[data-side="pays"] { color: ${INK.umber}; }
.m-terms[data-side="gets"] { color: ${INK.verdigris}; }
.m-term { display: grid; grid-template-columns: calc(44 * var(--u)) 1fr; align-items: center; gap: calc(12 * var(--u)); font-family: var(--font-body); font-weight: 700; font-size: max(14px, calc(26 * var(--u))); line-height: 1.18; }
.m-term > svg { width: calc(38 * var(--u)); height: calc(38 * var(--u)); }
.m-term[data-of="card"] { grid-template-columns: auto 1fr; gap: calc(22 * var(--u)); }
.m-term[data-of="thing"] { grid-template-columns: calc(96 * var(--u)) 1fr; }
.m-term[data-of="thing"] > :first-child { width: calc(96 * var(--u)) !important; height: calc(96 * var(--u)) !important; }
.m-term[data-of="thing"] b { display: block; font-family: var(--font-display); font-weight: 600; font-size: 1.12em; }
.m-term[data-of="thing"] [data-words] { font-weight: 500; font-size: .88em; color: ${INK.iron}; }
.m-term[data-of="cards"] { grid-template-columns: 1fr; }
.m-term[data-of="cards"] > :first-child { display: flex; flex-wrap: wrap; gap: calc(12 * var(--u)); }
/* What a choice did: one plate where the choices were. */
.m-done { width: calc(1096 * var(--u)); box-sizing: border-box; background: ${INK.flake}; box-shadow: calc(8 * var(--u)) calc(8 * var(--u)) 0 ${INK.fall}; padding: calc(20 * var(--u)) calc(30 * var(--u)) calc(28 * var(--u)); display: flex; flex-wrap: wrap; align-items: center; gap: calc(20 * var(--u)) calc(44 * var(--u)); }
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
.m-did[data-goes] .m-face { animation: m-goes .7s .45s cubic-bezier(.5, 0, .8, .5) both; }
@keyframes m-goes { to { opacity: .28; filter: grayscale(1); transform: translateY(6%) rotate(-3deg); } }
.m-done[data-still] .m-did[data-goes] .m-face { animation-duration: 0s; animation-delay: 0s; }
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
[data-region="drawer-settings"] fieldset button { box-shadow: 3px 3px 0 ${INK.fall}; padding: 5px 12px 7px; min-height: 40px; }
[data-region="drawer-settings"][data-sheet] fieldset button { min-height: 44px; padding: 5px 10px 7px; }
@media (max-height: 820px) { [data-region="drawer-settings"]:not([data-sheet]) fieldset { padding: 8px 0 !important; } }
.m-spread { position: relative; margin: 0 auto; }
.m-spread-list { display: grid; width: 100%; height: 100%; box-sizing: border-box; justify-content: safe center; align-content: safe center; overflow: hidden; }
.m-spread-list[data-more] { overflow-y: auto; align-content: start; scrollbar-width: none; scroll-snap-type: y proximity; scroll-padding-top: 14px; user-select: none; }
.m-spread-list[data-more]::-webkit-scrollbar { display: none; }
.m-spread-card { position: relative; scroll-snap-align: start; }
.m-spread > .m-more, .m-spread > .m-more:hover { position: absolute; z-index: 2; right: calc(6 * var(--u)); bottom: calc(14 * var(--u)); display: flex; align-items: center; gap: calc(12 * var(--u)); min-height: 44px; padding: calc(8 * var(--u)) calc(22 * var(--u)) calc(11 * var(--u)); background: ${INK.iron}; color: ${INK.flake}; border: none; border-radius: 0; box-shadow: calc(6 * var(--u)) calc(6 * var(--u)) 0 ${INK.fall}; font-family: var(--font-display); font-weight: 600; font-size: max(17px, calc(30 * var(--u))); line-height: 1; }
.m-more:hover { background: ${INK.lobster}; }
.m-many { position: absolute; right: calc(-8 * var(--u)); bottom: calc(-10 * var(--u)); min-width: calc(48 * var(--u)); padding: calc(4 * var(--u)) calc(10 * var(--u)) calc(7 * var(--u)); text-align: center; background: ${INK.iron}; color: ${INK.flake}; font-family: var(--font-display); font-weight: 600; font-size: max(15px, calc(26 * var(--u))); line-height: 1; }
.m-out { position: absolute; left: 0; right: 0; bottom: 0; z-index: 3; background: ${INK.chalk}; color: ${INK.iron}; }
.m-out .m-top { justify-content: flex-start; align-items: center; min-height: calc(98 * var(--u)); }
.m-out .m-top p { font-size: max(14px, calc(24 * var(--u))); }
.m-out .m-foot { margin-left: auto; }
.m-out .m-take.m-take { display: inline-flex; align-items: center; gap: calc(16 * var(--u)); }
.m-take.m-take:not(:disabled) { background: ${INK.lobster}; color: ${INK.flake}; box-shadow: calc(8 * var(--u)) calc(8 * var(--u)) 0 ${INK.fall}; }
.m-take.m-take:disabled { opacity: .45; }
.m-take.m-take > span { text-transform: none; }
.m-take.m-take:not(:disabled):not(:hover) .m-price { color: inherit; }
.m-out .m-card { position: relative; }
.m-out .m-card[data-picked] { outline: calc(7 * var(--u)) solid ${INK.lobster}; outline-offset: calc(5 * var(--u)); }
.m-stays { position: relative; display: block; opacity: .4; }
.m-means { margin: 6px 0 0; display: flex; flex-direction: column; gap: 5px; font-size: var(--fs-sm); line-height: 1.25; }
.m-means dt { display: inline; font-weight: 700; margin-right: 6px; }
.m-means dd { display: inline; margin: 0; }

.m-end .m-standing { left: calc(30 * var(--u)); bottom: calc(246 * var(--u)); }
.m-end-how { position: absolute; z-index: 2; left: calc(56 * var(--u)); top: calc(44 * var(--u)); max-width: calc(610 * var(--u)); box-sizing: border-box; background: ${INK.flake}; box-shadow: calc(8 * var(--u)) calc(8 * var(--u)) 0 ${INK.fall}; padding: calc(18 * var(--u)) calc(36 * var(--u)) calc(26 * var(--u)); }
.m-end-how h1 { font-size: calc(92 * var(--u)); line-height: 1; }
.m-end-how p { text-align: left !important; }
.m-where { margin-top: calc(6 * var(--u)); font-size: max(15px, calc(29 * var(--u))); line-height: 1.25; text-wrap: balance; }
.m-numbers { position: absolute; z-index: 2; left: calc(56 * var(--u)); bottom: calc(122 * var(--u)); width: calc(980 * var(--u)); box-sizing: border-box; display: grid; grid-template-columns: repeat(4, auto) 1.9fr; background: ${INK.flake}; box-shadow: calc(8 * var(--u)) calc(8 * var(--u)) 0 ${INK.fall}; }
.m-numbers > div { padding: calc(12 * var(--u)) calc(22 * var(--u)) calc(16 * var(--u)); border-left: 1.5px solid ${INK.line}; }
.m-numbers > div:first-child { border-left: none; }
.m-numbers b { display: block; font-family: var(--font-display); font-weight: 700; font-size: calc(62 * var(--u)); line-height: 1; }
.m-numbers span { font-size: max(13px, calc(21 * var(--u))); line-height: 1.2; white-space: nowrap; }
.m-numbers [data-blow] { display: grid; grid-template-columns: auto 1fr; align-items: center; column-gap: calc(18 * var(--u)); }
.m-numbers [data-blow] b { color: ${INK.lobster}; font-size: calc(92 * var(--u)); }
.m-numbers [data-blow] span { white-space: normal; }
.m-numbers small { display: block; margin-top: calc(4 * var(--u)); font-size: .92em; color: ${INK.umber}; }
.m-end nav { position: absolute; z-index: 2; left: calc(56 * var(--u)); bottom: calc(34 * var(--u)); display: flex; align-items: stretch; justify-content: flex-start; gap: calc(20 * var(--u)); }
.m-end nav .m-way { white-space: nowrap; font-size: max(17px, calc(28 * var(--u))); }
.m-end nav .m-way.m-main { font-size: max(19px, calc(34 * var(--u))); }
.m-end-deck { z-index: 2; position: absolute; right: 0; top: 0; bottom: 0; width: calc(660 * var(--u)); background: ${INK.chalk}; padding: calc(40 * var(--u)) calc(25 * var(--u)) 0; box-sizing: border-box; }
.m-end-deck header { display: flex; align-items: center; gap: calc(24 * var(--u)); height: calc(72 * var(--u)); padding-right: calc(120 * var(--u)); }
.m-end-deck h2 { font-size: calc(38 * var(--u)); white-space: nowrap; }
.m-end-deck .m-kept { flex-wrap: wrap; overflow: hidden; max-height: 100%; }
.m-end-deck .m-kept .m-thing { width: 40px; height: 40px; }
`;

export const PAGES_CSS = `${PAGE}\n${RULES}\n${OFFERS}\n${SHOP}\n${REST}\n${EVENT}\n${DECK}\n${FRONT}\n${TOLD}\n${MAP}\n${PHONE_CSS}\n@media (prefers-reduced-motion: reduce) { .m-page *, .m-page *::before { animation: none !important; transition: none !important; } }`;
