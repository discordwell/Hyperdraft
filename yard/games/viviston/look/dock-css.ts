// How a dock looks in the new look. Light words on the dark, no frame and no panel.
import { HANGS } from './station.tsx';

const at = (part: number): string => `${part * 100}%`;
export const LOOK_DOCK_CSS = `
.lk-unseen { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.hf:has(.lk-dock) { --good: #a9e3d3; --bad: #ff9c8a; } .hf:has(.lk-dock) .hf-tendon { display: none; }
.lk-dock { position: absolute; left: 0; right: 0; top: 0; display: flex; flex-direction: column; --who: 27px; }
.lk-row { position: relative; display: flex; align-items: flex-start; gap: var(--gap); padding: 6px 0 0 var(--first); }
.lk-place { position: relative; flex: none; } .lk-place > .hf-choice { display: block; } .lk-place > .hf-choice:is(:hover, :focus-within) { z-index: 2; }
/* The spine lies behind every collar, from the edge of the page to the last of them. */
.lk-spine { position: absolute; left: 0; width: var(--end); top: calc(6px + var(--who)); height: 15px; background: linear-gradient(180deg, #f4e9e2 0 3px, #cdbfc3 3px 9.5px, #8a7484 9.5px 100%); } .lk-spine > i { position: absolute; inset: 100% 7px auto 0; height: 5px; background: #3a2539; } .lk-spine::after { content: ""; position: absolute; right: -5px; top: -5px; width: 13px; height: 25px; border-radius: 2px; background: linear-gradient(180deg, #f4e9e2 0 4px, #cdbfc3 4px 16px, #8a7484 16px 100%); }
.hf .lk-offer { position: relative; display: flex; flex-direction: column; align-items: center; width: 100%; text-align: center; color: #fbefe3; font-family: var(--font-body); font-weight: 400; font-size: var(--letters); line-height: 1.24; }
.lk-who { height: var(--who); line-height: 24px; font-size: 17px; white-space: nowrap; color: #d9bcb8; }
.lk-collar { position: relative; flex: none; display: block; width: var(--round); height: var(--round); margin-top: 5px; }
.lk-ring { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; } .lk-hollow { fill: #0d0310; }
.lk-thing { position: absolute; inset: ${at(HANGS.top)} ${at(HANGS.side)} ${at(HANGS.foot)}; display: block; transition: transform .18s cubic-bezier(.2, .8, .3, 1.2), filter .2s; } .lk-thing > * { position: absolute; }
.lk-cut { inset: 0; } .lk-cut > .hf-organ { width: 100%; height: 100%; } .lk-cut[data-ground="true"] > .hf-organ > img { filter: url(#lk-knife); -webkit-mask: radial-gradient(closest-side, #000 74%, transparent); mask: radial-gradient(closest-side, #000 74%, transparent); }
.lk-thing > .hf-grip-of { left: -13%; top: -4%; color: #fff6ea; } .lk-thing > .hf-grip-of b { text-shadow: 0 0 3px #0d0310, 0 0 5px #0d0310, 0 0 9px #0d0310, 0 0 2px #0d0310; } .lk-thing > .hf-grip-of > span { filter: drop-shadow(0 0 2px #0d0310); }
.lk-face { inset: 0; margin: auto; height: 100%; aspect-ratio: 1; border-radius: 50%; overflow: hidden; } .lk-face > img { position: absolute; max-width: none; } .lk-face > .lk-own { width: 100%; height: 100%; object-fit: cover; object-position: 50% 22%; }
.lk-blood { inset: 0; margin: auto; height: 94%; }
.lk-hands { inset: 0; } .lk-hands > img { position: absolute; inset: 0; margin: auto; width: 100%; } .lk-hands[data-of="grows"] > .lk-now { width: 74%; rotate: -52deg; } .lk-hands[data-of="grows"] > .lk-then { width: 122%; left: -11%; rotate: -52deg; opacity: .3; } .lk-hands[data-of="goes"] > img { width: 100%; rotate: 38deg; -webkit-mask: linear-gradient(90deg, transparent 4%, #000 62%); mask: linear-gradient(90deg, transparent 4%, #000 62%); }
/* Its price lies in the open foot of the collar, and all of the names stand on one line. */
.lk-cost { position: relative; flex: none; display: flex; align-items: center; height: 26px; margin: -24px 0 6px; } .lk-price { display: flex; gap: 4px; } .lk-price > img { display: block; width: 54px; } .lk-price > i { width: 50px; height: 22px; box-sizing: border-box; border: 1.8px dashed #ff9c8a; opacity: .85; }
.lk-name { display: block; } .lk-name > b { display: block; font-family: var(--font-display); font-size: var(--name); line-height: 1.1; white-space: nowrap; } .lk-name > i { display: block; font-family: var(--font-display); line-height: 1.15; } .lk-says { display: block; margin-top: 2px; text-wrap: pretty; } .hf .lk-offer .lk-says :is(em, strong, [data-changed]) { color: var(--good); font-weight: 700; } .hf .lk-offer .lk-asks { display: block; color: var(--bad); } .hf .lk-offer [data-word] { color: inherit; text-decoration-color: #a78a92; }
.hf .lk-offer small { display: block; font-size: 1em; line-height: 1.2; color: var(--good); } .hf .lk-offer .lk-why { color: var(--bad); } .hf .lk-offer .lk-why[data-why="done"] { margin-top: 24px; color: #b99ca2; }
/* What she can have is lit, and what she cannot pay stands back in the dark: its words are still read. */
.lk-offer:disabled .lk-thing { filter: brightness(.42) saturate(.8); } .lk-offer:disabled .lk-ring { filter: brightness(.55); } .lk-offer:disabled :is(.lk-name, .lk-says) { opacity: .7; }
.lk-offer:is(:hover, :focus-visible):not(:disabled) .lk-thing { transform: translateY(5px) scale(1.13); filter: brightness(1.1); } .lk-offer:is(:hover, :focus-visible):not(:disabled) .lk-ring { filter: brightness(1.1); } .lk-offer:active:not(:disabled) .lk-thing { transform: scale(1.02); transition-duration: .05s; }
.hf .lk-offer:active:not(:disabled) { scale: none; }
/* What a part can grow into is read at the foot of the page, light on the dark: no paper. */
[data-look="new"] .hf-further { color: #fbefe3; text-shadow: 0 0 3px #0d0310, 0 0 8px #0d0310, 0 0 14px #0d0310; --good: #a9e3d3; } [data-look="new"] .hf-further > .hf-hide { display: none; } [data-look="new"] .hf-further .hf-words > b > small { color: #d9bcb8; } [data-look="new"] .hf-further em { color: var(--good); } [data-look="new"] .hf-further .hf-grip-of { color: #fbefe3; } [data-look="new"] .hf-further .hf-grip-of[data-changed="true"] { color: var(--good); } [data-look="new"] .hf-further [data-word] { color: inherit; text-decoration-color: #a78a92; }
/* Her arms, and what they carry, over the station. */
.lk-crew { position: absolute; z-index: 3; left: 0; top: calc(-1 * var(--rest)); transform-origin: 0 0; overflow: hidden; pointer-events: none; } .lk-things, .lk-things > .lk-thing { position: absolute; } .lk-things { inset: 0; isolation: isolate; } .lk-things > .lk-thing { inset: auto; transition: none; } .lk-things .hf-grip-of { display: none; } .lk-things > img { z-index: 1; }
.lk-glow { position: absolute; border-radius: 50%; background: radial-gradient(closest-side, rgba(255, 214, 150, .75), rgba(255, 190, 130, .28) 55%, transparent); } .lk-glow[data-of="blood"] { background: radial-gradient(closest-side, rgba(255, 70, 90, .85), rgba(200, 20, 50, .35) 55%, transparent); }

/* On a phone each lies flat: the thing at the left, its name and price beside it, its words under both. */
.hf[data-form="phone"] .lk-row { padding: 1px 0 7px var(--first); } .hf[data-form="phone"] .lk-offer { display: grid; grid-template: "ring who" 15px "ring name" auto "ring cost" auto "ring ." 1fr "says says" auto / var(--round) 1fr; column-gap: 9px; justify-items: start; text-align: left; line-height: 1.17; align-content: start; }
.hf[data-form="phone"] .lk-who { grid-area: who; height: 15px; line-height: 15px; font-size: 11px; overflow: hidden; max-width: 100%; text-overflow: ellipsis; } .hf[data-form="phone"] .lk-collar { grid-area: ring; margin: 3px 0 0; } .hf[data-form="phone"] .lk-name { grid-area: name; padding-top: 6px; } .hf[data-form="phone"] .lk-name > b { white-space: normal; line-height: 1; } .hf[data-form="phone"] .lk-name > i { font-size: 11px; } .hf[data-form="phone"] .lk-says { grid-area: says; margin-top: 5px; }
.hf[data-form="phone"] .lk-cost { grid-area: cost; height: 12px; margin: 2px 0 0; } .hf[data-form="phone"] .lk-price { gap: 2px; } .hf[data-form="phone"] .lk-price > img { width: 27px; } .hf[data-form="phone"] .lk-price > i { width: 25px; height: 11px; border-width: 1px; } .hf[data-form="phone"] .lk-offer .lk-why[data-why="done"] { grid-area: name; margin-top: 8px; }
.hf[data-form="phone"] .lk-spine { top: 16px; height: 6px; background: linear-gradient(180deg, #f4e9e2 0 1.5px, #cdbfc3 1.5px 4px, #8a7484 4px 100%); } .hf[data-form="phone"] .lk-spine > i { height: 2px; } .hf[data-form="phone"] .lk-spine::after { right: -2px; top: -2px; width: 5px; height: 10px; }
.hf[data-form="phone"]:has(.lk-dock) .hf-foot { left: auto; right: 14px; bottom: 12px; }
`;
