export const LOOK_CITY_CSS = `
.lk-viviston { position: absolute; }
.lk-before { position: absolute; } .lk-before > canvas { pointer-events: none; }
.lk-before-strikes { position: absolute; z-index: 2; pointer-events: none; }
.lk-viviston-brought { position: absolute; z-index: 6; pointer-events: none; }
/* The count, and under it what makes it less and more: at the city, in every act (2026-12-27). */
.lk-viviston-says { position: absolute; z-index: 1; translate: -50% -14px; display: grid; justify-items: center; gap: 1px; white-space: nowrap; font: 400 16px/1.25 var(--font-body); color: var(--game-chalk); } .lk-viviston-sum { display: flex; gap: 14px; } .lk-viviston-sum i { font-style: normal; }
.lk-viviston-left { display: flex; align-items: center; gap: 6px; font: 700 27px/1 var(--font-display); color: var(--game-chalk); text-shadow: 0 0 2px #180a1a, 0 0 4px #180a1a, 0 0 6px #180a1a, 0 0 10px #180a1a; }
.hf[data-form="phone"] .lk-viviston-left { font-size: 16px; gap: 4px; } .hf[data-form="phone"] .lk-viviston-says { font-size: 12.5px; translate: 0 -10px; grid-auto-flow: column; gap: 8px; align-items: baseline; } .hf[data-form="phone"] .lk-viviston-sum { gap: 8px; }
`;
