export const LOOK_CITY_CSS = `
.lk-viviston { position: absolute; }
.lk-before { position: absolute; } .lk-before > canvas { pointer-events: none; }
.lk-before-strikes { position: absolute; z-index: 2; pointer-events: none; }
.lk-viviston-brought { position: absolute; z-index: 6; pointer-events: none; }
.lk-viviston-left { position: absolute; z-index: 1; translate: -50% -50%; display: flex; align-items: center; gap: 6px; font: 700 27px/1 var(--font-display); color: var(--game-chalk); text-shadow: 0 0 2px #180a1a, 0 0 4px #180a1a, 0 0 6px #180a1a, 0 0 10px #180a1a; }
.hf[data-form="phone"] .lk-viviston-left { font-size: 16px; gap: 4px; }
`;
