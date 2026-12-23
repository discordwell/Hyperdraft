// How a word that opens looks on a card, and what opens from it.

export const CSS = `
[data-word] { text-decoration: underline dotted; text-decoration-thickness: 1px; text-decoration-color: rgb(158 166 172 / .75); text-underline-offset: .2em; }
[data-word]:focus-visible, [data-word][data-open] { text-decoration-color: currentColor; outline: none; }
.hs-open { position: fixed; z-index: 1100; pointer-events: none; box-sizing: border-box; width: max-content; max-width: min(300px, calc(100vw - 16px)); padding: 9px 13px 11px; background: rgb(12 16 23 / .97); color: var(--game-bone); border: 1px solid rgb(236 229 216 / .3); box-shadow: 0 8px 26px rgb(0 0 0 / .6); font: 400 15px/1.34 var(--font-body); text-align: left; text-transform: none; letter-spacing: 0; }
.hs-means { display: block; } .hs-means + .hs-means { margin-top: 7px; }
.hs-means b { font: 600 17px/1.25 var(--font-display); margin-right: .45em; } .hs-means i { display: block; font-style: normal; color: var(--game-ash); font-variant-numeric: tabular-nums; }
.hff-tell [data-word] { pointer-events: auto; cursor: help; }
.hff-tell .hs-means { font-size: .92em; } .hff-tell p + .hs-means { margin-top: 8px; padding-top: 7px; border-top: 1px solid rgb(236 229 216 / .16); } .hff-tell .hs-means b { display: inline; font-size: 1.08em; margin: 0 .4em 0 0; }
@media (max-height: 500px) { .hs-open { font-size: 13px; padding: 6px 10px 7px; max-width: 240px; } .hs-means b { font-size: 14px; } }
`;
