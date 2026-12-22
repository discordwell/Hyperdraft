// How the pages are laid out and drawn. Colours and typefaces come from `theme.ts` alone, by their variables.

import { FACE } from "./board/face.tsx";

const CUT = (c: string): string => `polygon(0 0, calc(100% - ${c}) 0, 100% ${c}, 100% 100%, ${c} 100%, 0 calc(100% - ${c}))`;

export const CSS = `
#under { position: fixed; inset: 0; overflow: hidden; pointer-events: none; }
.bs-sea, .bs-horizon { position: absolute; inset: 0; width: 100%; height: 100%; }
.bs-under-look { position: absolute; z-index: 2; inset: 0; background: var(--game-deep); }
.bs-under-bar { position: absolute; z-index: 1; inset: 0 0 auto; background: var(--game-abyss); border-bottom: 3px solid var(--game-shoal); }

.bs { position: absolute; inset: 0 auto auto 0; font-family: var(--font-body); font-weight: 500; color: var(--game-paper); user-select: none; -webkit-user-select: none; }
.bs h1, .bs h2 { font-weight: 700; text-transform: none; letter-spacing: 0; line-height: 1; }
.bs p { margin: 0; }
.bs small { font-size: 0.72em; font-weight: 600; }
.bs button { text-transform: none; letter-spacing: 0; font-family: var(--font-display); font-weight: 700; }
.bs button:disabled:not(:has([data-card])) { opacity: 1; }
.kw { font-variant-caps: normal !important; letter-spacing: 0 !important; }
.bs .kw { border-bottom: 1px dotted currentColor; }
.bs [data-tip] { cursor: default; }
.bs button:not(:disabled) { cursor: pointer; }

/* The run bar. */
.bs-bar { position: absolute; inset: 0 0 auto; display: flex; align-items: center; gap: 22px; padding: 0 16px 0 24px; font-family: var(--font-display); font-weight: 700; font-size: 26px; line-height: 1; }
.bs-hull { display: flex; align-items: center; gap: 9px; color: var(--game-mint); height: 100%; }
.bs-hull small { color: var(--game-faded); }
.bs-hull > i { width: 150px; height: 12px; background: var(--game-sea); overflow: hidden; clip-path: ${CUT("4px")}; }
.bs-hull > i > i { display: block; height: 100%; background: repeating-linear-gradient(90deg, var(--game-mint) 0 13px, var(--game-abyss) 13px 15px); transition: width var(--t-slow); }
.bs-hull[data-low="true"] { color: var(--game-coral); }
.bs-hull[data-low="true"] > i > i { background: repeating-linear-gradient(90deg, var(--game-coral) 0 13px, var(--game-abyss) 13px 15px); }
.bs-coin { display: inline-flex; align-items: center; gap: 5px; color: var(--game-gold); font-family: var(--font-display); font-weight: 700; font-variant-numeric: tabular-nums; }
.bs-coin[data-poor="true"] { color: var(--game-coral); }
.bs-gold { display: flex; align-items: center; height: 100%; }
.bs-owned { flex: 1; display: flex; align-items: center; gap: 6px; min-width: 0; }
.bs-act { color: var(--game-faded); font-size: 22px; white-space: nowrap; }
.bs button.bs-open { display: inline-flex; align-items: center; justify-content: center; gap: 7px; height: 44px; min-width: 44px; padding: 0 8px; background: none; border: none; border-radius: 0; color: var(--game-paper); font-size: 24px; line-height: 1; }
.bs button.bs-open:hover { color: var(--game-gold); }
.bs-bar button.bs-open { margin: 0 -7px; }
.bs-badge { position: relative; display: block; flex: none; }
.bs-badge b { position: absolute; right: -5px; bottom: -4px; min-width: 18px; padding: 1px 3px; background: var(--game-paper); color: var(--game-ink); border-radius: 9px; font: 700 14px/16px var(--font-display); text-align: center; }

/* The page under it, and its corner. */
.bs-main { position: absolute; inset: var(--bar) 0 0; display: flex; flex-direction: column; align-items: center; }
.bs-corner { position: absolute; right: 32px; bottom: 24px; display: flex; align-items: stretch; gap: 12px; z-index: 5; }
.bs button.bs-go, .bs button.bs-plain, .bs button.bs-undo { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 56px; padding: 6px 24px; border: none; border-radius: 0; clip-path: ${CUT("11px")}; font-size: 25px; line-height: 1; white-space: nowrap; }
.bs button.bs-go { background: var(--game-mint); color: var(--game-ink); }
.bs button.bs-go:hover:not(:disabled) { background: var(--game-paper); }
.bs button.bs-go:disabled { background: var(--game-sea); color: var(--game-shore); }
.bs button.bs-plain { background: var(--game-shoal); color: var(--game-paper); }
.bs button.bs-plain:hover { background: var(--game-shore); }
.bs button.bs-undo { background: var(--game-sea); color: var(--game-sky); padding: 6px 18px; }
.bs button.bs-undo:hover:not(:disabled) { background: var(--game-shoal); }
.bs button.bs-undo:disabled { color: var(--game-shore); }
.bs-undo span { display: grid; text-align: left; }
.bs-undo small { font: 500 13px/1.1 var(--font-body); color: var(--game-faded); }
.bs-head { text-align: center; }
.bs-head h1 { font-size: 52px; }
.bs-head p { margin-top: 10px; font-size: 21px; line-height: 1.35; color: var(--game-buff); display: flex; gap: 14px; justify-content: center; align-items: center; min-height: 0; }
.bs-head p:empty { display: none; }
.bs-empty { color: var(--game-faded); font-size: 20px; text-align: center; }
.bs-mend { display: inline-flex; align-items: center; gap: 5px; color: var(--game-mint); font-family: var(--font-display); font-weight: 700; }
.bs-mend-big { font-size: 40px; line-height: 1; }

/* A card. */
.bs-card { position: relative; display: block; flex: none; filter: drop-shadow(0 3px 0 var(--game-abyss)); text-align: left; color: var(--game-ink); }
.bs-card-in { position: absolute; inset: 0; display: flex; flex-direction: column; background: var(--game-paper); clip-path: ${CUT("calc(var(--w) * 0.075)")}; }
.bs-card-in::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(var(--edge), var(--edge)) 0 0 / 100% 3px no-repeat, linear-gradient(var(--edge), var(--edge)) 0 100% / 100% 3px no-repeat, linear-gradient(var(--edge), var(--edge)) 0 0 / 3px 100% no-repeat, linear-gradient(var(--edge), var(--edge)) 100% 0 / 3px 100% no-repeat; }
.bs-card-head { display: flex; align-items: stretch; height: calc(var(--w) * 0.185); background: var(--low); color: var(--game-paper); flex: none; }
.bs-cost { flex: none; width: calc(var(--w) * 0.19); display: grid; place-items: center; background: var(--game-gold); color: var(--game-ink); font: 700 calc(var(--w) * 0.15)/1 var(--font-display); }
.bs-cost[data-fresh="true"] { background: var(--game-mint); }
.bs-card-name { flex: 1; min-width: 0; padding: 0 calc(var(--w) * 0.05) 0 calc(var(--w) * 0.045); font-family: var(--font-display); font-weight: 700; line-height: calc(var(--w) * 0.185); white-space: nowrap; overflow: hidden; }
.bs-scene { width: 100%; height: calc(var(--w) * 0.48); flex: none; }
.bs-card-text { flex: 1; min-height: 0; padding: 2px calc(var(--w) * 0.055) calc(var(--w) * 0.03); display: grid; align-content: center; text-align: center; font-family: var(--font-body); font-weight: 600; line-height: 1.17; overflow: hidden; }
.bs-line { display: block; text-wrap: balance; }
.bs-line + .bs-line { margin-top: 0.2em; }
.bs-card[data-small="true"] .bs-card-text { font-family: var(--font-display); line-height: 1.1; }
.bs-card [data-fresh="true"]:not(.bs-cost) { background: color-mix(in srgb, var(--game-mint) 65%, transparent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--game-mint) 65%, transparent); }
.bs-pips { height: calc(var(--w) * 0.075); display: flex; gap: 4px; justify-content: center; align-items: flex-start; flex: none; }
.bs-pips i { width: calc(var(--w) * 0.038); height: calc(var(--w) * 0.038); transform: rotate(45deg); background: var(--low); }
.bs-count { position: absolute; right: -6px; top: -8px; min-width: 32px; height: 32px; display: grid; place-items: center; border-radius: 16px; background: var(--game-paper); color: var(--game-ink); border: 3px solid var(--game-deep); font: 700 19px/1 var(--font-display); }
.bs-count::before { content: "×"; display: none; }
.bs button.bs-hold { padding: 0; border: none; background: none; border-radius: 0; min-width: 0; display: block; line-height: normal; outline-offset: 4px; }
.bs-hold { display: block; }
.bs button.bs-hold:hover:not(:disabled) { outline: none; }
.bs button.bs-hold:not(:disabled):hover .bs-card, .bs button.bs-hold[data-selected="true"] .bs-card { transform: translateY(-5px); filter: drop-shadow(0 0 0 var(--game-gold)) drop-shadow(0 7px 0 var(--game-abyss)); }
.bs button.bs-hold:not(:disabled):hover .bs-card-in, .bs button.bs-hold[data-selected="true"] .bs-card-in { --edge: var(--game-gold); }
.bs button.bs-hold[data-selected="true"], .bs button.bs-hold:focus-visible { outline: none; box-shadow: none; }
:root[data-input="keys"] .bs button.bs-hold:focus-visible .bs-card, :root[data-input="keys"] .bs button.bs-hold:focus-visible .bs-tile { filter: drop-shadow(0 0 5px var(--game-gold)); }
.bs-card { transition: transform var(--t-fast); }

/* A strip: something to choose. */
.bs button.bs-strip { position: relative; display: flex; align-items: center; gap: 14px; padding: 10px 18px 10px 22px; text-align: left; background: var(--game-sea); color: var(--game-paper); border: none; border-radius: 0; clip-path: ${CUT("12px")}; font-size: 16px; min-height: 64px; }
.bs button.bs-strip::before { content: ""; position: absolute; inset: 0 auto 0 0; width: 7px; background: var(--tone); }
.bs button.bs-strip:hover:not(:disabled) { background: var(--game-shoal); }
.bs button.bs-strip:disabled { background: color-mix(in srgb, var(--game-sea) 55%, transparent); }
.bs button.bs-strip:disabled > * { opacity: 0.55; }
.bs-strip-pic { color: var(--tone); flex: none; --cut: var(--game-sea); }
.bs-strip-pic:empty { display: none; }
.bs-strip-text { flex: 1; min-width: 0; display: grid; gap: 3px; font: 500 16px/1.25 var(--font-body); color: var(--game-buff); }
.bs-strip-text > b { font: 700 23px/1 var(--font-display); color: var(--game-paper); }
.bs-strip-right { flex: none; }
.bs button.bs-strip-large { padding: 18px 26px 18px 32px; gap: 22px; min-height: 104px; width: 100%; }
.bs-strip-large .bs-strip-text { font-size: 20px; gap: 6px; }
.bs-strip-large .bs-strip-text > b { font-size: 31px; }

/* Offers. */
.bs-offer { flex: 1; width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 34px; padding-bottom: 60px; }
.bs-row { display: flex; flex-wrap: nowrap; justify-content: center; align-items: flex-start; gap: 24px; }
.bs-offer-cards { display: flex; flex-direction: column; align-items: center; gap: 28px; }
.bs button.bs-pass { gap: 16px; font-size: 22px; min-height: 50px; }
.bs-offer-artifacts { display: flex; flex-direction: column; align-items: center; gap: 14px; width: min(720px, 80%); }
.bs-offer[data-both="true"] { gap: 20px; }
.bs-offer h2 { font-size: 24px; color: var(--game-buff); }
.bs-offer[data-both="true"] .bs-offer-artifacts h2 { grid-column: 1 / -1; justify-self: center; }
.bs-offer[data-both="true"] .bs-offer-cards { gap: 14px; }
.bs-offer[data-both="true"] .bs-offer-artifacts { display: grid; grid-template-columns: repeat(3, 1fr); width: calc(100% - 128px); align-items: stretch; justify-items: stretch; }
.bs-offer[data-both="true"] .bs-offer-artifacts .bs-pass { grid-column: 2; justify-self: center; }
.bs-spoils { display: inline-flex; align-items: center; gap: 28px; font-size: 32px; }
.bs-gained { display: inline-flex; align-items: center; gap: 12px; text-align: left; font-size: 17px; }
.bs-gained > span:last-child { display: grid; }
.bs-gained b { font: 700 23px/1.1 var(--font-display); }

/* A pile, and a pick from one. */
.bs-pick { flex: 1; display: flex; align-items: center; justify-content: center; gap: 24px; width: 100%; padding: 0 40px 90px; }
.bs-main > .bs-head:first-child { padding-top: 34px; }
.bs-grid { display: flex; flex-wrap: wrap; justify-content: center; align-content: flex-start; padding-top: 6px; }
.bs-tiles { display: grid; justify-content: center; }
.bs-cell { display: block; min-width: 0; }
.bs button.bs-hold:has(.bs-tile), .bs-hold:has(.bs-tile) { width: 100%; height: 100%; min-height: 0; }
.bs-tile { height: 100%; display: flex; align-items: center; gap: 6px; background: var(--ground); color: var(--game-paper); font: 600 15px/1 var(--font-display); clip-path: ${CUT("7px")}; border-left: 4px solid var(--edge); padding-right: 6px; text-align: left; }
.bs-tile i { color: var(--light); padding: 0 1px 0 5px; }
.bs-tile span { line-height: 1.3; flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.bs button.bs-hold[data-selected="true"] .bs-tile { background: var(--game-gold); color: var(--game-ink); }
.bs button.bs-hold[data-selected="true"] .bs-tile i { color: var(--game-ink); }
.bs-side { flex: none; min-height: 300px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; }
.bs-change { display: flex; align-items: center; justify-content: center; gap: 10px; color: var(--game-mint); }
.bs-change[data-why="remove"] { opacity: 0.9; }

/* What opens over a page. */
.bs-look { background: var(--game-deep); z-index: 30; }
.bs-tabs { display: flex; align-items: center; gap: 8px; padding: 18px 40px; }
.bs-gap { flex: 1; }
.bs button.bs-tab, .bs button.bs-sort { display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 16px; background: none; border: none; border-radius: 0; font-size: 22px; line-height: 1; color: var(--game-faded); outline: none; border-bottom: 4px solid transparent; }
.bs button.bs-tab b { color: var(--game-gold); }
.bs button.bs-tab[data-selected="true"], .bs button.bs-sort[data-selected="true"] { color: var(--game-paper); background: none; border-bottom-color: var(--game-gold); }
.bs button.bs-sort { font-size: 18px; padding: 0 10px; }
.bs button.bs-tab:focus-visible, .bs button.bs-sort:focus-visible { outline: 3px solid var(--game-gold); }
.bs-shuffled { text-align: center; color: var(--game-faded); }
.bs-look .bs-pick { padding: 10px 40px 0; align-items: flex-start; }
.bs-kept { list-style: none; margin: 0; padding: 12px 48px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px 32px; }
.bs-kept li { display: flex; align-items: center; gap: 14px; min-height: 60px; }
.bs-kept li > span:last-child { display: grid; font-size: 17px; line-height: 1.25; color: var(--game-buff); }
.bs-kept li > span:last-child b { font: 700 23px/1.1 var(--font-display); color: var(--game-paper); }

/* The chart. */
.bs-chart-room { display: flex; justify-content: center; padding-top: 14px; }
.bs-chart { position: relative; flex: none; }
.bs-chart > svg:first-child { position: absolute; inset: 0; overflow: visible; }
.bs-chart > svg:first-child path { fill: none; stroke-linecap: round; stroke-width: 3; }
.bs-chart > svg:first-child path[data-state="ahead"] { stroke: var(--game-shore); stroke-dasharray: 3 9; }
.bs-chart > svg:first-child path[data-state="passed"] { stroke: var(--game-shoal); stroke-dasharray: 2 10; opacity: 0.6; }
.bs-chart > svg:first-child path[data-state="taken"] { stroke: var(--game-mint); stroke-width: 5; }
.bs-chart > svg:first-child path[data-state="lit"] { stroke: var(--game-gold); stroke-width: 4; stroke-dasharray: 9 8; }
.bs-chart[data-large="false"] > svg:first-child path { stroke-width: 2; }
.bs-start { fill: var(--game-mint); }
.bs-stop { position: absolute; display: block; }
.bs button.bs-stop { padding: 0; margin: 0; min-width: 0; min-height: 0; background: none; border: none; border-radius: 0; }
.bs-stop svg { display: block; overflow: visible; }
.bs-stop .bs-stop-ground path, .bs-stop .bs-stop-ground circle { fill: var(--game-deep); stroke: var(--tone); stroke-width: 3; stroke-linejoin: round; }
.bs-stop .bs-stop-pic { color: var(--tone); --cut: var(--game-deep); }
.bs-stop[data-been="passed"] { opacity: 0.3; }
.bs-stop[data-been="taken"] .bs-stop-ground > * { fill: var(--tone); stroke: var(--game-mint); }
.bs-stop[data-been="taken"] .bs-stop-pic { color: var(--game-ink); --cut: var(--tone); }
.bs-stop[data-been="taken"][data-here="false"] { opacity: 0.55; }
.bs-stop[data-open="true"] .bs-stop-ground > * { fill: var(--tone); stroke: var(--game-paper); stroke-width: 4; }
.bs-stop[data-open="true"] .bs-stop-pic { color: var(--game-ink); --cut: var(--tone); }
.bs-stop[data-open="true"]::after { content: ""; position: absolute; inset: -9px; border-radius: 50%; border: 3px solid var(--game-gold); animation: bs-call 1.6s ease-out infinite; pointer-events: none; }
.bs-stop[data-open="true"]:hover { transform: scale(1.12); }
@keyframes bs-call { from { transform: scale(0.84); opacity: 1; } to { transform: scale(1.22); opacity: 0; } }
.bs-boss-name { position: absolute; text-align: center; font: 700 28px/1 var(--font-display); color: var(--game-pink); }
.bs-ship { position: absolute; color: var(--game-mint); transform: translate(-50%, -50%); transition: left var(--t-slow), top var(--t-slow); filter: drop-shadow(0 2px 0 var(--game-abyss)); pointer-events: none; }
.bs-legend { position: absolute; left: 32px; bottom: 26px; margin: 0; padding: 0; list-style: none; display: flex; gap: 26px; font: 600 19px/1 var(--font-display); }
.bs-legend li { display: flex; align-items: center; gap: 8px; height: 44px; }
.bs-legend span { color: var(--game-buff); }

/* The shop, the dock and what is met on the way. */
.bs-shop { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; width: 100%; padding: 8px 32px 84px; }
.bs-shop .bs-row { margin-bottom: 14px; }
.bs-ware { display: grid; justify-items: center; gap: 8px; }
.bs-ware[data-open="false"] .bs-card { opacity: 0.5; }
.bs-tag { display: inline-flex; align-items: center; gap: 8px; font-size: 24px; line-height: 1; }
.bs-tag em { font: 700 14px/1 var(--font-display); background: var(--game-pink); color: var(--game-ink); padding: 3px 6px; }
.bs-shelf { display: grid; grid-template-columns: repeat(5, 1fr); width: 100%; }
.bs button.bs-ware-strip { align-items: flex-start; gap: 10px; padding: 14px 14px 46px 20px; min-height: 146px; }
.bs-ware-strip .bs-strip-right { position: absolute; right: 14px; bottom: 12px; }
.bs-ware-strip .bs-tag { flex-direction: row-reverse; }
.bs-place { flex: 1; width: 100%; display: grid; grid-template-columns: 5fr 7fr; align-items: center; gap: 40px; padding: 0 80px 70px; }
.bs-place-side { display: grid; justify-items: center; gap: 26px; }
.bs-place-side .bs-head { color: var(--game-paper); max-width: 420px; }
.bs-place-list { display: grid; gap: 16px; }
.bs-deal .bs-strip-text { grid-template-columns: 2fr 3fr; column-gap: 14px; }
.bs-deal .bs-strip-text > b { grid-column: 1 / -1; }
.bs-price { color: var(--game-coral); }
.bs-gain { color: var(--game-mint); display: flex; align-items: center; gap: 8px; }
.bs-seam { flex: 1; display: grid; place-content: center; justify-items: center; gap: 30px; padding-bottom: 60px; }
.bs-seam .bs-head p { max-width: 620px; }
.bs-end { flex: 1; width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 26px; padding-bottom: 90px; }
.bs-end[data-won="true"] h1 { color: var(--game-gold); }
.bs-end[data-won="false"] h1 { color: var(--game-coral); }
.bs-facts { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(5, auto); gap: 14px 46px; }
.bs-facts li { display: grid; grid-template-columns: auto auto 1fr; align-items: center; gap: 9px; font-size: 18px; color: var(--game-buff); }
.bs-facts b { font: 700 32px/1 var(--font-display); color: var(--game-paper); }
.bs-facts svg { color: var(--game-sky); }
.bs-end-owned { display: flex; gap: 8px; }

/* The title. */
.bs-title { position: absolute; left: 88px; top: 0; bottom: 0; width: 640px; display: flex; flex-direction: column; justify-content: center; align-items: flex-start; gap: 20px; }
.bs-title h1 { font-size: 132px; line-height: 0.86; letter-spacing: -0.01em; }
.bs-title > p { font-size: 23px; line-height: 1.35; color: var(--game-buff); max-width: 480px; }
.bs .bs-title button.bs-continue { min-height: 74px; font-size: 34px; padding: 0 40px; margin-top: 16px; }
.bs-choices { display: flex; gap: 16px; margin-top: 10px; }
.bs button.bs-run { display: flex; align-items: flex-start; gap: 16px; width: 312px; padding: 18px 20px; text-align: left; background: var(--game-shoal); color: var(--game-sky); --cut: var(--game-shoal); border: none; border-radius: 0; clip-path: ${CUT("14px")}; }
.bs button.bs-run[data-hard="true"] { color: var(--game-pink); }
.bs button.bs-run:hover { background: var(--game-shore); --cut: var(--game-shore); }
.bs-run > span { display: grid; gap: 4px; color: var(--game-paper); }
.bs-run small { font: 600 16px/1 var(--font-body); color: var(--game-faded); }
.bs-run b { font: 700 36px/1 var(--font-display); }
.bs-run span span { font: 500 16px/1.3 var(--font-body); color: var(--game-buff); }
.bs-sure h2 { font-size: 34px; }
.bs .bs-title .bs-notice { font-size: 14px; color: var(--game-faded); }
.bs button.bs-title-settings { position: absolute; right: 28px; top: 20px; }

/* The fight. */
.bs[data-page="fight"] .bs-corner { flex-direction: column; width: 176px; }
.bs[data-page="fight"] .bs-corner .bs-go { min-height: 68px; font-size: 28px; }
.bs[data-page="fight"] .bs-main { pointer-events: none; }
.bs[data-page="fight"] .bs-main button, .bs[data-page="fight"] .bs-main [data-tip] { pointer-events: auto; }
.bs button.bs-pile { position: absolute; display: flex; align-items: center; gap: 8px; min-width: 76px; height: 52px; background: var(--game-abyss); border: none; border-radius: 0; clip-path: ${CUT("9px")}; font-size: 24px; }
.bs button.bs-pile-draw { left: 32px; bottom: 24px; color: var(--game-sky); }
.bs button.bs-pile-gone { left: 118px; bottom: 24px; color: var(--game-faded); }

/* The board that stands in. */
.bs-board { position: absolute; inset: calc(var(--bar) * -1) 0 0; }
.bs-hand { position: absolute; inset: auto 0 0; height: 0; }
.bs button.bs-in-hand { position: absolute; bottom: 14px; min-height: 0; }
.bs button.bs-in-hand:hover { z-index: 3; }
.bs-in-hand[data-can="false"] .bs-card { opacity: 0.55; }
.bs .bs-in-hand[data-held="true"] .bs-card { transform: translateY(-26px); }
.bs button.bs-foe { position: absolute; transform: translateX(-50%); display: grid; gap: 4px; justify-items: center; padding: 8px 10px; background: color-mix(in srgb, var(--game-abyss) 82%, transparent); border: 2px solid transparent; border-radius: 0; font: 500 16px/1.2 var(--font-body); color: var(--game-paper); }
.bs-foe > b { font: 700 21px/1 var(--font-display); }
.bs-foe > i { width: 100%; height: 9px; background: var(--game-sea); }
.bs-foe > i > i { display: block; height: 100%; background: var(--game-coral); }
.bs-foe-n { display: flex; gap: 12px; }
.bs-foe-n em { display: inline-flex; align-items: center; gap: 4px; font: 700 20px/1 var(--font-display); color: var(--game-coral); }
.bs-foe-n em[data-stat="shield"] { color: var(--game-sky); }
.bs-foe-n em[data-stat="mine"] { color: var(--game-violet); }
.bs button.bs-foe[data-aimed="true"] { border-color: var(--game-gold); animation: bs-aim 0.9s ease-in-out infinite alternate; }
@keyframes bs-aim { to { border-color: var(--game-paper); } }
.bs button.bs-helm { position: absolute; width: 48px; height: 48px; padding: 0; display: grid; place-items: center; background: var(--game-sky); color: var(--game-ink); border: none; border-radius: 50%; }
.bs button.bs-helm:disabled { background: var(--game-sea); color: var(--game-shore); }
.bs-stats { position: absolute; left: 32px; bottom: 92px; display: grid; gap: 8px; justify-items: start; }
.bs-stats b { display: inline-flex; align-items: center; gap: 9px; font: 700 32px/1 var(--font-display); color: var(--game-gold); }
.bs-stats [data-stat="helm"], .bs-stats [data-stat="shield"] { color: var(--game-sky); }
.bs-stats [data-stat="aim"] { color: var(--game-coral); }
.bs-coming { position: absolute; display: flex; align-items: baseline; gap: 10px; font: 700 22px/1.1 var(--font-display); color: var(--game-coral); white-space: nowrap; }
.bs[data-form="desk"] .bs-coming { transform: translateX(-50%); }
.bs-coming[data-safe="true"] { color: var(--game-mint); }
.bs-coming small { font: 500 15px/1.2 var(--font-body); color: var(--game-faded); }
.bs-choose { position: absolute; left: 0; right: 0; text-align: center; font: 700 28px/1 var(--font-display); color: var(--game-gold); }

/* A phone, held sideways. */
.bs[data-form="phone"] .bs-bar { gap: 12px; padding: 0 6px 0 12px; font-size: 20px; }
.bs[data-form="phone"] .bs-hull > i { width: 74px; height: 9px; }
.bs[data-form="phone"] .bs-act { font-size: 17px; }
.bs[data-form="phone"] .bs-bar button.bs-open { margin: 0 -5px; font-size: 20px; }
.bs[data-form="phone"] .bs-corner { right: 10px; bottom: 8px; gap: 8px; }
.bs[data-form="phone"] button.bs-go, .bs[data-form="phone"] button.bs-plain, .bs[data-form="phone"] button.bs-undo { min-height: 44px; font-size: 18px; padding: 2px 14px; gap: 7px; clip-path: ${CUT("8px")}; }
.bs[data-form="phone"] button.bs-undo { padding: 2px 10px; }
.bs[data-form="phone"] .bs-undo small { font-size: 11px; }
.bs[data-form="phone"] .bs-head h1 { font-size: 27px; }
.bs[data-form="phone"] .bs-head p { font-size: 14px; margin-top: 4px; }
.bs[data-form="phone"] .bs-mend-big { font-size: 26px; }
.bs[data-form="phone"] button.bs-strip { padding: 5px 10px 5px 15px; gap: 9px; min-height: 48px; }
.bs[data-form="phone"] .bs-strip-text { font-size: 13px; line-height: 1.15; gap: 1px; }
.bs[data-form="phone"] .bs-strip-text > b { font-size: 17px; }
.bs[data-form="phone"] button.bs-strip-large { min-height: 62px; }
.bs[data-form="phone"] .bs-strip-large .bs-strip-text > b { font-size: 20px; }
.bs[data-form="phone"] .bs-offer { gap: 8px; padding-bottom: 6px; }
.bs[data-form="phone"] .bs-row { gap: 12px; }
.bs[data-form="phone"] .bs-offer-cards { gap: 8px; }
.bs[data-form="phone"] .bs-offer h2 { font-size: 16px; }
.bs[data-form="phone"] .bs-offer[data-both="true"] .bs-offer-artifacts h2 { justify-self: start; }
.bs[data-form="phone"] .bs-offer-artifacts { gap: 8px; width: min(520px, 74%); }
.bs[data-form="phone"] .bs-offer[data-both="true"] { display: grid; grid-template-columns: auto 1fr; grid-template-rows: auto 1fr; align-items: start; justify-items: center; gap: 8px 14px; padding: 4px 12px 0; }
.bs[data-form="phone"] .bs-offer[data-both="true"] .bs-head { grid-column: 1 / -1; }
.bs[data-form="phone"] .bs-offer[data-both="true"] .bs-row { gap: 6px; }
.bs[data-form="phone"] .bs-offer[data-both="true"] .bs-offer-artifacts { grid-template-columns: 1fr; width: 100%; gap: 6px; }
.bs[data-form="phone"] .bs-offer[data-both="true"] .bs-offer-artifacts .bs-pass { grid-column: 1; justify-self: start; }
.bs[data-form="phone"] button.bs-pass { font-size: 17px; }
.bs[data-form="phone"] .bs-spoils { font-size: 24px; gap: 16px; }
.bs[data-form="phone"] .bs-gained { font-size: 13px; }
.bs[data-form="phone"] .bs-gained b { font-size: 17px; }
.bs[data-form="phone"] .bs-pick { padding: 0 12px 4px; gap: 12px; }
.bs[data-form="phone"] .bs-main > .bs-head:first-child { padding-top: 6px; }
.bs[data-form="phone"] .bs-side { min-height: 200px; gap: 8px; align-self: flex-start; justify-content: flex-start; }
.bs[data-form="phone"] .bs-change { gap: 5px; }
.bs[data-form="phone"] .bs-tabs { padding: 6px 12px; gap: 2px; }
.bs[data-form="phone"] button.bs-tab { font-size: 17px; padding: 0 9px; min-height: 44px; }
.bs[data-form="phone"] button.bs-sort { font-size: 15px; padding: 0 7px; min-height: 44px; }
.bs[data-form="phone"] .bs-kept { padding: 4px 14px; gap: 6px 16px; }
.bs[data-form="phone"] .bs-kept li { min-height: 44px; gap: 8px; }
.bs[data-form="phone"] .bs-kept li > span:last-child { font-size: 13px; line-height: 1.12; }
.bs[data-form="phone"] .bs-kept li > span:last-child b { font-size: 16px; }
.bs[data-form="phone"] .bs-chart-room { padding-top: 4px; }
.bs[data-form="phone"] .bs-boss-name { font-size: 18px; }
.bs[data-form="phone"] .bs-stop[data-open="true"]::after { inset: -5px; border-width: 2px; }
.bs[data-form="phone"] .bs-shop { padding: 6px 10px 0; justify-content: flex-start; }
.bs[data-form="phone"] .bs-shop .bs-row { margin-bottom: 0; }
.bs[data-form="phone"] .bs-ware { gap: 3px; }
.bs[data-form="phone"] .bs-tag { font-size: 16px; gap: 4px; }
.bs[data-form="phone"] .bs-tag em { font-size: 11px; padding: 2px 3px; }
.bs[data-form="phone"] button.bs-ware-strip { min-height: 88px; padding: 6px 8px 25px 13px; gap: 6px; }
.bs[data-form="phone"] .bs-ware-strip .bs-strip-right { right: 8px; bottom: 6px; }
.bs[data-form="phone"] .bs-ware-strip .bs-strip-text { font-size: 12px; line-height: 1.1; }
.bs[data-form="phone"] .bs-ware-strip .bs-strip-text > b { font-size: 15px; }
.bs[data-form="phone"] .bs-place { grid-template-columns: 2fr 3fr; gap: 14px; padding: 0 14px 48px; }
.bs[data-form="phone"] .bs-place-side { gap: 8px; }
.bs[data-form="phone"] .bs-place-list { gap: 8px; }
.bs[data-form="phone"] .bs-seam { gap: 10px; padding-bottom: 30px; }
.bs[data-form="phone"] .bs-end { gap: 8px; padding: 0 12px 54px; }
.bs[data-form="phone"] .bs-facts { gap: 3px 18px; }
.bs[data-form="phone"] .bs-facts li { font-size: 13px; gap: 5px; }
.bs[data-form="phone"] .bs-facts b { font-size: 19px; }
.bs[data-form="phone"] .bs-title { left: 28px; width: 560px; gap: 8px; }
.bs[data-form="phone"] .bs-title h1 { font-size: 66px; }
.bs[data-form="phone"] .bs-title > p { font-size: 15px; }
.bs[data-form="phone"] .bs .bs-title button.bs-continue { min-height: 48px; font-size: 24px; margin-top: 2px; }
.bs[data-form="phone"] .bs-choices { gap: 10px; margin-top: 4px; }
.bs[data-form="phone"] button.bs-run { width: 262px; padding: 9px 12px; gap: 10px; }
.bs[data-form="phone"] .bs-run b { font-size: 24px; }
.bs[data-form="phone"] .bs-run small, .bs[data-form="phone"] .bs-run span span { font-size: 13px; line-height: 1.2; }
.bs[data-form="phone"] .bs-title .bs-notice { font-size: 11px; }
.bs[data-form="phone"] button.bs-title-settings { right: 8px; top: 6px; }
.bs[data-form="phone"][data-page="fight"] .bs-corner { width: 124px; }
.bs[data-form="phone"][data-page="fight"] .bs-corner .bs-go { min-height: 52px; font-size: 21px; }
.bs[data-form="phone"] button.bs-pile { min-width: 44px; height: 44px; padding: 0 5px; gap: 3px; font-size: 17px; }
.bs[data-form="phone"] button.bs-pile-draw { left: 6px; bottom: 8px; }
.bs[data-form="phone"] button.bs-pile-gone { left: 62px; bottom: 8px; }
.bs[data-form="phone"] button.bs-in-hand { bottom: 4px; }
.bs[data-form="phone"] button.bs-foe { font-size: 12px; padding: 4px 5px; gap: 2px; }
.bs[data-form="phone"] .bs-foe > b { font-size: 15px; }
.bs[data-form="phone"] .bs-foe-n em { font-size: 15px; }
.bs[data-form="phone"] .bs-stats { left: 12px; bottom: 58px; gap: 3px; }
.bs[data-form="phone"] .bs-stats b { font-size: 20px; gap: 5px; }
.bs[data-form="phone"] .bs-coming { display: grid; font-size: 15px; white-space: normal; max-width: 86px; }
.bs[data-form="phone"] .bs-coming small { font-size: 12px; }
.bs[data-form="phone"] .bs-choose { font-size: 18px; }
.bs[data-form="phone"][data-page="fight"] .bs-undo small { white-space: normal; line-height: 1; }
.bs[data-page="fight"] button.bs-undo { padding-left: 10px; padding-right: 8px; }
${FACE}`;
