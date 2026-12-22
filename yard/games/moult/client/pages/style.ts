// The pages between fights: chalk ground, one hard shadow, thin rules, and horn yellow for what can be pressed now. Sizes
// are in `--u` (page.tsx).

import { INK } from "../skin.tsx";

const PAGE = `
.m-page { position: absolute; inset: 0; overflow: hidden; background: ${INK.chalk}; color: ${INK.iron}; }
.m-page h1, .m-page h2 { font-family: var(--font-display); font-weight: 600; margin: 0; line-height: 1; }
.m-page p { margin: 0; }
.m-ground { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 0 50%; user-select: none; }
.m-head { display: flex; flex-direction: column; gap: calc(8 * var(--u)); }
.m-head h1 { font-size: calc(58 * var(--u)); }
.m-head p { font-size: max(15px, calc(24 * var(--u))); max-width: 34em; }

.m-way, .m-way:hover, .m-way:active:not(:disabled) { background: linear-gradient(${INK.horn}, ${INK.horn}) no-repeat 0 50% / 0% 100%; border: none; box-shadow: none; translate: none; color: ${INK.iron}; font-family: var(--font-display); font-weight: 600; font-size: max(19px, calc(32 * var(--u))); line-height: 1; padding: calc(9 * var(--u)) calc(16 * var(--u)) calc(12 * var(--u)); min-height: 0; min-width: 0; text-align: left; border-radius: 0; transition: background-size .16s ease-out; }
.m-way.m-main { font-size: max(24px, calc(48 * var(--u))); color: ${INK.lobster}; }
.m-way:hover:not(:disabled), .m-way:focus-visible { background-size: 100% 100%; color: ${INK.iron}; }
.m-way:focus-visible { outline: 3px solid ${INK.iron}; outline-offset: 2px; }
[data-form="phone"] .m-way { min-height: 44px; }

.m-kept { display: inline-flex; align-items: center; gap: 4px; }
.m-thing { display: inline-grid; place-items: center; width: 32px; height: 32px; }
.m-thing[data-empty] { width: 24px; height: 26px; margin: 0 4px; border: 1.5px dashed ${INK.line}; border-radius: 4px 4px 9px 9px; }
`;

const FRONT = `
.m-name { position: absolute; left: calc(92 * var(--u)); top: calc(56 * var(--u)); font-size: calc(286 * var(--u)) !important; font-weight: 700 !important; letter-spacing: -.015em; height: 1em; }
.m-name span { position: absolute; left: 0; top: 0; line-height: 1; transform-origin: 0 72%; }
.m-name-cast { color: transparent; -webkit-text-stroke: calc(2.4 * var(--u)) ${INK.line}; transform: scale(.78); }
.m-name-new { color: ${INK.lobster}; transform: translateX(.52em); text-shadow: .075em .068em 0 ${INK.cast}; animation: m-climb 1s .25s cubic-bezier(.5, 0, .15, 1) backwards; }
@keyframes m-climb { from { transform: translateX(0) scale(.78); text-shadow: 0 0 0 ${INK.cast}; } 35% { transform: translateX(.03em) scale(.8, .74); } }
.m-front[data-small] .m-name { font-size: calc(190 * var(--u)) !important; }
.m-front[data-small] .m-name-new { animation: none; }
.m-her { position: absolute; z-index: 1; pointer-events: none; right: calc(20 * var(--u)); bottom: calc(-30 * var(--u)); height: calc(860 * var(--u)); aspect-ratio: 794 / 860; }
.m-her img { position: absolute; inset: 0; width: 100%; height: 100%; user-select: none; }
.m-her .m-shade { filter: brightness(0); opacity: .2; transform-origin: 50% 99%; transform: skewX(58deg) scaleY(.34); }
.m-side { position: absolute; z-index: 2; left: calc(96 * var(--u)); top: calc(452 * var(--u)); width: calc(640 * var(--u)); display: flex; flex-direction: column; align-items: flex-start; gap: calc(30 * var(--u)); }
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
[data-form="phone"].m-front[data-small] .m-side { top: calc(250 * var(--u)); }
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
.m-stop i, .m-ahead li i { display: grid; place-items: center; width: calc(37 * var(--u)); height: calc(37 * var(--u)); border-radius: 50%; background: var(--on); color: var(--ink); border: calc(2 * var(--u)) solid var(--ink); box-shadow: calc(4 * var(--u)) calc(4 * var(--u)) 0 ${INK.cast}; transition: scale .12s, opacity .14s, background .14s; }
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

.m-ahead { position: absolute; left: calc(64 * var(--u)); top: calc(46 * var(--u)); width: calc(330 * var(--u)); pointer-events: none; }
.m-ahead h1 { font-size: calc(60 * var(--u)); white-space: nowrap; }
.m-ahead p { margin-top: calc(26 * var(--u)); font-size: calc(22 * var(--u)); }
.m-ahead ul { list-style: none; margin: calc(12 * var(--u)) 0 0; padding: 0; border-top: calc(2 * var(--u)) solid ${INK.iron}; }
.m-ahead li { display: grid; grid-template-columns: calc(48 * var(--u)) 1fr auto; align-items: center; height: calc(54 * var(--u)); border-bottom: 1px solid ${INK.line}; font-size: calc(24 * var(--u)); }
.m-ahead li i { width: calc(36 * var(--u)); height: calc(36 * var(--u)); box-shadow: none; }
.m-ahead li b { font-family: var(--font-display); font-weight: 600; font-size: calc(32 * var(--u)); white-space: nowrap; }
.m-ahead li[data-none] { opacity: .4; }

.m-map[data-form="phone"] { --s: 30px; }
.m-map[data-form="phone"] .m-stop i { width: var(--s) !important; height: var(--s) !important; border-width: 1.5px; box-shadow: 2px 2px 0 ${INK.cast}; }
.m-map[data-form="phone"] .m-track-edge { stroke-width: 7px; }
.m-map[data-form="phone"] .m-track-chalk { stroke-width: 4.5px; }
.m-map[data-form="phone"] .m-boss { translate: -50% -50%; width: 130px; height: 100px; }
.m-map[data-form="phone"] .m-boss img { right: auto; left: 0; bottom: 20px; width: 100%; height: 80px; object-fit: contain; }
.m-map[data-form="phone"] .m-boss b { left: 0; right: 0; top: auto; bottom: -8px; translate: none; text-align: center; font-size: 20px; }
.m-map[data-form="phone"] .m-ahead { left: 12px; top: 6px; }
.m-map[data-form="phone"] .m-ahead h1 { font-size: 20px; }
`;

export const PAGES_CSS = `${PAGE}\n${FRONT}\n${MAP}\n@media (prefers-reduced-motion: reduce) { .m-page *, .m-page *::before { animation: none !important; transition: none !important; } }`;
