// The board's own style: its layers over her, and the small card beside what is pointed at.

export const CSS = `
#hff { position: fixed; inset: 0; pointer-events: none; }
#hff canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.hff-touch { position: fixed; inset: 0; z-index: 1; touch-action: none; cursor: default; }
.hff-touch[data-hand="open"] { cursor: grab; } .hff-touch[data-hand="shut"] { cursor: grabbing; }
.hff-tell { position: fixed; z-index: 6; pointer-events: none; max-width: 300px; padding: 10px 14px 12px; background: rgb(12 16 23 / .94); color: var(--game-bone); border: 1px solid rgb(236 229 216 / .22); box-shadow: 0 8px 26px rgb(0 0 0 / .6); font: 400 16px/1.34 var(--font-body); visibility: hidden; }
.hff-tell b { display: block; font: 600 19px/1.2 var(--font-display); margin-bottom: 3px; }
.hff-tell img { float: right; width: 96px; height: 78px; object-fit: contain; margin: -2px -6px 4px 10px; }
.hff-tell p { margin: 0; } .hff-tell p + p { margin-top: 5px; } .hff-tell .now { color: var(--game-hurt); font-weight: 600; } .hff-tell .next { color: var(--game-ash); }
.hff-tell[data-form="phone"] { max-width: 210px; font-size: 13px; padding: 6px 10px 7px; } .hff-tell[data-form="phone"] b { font-size: 15px; } .hff-tell[data-form="phone"] img { width: 62px; height: 50px; }
.hff-note { position: fixed; z-index: 7; visibility: hidden; border: 1px solid var(--game-heat); border-radius: 2px; cursor: pointer; padding: 8px 15px 9px; background: rgb(20 14 6 / .94); color: #ffd9a8; box-shadow: 0 5px 20px rgb(0 0 0 / .6); font: 600 17px/1.25 var(--font-body); max-width: 330px; text-align: left; text-transform: none; letter-spacing: 0; } .hff-note:hover { background: #33220c; }
.hff-note[data-form="phone"] { font-size: 14px; padding: 5px 11px 6px; }
.hf[data-page="fight"] .hf-says { left: 150px; bottom: auto; top: 66px; max-width: none; white-space: nowrap; opacity: .9; }
.hf[data-form="phone"][data-page="fight"] .hf-says { display: none; }
body:has(#hff[data-hers="true"]) .hf[data-page="fight"] .hf-says { visibility: hidden; }
.hf[data-page="fight"] .hf-foot { left: auto; right: 30px; bottom: 26px; }
.hf[data-form="phone"][data-page="fight"] .hf-foot { right: 8px; bottom: 6px; }
`;
