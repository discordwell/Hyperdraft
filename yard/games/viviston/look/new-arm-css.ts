// How the arms stand there that she could grow (`new-arm.tsx`; asked for so, 2026-12-23).
const DARK = 'text-shadow: 0 0 3px #0d0310, 0 1px 7px #0d0310, 0 0 14px rgb(13 3 16 / .8)';
export const LOOK_ARM_CSS = `
.lk-new-has { position: absolute; left: 0; top: 0; transform-origin: 50% 0; max-width: none; }
.lk-new-arm { position: absolute; transform-origin: 0 0; color: #fbefe3; ${DARK}; } .lk-new-arm > header { position: absolute; left: 52px; top: 62px; white-space: nowrap; pointer-events: none; } .lk-new-arm h1 { margin: 0; font: 700 32px/1.1 var(--font-display); } .lk-new-arm > header p { margin: 4px 0 0; font-size: 19px; line-height: 1.25; }
.lk-new-arm > div { position: absolute; cursor: pointer; touch-action: none; } .lk-new-arm > div > .hf-choice, .lk-new-arm .hf-part { display: block; } .lk-new-arm  .hf-part { position: relative; width: 100%; padding: 0; background: none; box-shadow: none; cursor: inherit; }
/* The names stand on one line, and over the arm that rises about two lines are left, so that both are one (asked for so, 2026-12-23). */
.lk-new-says { position: absolute; left: 50%; top: 0; translate: -50% 0; display: block; text-align: center; text-wrap: balance; transition: opacity .16s; } .lk-new-says > * { display: block; } .lk-new-says > b { font: 700 28px/1.15 var(--font-display); white-space: nowrap; margin-bottom: 5px; } .lk-new-says > span { font: 400 20px/1.3 var(--font-body); }
.lk-new-arm[data-near="true"] > div:not([data-near]) .lk-new-says { opacity: .66; } .lk-new-arm > [data-near] .lk-new-says { color: var(--game-white); } .lk-new-arm > [data-gone] .lk-new-says { opacity: 0 !important; transition-duration: .3s; }
`;
