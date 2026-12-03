// The encounter screen's own rules, written once as a <style> element by the
// screen. Tokens only (SPEC §9): every colour, face, line and size is a var().
// Nothing here animates: hover and focus are cuts, and every motion of a game
// event comes from the effects layer on the replay's clock.

export const ENCOUNTER_CSS = `
.enc-card { user-select: none; -webkit-user-select: none; }
.enc-cost {
  display: inline-flex; align-items: center; justify-content: center; flex: none;
  border-radius: 50%; background: var(--ink); color: var(--paper); line-height: 1;
  border: var(--stroke-hair) solid var(--ink);
}
.enc-cost[data-playable="false"] { background: var(--paper); color: var(--ink); border: var(--stroke-hair) dashed var(--ink); }
.enc-band {
  position: absolute; left: 5px; right: 5px; bottom: 5px; display: flex; align-items: center; justify-content: space-between;
  padding: 0 6px; background: var(--ink); color: var(--paper); border: none;
  min-height: 0; min-width: 0; font-size: var(--fs-xs); cursor: pointer;
}
div.enc-band { cursor: default; }
.enc-band-say { visibility: hidden; font-family: var(--font-display); font-size: var(--fs-sm); letter-spacing: var(--track-display); }
.enc-band:hover .enc-band-say, .enc-band:focus-visible .enc-band-say { visibility: visible; }
.enc-band:hover { outline: var(--stroke) solid var(--spot); outline-offset: 0; }
.enc-paired {
  position: absolute; right: 6px; padding: 0 5px; background: var(--ink); color: var(--paper);
  font-size: var(--fs-2xs); line-height: 15px; height: 15px;
}
.kw { font-variant-caps: all-small-caps; letter-spacing: 0.03em; border-bottom: 1px dotted currentColor; cursor: help; }
.enc-tip {
  position: absolute; left: 50%; bottom: calc(100% + 10px); transform: translateX(-50%);
  width: 280px; padding: 8px 10px; z-index: var(--z-inspect); pointer-events: none; text-align: left;
  border: var(--stroke) solid var(--ink); box-shadow: var(--shadow-hard); text-transform: none;
}
.enc-hand-card { touch-action: none; }
/* The pointed card stands whole over its neighbours and the plates, so its keyword tips show. */
.enc-hand-card:hover { z-index: var(--z-inspect) !important; }
.enc-hand-card:hover > .enc-lift { transform: translateY(-16px); }
.enc-hand-card[data-selected="true"] > .enc-lift { transform: translateY(-16px); }
.enc-hand-card[data-selected="true"] > .enc-lift > .enc-card { outline: var(--stroke-heavy) solid var(--spot); outline-offset: 2px; }
.enc-hand-card:focus-visible > .enc-lift > .enc-card { outline: 3px solid var(--paper); outline-offset: 3px; }
.enc-slot-no {
  position: absolute; top: -18px; left: 0; height: 16px; min-width: 16px; padding: 0 3px;
  font-family: var(--font-display); font-size: var(--fs-xs); line-height: 16px; text-align: center;
  background: var(--paper); color: var(--ink);
}
.enc-ghost {
  border: var(--stroke-hair) dashed var(--paper); color: var(--paper); display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 4px; text-align: center; padding: 6px;
}
.enc-zone {
  position: absolute; pointer-events: none; border: var(--stroke-heavy) dashed var(--paper);
  display: flex; align-items: flex-start; justify-content: center; z-index: var(--z-preview);
}
.enc-zone[data-hot="true"] { border-style: solid; border-color: var(--spot); }
.enc-zone-label {
  margin-top: 10px; padding: 2px 14px; background: var(--ink); color: var(--paper);
  font-family: var(--font-display); font-size: var(--fs-xl); letter-spacing: var(--track-display);
  border: var(--stroke) solid var(--paper);
}
.enc-zone[data-hot="true"] .enc-zone-label { background: var(--spot); color: var(--on-spot); border-color: var(--spot); }
.enc-step { border: var(--stroke) solid var(--paper); }
.enc-step[data-current="true"] { box-shadow: 0 0 0 var(--stroke) var(--spot); }
.enc-ring { display: inline-block; border-radius: 50%; border: var(--stroke-hair) solid currentColor; flex: none; }
.enc-ring[data-ring="filled"] { background: currentColor; }
.enc-ring[data-ring="ghost"] { border-style: dotted; border-width: 2px; }
.enc-glass { flex: none; }
.enc-clip-slot { border: var(--stroke-hair) dashed var(--paper); display: flex; align-items: center; justify-content: center; }
.enc-clip-card { border: var(--stroke) solid var(--ink); background: var(--paper); color: var(--ink); text-transform: none; padding: 4px 6px; display: flex; flex-direction: column; align-items: flex-start; justify-content: space-between; min-height: 0; min-width: 0; }
.enc-clip-card:hover { outline: var(--stroke) solid var(--spot); }
.enc-line { display: flex; align-items: center; gap: 6px; font-family: var(--font-display); font-size: var(--fs-sm); letter-spacing: var(--track-display); line-height: 1.1; }
.enc-badge { padding: 0 5px; border: var(--stroke-hair) solid currentColor; }
.enc-badge[data-preview="true"] { border-style: dotted; outline: none; }
[data-region=inspect] a { color: inherit; }
.enc-receipt { font-size: var(--fs-xs); line-height: 1.3; }
.enc-receipt b { font-family: var(--font-display); font-weight: 400; letter-spacing: var(--track-display); }
`;
