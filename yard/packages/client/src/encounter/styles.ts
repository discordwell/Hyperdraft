// The encounter screen's own rules, written once as a <style> element by the
// screen. Tokens only (SPEC §9): every colour, face, line and size is a var().
// Nothing here animates: hover and focus are cuts, and every motion of a game
// event comes from the effects layer on the replay's clock.

export const ENCOUNTER_CSS = `
/* The interface stands on the picture (the maintainer's ruling, 2026-12-03): what used to sit on flat ink gets a
   panel, spread past its box so nothing inside it moves. */
.enc-panel { background: var(--panel); box-shadow: 0 0 0 6px var(--panel); border-radius: var(--radius); }
.enc-hand-card { touch-action: none; }
/* The pointed card stands whole over its neighbours and the plates, so its keyword tips show. */
.enc-hand-card:hover { z-index: var(--z-inspect) !important; }
.enc-hand-card:hover > .enc-lift { transform: translateY(-16px); }
.enc-hand-card[data-selected="true"] > .enc-lift { transform: translateY(-16px); }
.enc-hand-card[data-selected="true"] > .enc-lift > .enc-card { outline: var(--stroke-heavy) solid var(--spot); outline-offset: 2px; }
.enc-hand-card:focus-visible > .enc-lift > .enc-card { outline: 3px solid var(--paper); outline-offset: 3px; }
/* A slot number is a badge on its card's top-left corner, 6 px above the card (layout/encounter.ts SLOT_NO), and
   lifts with it. Regression (2026-12-03, VERIFY-client-b defects 1 and 2): a row of numbers over the cards took the
   22 px the plates and the intent lane needed. */
.enc-slot-no {
  position: absolute; top: -6px; left: -6px; z-index: 3; height: 16px; min-width: 16px; padding: 0 3px;
  font-family: var(--font-display); font-size: var(--fs-xs); line-height: 16px; text-align: center; pointer-events: none;
  background: var(--paper); color: var(--on-paper); border-radius: 3px; box-shadow: 0 0 0 1.5px var(--card-frame);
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
.enc-step { border: var(--stroke) solid var(--line); border-radius: var(--radius); }
.enc-step[data-tone="done"] { background: var(--step-done); color: var(--on-step-done); }
.enc-step[data-tone="now"] { background: var(--step-now); color: var(--on-step-now); border-color: var(--step-ring); box-shadow: 0 0 0 var(--stroke) var(--step-halo); }
.enc-step[data-tone="wait"] { background: var(--step-wait); color: var(--on-step-wait); }
/* Skin B's band behind the row of steps, and the line that joins them (B3's case track). */
.enc-step-band { position: absolute; pointer-events: none; background: var(--step-band); border-radius: calc(var(--radius) + 4px); box-shadow: inset 0 0 0 6px var(--step-band), inset 0 0 0 8px var(--line); }
.enc-step-link { position: absolute; pointer-events: none; height: 5px; background: var(--step-link); }
.enc-step-link[data-done="true"] { background: var(--step-link-done); }
.enc-ring { display: inline-block; border-radius: 50%; border: var(--stroke-hair) solid currentColor; flex: none; }
.enc-ring[data-ring="filled"] { background: currentColor; }
.enc-ring[data-ring="ghost"] { border-style: dotted; border-width: 2px; }
.enc-glass { flex: none; }
.enc-clip-slot { border: var(--stroke-hair) dashed var(--paper); display: flex; align-items: center; justify-content: center; }
.enc-clip-card { border: var(--stroke) solid var(--ink); background: var(--paper); color: var(--on-paper); text-transform: none; padding: 4px 6px; display: flex; flex-direction: column; align-items: flex-start; justify-content: space-between; min-height: 0; min-width: 0; }
.enc-clip-card:hover { outline: var(--stroke) solid var(--spot); }
.enc-line { display: flex; align-items: center; gap: 6px; font-family: var(--font-display); font-size: var(--fs-sm); letter-spacing: var(--track-display); line-height: 1.1; }
.enc-badge { padding: 0 5px; border: var(--stroke-hair) solid currentColor; }
.enc-badge[data-preview="true"] { border-style: dotted; outline: none; }
[data-region=inspect] a { color: inherit; }
/* The guided cellar's suggestion (SPEC §11.1): the next card, its target, the bands to spend and END TURN pulse.
   The one animation here is a hint, not a game event; reduced motion holds it still. */
@keyframes enc-guide { 0%, 100% { outline-offset: 2px; } 50% { outline-offset: 8px; } }
.enc-hand-card[data-guide="play"] > .enc-lift > .enc-card,
.enc-hand-card[data-guide="spend"] .enc-band,
[data-guide="target"], [data-guide="end"] > button, button[data-guide="aim"], button[data-suggested="true"] {
  outline: var(--stroke-heavy) solid var(--spot); outline-offset: 2px; animation: enc-guide 1.1s ease-in-out infinite;
}
.enc-hand-card[data-guide="spend"] .enc-band-say { visibility: visible; }
.enc-reduced [data-guide], .enc-reduced [data-guide] *, .enc-reduced button[data-suggested="true"] { animation: none !important; }
.enc-receipt { font-size: var(--fs-xs); line-height: 1.3; }
/* Skin B's END TURN pennant (pulp.tsx): the cloth and its label tilt together; pressed, the cloth drops onto its shadow;
   focused from the keyboard, its own outline rings it. owner 2026-12-03: "I like the more stylised End Turn banner". */
button.pennant {
  position: relative; background: none; border: none; border-radius: 0; padding: 0 22px; min-height: 0; overflow: visible;
  display: flex; align-items: center; justify-content: center; color: var(--on-pennant);
}
button.pennant:disabled { background: none; color: var(--on-pennant-off); }
button.pennant[data-danger="true"] { background: none; color: var(--on-pennant-hot); }
button.pennant:hover:not(:disabled), button.pennant:focus-visible { outline: none; box-shadow: none; }
button.pennant .pennant-art { position: absolute; inset: 0; overflow: visible; transform: rotate(-3deg); pointer-events: none; }
button.pennant .pennant-label {
  position: relative; transform: rotate(-3deg); line-height: 1; white-space: nowrap; text-shadow: 3px 3px 0 var(--pennant-shadow);
}
button.pennant:disabled .pennant-label { text-shadow: none; }
button.pennant .pennant-label[data-long="true"] {
  white-space: normal; text-align: center; max-width: 9em; font-size: var(--fs-lg); line-height: 0.95; text-shadow: 1.5px 1.5px 0 var(--pennant-shadow);
}
button.pennant .pennant-ring { fill: none; stroke: none; stroke-width: 3; stroke-linejoin: round; }
button.pennant:hover:not(:disabled) .pennant-ring { stroke: var(--spot); }
button.pennant:focus-visible .pennant-ring { stroke: var(--paper); stroke-width: 4; }
button.pennant:active:not(:disabled) .pennant-cloth { transform: translate(4px, 4px); }
button.pennant:active:not(:disabled) .pennant-shadow { opacity: 0; }
button.pennant:active:not(:disabled) .pennant-label { transform: rotate(-3deg) translate(4px, 4px); }
.enc-receipt b { font-family: var(--font-display); font-weight: 400; letter-spacing: var(--track-display); }
`;
