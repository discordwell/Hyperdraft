// The board's own style: its layers over her, and the small card beside what is pointed at.

export const CSS = `
#hff { position: fixed; inset: 0; pointer-events: none; }
#hff canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.hff-touch { position: fixed; inset: 0; z-index: 1; touch-action: none; cursor: default; }
.hff-touch[data-hand="open"] { cursor: grab; } .hff-touch[data-hand="shut"] { cursor: grabbing; }
.hff-tell { position: fixed; z-index: 6; pointer-events: none; max-width: 300px; padding: 9px 14px 11px; background: var(--game-chalk); color: var(--game-ink); border-radius: 3px 14px 4px 12px; box-shadow: 0 6px 22px rgba(8,16,16,.45); font: 400 16px/1.32 "Averia Sans", sans-serif; visibility: hidden; }
.hff-tell b { display: block; font: 700 19px/1.2 "Averia Serif", serif; margin-bottom: 2px; }
.hff-tell p { margin: 0; } .hff-tell p + p { margin-top: 5px; } .hff-tell .now { color: var(--game-hurt); font-weight: 700; } .hff-tell .next { color: var(--game-faded); }
.hff-tell[data-form="phone"] { max-width: 210px; font-size: 13px; padding: 6px 10px 7px; } .hff-tell[data-form="phone"] b { font-size: 15px; }
.hff-note { position: fixed; z-index: 5; visibility: hidden; border: 0; cursor: pointer; padding: 7px 15px 8px; background: var(--game-lamp, #ffd27a); color: #1c1710; border-radius: 14px 4px 15px 5px; box-shadow: 0 5px 18px rgba(8,16,16,.5); font: 700 18px/1.2 "Averia Serif", serif; white-space: nowrap; }
.hff-note::after { content: ""; position: absolute; left: 50%; bottom: -7px; margin-left: -7px; border: 7px solid transparent; border-top-color: var(--game-lamp, #ffd27a); border-bottom: 0; }
.hf[data-form="phone"][data-page="fight"] .hff-note { font-size: 14px; }
.hf[data-page="fight"] .hf-says { left: 50%; transform: translateX(-50%); bottom: auto; top: 62px; max-width: 46%; text-align: center; opacity: .9; }
.hf[data-form="phone"][data-page="fight"] .hf-says { display: none; }
.hf[data-page="fight"] .hf-foot { left: auto; right: 30px; bottom: 26px; }
.hf[data-form="phone"][data-page="fight"] .hf-foot { right: 8px; bottom: 6px; }
`;
