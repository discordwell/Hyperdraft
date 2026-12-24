// How the pages between fights look (shore.tsx, pages/). Sizes are in `--u`, a design px of a page 900 high, with a floor
// where a small window would make words too small to read. One warm light: `--lamp` marks what is lit and what goes on.

import { asText } from "../../../../packages/shell/src/theme/text.ts";
import { fires } from "../skin-sprites.ts";
import { FLOAT_CSS } from "./float.ts";
import { cornerStyle } from "./harbour.ts";
import { PANEL_CSS } from "./panels.ts";
import { SWELL_CSS } from "./swell.ts";
import { grows } from "./grows.ts";

const NIGHT = "7, 13, 34";
const LAMP = "255, 207, 120";
const MOON = "214, 236, 246";
/** The deck's sheet and the piles' of a fight. */
export const SHEET = `:is(${["deck", "draw", "discard", "burned", "piles"].map((of) => `[data-region="drawer-${of}"]`).join(", ")})`;
/** Where no place beside the list shows the card and its upgrade already (pages/beside.tsx). */
const BARE = "body:not(:has(.beside))";
/** The same under a mouse: what a thumb holds open stands in a frame of its own over the page (yardkit, 2026-12-23). */
const DESK = `${BARE}:not(:has([data-form="phone"]))`;
/** What a right click holds open on a page or in a sheet, where a card has an upgrade to show. */
const PAIR = `${DESK}:has(.shore, .road-pick, ${SHEET}) .tip[data-pinned]:has([data-upgrade])`;
const u = (n: number, least?: number): string => (least === undefined ? `calc(${n} * var(--u))` : `max(${least}px, calc(${n} * var(--u)))`);
const fireInks = Object.entries(fires).map(([name, f]) => `[data-fire="${name}"] { --fire: ${f.light}; --heart: ${f.heart}; }`).join("\n");

export const PAGE_CSS = `
/* The type, everywhere in the game: words as they are written, never in capitals. */
body h1, body h2, body h3, body .display, body button { text-transform: none; letter-spacing: 0.005em; }
body .card { font-family: var(--font-body); font-weight: 500; letter-spacing: 0; }
body .card .display { letter-spacing: 0; }
body .card-text { text-wrap: pretty; box-sizing: border-box; padding: 0 3px 3px; }
body .card-kind { word-spacing: 0.08em; font-family: var(--font-body); font-weight: 700; font-size: 16px; height: 19px; line-height: 18px; letter-spacing: 0.01em; padding: 0 8px; background: var(--kind, var(--card)); color: var(--card); }
body .card-kind::first-letter { text-transform: uppercase; }
/* A key's own mark, as large as the least words here */
body .keycap { font-size: 16px; height: 20px; min-width: 20px; line-height: 20px; }
body [data-hand-key] { font-size: 16px !important; }
/* A page of a few large cards draws them larger as a whole. */
body .deal-card .card-kind { font-size: 11.6px; height: 14px; line-height: 14px; padding: 0 7px; }
/* A long text leaves its picture a lower window: it shows the picture's middle, where the thing itself stands (card-art/kit.ts). */
body .card-window { border-radius: 4px !important; border-color: var(--kind, var(--card-frame)); grid-template-rows: minmax(0, 1fr); }
/* What an explanation says: a card's upgrade stands beside the card, whose own words are there to read. */
body .tip { padding: 10px 14px !important; --fs-sm: ${asText(16)}; --fs-xs: ${asText(16)}; }
body .tip :is([data-tip-hold-key], [data-tip-hold-mouse]) { font-size: 16px !important; }
body .tip .display:not(.card *) { text-transform: none !important; letter-spacing: 0 !important; font-size: 21px !important; line-height: 1.2 !important; }
body .tip [data-upgrades] > .small { text-transform: none !important; letter-spacing: 0 !important; font-size: 16px !important; font-weight: 700; }
${BARE} .tip:has([data-upgrade]) [data-explain-words], body:has(.beside) .tip [data-upgrades] { display: none; }
/* A right click on a page of cards: the card and what it becomes stand side by side, and the rest of the page goes dark. */
${PAIR} { background: none; border-color: transparent !important; box-shadow: none !important; outline: none !important; overflow: visible !important; padding: 0 !important; }
${PAIR} :is([data-tip-head] .display, [data-held-mark]) { display: none !important; }
${PAIR} [data-explain-card], ${PAIR} [data-upgrades] { margin: 0 !important; }
${PAIR} [data-upgrades] > .small { position: absolute; left: 4px; top: -34px; font-family: var(--font-display); font-weight: 400 !important; font-size: 23px !important; line-height: 1.2; color: rgb(${LAMP}); text-shadow: 0 0 12px rgb(${NIGHT}), 0 0 4px rgb(${NIGHT}); }
${PAIR} [data-tip-close] { position: absolute; right: 0; top: -38px; margin: 0 !important; width: 32px; height: 32px; min-height: 0 !important; font-size: 16px; }
${PAIR} [data-upgrade-faces] { overflow: visible !important; padding: 0 !important; }
${PAIR} [data-upgrade] .card { box-shadow: 0 0 34px rgba(${LAMP}, 0.5); border-radius: 12px; }
${DESK}:has(.tip[data-pinned] [data-upgrade]) :is(.deck-pile:not(:has([data-held-card])), .shore-coast, .shore-head, .shore-side, .shore-foot, .road-picture, .road-pick:not(:has([data-held-card])), .trader-slot:not(:has([data-held-card])), .trader-board, .trader-rail, .road-answer, .road-quiet) { filter: brightness(0.42) saturate(0.8); }
/* A card's rarity: its frame's colour, and a word before its kind where a card is read whole. It was a diamond or a star in the foot of the frame: "small signs without words" (a stranger, 2026-12-23). */
.card[data-rarity="uncommon"] .card-kind::before { content: "Uncommon "; }
.card[data-rarity="rare"] .card-kind::before { content: "Rare "; }
[data-zone="hand"] .card-kind::before { content: none !important; }
.card { --kind: #44607c; isolation: isolate; }
.card[data-card-kind="attack" i] { --kind: #a8404a; }
.card[data-card-kind="skill" i] { --kind: #1f7183; }
.card[data-card-kind="power" i] { --kind: #6b4a8f; }
.card[data-card-kind="junk" i] { --kind: #5b5a63; }
${fireInks}

/* The coast */
.shore { position: absolute; inset: 0; overflow: hidden; isolation: isolate; color: var(--paper); background: rgb(${NIGHT}); font-family: var(--font-body); font-weight: 500; }
.shore-coast { position: absolute; inset: 0; pointer-events: none; }
.shore-coast canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.shore-coast i { position: absolute; display: block; }
.shore-quiet { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(180deg, rgba(${NIGHT}, 0.72), rgba(${NIGHT}, 0.6) 60%, rgba(${NIGHT}, 0.8)); }
.shore-star { width: ${u(4)}; height: ${u(4)}; margin: ${u(-2)} 0 0 ${u(-2)}; border-radius: 50%; background: rgb(${MOON}); box-shadow: 0 0 ${u(8)} rgba(${MOON}, 0.8); animation: shore-twinkle 5s ease-in-out infinite; }
.shore-glitter { border-radius: 50%; background: rgba(${MOON}, 0.7); animation: shore-twinkle 4s ease-in-out infinite; }
.shore-mist { left: -20%; width: 140%; background: radial-gradient(50% 50% at 34% 50%, rgba(${MOON}, 0.13), transparent), radial-gradient(38% 50% at 74% 56%, rgba(${MOON}, 0.12), transparent); position: absolute; animation: shore-drift 48s ease-in-out infinite alternate; }
.beacon { position: absolute; width: 0; height: 0; --lamp-size: ${u(17)}; }
.beacon[data-far] { --lamp-size: ${u(8)}; }
.beacon-lamp { left: calc(var(--lamp-size) / -2); top: calc(var(--lamp-size) / -2); width: var(--lamp-size); height: var(--lamp-size); border-radius: 50%; background: radial-gradient(#fffbe6 30%, rgb(${LAMP}) 70%); box-shadow: 0 0 calc(var(--lamp-size) * 1.6) calc(var(--lamp-size) * 0.5) rgba(${LAMP}, 0.75); }
.beacon-glow { left: calc(var(--reach) * -0.36); top: calc(var(--reach) * -0.36); width: calc(var(--reach) * 0.72); height: calc(var(--reach) * 0.72); background: radial-gradient(closest-side, rgba(${LAMP}, 0.5), rgba(${LAMP}, 0.13) 42%, transparent); animation: beacon-pulse 9s cubic-bezier(0.37, 0, 0.63, 1) var(--lag) infinite alternate; }
.beacon-beam { left: 0; top: calc(var(--reach) * -0.13); width: var(--reach); height: calc(var(--reach) * 0.26); transform-origin: 0 50%; transform: rotate(3deg) scaleX(-1); clip-path: polygon(0 48.5%, 100% 0, 100% 100%, 0 51.5%); filter: blur(${u(2)}); background: linear-gradient(90deg, rgba(${LAMP}, 0.62), rgba(${LAMP}, 0.22) 38%, transparent 96%); animation: beacon-sweep 9s cubic-bezier(0.37, 0, 0.63, 1) var(--lag) infinite alternate; }
.beacon-water { left: calc(var(--reach) * -0.05); width: calc(var(--reach) * 0.1); height: calc(var(--reach) * 0.24); background: radial-gradient(50% 100% at 50% 0, rgba(${LAMP}, 0.8), rgba(${LAMP}, 0.22) 55%, transparent); -webkit-mask: repeating-linear-gradient(179.2deg, #000 0 2.5px, transparent 4px 7px); mask: repeating-linear-gradient(179.2deg, #000 0 2.5px, transparent 4px 7px); }
/* A card burned off the draw pile stands long enough to be read, then goes from its foot up. */
.burnt { animation: burnt-off 1.9s ease-in both; -webkit-mask: linear-gradient(to top, transparent 0 40%, #000 60%) 0 0 / 100% 260%; mask: linear-gradient(to top, transparent 0 40%, #000 60%) 0 0 / 100% 260%; }
/* With no motion it stands until the next step. */
@media (prefers-reduced-motion: reduce) { .burnt { animation: none; } }
@keyframes burnt-off { 0% { opacity: 0; transform: translateY(18px); -webkit-mask-position: 0 0; mask-position: 0 0; } 9%, 62% { opacity: 1; transform: none; -webkit-mask-position: 0 0; mask-position: 0 0; filter: none; } 80% { filter: brightness(1.35) saturate(1.2); } 100% { opacity: 0; -webkit-mask-position: 0 100%; mask-position: 0 100%; visibility: hidden; } }
@keyframes played-burns { 0%, 18% { -webkit-mask-position: 0 0; mask-position: 0 0; } 100% { opacity: 0.4; -webkit-mask-position: 0 100%; mask-position: 0 100%; visibility: hidden; } }
@keyframes shore-twinkle { 0%, 100% { opacity: 0.15; } 50% { opacity: 0.95; } }
@keyframes shore-drift { from { transform: translateX(-7%); } to { transform: translateX(7%); } }
@keyframes beacon-sweep { from { transform: rotate(3deg) scaleX(-1); } to { transform: rotate(-3deg) scaleX(1); } }
@keyframes beacon-pulse { 0%, 100% { opacity: 0.55; } 50% { opacity: 1; transform: scale(1.35); } }

/* Where a page's things stand on it */
.shore-page { position: absolute; inset: var(--bar) 0 0 0; display: grid; grid-template: "head head head" auto "left main right" minmax(0, 1fr) "foot foot foot" minmax(max(52px, ${u(88)}), auto) / ${u(272, 124)} minmax(0, 1fr) ${u(272, 124)}; }
.shore-page[data-wide] { grid-template: "head" auto "main" minmax(0, 1fr) "foot" minmax(max(52px, ${u(88)}), auto) / minmax(0, 1fr); }
.shore-head { grid-area: head; text-align: center; padding: ${u(34, 8)} ${u(24)} 0; text-shadow: 0 0 ${u(24)} rgba(${NIGHT}, 0.9); }
.shore-head h2 { font-size: ${u(40, 21)}; line-height: 1.15; }
.shore-head p { margin: ${u(6)} 0 0; font-size: ${u(20, 13)}; color: var(--line); }
.shore-main { grid-area: main; min-width: 0; min-height: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
/* What fills the width of a page stands beside Pip's boat. */
.shore:has(> [data-region="boat"]) .shore-page[data-wide] > .shore-main { padding-left: var(--boat); }
.shore-page[data-stand="quay"] .shore-main { justify-content: flex-end; }
.shore-side { grid-area: left; align-self: end; display: flex; justify-content: center; min-width: 0; }
.shore-side[data-at="right"] { grid-area: right; }
.shore:has(> [data-region="boat"]) .shore-side:not([data-at]) { padding-bottom: ${u(116)}; }
/* On the sea itself Pip stands at the left, and what is said of the lantern is said at his feet. */
.shore[data-sea] { background: none; }
.shore[data-sea]::before { content: ""; position: absolute; inset: var(--window); pointer-events: none; background: linear-gradient(0deg, rgba(${NIGHT}, 0.72), transparent 34%), linear-gradient(180deg, rgba(${NIGHT}, 0.5), transparent 26%); }
.shore[data-sea] .shore-page:not([data-wide]) { grid-template-columns: var(--side) minmax(0, 1fr) var(--other); }
.shore[data-sea] .shore-side:not([data-at]) { grid-area: 1 / 1 / -1 / -1; padding-bottom: 0; position: absolute; left: 0; width: var(--side); top: calc(var(--feet) + ${u(8, 4)}); align-self: start; }
.shore-foot { grid-area: foot; display: flex; align-items: center; justify-content: center; gap: ${u(14, 8)}; padding-bottom: ${u(14)}; }

/* What is pressed to go on, and what is pressed to do without */
.shore button.go, .shore button.quiet { font-size: ${u(23, 15)}; min-height: ${u(52, 44)}; padding: 0 ${u(30, 18)}; line-height: 1; }

${cornerStyle}
/* The lantern, and whatever else stands at the side */
.stand { display: flex; flex-direction: column; align-items: center; text-align: center; }
.stand-thing { position: relative; width: ${u(188, 84)}; aspect-ratio: 1; }
.stand-thing > img { position: relative; display: block; width: 100%; height: 100%; }
.stand-glow { position: absolute; left: 50%; top: 58%; width: calc((3 + 0.35 * var(--lit)) * 100%); aspect-ratio: 1; transform: translate(-50%, -50%); background: radial-gradient(closest-side, color-mix(in srgb, var(--fire) 42%, transparent), color-mix(in srgb, var(--fire) 12%, transparent) 38%, transparent); pointer-events: none; animation: flicker 3.4s ease-in-out infinite; }
.stand-pool { position: absolute; left: 50%; bottom: -4%; width: 190%; height: 26%; transform: translate(-50%, 34%); background: radial-gradient(closest-side, color-mix(in srgb, var(--fire) 62%, transparent), transparent); pointer-events: none; }
.stand-words { min-height: max(62px, ${u(118)}); padding-top: ${u(12, 4)}; display: flex; flex-direction: column; align-items: center; gap: ${u(3)}; line-height: 1.2; }
@keyframes flicker { 0%, 100% { opacity: 0.9; } 38% { opacity: 1; } 52% { opacity: 0.82; } 70% { opacity: 0.97; } }
.moth { position: absolute; left: 50%; top: 40%; width: 0; height: 0; animation: moth-x var(--t) ease-in-out var(--lag) infinite alternate; }
.moth > i { position: absolute; animation: moth-y calc(var(--t) * 0.63) ease-in-out var(--lag) infinite alternate; }
.moth svg { display: block; width: ${u(26, 11)}; margin: ${u(-10)} 0 0 ${u(-13)}; overflow: visible; fill: #fff0cc; filter: drop-shadow(0 0 ${u(5)} var(--fire)); animation: moth-flap 0.22s linear infinite alternate; }
@keyframes moth-x { from { transform: translateX(calc(var(--r) * -1)); } to { transform: translateX(var(--r)); } }
@keyframes moth-y { from { transform: translateY(calc(var(--r) * -0.62)) rotate(-24deg); } to { transform: translateY(calc(var(--r) * 0.5)) rotate(22deg); } }
@keyframes moth-flap { from { transform: scaleX(1); } to { transform: scaleX(0.35); } }

/* What a fight paid, as things (spoils.ts) */
.spoil, .spoil > div { position: absolute; left: 0; top: 0; width: 0; height: 0; pointer-events: none; }
.spoil { z-index: 4; }
.spoil i { position: absolute; display: block; background-repeat: repeat-x; filter: drop-shadow(0 3px 5px rgba(${NIGHT}, 0.55)); }
/* On the water it is dark under its near edge, and the moon lies on that. */
.spoil[data-floats]::before { content: ""; position: absolute; left: ${u(-30, -16)}; top: ${u(2, 1)}; width: ${u(60, 32)}; height: ${u(17, 9)}; border-radius: 50%; background: radial-gradient(closest-side, rgba(${NIGHT}, 0.8), rgba(${NIGHT}, 0)); }
.spoil-ring { position: absolute; left: 0; top: 0; z-index: 3; border: 2px solid rgba(${MOON}, 0.55); border-top-color: rgba(${MOON}, 0.2); border-radius: 50%; pointer-events: none; }
.spoil-sum { position: absolute; left: 0; top: 0; z-index: 14; width: 0; display: flex; justify-content: center; font-family: var(--font-display); font-size: ${u(34, 22)}; line-height: 1; white-space: nowrap; color: rgb(${LAMP}); text-shadow: 0 0 4px rgb(${NIGHT}), 0 0 10px rgb(${NIGHT}), 0 2px 3px rgb(${NIGHT}); pointer-events: none; }

/* What a fight paid */
.paid { display: flex; flex-direction: column; gap: ${u(12)}; align-items: center; }
.paid-row { display: flex; flex-direction: column; align-items: center; gap: ${u(8, 4)}; font-family: var(--font-display); font-size: ${u(26, 17)}; line-height: 1; white-space: nowrap; }
.paid-row i { display: block; width: ${u(68, 32)}; height: ${u(68, 32)}; }
.paid-row i[data-counted] { display: flex; align-items: center; width: auto; }
.paid-row i[data-counted] b { display: block; width: ${u(40, 20)}; height: ${u(40, 20)}; }
/* The more there are the closer they lie: a boss's five ran the sum off the page (a stranger, 2026-12-23). */
.paid-row i[data-counted] b + b { margin-left: calc(${u(-4, -2)} * clamp(2, var(--of) * 2 - 4, 8)); }
.paid-row i[data-counted] b:nth-child(even) { translate: 0 ${u(9, 4)}; }

/* Things to choose, standing on the quay with their words under them */
.things { display: flex; justify-content: center; gap: ${u(18, 6)}; width: 100%; }
.shore button.thing { flex: 0 1 ${u(400, 210)}; min-width: 0; padding: 0; background: none; border: none; color: inherit; font-family: var(--font-body); font-weight: 500; display: flex; flex-direction: column; align-items: center; border-radius: ${u(20)}; transition: filter 180ms, opacity 180ms; }
.thing-picture { position: relative; width: ${u(300, 132)}; aspect-ratio: 1; transition: transform 200ms cubic-bezier(0.2, 0.8, 0.3, 1); }
.things[data-of="lantern"] .thing-picture { width: ${u(350, 140)}; }
.thing-picture > img { position: relative; display: block; width: 100%; height: 100%; }
/* Its two lights take no pointer: they lie over its words as the picture is lifted, and a word pointed at opened nothing (2026-12-23). */
.thing-picture::before, .thing-picture::after { pointer-events: none; }
.thing-picture::before { content: ""; position: absolute; left: 50%; bottom: 1%; width: 118%; height: 17%; transform: translate(-50%, 44%); background: radial-gradient(closest-side, color-mix(in srgb, var(--fire, rgb(${MOON})) 46%, transparent), transparent); }
.thing-picture::after { content: ""; position: absolute; z-index: -1; left: 50%; top: 56%; width: 190%; aspect-ratio: 1; transform: translate(-50%, -50%); background: radial-gradient(closest-side, color-mix(in srgb, var(--fire, rgb(${MOON})) var(--shine, 20%), transparent), transparent); transition: opacity 200ms; opacity: 0.8; }
.things[data-of="lantern"] .thing-picture { --shine: 40%; }
.thing-words { min-height: max(64px, ${u(126)}); padding: ${u(16, 4)} ${u(10)} 0; display: flex; flex-direction: column; align-items: center; gap: ${u(6, 2)}; text-align: center; line-height: 1.28; }
.thing-words b { font-family: var(--font-display); font-weight: 400; font-size: ${u(31, 17)}; line-height: 1.1; }
.thing-words .rule { font-size: ${u(20, 13)}; color: var(--paper); text-wrap: balance; }
[data-leaving] [data-chosen] .thing-picture::after { opacity: 1; }
/* A new run's lanterns are bodies on the sea itself (skin/wares.ts): the picture only keeps their place. */
[data-modelled] .thing-picture > img, [data-modelled] .thing-picture::before, [data-modelled] .thing-picture::after { visibility: hidden; }
/* The one taken flies over the map that comes, so there it is its picture again. */
[data-leaving] [data-modelled] [data-chosen] .thing-picture > img, [data-leaving] [data-modelled] [data-chosen] .thing-picture::after { visibility: visible; animation: thing-drawn 130ms linear both; }
@keyframes thing-drawn { from { opacity: 0; } }
[data-modelled] .thing-words { position: relative; isolation: isolate; }
[data-modelled] .thing-words::before { content: ""; position: absolute; z-index: -1; inset: ${u(-14, -8)} ${u(-34, -12)}; background: radial-gradient(closest-side, rgba(${NIGHT}, 0.78), rgba(${NIGHT}, 0.6) 55%, transparent); pointer-events: none; }
@media (hover: hover) {
  .shore:not([data-unmoved]) .things:not([data-modelled]):has(.thing:hover) .thing:not(:hover) { filter: brightness(0.62) saturate(0.75); }
  .shore:not([data-unmoved]) .thing:hover .thing-picture { transform: translateY(${u(-8)}) scale(1.03); }
  .shore:not([data-unmoved]) .thing:hover .thing-picture::after { opacity: 1.6; }
}
.shore button.thing:focus-visible { outline-offset: ${u(6)}; }


/* Cards to choose: the cards are the page */
.deal { display: flex; flex-wrap: wrap; align-content: safe center; justify-content: center; width: 100%; max-height: 100%; }
.deal[data-scrolls] { overflow-y: auto; align-content: flex-start; width: calc(100% + 24px); padding: ${u(16)} 12px 30px; -webkit-mask: linear-gradient(#000 calc(100% - 30px), transparent); mask: linear-gradient(#000 calc(100% - 30px), transparent); scrollbar-width: thin; scrollbar-color: rgba(${MOON}, 0.4) transparent; }
.shore button.deal-card, .deal-card { position: relative; flex: none; padding: 0; border: none; background: none; min-width: 0; min-height: 0; border-radius: ${u(14)}; font-family: var(--font-body); font-weight: 500; filter: drop-shadow(0 ${u(10)} ${u(16)} rgba(${NIGHT}, 0.6)); transition: transform 180ms cubic-bezier(0.2, 0.8, 0.3, 1), filter 180ms; }
.deal-card > .deal-face { position: absolute; left: 0; top: 0; transform-origin: 0 0; transition: filter 180ms; }
.shore button.deal-card:disabled { opacity: 1; }
.shore button.deal-card:disabled:not([data-chosen]) .deal-face { filter: brightness(0.62) saturate(0.7); }
@media (hover: hover) {
  .shore button.deal-card:not(:disabled):is(.shore:not([data-unmoved]) *:hover, :has([data-held-card])) { transform: translateY(${u(-10)}); filter: drop-shadow(0 0 ${u(26)} rgba(${LAMP}, 0.55)); z-index: 1; }
  /* In a list the place beside it is what rises. */
  .shore [data-listed] button.deal-card:not(:disabled):is(.shore:not([data-unmoved]) *:hover, :has([data-held-card])) { transform: none; filter: drop-shadow(0 0 ${u(9)} rgb(${LAMP})); }
}
/* Beside a list, in one place always: the card pointed at, large, and what it becomes (pages/beside.tsx). */
.shore-main:has(> .beside) { flex-direction: row; }
.shore-main > .beside + .deal { flex: 0 1 auto; width: auto; }
[data-listed] .card * { pointer-events: none; }
.beside { flex: none; pointer-events: none; }
.beside-shown { display: flex; align-items: center; justify-content: center; gap: var(--apart); position: relative; }
.beside[data-stacked] .beside-shown { flex-direction: column; }
.beside-card { position: relative; flex: none; border-radius: ${u(14)}; filter: drop-shadow(0 ${u(12)} ${u(20)} rgba(${NIGHT}, 0.7)); }
.beside-card + .beside-card { filter: drop-shadow(0 0 ${u(26)} rgba(${LAMP}, 0.42)); }
/* The way from the one to the other. */
.beside-card + .beside-card::before { content: ""; position: absolute; left: calc(var(--apart) / -2 - 7px); top: 50%; width: 11px; height: 11px; margin-top: -8px; border: solid rgb(${LAMP}); border-width: 3px 3px 0 0; rotate: 45deg; }
.beside[data-stacked] .beside-card + .beside-card::before { left: 50%; top: calc(var(--apart) / -2 - 9px); margin: 0 0 0 -7px; rotate: 135deg; }
.beside [data-struck] .card-new { background: none; box-shadow: none; color: #8c2f3a; text-decoration: line-through; text-decoration-thickness: 1.5px; }
.beside-drawer { position: absolute; top: 74px; bottom: 74px; display: flex; align-items: center; pointer-events: none; }
/* The thread that sews it (sewn.ts). */
.deal-was { position: absolute; inset: 0; visibility: hidden; pointer-events: none; }
.sewn-was { position: absolute; inset: 0; z-index: 1; pointer-events: none; }
.sewn-was > .deal-face { position: absolute; left: 0; top: 0; transform: none !important; }
.seam { position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none; z-index: 2; }
.seam path { fill: none; stroke-linecap: round; stroke-dasharray: 1; }
.seam-under { stroke: #7a4a10; stroke-width: 4.4; }
.seam-thread { stroke: #f7bd3f; stroke-width: 2.9; }
.seam-shine { stroke: #fff2bd; stroke-width: 0.9; }
.seam-hole { fill: #4a2c10; }
.seam-steel { stroke: #f4fbff; stroke-width: 2.4; }
.seam-ring { fill: none; stroke: #ffe39a; stroke-width: 2; transform-box: fill-box; transform-origin: center; }
.sewn-gleam { position: absolute; inset: 0; z-index: 3; overflow: hidden; border-radius: ${u(14)}; pointer-events: none; mix-blend-mode: soft-light; }
.sewn-gleam > i { position: absolute; inset: -10% 0; background: linear-gradient(105deg, transparent 32%, #fff6d8 48%, #ffffff 52%, transparent 68%); translate: -130% 0; }
.snips { position: fixed; inset: 0; z-index: calc(var(--z-dialog, 60) + 3); pointer-events: none; }
.snips > i { position: absolute; opacity: 0; margin: -1.5px 0 0 -6px; }
.snips > .snip { width: 13px; height: 6px; border-top: 2.6px solid #f7bd3f; border-radius: 50% 40% 0 0; }
.snips > .glint { width: 7px; height: 7px; margin: -3.5px 0 0 -3.5px; border-radius: 50%; background: radial-gradient(#fffbe8 25%, rgba(${LAMP}, 0.9) 45%, transparent 72%); scale: 1.4; }
.seam-light { fill: rgba(${LAMP}, 0.75); filter: blur(5px); mix-blend-mode: screen; }

/* The deals offered on Hard, before the run */
.setting-out { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${u(34, 8)}; width: 100%; }
.setting-deals { align-self: stretch; flex: none; }
/* On the sea itself it stands where the title's own words stood, Pip and the harbour staying as they were (skin/harbour.ts). */
.shore.shore-new-run[data-sea]::before { background: linear-gradient(90deg, #040a1cf2, #071326c4 30%, transparent 58%), linear-gradient(0deg, #04061799, transparent 30%); }
.shore.shore-new-run[data-sea] .shore-page { left: max(26px, ${u(118)}); right: auto; width: ${u(560, 320)}; grid-template: "head" auto "main" auto "foot" auto / minmax(0, 1fr); align-content: center; row-gap: ${u(30, 8)}; }
.shore.shore-new-run[data-sea] .shore-page:has([data-deals]) { width: ${u(900, 520)}; row-gap: ${u(20, 6)}; }
.shore.shore-new-run[data-sea] .shore-head { text-align: left; padding: 0; }
.shore.shore-new-run[data-sea] .shore-head h2 { font-size: ${u(64, 28)}; }
.shore.shore-new-run[data-sea] .setting-out { gap: ${u(24, 8)}; justify-content: flex-start; }
.shore.shore-new-run[data-sea] .shore-foot { justify-content: flex-start; padding-bottom: 0; }
.run-said { height: 100%; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: ${u(16, 8)}; padding-bottom: ${u(30, 8)}; font-family: var(--font-display); font-size: ${u(30, 16)}; text-align: center; }

/* The story a run begins with (story.tsx): over the sea, its words on the dark of the water. The page it lies over waits: what is dealt on it is dealt when the story is told. */
.story { position: absolute; inset: 0; color: var(--paper); font-family: var(--font-body); font-weight: 500; }
.story-sky { overflow: hidden; }
/* The sea goes dark, and the first picture comes up out of that: one through the other, Pip stood in it twice (from film, 2026-12-24). */
.story-sky::before { content: ""; position: absolute; inset: 0; background: rgb(${NIGHT}); animation: page-dark 240ms ease-in both; }
.story-picture { position: absolute; inset: 0; animation: story-in 620ms ease-out both; }
.story-picture:first-child { animation-delay: 210ms; }
.story-picture > * { animation: story-nears 14s ease-out both; }
.story-picture > .story-told { position: absolute; inset: 0; animation: none; }
.story-told > canvas { display: block; width: 100%; height: 100%; }
.story-picture[data-next] { animation: none; opacity: 0; }
.story-picture[data-next] > * { animation: none; }
.story-shade, .story-row { animation: page-dark 420ms ease-in-out both; }
.story-shade { position: absolute; inset: 52% 0 0; background: linear-gradient(0deg, rgba(${NIGHT}, 0.96) 12%, rgba(${NIGHT}, 0.84) 54%, transparent); }
.story-foot { position: absolute; left: 0; right: 0; bottom: ${u(44, 10)}; display: flex; flex-direction: column; align-items: center; gap: ${u(34, 8)}; }
.story-words { display: flex; flex-direction: column; align-items: center; gap: ${u(8, 2)}; max-width: min(94%, ${u(1240, 640)}); text-align: center; animation: story-says 520ms ease-out 160ms both; }
.story-words p { margin: 0; font-size: ${u(27, 16)}; line-height: 1.4; text-wrap: balance; text-shadow: 0 1px 10px rgb(${NIGHT}); }
.story-row { width: min(92%, ${u(760, 520)}); display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; }
.story-row > :first-child { justify-self: start; }
.story-row > :last-child { justify-self: end; }
.story button { text-transform: lowercase; padding: 0 28px; min-height: 50px; font-size: 21px; }
.story button::first-letter { text-transform: uppercase; }
.story-row [data-control="rules"] { padding: 0 ${u(24, 20)} !important; display: inline-block !important; font-size: 21px !important; }
.story-row [data-control="rules"] > * { display: none !important; }
.story[data-still] * { animation: none !important; }
@keyframes story-in { from { opacity: 0; } }
@keyframes story-nears { from { scale: 1.05; } }
@keyframes story-says { from { opacity: 0; translate: 0 ${u(12)}; } }
body:has(.story) .shore:not([data-leaving]) { visibility: hidden; }
body:has(.story) .shore:not([data-leaving])::before, body:has(.story) .shore:not([data-leaving]) * { animation: none !important; }
/* A ring round what has the focus is for the keys: a hand on the mouse sees what it is over. */
:root:not([data-input="keys"]) :is(.shore, .harbour, .story) button:focus-visible { outline: none; box-shadow: none; }
:is(.shore, .harbour) button:hover:not(:focus-visible) { outline: none !important; }

${PANEL_CSS}
/* The deck: a sheet, wide enough to see a run's cards at once */
${SHEET} { width: min(1160px, 78%) !important; }
/* A pile of a fight takes no more of the page than its cards need. */
${[0, 1, 2, 3, 4].map((n) => `${SHEET}:not([data-region="drawer-deck"], [data-region="drawer-piles"]):has([data-kinds="${n}"]) { width: ${Math.max(460, n * 186 + 74)}px !important; }`).join("\n")}
${SHEET}[data-sheet] { padding: 6px 12px 0 !important; }
.deck { display: flex; flex-wrap: wrap; gap: 26px 18px; justify-content: center; align-content: flex-start; padding: 14px 4px 30px; }
.pile-name { margin: 6px 0 0; font-weight: 400; font-size: 26px; line-height: 1.1; text-align: center; color: var(--paper); }
.pile-name span { color: rgb(${LAMP}); }
.pile-says { margin: 6px 0 8px; text-align: center; font-size: 18px; color: rgba(${MOON}, 0.8); }
.deck-pile { position: relative; }
.deck-pile > .under { position: absolute; border-radius: 10px; background: var(--card); border: 1.5px solid var(--card-frame); inset: 0; }
.shore .deck-pile > .edge { position: absolute; top: 0; width: 4px; height: calc(100% - 24px); min-width: 0; min-height: 0; padding: 0; border: none; background: none; }
.deck-pile > .count { position: absolute; right: -9px; bottom: -11px; min-width: 38px; height: 30px; padding: 0 9px; border-radius: 15px; display: grid; place-items: center; background: #14284a; color: #fff4d6; border: 1.5px solid var(--card); font-family: var(--font-display); font-size: 18px; line-height: 1; z-index: 2; }

/* The Verger's lock on a card of the hand (locks.tsx). One that has sprung ends unseen, so that it is gone at once where nothing moves. */
/* Who takes this card as the turn ends (marked.tsx) */
.marked-card { position: absolute; z-index: 2; top: 0; translate: -50% -82%; display: grid; place-items: center; padding: 4px 9px; border-radius: 9px; color: rgb(${LAMP}); background: rgb(${NIGHT}); box-shadow: 0 0 0 2px rgb(${LAMP}), 0 3px 9px rgba(${NIGHT}, 0.8); pointer-events: none; animation: marked-comes 260ms cubic-bezier(0.3, 1.5, 0.5, 1); }
.ph .marked-card { translate: -50% -58%; padding: 2px 5px; border-radius: 6px; box-shadow: 0 0 0 1px rgb(${LAMP}); }
@keyframes marked-comes { from { opacity: 0; scale: 1.6; } }
.lock { position: absolute; left: 0; top: 0; bottom: 0; width: 100%; display: grid; grid-template-rows: 25% auto; justify-items: center; pointer-events: none; border-radius: 10px; background: rgba(46, 54, 80, 0.66); animation: lock-veil 260ms ease-out; }
.lock-body { grid-row: 2; overflow: visible; filter: drop-shadow(0 2px 3px rgba(${NIGHT}, 0.7)); animation: lock-shut 300ms cubic-bezier(0.3, 1.6, 0.5, 1); }
.lock text { font-family: var(--font-display); }
.lock[data-lock="sprung"] { background: transparent; animation: lock-clear 360ms ease-out; }
.lock[data-lock="sprung"] .lock-body { opacity: 0; animation: lock-fall 620ms ease-in; }
.lock[data-lock="sprung"] .lock-bow { transform-origin: 29px 24px; transform: rotate(38deg) translateY(-5px); animation: lock-bow 140ms cubic-bezier(0.3, 1.8, 0.5, 1); }
@keyframes lock-veil { from { background: transparent; } }
@keyframes lock-shut { from { opacity: 0; transform: translateY(-14px) scale(1.5); } }
@keyframes lock-clear { from { background: rgba(46, 54, 80, 0.66); } }
@keyframes lock-fall { 0% { opacity: 1; transform: none; } 14% { transform: translateY(-5px) scale(1.12); } 34% { opacity: 1; transform: none; } 100% { opacity: 0; transform: translateY(74px) rotate(24deg); } }
@keyframes sign-deed {
  28% { translate: 0 -10px; scale: 1.34; opacity: 1; filter: brightness(1.7); animation-timing-function: ease-in-out; }
  44% { translate: 0 -10px; scale: 1.34; opacity: 1; filter: brightness(1.7); animation-timing-function: cubic-bezier(0.6, 0, 0.9, 0.6); }
  78% { translate: 0 86px; scale: 0.62; opacity: 0.85; filter: brightness(2.2); }
  100% { translate: 0 100px; scale: 0.4; opacity: 0; }
}
@keyframes lock-bow { from { transform: none; } }

/* A page comes piece by piece: its line, what it offers one after another, then the ways on. \`--n\` is a thing's place in the row, \`--pace\` the speed asked for (0.5 is fast). */
.shore-head { animation: page-line calc(300ms * var(--pace, 1)) ease-out both; }
/* The line of the page before it goes first: two of them over each other are neither. */
.shore[data-follows] .shore-head { animation-delay: calc(130ms * var(--pace, 1)); }
.shore-new-run[data-follows] .shore-head { animation-delay: calc(160ms * var(--pace, 1)); }
.deal > *, .things > * { animation: page-dealt calc(420ms * var(--pace, 1)) cubic-bezier(0.2, 0.9, 0.3, 1) calc((90ms + 85ms * min(var(--n, 0), 9)) * var(--pace, 1)) both, page-dark calc(340ms * var(--pace, 1)) linear calc((90ms + 85ms * min(var(--n, 0), 9)) * var(--pace, 1)) both; }
/* The dark it lies on comes as well, but where the last page lay on the same. */
.shore[data-sea]:not([data-shaded])::before, .shore[data-sea]:not([data-veiled]) > .shore-quiet { animation: page-dark calc(300ms * var(--pace, 1)) ease-in-out both; }
.held-relic[data-comes] { opacity: 0; }
/* What was not pressed goes dim by itself, not in one frame. */
:where(.shore, .harbour, .road-page) button { transition: opacity 140ms; }
/* The page is left at the press that sets a run out, whatever has still to be asked for. */
.shore[data-going] > .shore-page, [data-region="ending"][data-going] > .road-page { opacity: 0; pointer-events: none; transition: opacity 260ms ease-out; }
.shore[data-going][data-sea]::before { opacity: 0; transition: opacity 260ms ease-out; }
.shore-foot, .shore-side { animation: page-line calc(300ms * var(--pace, 1)) ease-out calc(220ms * var(--pace, 1)) both; }
/* The boards a run is set out from come up out of the water, one after another. */
.shore-new-run .shore-foot > * { animation: page-rises calc(380ms * var(--pace, 1)) cubic-bezier(0.2, 0.8, 0.3, 1) calc(200ms * var(--pace, 1)) both; }
.setting-deals { animation: page-line calc(300ms * var(--pace, 1)) ease-out calc(280ms * var(--pace, 1)) backwards; }
.shore-new-run .shore-foot { animation: none; }
.shore-new-run .shore-foot > * { animation-delay: calc(300ms * var(--pace, 1)); }
.paid-row { animation: page-paid calc(420ms * var(--pace, 1)) cubic-bezier(0.2, 0.9, 0.3, 1) calc((160ms + 120ms * var(--n, 0)) * var(--pace, 1)) both; }
/* Come to by Undo, a page stands as it was left (turning.ts): nothing of it comes in again. */
.shore[data-stands]::before, .shore[data-stands] :is(.shore-quiet, .shore-head, .shore-foot, .shore-side, .deal > *, .things > *, .setting-deals, .paid-row) { animation: none !important; }
@keyframes page-line { from { opacity: 0; translate: 0 ${u(-12)}; } }
@keyframes page-dark { from { opacity: 0; } }
@keyframes page-rises { from { opacity: 0; translate: 0 ${u(64)}; } }
@keyframes page-dealt { from { translate: 0 ${u(120)}; } }
@keyframes page-paid { from { opacity: 0; translate: ${u(60)} 0; } }

/* A card on its way to its pile is lit as by Pip's lantern. */
.played .card { box-shadow: 0 0 34px 4px rgba(${LAMP}, 0.8); }
.played[data-burns] { animation: played-burns var(--burns, 0.62s) ease-in both; -webkit-mask: linear-gradient(to top, transparent 0 40%, #000 60%) 0 0 / 100% 260%; mask: linear-gradient(to top, transparent 0 40%, #000 60%) 0 0 / 100% 260%; }
/* A light on its way from a played card to one it helps, and that card's number as it comes in (rises.tsx). */
.rise-light, .rise-glow { position: absolute; border-radius: 50%; }
.rise-light { width: 46px; height: 46px; margin: -23px; background: radial-gradient(circle, #fffbea 0 16%, rgba(${LAMP}, 0.95) 32%, rgba(${LAMP}, 0) 70%); }
.rise-glow { width: 88px; height: 88px; margin: -44px; background: radial-gradient(circle, #fffdf3 0 22%, rgba(${LAMP}, 0.8) 42%, rgba(${LAMP}, 0) 70%); }
.rise-hop { position: absolute; display: flex; width: 0; height: 0; align-items: center; justify-content: center; line-height: 1; color: #2b1a08; }
.shore[data-leaving]::before { display: none; }
[data-leaving], [data-leaving] * { animation: none !important; transition: none !important; }
/* The last foe down, the hand is put away and what the turn was played with goes out: nothing here is to be pressed now. */
[data-region="fight"] > :is([data-hand], [data-region="band"], .glade, [data-region="hand-full"], [data-region="lost-to-dark"]) { transition: translate 420ms cubic-bezier(0.5, 0, 0.8, 0.3), opacity 420ms ease-in; }
@starting-style { [data-region="lost-to-dark"] { opacity: 0; } }
[data-region="fight"][data-won] > :is([data-hand], [data-region="band"], [data-region="hand-full"], [data-region="lost-to-dark"]) { translate: 0 340px; opacity: 0; }
[data-region="fight"][data-won] > .glade { opacity: 0; }
[data-region="fight"][data-won] :is([data-plate-of="hero"], .lights) { opacity: 0; transition: opacity 300ms ease-in 160ms; }
/* A keeper comes over dark water: the hand, the plates and all that is not the sea wait until it stands there. */
[data-region="fight"][data-comes] > :not([data-region="run-bar"]) { opacity: 0 !important; }
[data-region="fight"][data-comes] > :not([data-region="run-bar"]), [data-region="fight"][data-comes] > :not([data-region="run-bar"]) * { visibility: hidden !important; }
/* Its plate comes, and its name over that, once it stands. */
[data-region="fight"] > [data-coming] { opacity: 0; }
[data-region="fight"] > :is([data-foe], [data-column]):not([data-coming]) { transition: opacity 240ms ease-out; }
[data-keeper-name] { position: absolute; left: 0; top: 0; white-space: nowrap; font-size: 21px; line-height: 1; color: #fff6dc; -webkit-text-stroke: 4px rgb(${NIGHT}); paint-order: stroke fill; pointer-events: none; z-index: var(--z-live); translate: -50% -100%; transition: opacity 260ms ease-out; }
[data-form="phone"] [data-keeper-name] { font-size: 14px; -webkit-text-stroke-width: 3px; }
[data-keeper-name][data-unseen] { opacity: 0; }
/* What is stamped on a plate as it changes (its Flame, each turn) goes over the name there and not across it. */
[data-region="app"]:has([data-keeper-name]) [data-fx="stamp"] { margin-top: -24px; }
${SWELL_CSS}
/* What the end of a turn would do is said once the turn is yours. */
[data-control="end-turn"] :is(small, [data-region="turn-cost"]) { transition: opacity 180ms ease-out; }
[data-waits] [data-control="end-turn"] :is(small, [data-region="turn-cost"]) { opacity: 0; transition-duration: 90ms; }
[data-waits] [data-control="end-turn"] { opacity: 0.55; }

.shore[data-still] *, .shore[data-still] *::before, .shore[data-still] *::after { animation: none !important; }
.shore[data-still] .shore-star, .shore[data-still] .shore-glitter { opacity: 0.5; }
`;

let installed = false;

/** Adds the pages' styles to the document once. Nothing in Node, where tests render to markup. */
export function installPageCss(doc: Document | undefined = globalThis.document): void {
  if (installed || doc === undefined) return;
  installed = true;
  const el = doc.createElement("style");
  el.id = "mothlight-pages";
  el.textContent = grows(PAGE_CSS + FLOAT_CSS);
  doc.head.appendChild(el);
}
