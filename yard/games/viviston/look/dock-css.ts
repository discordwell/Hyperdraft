// How a dock looks in the new look. Light words on the dark, no frame and no panel.
export const LOOK_DOCK_CSS = `
.lk-unseen { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.hf[data-made="dock"] { --good: #a9e3d3; --bad: #ff9c8a; } .hf[data-made="dock"] .hf-tendon { display: none; }
.lk-dock { position: absolute; left: 0; right: 0; top: 0; display: flex; flex-direction: column; --bar-high: 17px; }
.lk-row { position: relative; display: flex; align-items: flex-start; padding: 6px 0 0; }
.lk-place { position: relative; flex: none; } .lk-place > .hf-choice { display: block; } .lk-place > .hf-choice:is(:hover, :focus-within) { z-index: 2; }
/* The station lies under all of its hands, from the edge of the page to behind the last of them. */
.lk-spine { position: absolute; z-index: 1; left: 0; width: var(--end); top: calc(6px + var(--row)); height: var(--bar-high); background: linear-gradient(180deg, #f4e9e2 0 20%, #cdbfc3 20% 64%, #8a7484 64% 100%); } .lk-spine > i { position: absolute; inset: 100% 7px auto 0; height: 5px; background: #3a2539; } .lk-spine::after { content: ""; position: absolute; right: -5px; top: -5px; bottom: -5px; width: 13px; border-radius: 2px; background: linear-gradient(180deg, #f4e9e2 0 16%, #cdbfc3 16% 64%, #8a7484 64% 100%); }
.hf .lk-offer { position: relative; display: block; width: 100%; text-align: center; color: #fbefe3; font-family: var(--font-body); font-weight: 400; font-size: var(--letters); line-height: 1.22; }
.lk-hand { position: relative; display: block; height: var(--row); }
.lk-collar { position: absolute; left: var(--wrist); bottom: -5px; width: calc(var(--high) * .38); translate: -50% 0; overflow: visible; }
.lk-held { position: absolute; left: var(--wrist); bottom: 0; width: 0; height: 0; transition: transform .18s cubic-bezier(.2, .8, .3, 1.2), filter .2s; } .lk-held img, .lk-held > .lk-thing, .lk-held svg { position: absolute; max-width: none; } .lk-thing > :is(img, svg) { left: 0; top: 0; width: 100%; height: 100%; } .lk-held [data-ghost="true"] { opacity: .28; } :is(.lk-thing, .lk-things) > [data-round="true"] { -webkit-mask: radial-gradient(closest-side, #000 74%, transparent); mask: radial-gradient(closest-side, #000 74%, transparent); filter: url(#lk-knife); }
/* Whoever is painted (somebody.tsx): what goes over an edge ends at that edge, and shoulders that are broader than the painting go out into the dark. */
.lk-hand[data-stands] { clip-path: inset(-999px -999px 0); }
/* A picture stands there as it is; what of it would be behind the bar above is not seen (asked for so, 2026-12-23). */
.lk-thing > img[data-place] { clip-path: inset(var(--cut) 0 0); }
.lk-bust { position: absolute; inset: 0; overflow: hidden; } .lk-place { z-index: 2; } .lk-place[data-behind="true"] { z-index: 0; }
.lk-place[data-end="first"] :is(.lk-name, .lk-says) { margin-left: 16px; } .lk-place[data-end="last"] :is(.lk-name, .lk-says) { margin-right: 16px; }
.lk-empty { display: none; } .lk-held[data-bare="true"] > .lk-empty { display: block; }
.lk-hand > .hf-grip-of { position: absolute; left: var(--number); top: calc(var(--row) - var(--tips)); color: #fff6ea; } .lk-hand > .hf-grip-of b { text-shadow: 0 0 3px #0d0310, 0 0 5px #0d0310, 0 0 9px #0d0310, 0 0 2px #0d0310; } .lk-hand > .hf-grip-of > span { filter: drop-shadow(0 0 2px #0d0310); }
/* A hand comes up out of its collar when it is painted, one a little after the other, and all that is said of it comes with it (asked for so, 2026-12-23). */
.lk-yet { pointer-events: none; } .lk-yet .lk-held { visibility: hidden; } .lk-place:nth-of-type(3n) { --after: .07s; } .lk-place:nth-of-type(3n + 1) { --after: .14s; }
.lk-offer:not(.lk-yet) > .lk-hand > .lk-held { animation: lk-up .42s cubic-bezier(.2, .8, .3, 1.12) var(--after, 0s) backwards; } .lk-offer > :is(.lk-name, .lk-says, .lk-cost), .lk-hand > .hf-grip-of { animation: lk-said .26s ease-out calc(var(--after, 0s) + .14s) backwards; }
@keyframes lk-up { from { transform: translateY(var(--high)); clip-path: inset(-1500px -1500px var(--high) -1500px); } to { transform: none; clip-path: inset(-1500px -1500px -60px -1500px); } } @keyframes lk-said { from { opacity: 0; } }
@media (prefers-reduced-motion: reduce) { .lk-offer > :is(.lk-hand > .lk-held, .lk-name, .lk-says, .lk-cost), .lk-hand > :is(.lk-held, .hf-grip-of) { animation: none !important; } }
/* What it costs stands on the station beside that hand. */
.lk-cost { position: absolute; left: var(--cost); top: 0; height: calc(var(--row) - 1px); display: flex; flex-direction: column-reverse; gap: 1px; } .lk-cost > img { display: block; width: 58px; } .lk-cost > img[data-away="true"] { opacity: .2; } .lk-cost > i { width: 54px; height: 23px; margin: 1px 2px; box-sizing: border-box; border: 2.2px dashed #ffab9b; } .hf .lk-offer .lk-cost > small { font-size: 20px; line-height: 26px; padding-left: 4px; }
.lk-name { display: block; margin-top: calc(var(--bar-high) + 10px); } .lk-name > b { display: block; font-family: var(--font-display); font-size: var(--name); line-height: 1.1; text-wrap: balance; } .lk-name > i { display: block; font-family: var(--font-display); line-height: 1.12; } .lk-says { display: block; margin-top: 2px; text-wrap: pretty; } .hf .lk-offer .lk-says :is(em, strong, [data-changed]) { color: var(--good); font-weight: 700; } .hf .lk-offer .lk-asks { display: block; color: var(--bad); } .hf .lk-offer [data-word] { color: inherit; text-decoration-color: #a78a92; }
.hf .lk-offer small { display: block; font-size: 1em; line-height: 1.2; color: var(--good); } .hf .lk-offer small.hf-remind { display: inline; color: inherit; opacity: .8; } .hf .lk-offer .lk-why { color: var(--bad); } .hf .lk-offer .lk-why[data-why="done"] { margin-top: calc(var(--bar-high) + 10px); color: #b99ca2; }
/* What a service is called and does comes when one points at it, in the place that is kept for it (asked for so, 2026-12-23). */
.lk-offer > :is(.lk-name, .lk-says) { transition: opacity .12s; } .hf-choice:not(:hover, :has(:focus-visible)) .lk-serves:not(.lk-said) > :is(.lk-name, .lk-says) { opacity: 0; } .lk-offer.lk-serves .hf-grip-of { color: var(--good); }
/* What she can have is lit, and what she cannot pay stands back in the dark: its words are still read. */
.lk-offer:disabled .lk-held { filter: brightness(.5) saturate(.85); } .lk-offer:disabled .lk-collar { filter: brightness(.62); } .lk-offer:disabled :is(.lk-name, .lk-says) { opacity: .7; } .lk-offer:disabled .hf-grip-of { opacity: .6; }
/* Pointed at, it comes forward to be read, and what is missing of its price is still only an outline (asked for so, 2026-12-24). */
:is(.hf-choice:is(:hover, :has(:focus-visible)) > .lk-offer, .hf-choice > .lk-said):disabled :is(.lk-name, .lk-says, .hf-grip-of) { opacity: 1; } :is(.hf-choice:is(:hover, :has(:focus-visible)) > .lk-offer, .hf-choice > .lk-said):disabled .lk-held { filter: brightness(.8) saturate(.92); }
.lk-offer:is(:hover, :focus-visible):not(:disabled) .lk-held { transform: translateY(-5px) scale(1.06); filter: brightness(1.08); } .lk-offer:active:not(:disabled) .lk-held { transform: scale(1.01); transition-duration: .05s; }
.hf .lk-offer:active:not(:disabled) { scale: none; }
/* What a part can grow into is read at the foot of the page, light on the dark: no paper. */
[data-look="new"] .hf-further { color: #fbefe3; text-shadow: 0 0 3px #0d0310, 0 0 8px #0d0310, 0 0 14px #0d0310; --good: #a9e3d3; } [data-look="new"] .hf-further > .hf-hide { display: none; } [data-look="new"] .hf-further .hf-words > b > small { color: #d9bcb8; } [data-look="new"] .hf-further em { color: var(--good); } [data-look="new"] .hf-further .hf-grip-of { color: #fbefe3; } [data-look="new"] .hf-further .hf-grip-of[data-changed="true"] { color: var(--good); } [data-look="new"] .hf-further [data-word] { color: inherit; text-decoration-color: #a78a92; }
/* A container of hers can be pulled up. */
[data-pulls="can"] .hf { cursor: grab; } [data-pulls="has"] :is(.hf, .hf *) { cursor: grabbing !important; user-select: none; } .hf[data-made="dock"] { touch-action: none; }
/* Her arms, and what they carry, over the station. */
.lk-crew { position: absolute; z-index: 3; left: 0; top: calc(-1 * var(--rest)); transform-origin: 0 0; overflow: hidden; pointer-events: none; } .lk-things { position: absolute; inset: 0; isolation: isolate; } .lk-things > .lk-thing { position: absolute; -webkit-mask: var(--round, none); mask: var(--round, none); mask-composite: intersect; }
.lk-bay { position: absolute; overflow: hidden; } .lk-bay > .lk-held { left: 0; top: 0; bottom: auto; transform-origin: 0 0; transition: none; }
.lk-things > .lk-thing > :is(img, svg) { position: absolute; max-width: none; }
.lk-glow { position: absolute; border-radius: 50%; background: radial-gradient(closest-side, rgba(255, 214, 150, .75), rgba(255, 190, 130, .28) 55%, transparent); } .lk-glow[data-of="blood"] { background: radial-gradient(closest-side, rgba(255, 70, 90, .85), rgba(200, 20, 50, .35) 55%, transparent); }

/* On a phone the words of each stand beside its hand. */
.hf[data-form="phone"] .lk-dock { --bar-high: 6px; } .hf[data-form="phone"] .lk-row { padding: 1px 0 10px; } .hf[data-form="phone"] .lk-spine { top: calc(1px + var(--row)); } .hf[data-form="phone"] .lk-spine > i { height: 2px; } .hf[data-form="phone"] .lk-spine::after { right: -2px; top: -2px; bottom: -2px; width: 5px; }
.hf[data-form="phone"] .lk-offer { display: grid; grid-template: "hand name" auto "hand cost" auto "hand says" 1fr / var(--hand, 64px) 1fr; column-gap: 6px; justify-items: start; text-align: left; line-height: 1.14; }
.hf[data-form="phone"] .lk-hand { grid-area: hand; width: var(--hand, 64px); } .hf[data-form="phone"] .lk-name { grid-area: name; margin: 1px 0 0; } .hf[data-form="phone"] .lk-name > b { white-space: normal; line-height: 1; } .hf[data-form="phone"] .lk-name > i { font-size: 11px; } .hf[data-form="phone"] .lk-says { grid-area: says; margin: 2px 0 0; }
.hf[data-form="phone"] .lk-cost { grid-area: cost; position: static; height: 13px; flex-direction: row; gap: 2px; margin-top: 4px; } .hf[data-form="phone"] .lk-cost > img { width: 27px; } .hf[data-form="phone"] .lk-cost > i { width: 25px; height: 12px; margin: 0; border-width: 1.5px; } .hf[data-form="phone"] .lk-offer .lk-cost > small { font-size: 12px; line-height: 13px; padding: 0; } .hf[data-form="phone"] .lk-offer .lk-why[data-why="done"] { grid-area: name; margin-top: 3px; } .hf[data-form="phone"] [data-lined="true"] .lk-cost { grid-area: name; align-self: end; justify-self: end; margin: 0; }
.hf[data-form="phone"][data-made="dock"] .hf-foot { left: auto; right: 14px; bottom: 12px; }
`;
