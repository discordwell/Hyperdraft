// The board's own style: its layers over her, and the small card beside what is pointed at.

export const CSS = `
#hff { position: fixed; inset: 0; pointer-events: none; }
#hff canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
/* The battle over the city is won: only its end is seen (freed.ts). The flagship, whole, and the ships are drawn there from then on. */
body[data-freed] .hff-touch { pointer-events: none; } body[data-freed] :is(.hff-top, .hff-rings, .hff-held, .hfs, .hfd, .hff-tell, .hff-note) { opacity: 0; transition: opacity .25s; pointer-events: none; } /* Of the bar only its signs stay, the sound among them: what it counts is over, and it said 25 lights over forty lamps. */ body[data-freed] .hf-bar { opacity: 0; transition: opacity .3s; pointer-events: none; } body[data-freed="lit"] .hff-back, body[data-freed] .hff-look[data-fleet] { visibility: hidden; } body[data-freed]:not([data-freed-said]) .hf[data-page="fight"] :is(.hf-foot, .hf-undo) { opacity: 0 !important; pointer-events: none; }
/* She is dead: what could still be pressed and what was said go with the numbers. */
.hf[data-page="fight"] :is(.hf-foot, .hf-undo, .hf-says) { transition: opacity .4s; } body:has(#hff[data-over]) .hf[data-page="fight"] :is(.hf-foot, .hf-undo, .hf-says) { opacity: 0; }
/* While the ships act there is nothing to take back. */
.hf-undo { transition: opacity .2s; } body:has(#hff[data-ships="act"]:not([data-over])) .hf[data-page="fight"] .hf-undo { opacity: .35; pointer-events: none; }
.hff-touch { position: fixed; inset: 0; z-index: 1; touch-action: none; cursor: default; }
.hff-touch[data-hand="open"] { cursor: grab; } .hff-touch[data-hand="shut"] { cursor: grabbing; }
.hff-tell { position: fixed; z-index: 6; pointer-events: none; max-width: 300px; padding: 9px 14px 11px; background: var(--game-chalk); color: var(--game-ink); border-radius: 3px 14px 4px 12px; box-shadow: 0 6px 22px rgba(8,16,16,.45); font: 400 16.5px/1.32 "Averia Sans", sans-serif; visibility: hidden; }
/* It is paper: what is drawn and written on it from elsewhere is in ink. */
.hff-tell:not([data-stands]) { --game-panel: var(--game-chalk); --game-bone: var(--game-ink); --game-ash: #5c494e; }
.hff-tell b { display: block; font: 700 19px/1.2 "Averia Serif", serif; margin-bottom: 2px; }
.hff-tell img { float: right; width: 96px; height: 78px; object-fit: cover; margin: -2px -6px 4px 10px; border-radius: 3px 12px 4px 10px; }
.hff-tell:not(:has(> :not(img, b))) { display: flex; flex-direction: row-reverse; align-items: center; } .hff-tell:not(:has(> :not(img, b))) :is(b, img) { margin-bottom: 0; }
.hff-tell p { margin: 0; } .hff-tell p + p { margin-top: 5px; } .hff-tell .now { color: var(--game-hurt); font-weight: 700; } .hff-tell .next { color: var(--game-faded, #5c494e); }
.hff-tell[data-form="phone"] { max-width: 210px; font-size: 13px; padding: 6px 10px 7px; } .hff-tell[data-form="phone"] b { font-size: 15px; } .hff-tell[data-form="phone"] img { width: 62px; height: 50px; }
.hff-tell[data-tall] { max-width: 370px; }
/* In the new look all that is pointed at says what it is in one place, between the ships and her back: light on a dark ground of its own that ends softly, so that no line and no hand is seen through it, and its small pictures in one row with their words as plain as all others (asked for so, 2026-12-23). */
.hff-tell[data-stands] { --game-ink: #f6e9dd; --game-faded: #cdb3b4; --game-panel: #0d0310; --game-linen: #45283f; --game-wine: #a5405f; --game-rose: #8f5260; --game-gain: #2c7f78; --game-steel: #2b2432; box-sizing: border-box; width: max-content; padding: 6px 20px 8px; translate: -50% 0; text-align: center; text-wrap: balance; color: #f6e9dd; background: none; border-radius: 0; box-shadow: none; line-height: 1.25; }
.hff-tell[data-stands]::before { content: ""; position: absolute; z-index: -1; inset: 0 -4px -6px; border-radius: 16px; background: rgb(13 3 16 / .95); filter: blur(7px); }
.hff-tell[data-stands] b { font-size: 1.4em; line-height: 1.15; margin: 0; } .hff-tell[data-stands] p + p { margin-top: 0; } .hff-tell[data-stands] .now { color: #ffb4a8; } .hff-tell[data-stands] .next { color: var(--game-bone); } .hff-tell[data-stands] [data-word] { text-decoration-color: rgb(235 228 216 / .55); }
.hff-note { position: fixed; z-index: 7; visibility: hidden; border: 0; cursor: pointer; padding: 7px 15px 8px; background: var(--game-lamp, #ffd27a); color: #1c1710; border-radius: 14px 4px 15px 5px; box-shadow: 0 5px 18px rgba(8,16,16,.5); font: 700 18px/1.2 "Averia Serif", serif; max-width: 330px; text-align: left; text-transform: none; letter-spacing: 0; }
/* The thin line from it to what it speaks of (asked for so, 2026-12-23). */
.hff-note i { position: absolute; left: 0; top: 0; height: 0; border-top: 1.5px solid var(--game-lamp, #ffd27a); transform-origin: 0 0; pointer-events: none; opacity: .75; } .hff-note i[hidden] { display: none; }
.hff-note[data-form="phone"] { font-size: 14px; padding: 5px 11px 6px; }
/* On lamp light the sign of a part that was made better is of the ink of its words: its gold is not seen there. */
.hff-note .hf-plus { color: inherit; text-shadow: none; }
.hf[data-page="fight"] .hf-says { left: 150px; bottom: auto; top: 66px; max-width: none; white-space: nowrap; opacity: .9; }
.hf[data-form="phone"][data-page="fight"] .hf-says { display: none; }
.hf[data-page="fight"] .hf-foot { left: auto; right: 30px; bottom: 26px; }
.hf[data-form="phone"][data-page="fight"] .hf-foot { right: 8px; bottom: 6px; }
`;
