// What a dock looks like: the station behind her, the collars round her, and the ports with a craft in each. All of it
// stands still but for the containers on the deck, the craft that is pointed at and the one that goes.

/** The place of a picture round the slip it was made for, in parts of the slip: so much wider and higher, and so far out to the left and up. */
const round = (w: number, h: number): string => `width: ${w}%; height: ${h}%; left: ${(100 - w) / 2}%; top: ${(100 - h) / 2}%`;

export const DOCK_CSS = `
[data-place="port"] .hf-fog { display: none; }
.hf-station { position: absolute; inset: 0; z-index: 1; animation: hf-in-water .8s; } .hf-station img { position: absolute; max-width: none; }
.hf-station::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 25%, rgb(8 13 18 / .66) 40%, rgb(5 9 13 / .9)); }
.hf-berth { position: absolute; left: 0; right: 0; top: 0; overflow: hidden; }
.hf-passes { position: absolute; left: 0; background: 0 100% / contain no-repeat; animation: hf-passes linear infinite; } @keyframes hf-passes { from { transform: translateX(-8vw); } to { transform: translateX(104vw); } }
.hf-station[data-still="true"] .hf-passes { animation: none; transform: translateX(var(--at)); }
.hf-collars { position: absolute; inset: 0; pointer-events: none; } .hf-collars > * { position: absolute; max-width: none; }
/* What is asked stands over their arms. */ .hf:not([data-page="port"]) .hf-collars::after { content: ""; position: absolute; left: 50%; top: 0; width: min(100%, 860px); height: 172px; transform: translateX(-50%); background: radial-gradient(50% 62% at 50% 50%, #070b0dd9 30%, transparent); } .hf[data-form="phone"]:not([data-page="port"]) .hf-collars::after { height: 92px; }
 .hf-laid { mask-image: linear-gradient(210deg, transparent 8%, #000 34%); filter: brightness(.86) saturate(1.15); }
.hf-corner-head { position: absolute; left: 48px; top: 12px; font-size: 40px; text-shadow: 0 1px 3px #0b1217, 0 2px 16px #0b1217; }

.hf-port { left: 0; right: 0; display: flex; flex-wrap: wrap; justify-content: center; } .hf-port > .hf-choice { width: var(--slip-w); height: var(--slip-h); } .hf-port > .hf-choice:is(:hover, :focus-within) { z-index: 2; } .hf-port > .hf-choice:has([data-gone="true"]) { z-index: 3; }
.hf .hf-slip { position: relative; width: 100%; height: 100%; display: block; padding: 0; text-align: left; color: var(--game-ink); background: none; border: 0; box-shadow: none; font-family: var(--font-body); font-weight: 400; font-size: max(var(--least), 15px); opacity: 1; } .hf .hf-slip:is(:hover, :active) { transform: none; scale: 1; translate: none; filter: none; }
.hf-slip img { position: absolute; max-width: none; pointer-events: none; } .hf-port-hole, .hf-port-edge { ${round(118.5, 119)}; } .hf-port-edge { opacity: 0; transition: opacity .18s; }
.hf-craft { position: absolute; inset: 0; transition: transform .18s ease-out; } .hf-hull { ${round(135.2, 132.6)}; }
.hf-slip:is(:hover, :focus-visible):not(:disabled) .hf-craft { transform: translateY(-4px) scale(1.03); } .hf-slip:active:not(:disabled) .hf-craft { transform: scale(.985); transition-duration: .05s; }
.hf-slip:is(:hover, :focus-visible):not(:disabled) .hf-port-edge { opacity: 1; }
.hf-slip:disabled .hf-craft[data-gone="false"] .hf-hull { filter: saturate(.3) brightness(.8); } .hf-slip:disabled .hf-craft[data-gone="false"] .hf-goods { filter: saturate(.3) brightness(.74); }
.hf-slip-head { position: absolute; left: 4.6%; right: 4.6%; top: 0; height: var(--head); display: flex; align-items: center; justify-content: space-between; gap: 10px; } .hf-slip-head b { display: block; font-family: var(--font-display); font-size: calc(var(--head) * .35); line-height: 1; white-space: nowrap; } .hf-slip-head small { display: block; color: #4b4740; font-size: max(var(--least), calc(var(--head) * .27)); line-height: 1.1; white-space: nowrap; } .hf-slip-head small[data-why] { opacity: 1; font-weight: 700; color: #5c0606; }
.hf-goods { position: absolute; left: 0; right: 0; top: var(--bay); height: 0; display: flex; align-items: center; justify-content: center; }
.hf-price { flex: none; } .hf-price > span { display: flex; gap: 5px; } .hf-price[data-poor="true"] { color: var(--game-hurt); } .hf-price[data-poor="true"] > span { opacity: .45; }
.hf-paid { position: absolute; inset: 0; display: grid; place-content: center; justify-items: center; gap: 4px; color: #c9d2d3; } .hf-paid b { font-family: var(--font-display); font-size: 19px; } .hf-paid small { color: #93a1a4; font-size: max(var(--least), 15px); }
/* She has what was in it; the craft backs out of the port and goes past us, to its own side. */
.hf-craft[data-gone="true"] { animation: hf-undocks calc(1.25s * var(--pace, 1)) calc(.12s * var(--pace, 1)) both; } .hf-craft[data-gone="true"] .hf-goods { visibility: hidden; } .hf-craft[data-lies="left"] { --out: -1; }
@keyframes hf-undocks { 0% { transform: none; animation-timing-function: cubic-bezier(.3, 0, .5, 1); } 32% { transform: translate(calc(var(--out, 1) * 6px), 10px) scale(1.09); animation-timing-function: cubic-bezier(.6, 0, .9, .6); } 99% { transform: translate(calc(var(--out, 1) * 100vw), 34vh) scale(1.5); visibility: visible; } to { transform: translate(calc(var(--out, 1) * 100vw), 34vh) scale(1.5); visibility: hidden; } }
@media (prefers-reduced-motion: reduce) { .hf-station .hf-passes { animation: none; transform: translateX(var(--at)); } .hf .hf-craft[data-gone="true"] { display: none; } }

.hf[data-form="phone"] .hf-corner-head { left: 14px; top: 4px; font-size: 20px; } .hf[data-form="phone"] .hf-slip { font-size: 11px; } .hf[data-form="phone"] :is(.hf-port-hole, .hf-port-edge) { ${round(116, 118)}; } .hf[data-form="phone"] .hf-hull { ${round(112.2, 117.1)}; }
.hf[data-form="phone"] .hf-slip-head { gap: 5px; } .hf[data-form="phone"] .hf-slip-head > span:first-child { line-height: 1; } .hf[data-form="phone"] :is(.hf-slip-head, .hf-paid) b { font-size: 12px; line-height: .98; } .hf[data-form="phone"] :is(.hf-slip-head, .hf-paid) small { font-size: 10px; line-height: 1; white-space: nowrap; } .hf[data-form="phone"] .hf-slip-head { top: -2px; } .hf[data-form="phone"] .hf-price > span { gap: 2px; }
`;
