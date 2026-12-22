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
.hf[data-page="fight"] .hf-foot { left: auto; right: 30px; bottom: 26px; }
.hf[data-form="phone"][data-page="fight"] .hf-foot { right: 8px; bottom: 6px; }
`;
