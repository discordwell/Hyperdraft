// How the pages are laid out and drawn. Colours and typefaces come from `theme.ts` alone, by their variables.
// Three materials: a plate (cream paper with an ink line round it), a road sign (paint with a white line inside its
// edge), and what is painted on the road itself. Behind them stands the place (place.tsx).

import { FACE } from "./board/face.tsx";

const PLATE = "background: var(--game-paper); color: var(--game-ink); border: none; border-radius: 10px; box-shadow: inset 0 0 0 2px var(--game-ink), 0 3px 0 color-mix(in srgb, var(--game-ink) 35%, transparent);";
const sign = (paint: string, text = "white", edge = text): string => `background: var(--game-${paint}); color: var(--game-${text}); border: none; border-radius: 12px; box-shadow: inset 0 0 0 3px var(--game-${paint}), inset 0 0 0 5px var(--game-${edge}), 0 4px 0 color-mix(in srgb, var(--game-ink) 45%, transparent);`;

export const CSS = `
#under { position: fixed; inset: 0; overflow: hidden; pointer-events: none; background: var(--game-deep); }
.bs-ground { position: absolute; inset: 0; width: 100%; height: 100%; }
.bs-under-look { position: absolute; z-index: 2; inset: 0; background: var(--game-lilac); }

.bs { position: absolute; inset: 0 auto auto 0; font-family: var(--font-body); font-weight: 500; color: var(--game-ink); user-select: none; -webkit-user-select: none; }
.bs h1, .bs h2 { font-weight: 700; text-transform: none; letter-spacing: 0; line-height: 1; }
.bs p { margin: 0; }
.bs small { font-size: 0.72em; font-weight: 600; }
.bs button { text-transform: none; letter-spacing: 0; font-family: var(--font-display); font-weight: 700; }
.bs button:disabled:not(:has([data-card])) { opacity: 1; }
.kw { font-variant-caps: normal !important; letter-spacing: 0 !important; }
.bs .kw { border-bottom: 1px dotted currentColor; }
.bs [data-tip] { cursor: default; }
.bs button:not(:disabled) { cursor: pointer; }
.bs-unseen { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

/* The shell's own sheets (settings, the rules) and its tips: paper too, and written as everything else is. */
.ink { background: var(--game-cream); color: var(--game-ink); }
[role="dialog"].ink { top: 10px !important; right: 10px !important; bottom: 10px !important; border: none !important; border-radius: 16px; padding: 18px 20px 10px !important; box-shadow: inset 0 0 0 3px var(--game-ink), 0 10px 40px color-mix(in srgb, var(--game-ink) 45%, transparent) !important; }
[role="dialog"].ink[data-sheet] { top: 5px !important; right: 5px !important; bottom: 5px !important; padding: 10px 14px 6px !important; }
[data-region="wiki"] [role="dialog"].ink[data-sheet] { left: 5px !important; }
[role="dialog"].ink :is(h2, h3, legend) { font-weight: 700; text-transform: lowercase; letter-spacing: 0; color: var(--game-ink); }
[role="dialog"].ink :is(h2, h3, legend)::first-letter, [role="dialog"].ink button:not([data-wiki-link])::first-letter { text-transform: uppercase; }
[role="dialog"].ink h2 { font-size: 30px !important; }
[role="dialog"].ink legend { font-size: 20px !important; }
[role="dialog"].ink button { ${PLATE} text-transform: none; letter-spacing: 0; font-weight: 700; min-height: 44px; }
[role="dialog"].ink button:not([data-wiki-link]) { display: inline-block; text-transform: lowercase; }
[role="dialog"].ink button[data-setting] { font-size: 18px !important; }
[role="dialog"].ink button:hover { background: var(--game-gold); }
[role="dialog"].ink button[data-selected="true"] { background: var(--game-mint); color: var(--game-white); outline: none; }
[role="dialog"].ink button[data-wiki-link] { font: 500 16px/1.3 var(--font-body); padding: 8px 14px !important; }
[role="dialog"].ink button[data-wiki-link] .kw:first-child { font: 700 19px/1.2 var(--font-display); border: none; margin-right: 6px; color: var(--game-mint); }
[role="dialog"].ink input { border: none; border-radius: 10px; box-shadow: inset 0 0 0 2px var(--game-ink); padding: 0 14px; font: 500 16px var(--font-body) !important; background: var(--game-paper); color: var(--game-ink); }
[data-scroll-more] { background: none !important; border-top: 2px dashed var(--game-shore) !important; }
.tip { border: none !important; border-radius: 12px !important; box-shadow: inset 0 0 0 2px var(--game-ink), 0 6px 18px color-mix(in srgb, var(--game-ink) 35%, transparent) !important; }
.tip .display { font-weight: 700; text-transform: none !important; letter-spacing: 0 !important; line-height: 1.15 !important; }

/* What lies on a plane of the place. */
.bs-pin { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
.bs-main > .bs-pin { top: calc(-1 * var(--bar)); }

/* The run bar: plates over the road. */
.bs-bar { position: absolute; inset: 0 0 auto; z-index: 6; display: flex; align-items: center; gap: 10px; padding: 0 16px; font-family: var(--font-display); font-weight: 700; font-size: 25px; line-height: 1; pointer-events: none; }
.bs-bar > * { pointer-events: auto; }
.bs-hull, .bs-gold, .bs-act, .bs button.bs-open, .bs button.bs-pile { ${PLATE} height: 44px; }
.bs-hull { display: flex; align-items: center; gap: 9px; padding: 0 13px 0 11px; color: var(--game-mint); --cut: var(--game-paper); }
.bs-hull small { color: var(--game-faded); }
.bs-hull > i { width: 132px; height: 14px; background: var(--game-lilac); overflow: hidden; border-radius: 5px; box-shadow: 0 0 0 2px var(--game-ink); }
.bs-hull > i > i { display: block; height: 100%; background: repeating-linear-gradient(90deg, var(--game-mint) 0 12px, var(--game-paper) 12px 14px); transition: width var(--t-slow); }
.bs-hull[data-low="true"] { color: var(--game-coral); }
.bs-hull[data-low="true"] > i > i { background: repeating-linear-gradient(90deg, var(--game-coral) 0 12px, var(--game-paper) 12px 14px); }
.bs-coin { display: inline-flex; align-items: center; gap: 5px; color: var(--game-ink); font-family: var(--font-display); font-weight: 700; font-variant-numeric: tabular-nums; }
.bs-coin[data-poor="true"] { color: var(--game-coral); }
.bs-gold { display: flex; align-items: center; padding: 0 13px 0 9px; }
.bs-owned { flex: 1; display: flex; align-items: center; gap: 5px; min-width: 0; padding-left: 4px; pointer-events: none; }
.bs-owned > * { pointer-events: auto; }
.bs-act { ${sign("mint")} display: flex; align-items: center; padding: 0 16px; font-size: 21px; white-space: nowrap; }
.bs button.bs-open { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-width: 44px; padding: 0 10px; font-size: 23px; line-height: 1; --cut: var(--game-paper); }
.bs button.bs-open:hover, .bs button.bs-pile:hover { background: var(--game-gold); --cut: var(--game-gold); }
.bs-badge { position: relative; display: block; flex: none; }
.bs-badge b { position: absolute; right: -5px; bottom: -4px; min-width: 18px; padding: 1px 3px; background: var(--game-ink); color: var(--game-paper); border-radius: 9px; font: 700 14px/16px var(--font-display); text-align: center; }

/* The page under it, and its corner. */
.bs-main { position: absolute; inset: var(--bar) 0 0; display: flex; flex-direction: column; align-items: center; }
.bs-corner { position: absolute; right: 24px; bottom: 22px; display: flex; align-items: stretch; gap: 12px; z-index: 5; }
.bs button.bs-go, .bs button.bs-plain, .bs button.bs-undo { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 56px; padding: 6px 24px; font-size: 25px; line-height: 1; white-space: nowrap; }
.bs button.bs-go { ${sign("mint")} }
.bs button.bs-go:hover:not(:disabled) { filter: brightness(1.18); }
.bs button.bs-go:active:not(:disabled), .bs button.bs-plain:active:not(:disabled) { transform: translateY(2px); }
.bs button.bs-go:disabled { background: var(--game-lilac); color: var(--game-faded); box-shadow: inset 0 0 0 2px var(--game-shore); }
.bs button.bs-plain, .bs button.bs-undo { ${PLATE} --cut: var(--game-paper); }
.bs button.bs-plain:hover:not(:disabled), .bs button.bs-undo:hover:not(:disabled) { background: var(--game-gold); --cut: var(--game-gold); }
.bs button.bs-stop-sign { ${sign("coral")} }
.bs button.bs-undo { padding: 6px 18px; }
.bs button.bs-undo:disabled { background: color-mix(in srgb, var(--game-paper) 78%, transparent); color: var(--game-faded); box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--game-faded) 55%, transparent); }
.bs-undo span { display: grid; text-align: left; }
.bs-undo small { font: 500 13px/1.1 var(--font-body); color: var(--game-faded); }
.bs-head { text-align: center; }
.bs-head h1 { ${sign("mint")} display: inline-block; padding: 10px 30px 13px; font-size: 40px; }
.bs-head p { width: fit-content; max-width: 860px; margin: 12px auto 0; padding: 7px 16px; ${PLATE} font-size: 20px; line-height: 1.3; display: flex; gap: 14px; justify-content: center; align-items: center; min-height: 0; }
.bs-head p:empty { display: none; }
.bs-empty { color: var(--game-plum); font-size: 20px; text-align: center; }
.bs-mend { display: inline-flex; align-items: center; gap: 5px; color: var(--game-mint); font-family: var(--font-display); font-weight: 700; --cut: var(--game-paper); }
.bs-mend-big { font-size: 40px; line-height: 1; }

/* A card. */
.bs-card { position: relative; display: block; flex: none; text-align: left; color: var(--game-ink); border-radius: calc(var(--w) * 0.07); box-shadow: 0 0 0 2px var(--game-ink), 0 4px 0 1px color-mix(in srgb, var(--game-ink) 40%, transparent); }
.bs-card-in { position: absolute; inset: 0; display: flex; flex-direction: column; background: var(--game-paper); border-radius: inherit; overflow: hidden; }
.bs-card-in::after { content: ""; position: absolute; inset: 0; pointer-events: none; border-radius: inherit; box-shadow: inset 0 0 0 calc(var(--w) * 0.024) var(--edge); }
.bs-card-head { display: flex; align-items: center; height: calc(var(--w) * 0.2); background: var(--game-paper); flex: none; }
.bs-cost { flex: none; width: calc(var(--w) * 0.2); height: 100%; display: grid; place-items: center; background: var(--game-gold); border-right: 2px solid var(--game-ink); font: 700 calc(var(--w) * 0.155)/1 var(--font-display); padding-left: calc(var(--w) * 0.015); }
.bs-cost[data-fresh="true"] { background: var(--game-enamel-0); }
.bs-card-name { flex: 1; min-width: 0; padding: 0 calc(var(--w) * 0.05) 0 calc(var(--w) * 0.05); font-family: var(--font-display); font-weight: 700; line-height: calc(var(--w) * 0.2); white-space: nowrap; overflow: hidden; }
.bs-scene { width: 100%; height: calc(var(--w) * 0.48); flex: none; border-block: 2px solid var(--game-ink); }
.bs-card-text { flex: 1; min-height: 0; padding: 2px calc(var(--w) * 0.055) calc(var(--w) * 0.03); display: grid; align-content: center; text-align: center; font-family: var(--font-body); font-weight: 600; line-height: 1.17; overflow: hidden; }
.bs-line { display: block; text-wrap: balance; }
.bs-line + .bs-line { margin-top: 0.2em; }
.bs-card[data-small="true"] .bs-card-text { font-family: var(--font-display); line-height: 1.1; }
.bs-card [data-fresh="true"]:not(.bs-cost) { background: color-mix(in srgb, var(--game-enamel-0) 60%, transparent); box-shadow: 0 0 0 2px color-mix(in srgb, var(--game-enamel-0) 60%, transparent); border-radius: 2px; }
.bs-pips { height: calc(var(--w) * 0.075); display: flex; gap: 4px; justify-content: center; align-items: flex-start; flex: none; }
.bs-pips i { width: calc(var(--w) * 0.038); height: calc(var(--w) * 0.038); transform: rotate(45deg); background: var(--game-ink); }
.bs-count { position: absolute; right: -8px; top: -9px; min-width: 32px; height: 32px; display: grid; place-items: center; border-radius: 16px; background: var(--game-ink); color: var(--game-paper); border: 3px solid var(--game-paper); font: 700 19px/1 var(--font-display); }
.bs button.bs-hold { padding: 0; border: none; background: none; border-radius: 0; min-width: 0; display: block; line-height: normal; outline-offset: 4px; }
.bs-hold { display: block; }
.bs button.bs-hold:hover:not(:disabled) { outline: none; }
.bs button.bs-hold:not(:disabled):hover .bs-card, .bs button.bs-hold[data-selected="true"] .bs-card { transform: translateY(-6px) scale(1.02); box-shadow: 0 0 0 2px var(--game-ink), 0 0 0 7px var(--game-gold), 0 14px 18px 4px color-mix(in srgb, var(--game-ink) 40%, transparent); }
.bs button.bs-hold[data-selected="true"], .bs button.bs-hold:focus-visible { outline: none; box-shadow: none; }
:root[data-input="keys"] .bs button.bs-hold:focus-visible .bs-card, :root[data-input="keys"] .bs button.bs-hold:focus-visible .bs-tile { box-shadow: 0 0 0 2px var(--game-ink), 0 0 0 7px var(--game-sky); }
.bs-card { transition: transform var(--t-fast), box-shadow var(--t-fast); }

/* A strip: something to choose. */
.bs button.bs-strip { position: relative; display: flex; align-items: center; gap: 14px; padding: 10px 18px 10px 22px; text-align: left; ${PLATE} overflow: hidden; font-size: 16px; min-height: 64px; }
.bs button.bs-strip::before { content: ""; position: absolute; inset: 2px auto 2px 2px; width: 8px; border-radius: 8px 0 0 8px; background: var(--tone); }
.bs button.bs-strip:hover:not(:disabled) { box-shadow: inset 0 0 0 2px var(--game-ink), 0 0 0 5px var(--game-gold), 0 8px 12px 3px color-mix(in srgb, var(--game-ink) 35%, transparent); }
.bs button.bs-strip:disabled { background: color-mix(in srgb, var(--game-paper) 72%, var(--game-lilac)); box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--game-faded) 70%, transparent); }
.bs button.bs-strip:disabled > :not(.bs-strip-right) { opacity: 0.72; }
.bs-strip-pic { color: var(--tone); flex: none; --cut: var(--game-paper); }
.bs-strip-pic:empty { display: none; }
.bs-strip-text { flex: 1; min-width: 0; display: grid; gap: 3px; font: 500 16px/1.25 var(--font-body); color: var(--game-buff); }
.bs-strip-text > b { font: 700 23px/1 var(--font-display); color: var(--game-ink); }
.bs-strip-right { flex: none; }
.bs button.bs-strip-large { padding: 18px 26px 18px 32px; gap: 22px; min-height: 104px; width: 100%; }
.bs-strip-large .bs-strip-text { font-size: 20px; gap: 6px; }
.bs-strip-large .bs-strip-text > b { font-size: 31px; }

/* What you are offered: cards stand on the dash, souvenirs hang from the mirror. */
.bs-offer { flex: 1; width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 24px; padding-bottom: 88px; }
.bs-row { display: flex; flex-wrap: nowrap; justify-content: center; align-items: flex-start; gap: 24px; }
.bs-offer-cards { display: flex; flex-direction: column; align-items: center; gap: 22px; }
.bs-offer-cards .bs-card { box-shadow: 0 0 0 2px var(--game-ink), 0 4px 0 1px color-mix(in srgb, var(--game-ink) 40%, transparent), 0 30px 22px -8px color-mix(in srgb, var(--game-ink) 55%, transparent); }
.bs button.bs-pass { position: relative; z-index: 1; gap: 16px; font-size: 22px; min-height: 50px; }
.bs-hangs { display: flex; justify-content: center; align-items: flex-start; gap: 36px; }
.bs button.bs-hang, .bs-hang { position: relative; display: flex; flex-direction: column; align-items: center; padding: 0; background: none; border: none; min-width: 0; transform-origin: 50% -40px; }
.bs-hang::before { content: ""; width: 4px; height: var(--chain, 34px); margin-bottom: -5px; background: repeating-linear-gradient(var(--game-ink) 0 5px, var(--game-paper) 5px 8px); }
.bs-hang .bs-badge { z-index: 1; filter: drop-shadow(0 5px 0 color-mix(in srgb, var(--game-ink) 35%, transparent)); }
.bs-tagged { display: grid; align-content: center; gap: 5px; margin-top: -12px; padding: 20px 16px 14px; ${PLATE} text-align: center; font: 500 16px/1.25 var(--font-body); text-wrap: balance; color: var(--game-buff); }
.bs-tagged b { font: 700 23px/1 var(--font-display); color: var(--game-ink); }
.bs button.bs-hang { animation: bs-sway 4.6s ease-in-out infinite alternate; }
.bs button.bs-hang:nth-of-type(2) { animation-duration: 5.4s; animation-delay: -2s; }
.bs button.bs-hang:nth-of-type(3) { animation-duration: 5s; animation-delay: -3.4s; }
@keyframes bs-sway { from { transform: rotate(-1.1deg); } to { transform: rotate(1.1deg); } }
@media (prefers-reduced-motion: reduce) { .bs button.bs-hang { animation: none; } }
.bs button.bs-hang:hover:not(:disabled) { animation-play-state: paused; }
.bs button.bs-hang:hover:not(:disabled) .bs-tagged, .bs button.bs-hang:focus-visible .bs-tagged { background: var(--game-gold); color: var(--game-ink); }
.bs button.bs-hang:focus-visible { outline: none; }
.bs-offer:is([data-from="opening"], [data-both="true"]), .bs-offer:not(:has(.bs-offer-cards)) { justify-content: flex-start; padding: 0; gap: 0; }
.bs-offer:not(:has(.bs-offer-cards)) .bs-hangs { position: absolute; top: calc(var(--mirror) - 6px); left: 0; right: 0; gap: 60px; }
.bs-offer:not(:has(.bs-offer-cards)) .bs-hang { width: 300px; --chain: 62px; }
.bs-offer:not(:has(.bs-offer-cards)) .bs-tagged { width: 100%; padding: 26px 20px 20px; font-size: 20px; }
.bs-offer:not(:has(.bs-offer-cards)) .bs-tagged b { font-size: 30px; }
.bs-offer:not(:has(.bs-offer-cards)) .bs-head { position: absolute; bottom: 26px; left: 0; right: 0; }
.bs-offer[data-from="opening"] .bs-head { bottom: 132px !important; }
.bs-offer:not(:has(.bs-offer-cards)) .bs-pass { position: absolute; top: calc(100% + 34px); }
.bs-offer[data-both="true"] .bs-head { position: absolute; left: 24px; top: 96px; }
.bs-offer[data-both="true"] .bs-hangs { position: absolute; top: calc(var(--mirror) - 6px); left: 0; right: 0; gap: 40px; }
.bs-offer[data-both="true"] .bs-hang { width: 270px; --chain: 26px; }
.bs-offer[data-both="true"] .bs-hangs .bs-pass { position: absolute; right: 24px; top: 40px; }
.bs-offer[data-both="true"] .bs-offer-cards { position: absolute; bottom: 92px; left: 0; right: 0; gap: 16px; }
.bs-gained { position: absolute; transform: translateX(-50%); width: 300px; }
.bs-spoils { position: absolute; transform: translate(-50%, 52px); ${PLATE} padding: 4px 16px 6px 11px; font-size: 32px; }

/* A pile, and a pick from one. */
.bs-pick { flex: 1; display: flex; align-items: center; justify-content: center; gap: 24px; width: 100%; padding: 0 40px 90px; }
.bs-main > .bs-head:first-child { padding-top: 18px; }
.bs-grid { display: flex; flex-wrap: wrap; justify-content: center; align-content: flex-start; padding-top: 6px; }
.bs-tiles { display: grid; justify-content: center; }
.bs-cell { display: block; min-width: 0; }
.bs button.bs-hold:has(.bs-tile), .bs-hold:has(.bs-tile) { width: 100%; height: 100%; min-height: 0; }
.bs-tile { height: 100%; display: flex; align-items: center; gap: 6px; background: var(--game-paper); color: var(--game-ink); font: 700 15px/1 var(--font-display); border-radius: 8px; box-shadow: inset 0 0 0 2px var(--game-ink), inset 0 0 0 4px var(--edge); overflow: hidden; padding-right: 8px; text-align: left; }
.bs-tile i { align-self: stretch; display: grid; place-items: center; background: var(--ground); color: var(--light); padding: 0 6px 0 7px; border-right: 2px solid var(--game-ink); box-shadow: inset 2px 0 0 var(--game-ink), inset 0 2px 0 var(--game-ink), inset 0 -2px 0 var(--game-ink); border-radius: 8px 0 0 8px; }
.bs-tile span { line-height: 1.3; flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; }
.bs button.bs-hold[data-selected="true"] .bs-tile { background: var(--game-gold); }
.bs-side .bs-empty { ${PLATE} padding: 12px 20px 14px; }
.bs-side { flex: none; min-height: 300px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 18px; }
.bs-change { display: flex; align-items: center; justify-content: center; gap: 10px; color: var(--game-mint); }
.bs-change[data-why="remove"] { opacity: 0.9; }

/* What opens over a page. */
.bs-look { z-index: 30; background: var(--game-lilac); }
.bs-tabs { display: flex; align-items: center; gap: 8px; padding: 18px 40px; }
.bs-gap { flex: 1; }
.bs button.bs-tab, .bs button.bs-sort { display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 16px; background: none; border: none; border-radius: 10px; font-size: 22px; line-height: 1; color: var(--game-faded); outline: none; --cut: var(--game-lilac); }
.bs button.bs-tab:hover, .bs button.bs-sort:hover { background: color-mix(in srgb, var(--game-gold) 45%, transparent); }
.bs button.bs-tab[data-selected="true"] { ${PLATE} --cut: var(--game-paper); }
.bs button.bs-sort[data-selected="true"] { color: var(--game-ink); box-shadow: inset 0 -4px 0 var(--game-gold); border-radius: 0; }
.bs button.bs-sort { font-size: 18px; padding: 0 10px; }
.bs button.bs-tab:focus-visible, .bs button.bs-sort:focus-visible { outline: 3px solid var(--game-sky); }
.bs-shuffled { text-align: center; color: var(--game-faded); }
.bs-look .bs-pick { padding: 10px 40px 0; align-items: flex-start; }
.bs-kept { list-style: none; margin: 0; padding: 12px 48px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px 32px; }
.bs-kept li { display: flex; align-items: center; gap: 14px; min-height: 60px; }
.bs-kept li > span:last-child { display: grid; font-size: 17px; line-height: 1.25; color: var(--game-buff); }
.bs-kept li > span:last-child b { font: 700 23px/1.1 var(--font-display); color: var(--game-ink); }

/* The map: signs over the streets. */
.bs-chart { position: absolute; }
.bs-look[data-look="chart"] { background: none; }
#root:has(.bs-look[data-look="chart"]) .bs:not(.bs-look) { opacity: 0; }
.bs-look[data-look="chart"] button.bs-tab { ${PLATE} --cut: var(--game-paper); }
.bs-look[data-look="chart"] button.bs-tab[data-selected="true"] { background: var(--game-gold); --cut: var(--game-gold); }
.bs-stop { position: absolute; display: block; transition: opacity var(--t-fast), transform var(--t-fast); }
.bs button.bs-stop { padding: 0; margin: 0; min-width: 0; min-height: 0; background: none; border: none; border-radius: 0; box-shadow: none; }
.bs-sign { display: block; overflow: visible; filter: drop-shadow(0 4px 0 color-mix(in srgb, var(--game-ink) 38%, transparent)); }
.bs-stop[data-been="passed"] { opacity: 0.4; transform: scale(0.82); }
.bs-stop[data-been="taken"] { opacity: 0.8; transform: scale(0.72); }
.bs-stop[data-here="true"]:not([data-kind="boss"]) { opacity: 0; }
.bs-chart[data-plotting="true"] .bs-stop:not([data-lit="true"], [data-here="true"], [data-been="passed"], [data-open="true"], [data-kind="boss"]) { opacity: 0.5; }
.bs button.bs-stop[data-open="true"] { animation: bs-call 0.9s ease-in-out infinite alternate; }
.bs button.bs-stop[data-open="true"]:hover, .bs button.bs-stop[data-open="true"]:focus-visible { animation: none; transform: scale(1.24); outline: none; }
@keyframes bs-call { from { transform: scale(1.02); } to { transform: scale(1.14); } }
@media (prefers-reduced-motion: reduce) { .bs button.bs-stop[data-open="true"] { animation: none; transform: scale(1.1); } }
.bs-boss-name { position: absolute; transform: translateX(-50%); pointer-events: none; }
.bs-boss-name b { ${sign("coral")} display: block; padding: 7px 16px 9px; font: 700 25px/1 var(--font-display); white-space: nowrap; }
.bs-legend { position: absolute; left: 24px; bottom: 22px; margin: 0; padding: 0 16px 0 10px; list-style: none; display: flex; gap: 18px; font: 700 18px/1 var(--font-display); ${PLATE} --cut: var(--game-paper); }
.bs-legend li { display: flex; align-items: center; gap: 7px; height: 50px; }
.bs-legend .bs-sign { filter: none; }

/* The shop, the dock and what is met on the way. */
.bs-rack .bs-ware, .bs-counter, .bs-jobs { position: absolute; margin-top: calc(-1 * var(--bar)); }
.bs-ware .bs-card { box-shadow: 0 0 0 2px var(--game-ink), 0 10px 14px 0 color-mix(in srgb, var(--game-ink) 45%, transparent); }
.bs-ware[data-open="false"] .bs-card { filter: saturate(0.55) brightness(0.94); }
.bs-ware > .bs-tag { position: absolute; left: 0; right: 0; bottom: 0; height: var(--lip); display: flex; align-items: center; justify-content: center; }
.bs-tag { display: inline-flex; align-items: center; gap: 7px; font-size: 24px; line-height: 1; }
.bs-tag em { font: 700 15px/1 var(--font-display); background: var(--game-gold); color: var(--game-ink); border-radius: 4px; padding: 4px 6px 5px; }
.bs-ware > .bs-tag .bs-coin { background: var(--game-paper); border-radius: 5px; padding: 2px 9px 3px 7px; box-shadow: 0 0 0 2px var(--game-ink); }
.bs button.bs-bin { position: absolute; inset: 0 0 var(--lip); padding: 0; background: none; border: none; border-radius: 12px; }
.bs-bin b { position: absolute; top: 4px; left: -4px; right: -4px; padding: 6px 4px 8px; font: 700 19px/1.05 var(--font-display); text-wrap: balance; ${PLATE} }
.bs button.bs-bin:hover:not(:disabled), .bs button.bs-bin:focus-visible { outline: none; box-shadow: 0 0 0 6px var(--game-gold); }
.bs button.bs-bin:disabled b { background: color-mix(in srgb, var(--game-paper) 78%, transparent); color: var(--game-faded); }
.bs-counter { left: 24px; right: 24px; top: 652px; height: 146px; display: grid; grid-template-columns: repeat(5, 1fr); gap: 16px; }
.bs button.bs-ware-strip { align-items: flex-start; gap: 12px; padding: 14px 14px 44px 20px; min-height: 0; height: 100%; }
.bs-ware-strip .bs-strip-right { position: absolute; right: 14px; bottom: 11px; }
.bs-ware-strip .bs-tag { flex-direction: row-reverse; }
.bs-sals { height: 100%; ${"background: var(--game-coral); color: var(--game-white);"} border-radius: 16px; box-shadow: inset 0 0 0 5px var(--game-coral), inset 0 0 0 9px var(--game-white); display: grid; align-content: center; justify-items: center; gap: 10px; }
.bs-sals h1 { font-size: 56px; margin: 0; }
.bs-sals p { font: 600 28px/1 var(--font-body); }
.bs-jobs { display: flex; flex-direction: column; justify-content: center; gap: 18px; padding: 16px 22px; box-sizing: border-box; }
.bs-job { position: relative; display: block; }
.bs-job:nth-child(odd) { transform: rotate(-0.5deg); }
.bs-job:nth-child(even) { transform: rotate(0.45deg); }
.bs-job::after { content: ""; position: absolute; left: 50%; top: -8px; width: 22px; height: 22px; border-radius: 50%; background: radial-gradient(circle at 38% 34%, var(--game-white) 0 12%, var(--game-coral) 16% 100%); box-shadow: 0 0 0 2px var(--game-ink), 0 5px 4px 1px color-mix(in srgb, var(--game-ink) 35%, transparent); }
.bs-job { flex: 1; max-height: 196px; }
.bs-job button.bs-strip-large { height: 100%; }
.bs-deal .bs-strip-text { grid-template-columns: 2fr 3fr; column-gap: 14px; }
.bs-deal .bs-strip-text > b { grid-column: 1 / -1; }
.bs-price { color: var(--game-coral); }
.bs-gain { color: var(--game-mint); display: flex; align-items: center; gap: 8px; }
.bs-end { flex: 1; width: 100%; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 26px; padding-bottom: 90px; }
.bs-end[data-won="false"] h1 { ${sign("coral")} }
.bs-facts { margin: 0; padding: 0; list-style: none; display: grid; grid-template-columns: repeat(5, auto); gap: 14px 46px; }
.bs-facts li { display: grid; grid-template-columns: auto auto 1fr; align-items: center; gap: 9px; font-size: 18px; color: var(--game-buff); }
.bs-facts b { font: 700 32px/1 var(--font-display); color: var(--game-ink); }
.bs-facts svg { color: var(--game-sky); }
.bs-end-owned { display: flex; gap: 8px; }

/* The title: signs on two posts at the kerb. */
.bs-title .bs-pin > * { width: 100%; height: 100%; }
.bs-title .bs-pin { display: grid; }
.bs-title p.bs-plate { ${sign("mint")} display: grid; place-items: center; font: 700 50px/1 var(--font-display); text-align: center; }
.bs-title p.bs-plate[data-ask="true"] { ${PLATE} border-radius: 14px; font-size: 38px; padding: 0 14px; }
.bs .bs-title button.bs-continue { font-size: 64px; border-radius: 16px; box-shadow: inset 0 0 0 4px var(--game-mint), inset 0 0 0 8px var(--game-white); }
.bs .bs-title button.bs-run { position: relative; display: grid; place-items: center; align-content: center; gap: 6px; padding: 0; border: none; border-radius: 16px; background: none; color: var(--game-ink); font-size: 54px; line-height: 1; transition: transform var(--t-fast); }
.bs-run::before { content: ""; position: absolute; z-index: -1; inset: 8px 22px; border-radius: 16px; background: var(--game-paper); box-shadow: inset 0 0 0 5px var(--game-paper), inset 0 0 0 11px var(--game-ink); }
.bs-run[data-hard="true"]::before { inset: 15%; border-radius: 18px; background: var(--game-gold); box-shadow: inset 0 0 0 5px var(--game-gold), inset 0 0 0 11px var(--game-ink); transform: rotate(45deg); }
.bs .bs-title button.bs-run[data-hard="true"] { --cut: var(--game-gold); padding-bottom: 46px; gap: 0; }
.bs-row-won { position: absolute; left: 50%; top: calc(100% + 2px); transform: translateX(-50%); display: flex; gap: 10px; padding: 7px 14px 9px; font: 700 25px/1 var(--font-display); white-space: nowrap; ${PLATE} }
.bs-row-won strong { color: var(--game-mint); }
.bs-title .bs-row-won { top: calc(100% + 4px); }
.bs-title p.bs-plate small { font: 600 25px/1 var(--font-body); color: var(--game-coral); }
.bs-just { color: var(--game-mint); font-weight: 700; }
.bs .bs-title button.bs-run:hover, .bs .bs-title button.bs-continue:hover { transform: scale(1.06); background: none; }
.bs .bs-title button.bs-continue:hover { background: var(--game-mint); }
.bs-title .bs-sure-no, .bs-title .bs-sure-yes { font-size: 42px !important; border-radius: 18px !important; white-space: normal !important; padding: 0 10px !important; }
.bs .bs-title p.bs-painted { font: 700 52px/1.06 var(--font-display); letter-spacing: 0.02em; text-align: center; text-wrap: balance; color: var(--game-white); opacity: 0.94; }
.bs button.bs-horn { position: absolute; padding: 0; background: none; border: none; min-width: 0; }
.bs .bs-notice { position: absolute; left: 24px; bottom: 14px; font-size: 14px; color: var(--game-plum); }
.bs button.bs-title-settings { position: absolute; right: 24px; top: 16px; }

/* The fight. */
.bs[data-page="fight"] .bs-corner { flex-direction: column; width: 176px; }
.bs[data-page="fight"] .bs-corner .bs-go { min-height: 68px; font-size: 28px; }
.bs[data-page="fight"] .bs-main { pointer-events: none; }
.bs[data-page="fight"] .bs-main button, .bs[data-page="fight"] .bs-main [data-tip] { pointer-events: auto; }
.bs button.bs-pile { position: absolute; display: flex; align-items: center; gap: 8px; min-width: 76px; height: 52px; padding: 0 14px; font-size: 24px; --cut: var(--game-paper); }
.bs button.bs-pile-draw { left: 24px; bottom: 22px; }
.bs button.bs-pile-gone { left: 118px; bottom: 22px; color: var(--game-faded); }

/* A phone, held sideways. */
.bs[data-form="phone"] .bs-bar { gap: 6px; padding: 0 6px; font-size: 19px; }
.bs[data-form="phone"] .bs-hull { padding: 0 9px 0 7px; gap: 6px; }
.bs[data-form="phone"] .bs-hull > i { width: 70px; height: 10px; }
.bs[data-form="phone"] .bs-act { font-size: 17px; padding: 0 12px; }
.bs[data-form="phone"] .bs-gold { padding: 0 9px 0 6px; }
.bs[data-form="phone"] button.bs-open { font-size: 19px; padding: 0 7px; gap: 5px; }
.bs[data-form="phone"] .bs-corner { right: 8px; bottom: 8px; gap: 8px; }
.bs[data-form="phone"] button.bs-go:not(.bs-pin *), .bs[data-form="phone"] button.bs-plain, .bs[data-form="phone"] button.bs-undo { min-height: 44px; font-size: 18px; padding: 2px 14px; gap: 7px; }
.bs[data-form="phone"] button.bs-undo { padding: 2px 10px; }
.bs[data-form="phone"] .bs-undo small { font-size: 11px; }
.bs[data-form="phone"] .bs-head h1 { font-size: 22px; padding: 6px 18px 8px; }
.bs[data-form="phone"] .bs-head p { font-size: 13px; margin-top: 5px; padding: 3px 10px; }
.bs[data-form="phone"] .bs-mend-big { font-size: 26px; }
.bs[data-form="phone"] button.bs-strip { padding: 5px 10px 5px 15px; gap: 9px; min-height: 48px; }
.bs[data-form="phone"] .bs-strip-text { font-size: 13px; line-height: 1.15; gap: 1px; }
.bs[data-form="phone"] .bs-strip-text > b { font-size: 17px; }
.bs[data-form="phone"] button.bs-strip-large { min-height: 62px; }
.bs[data-form="phone"] .bs-strip-large .bs-strip-text > b { font-size: 20px; }
.bs[data-form="phone"] .bs-offer { gap: 8px; padding-bottom: 6px; }
.bs[data-form="phone"] .bs-row { gap: 10px; }
.bs[data-form="phone"] .bs-offer-cards { gap: 8px; }
.bs[data-form="phone"] button.bs-pass { font-size: 17px; min-height: 44px; }
.bs[data-form="phone"] .bs-tagged { font-size: 12.5px; line-height: 1.15; padding: 12px 8px 8px; margin-top: -8px; gap: 2px; }
.bs[data-form="phone"] .bs-tagged b { font-size: 16px; }
.bs[data-form="phone"] .bs-offer:not(:has(.bs-offer-cards)) .bs-hangs { gap: 16px; }
.bs[data-form="phone"] .bs-offer:not(:has(.bs-offer-cards)) .bs-hang { width: 236px; --chain: 22px; }
.bs[data-form="phone"] .bs-offer:not(:has(.bs-offer-cards)) .bs-tagged { font-size: 14.5px; padding: 14px 10px 10px; }
.bs[data-form="phone"] .bs-offer:not(:has(.bs-offer-cards)) .bs-tagged b { font-size: 20px; }
.bs[data-form="phone"] .bs-offer:not(:has(.bs-offer-cards)) .bs-head { bottom: 10px; }
.bs[data-form="phone"] .bs-offer[data-from="opening"] .bs-head { bottom: 78px !important; }
.bs[data-form="phone"] .bs-offer:not(:has(.bs-offer-cards)) .bs-pass { top: calc(100% + 10px); }
.bs[data-form="phone"] .bs-offer[data-both="true"] .bs-head { left: 8px; top: auto; bottom: 10px; }
.bs[data-form="phone"] .bs-offer[data-both="true"] .bs-hangs { gap: 8px; top: calc(var(--mirror) - 4px); }
.bs[data-form="phone"] .bs-offer[data-both="true"] .bs-hang { width: 200px; --chain: 8px; flex-direction: column; }
.bs[data-form="phone"] .bs-offer[data-both="true"] .bs-hangs .bs-pass { right: 8px; top: 44px; padding: 2px 10px; }
.bs[data-form="phone"] .bs-offer[data-both="true"] .bs-offer-cards { bottom: 6px; flex-direction: row; justify-content: center; align-items: flex-end; }
.bs[data-form="phone"] .bs-gained { width: 178px; }
.bs[data-form="phone"] .bs-gained .bs-hang { --chain: 12px; }
.bs[data-form="phone"] .bs-spoils { font-size: 21px; padding: 2px 11px 4px 8px; transform: translate(-50%, calc(-100% - 24px)); }
.bs[data-form="phone"] .bs-pick { padding: 0 12px 4px; gap: 12px; }
.bs[data-form="phone"] .bs-main > .bs-head:first-child { padding-top: 4px; }
.bs[data-form="phone"] .bs-side { min-height: 200px; gap: 8px; align-self: flex-start; }
.bs[data-form="phone"] .bs-change { gap: 5px; }
.bs[data-form="phone"] .bs-tabs { padding: 6px 12px; gap: 2px; }
.bs[data-form="phone"] button.bs-tab { font-size: 17px; padding: 0 9px; min-height: 44px; }
.bs[data-form="phone"] button.bs-sort { font-size: 15px; padding: 0 7px; min-height: 44px; }
.bs[data-form="phone"] .bs-kept { padding: 4px 14px; gap: 6px 16px; }
.bs[data-form="phone"] .bs-kept li { min-height: 44px; gap: 8px; }
.bs[data-form="phone"] .bs-kept li > span:last-child { font-size: 13px; line-height: 1.12; }
.bs[data-form="phone"] .bs-kept li > span:last-child b { font-size: 16px; }
.bs[data-form="phone"] .bs-boss-name b { font-size: 16px; padding: 5px 11px 6px; }
.bs[data-form="phone"] .bs-tag { font-size: 16px; gap: 4px; }
.bs[data-form="phone"] .bs-ware > .bs-tag .bs-coin { padding: 0 6px 1px 4px; }
.bs[data-form="phone"] .bs-tag em { font-size: 11px; padding: 2px 3px; }
.bs[data-form="phone"] .bs-counter { left: 18px; right: 18px; top: 225px; height: 88px; gap: 6px; grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: 1fr; }
.bs[data-form="phone"] button.bs-ware-strip { align-items: flex-start; padding: 3px 6px 0 14px; }
.bs[data-form="phone"] .bs-ware-strip .bs-strip-pic { position: absolute; left: 13px; top: 3px; }
.bs[data-form="phone"] .bs-ware-strip .bs-strip-right { right: 7px; bottom: 5px; }
.bs[data-form="phone"] .bs-ware-strip .bs-strip-text { font-size: 11.5px; line-height: 1.08; }
.bs[data-form="phone"] .bs-ware-strip .bs-strip-text { display: block; }
.bs[data-form="phone"] .bs-ware-strip .bs-strip-text > b { display: flex; align-items: center; min-height: 27px; padding: 0 0 3px 32px; font-size: 15px; line-height: 0.95; }
.bs[data-form="phone"] .bs-jobs { padding: 6px 8px; gap: 7px; }
.bs[data-form="phone"] .bs-job::after { width: 12px; height: 12px; top: -4px; }
.bs[data-form="phone"] .bs-job { max-height: 92px; }
.bs[data-form="phone"] .bs-end { gap: 8px; padding: 0 12px 54px; }
.bs[data-form="phone"] .bs-facts { gap: 3px 18px; }
.bs[data-form="phone"] .bs-facts li { font-size: 13px; gap: 5px; }
.bs[data-form="phone"] .bs-facts b { font-size: 19px; }
.bs[data-form="phone"] .bs-notice { font-size: 11px; left: 10px; bottom: 6px; }
.bs[data-form="phone"] button.bs-title-settings { right: 8px; top: 6px; }
.bs[data-form="phone"][data-page="fight"] .bs-corner { width: 124px; }
.bs[data-form="phone"][data-page="fight"] .bs-corner .bs-go { min-height: 52px; font-size: 21px; }
.bs[data-form="phone"] button.bs-pile { min-width: 44px; height: 44px; padding: 0 6px; gap: 3px; font-size: 17px; }
.bs[data-form="phone"] button.bs-pile-draw { left: 6px; bottom: 8px; }
.bs[data-form="phone"] button.bs-pile-gone { left: 66px; bottom: 8px; }
.bs[data-form="phone"][data-page="fight"] .bs-undo small { white-space: normal; line-height: 1; }
.bs[data-page="fight"] button.bs-undo { padding-left: 10px; padding-right: 8px; }
${FACE}`;
