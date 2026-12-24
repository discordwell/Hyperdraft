// How a word that opens looks on a card, and what opens from it.

export const CSS = `
[data-word] { text-decoration: underline dotted; text-decoration-thickness: 1px; text-decoration-color: var(--game-faded); text-underline-offset: .2em; }
[data-word]:focus-visible, [data-word][data-open] { text-decoration-color: currentColor; outline: none; }
.hs-open { position: fixed; z-index: 1100; pointer-events: none; box-sizing: border-box; width: max-content; max-width: min(300px, calc(100vw - 16px)); padding: 9px 13px 11px; background: var(--game-chalk); color: var(--game-ink); border-radius: 12px 10px 14px 9px; box-shadow: 0 8px 24px rgb(20 33 31 / .5); font: 400 max(var(--least), 15px)/1.34 var(--font-body); text-align: left; text-transform: none; letter-spacing: 0; }
.hs-means { display: block; } .hs-means + .hs-means { margin-top: 7px; }
.hs-means b { font: 700 17px/1.25 var(--font-display); margin-right: .45em; } .hs-means i { display: block; font-style: normal; color: var(--game-faded); font-variant-numeric: tabular-nums; }
.hff-tell [data-word] { pointer-events: auto; cursor: help; }
.hff-tell .hs-means { font-size: .92em; } .hff-tell p + .hs-means, .hff-tell :has(> .hs-steps) + .hs-means { margin-top: 8px; padding-top: 7px; border-top: 1px solid var(--game-linen); } .hff-tell .hs-means b { display: inline; font-size: 1.08em; margin: 0 .4em 0 0; }
.hs-steps { display: flex; gap: 6px; margin-top: 9px; clear: both; } .hs-step { flex: 1 1 0; width: 146px; } .hs-step svg { display: block; width: 100%; height: auto; overflow: visible; }
.hs-step b, .hff-tell .hs-step b { display: block; margin: 3px 0 0; text-align: center; font: 700 max(var(--least), 14px)/1.2 var(--font-body); color: var(--game-ink); }
.hff-tell:has(.hs-steps) { max-width: 452px; } .hs-open:has(.hs-steps) { max-width: min(480px, calc(100vw - 16px)); }
.hs-open[data-lies="down"] { max-width: 208px; } .hs-open[data-lies="down"] .hs-steps { flex-direction: column; gap: 10px; margin: 0; } .hs-open[data-lies="down"] .hs-step { flex: none; width: 146px; margin: auto; display: flex; flex-direction: column-reverse; } .hs-open[data-lies="down"] .hs-step b { margin: 0 0 4px; }
.hff-tell[data-form="phone"]:has(.hs-steps) { max-width: 430px; } .hff-tell[data-form="phone"] .hs-steps { margin-top: 4px; } .hff-tell[data-form="phone"] .hs-step b { font-size: 13px; margin: 1px 0 0; }
.hb-three .hs-steps { flex-direction: column; gap: 14px; margin: 6px 0 0; } .hb-three .hs-step { display: flex; align-items: center; gap: 12px; width: 300px; } .hb-three .hs-step svg { width: 168px; flex: none; } .hb-three .hs-step b { margin: 0; text-align: left; font-size: 16px; }
/* In the new look it is no paper: light letters on the dark she lies in, which ends softly, and as large as what else is read at that window, 17 px in one of 1728 by 934 and never under 14 (asked for so, 2026-12-23). */
/* in the wiki too: "caught" stood light on a light plate there (asked for so, 2026-12-24) */ [data-look="new"] .hs-open, [data-look="new"] .hs-steps { --game-chalk: #f8f4ec; --game-ink: #f6e9dd; --game-faded: #cdb3b4; --game-panel: #0d0310; --game-linen: #45283f; --game-wine: #a5405f; --game-rose: #8f5260; --game-gain: #2c7f78; --game-steel: #2b2432; }
[data-look="new"] .hs-open { padding: 13px 18px 14px; color: #f6e9dd; background: none; border-radius: 0; box-shadow: none; font-size: max(14px, min(100vw * 17 / 1728, 100vh * 17 / 934)); }
[data-look="new"] .hs-open::before { content: ""; position: absolute; z-index: -1; inset: 6px; border-radius: 12px; background: rgb(13 3 16 / .96); filter: blur(5px); } [data-look="new"] .hs-open .hs-means b { font-size: 1.14em; } [data-look="new"] .hs-open:not(:has(.hs-steps)) { max-width: min(21em, calc(100vw - 16px)); }
@media (max-height: 500px) { .hs-open { font-size: 13px; padding: 6px 10px 7px; max-width: 240px; } .hs-means b { font-size: 14px; } [data-look="new"] .hs-open { font-size: 13px; padding: 10px 14px 11px; } }
`;
