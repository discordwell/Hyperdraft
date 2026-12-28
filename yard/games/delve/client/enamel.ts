// Every sign, plate and press is a sheet of enamel on iron, the one look of them on every page. As asked (2026-12-23): "A rim
// is one light line and one dark one; rivets and chips only on pieces 40 px and larger, never on a small sign with a number.
// No digit touches the rim." "Bare grey tin for what cannot be pressed: good, and WORK keeps its yellow when it can be pressed
// though nothing is laid."
//
// The lines are a border and a shadow within it, so a sign costs what a box costs, and a corner is cut in one square step
// (where a browser knows no `corner-shape` it is round by as little).

import type { CSSProperties } from "react";
import { INK, tone } from "./skin.tsx";

/** What a sheet is fired in: its face, its letters and the light on its edge. */
const FIRED = {
  /** What is known: health, a number, what a room pays. */
  iron: { face: "var(--plate)", ink: "var(--on-plate)", light: INK.slate },
  /** What costs or threatens her. */
  hot: { face: "var(--hot)", ink: "var(--on-hot)", light: tone(INK.hot, 4) },
  /** What a foe will do to a block, and what it gives her. */
  rose: { face: INK.rose, ink: INK.coal, light: tone(INK.rose, 4) },
  moss: { face: INK.moss, ink: INK.coal, light: tone(INK.moss, 4) },
} as const;

/** The light line, inside the dark one, which is the border. */
const edge = (light: string): string => `inset 0 0 0 var(--rim) ${light}`;

/** A small sign's own style. */
export function enamel(of: keyof typeof FIRED): CSSProperties {
  const { face, ink, light } = FIRED[of];
  return { background: face, color: ink, border: `var(--rim) solid ${INK.coal}`, borderRadius: "var(--rim)", cornerShape: "notch", boxShadow: edge(light) } as CSSProperties;
}

/** The face of a press that is no button's own, a word on something larger that is pressed: it goes down with it. */
export const PRESS = { "data-press": "" } as const;

/** A rivet's head at `at`, in the page's px from the sheet's upper left or right. */
const rivet = (at: string): string => [[INK.paper, 2], [INK.brass, 4], [tone(INK.brass, -4), 6]].map(([ink, d]) => `linear-gradient(${ink}, ${ink}) ${at} / ${d}px ${d}px no-repeat`).join(", ");
/** Where the enamel has come off the iron: the light line is broken there, and rust shows. `right`, `edge`: where. */
const nick = (right: string, edge: string): string => `content: ""; position: absolute; right: ${right}; ${edge}; width: 14px; height: 4px; pointer-events: none; background: linear-gradient(${INK.bark}, ${INK.bark}) 0 0 / 14px 2px no-repeat, linear-gradient(${INK.furDeep}, ${INK.furDeep}) 4px 2px / 6px 2px no-repeat;`;

/** What stands for all of it in the document's head. `button`: a button that draws no face of its own (blocks.ts). */
export function enamelCss(button: string): string {
  // Beside the act's open map the page stands as it was (map-over.tsx).
  const SHUT = `${button}:is(:disabled, [aria-disabled="true"], [data-work-rests], [inert]:not(:has(~ * > [data-region="drawer-map"])) *)`;
  const CHIP = `[style*="background: var(--chip)"]`;
  return `
:root { --rim: 2px; --chip-light: ${INK.slate}; --press-light: ${tone(INK.work, 6)}; }
[data-form="phone"] { --rim: 1px; }
.plate { border-color: ${INK.coal}; border-radius: var(--stroke); corner-shape: notch; box-shadow: ${edge(INK.slate)}; }
[data-form="desk"] [data-region="fight"] .plate[data-plate-owner="hero"]::before { ${nick("18%", "bottom: 0")} rotate: 180deg; }
${CHIP} { border-width: var(--rim) !important; border-radius: var(--rim) !important; corner-shape: notch; box-shadow: ${edge("var(--chip-light)")}; }
/* A number's last digit stands as clear of the rim as its sign does. */
${CHIP}:not([data-marks-of] *)::after { content: ""; }
/* What counts on her plate is quiet, a sign and its number (2026-12-24, as asked: "no filled tile"): in the Guard's blue the lights lit read as a Guard of 0. */
[data-status-of="hero"] { --chip: var(--plate); --chip-light: transparent; --on-chip: var(--on-plate); }
[data-stop-who] > [aria-hidden="true"] { background: var(--plate) !important; color: var(--on-plate) !important; border: var(--rim) solid ${INK.coal} !important; border-radius: var(--rim) !important; corner-shape: notch; box-shadow: ${edge(INK.slate)}; }
/* What is not yet true has a rim that is broken. */
${CHIP}[style*="dashed"] { border-color: var(--chip-light) !important; box-shadow: none; }
/* Health lies in a trough cut into its sheet: dark over it, and the light on the lip under it. It gives way before it lies over the rim (at 1024 wide a boss's lay 2 px past his plate). */
[data-hp-bar] { min-width: 24px !important; border-color: ${INK.coal} !important; border-radius: 0 !important; box-shadow: 0 var(--rim) 0 ${INK.slate}; }
[data-hp-bar]::after { content: ""; position: absolute; inset: 0 0 auto; height: 25%; background: ${INK.paper}; opacity: .4; }
:is(${button}, [data-press]) { --light: var(--press-light); --side: 5px; --drop: 3px; --side-ink: var(--game-ink-work-deep); border: var(--stroke) solid ${INK.coal}; border-radius: var(--stroke); corner-shape: notch; box-shadow: inset 0 calc(-1 * var(--side)) 0 var(--side-ink), inset 0 calc(-1 * var(--side) - var(--rim)) 0 var(--light), ${edge("var(--light)")}, 0 var(--drop) 0 ${INK.coal}; }
[data-press] { --side: 4px; --drop: 0px; padding-bottom: calc(5px + var(--side)); background: var(--btn); color: var(--on-btn); }
${SHUT} { --light: ${tone(INK.stone, 5)}; --side-ink: ${tone(INK.stone, -5)}; background: ${INK.stone}; color: var(--game-ink-text); border-style: solid; opacity: 1; }
/* Its corners were cut by the round it has elsewhere: only a strip 20 px wide of it was left to see and to press. */
${button}[data-control="scroll-more"] { border-radius: var(--stroke) !important; }
/* UNDO's word stands clear of the small arrow in the corner under it, which made its O a Q. */
${button}[data-control="undo"] { --side: 3px; padding-bottom: calc(5px + var(--side)) !important; }
${button}[data-control="undo"] > [data-way-arrow] { translate: 1px 1px; }
${button}[data-work-look="bolted"]:not(:disabled, [data-work-rests]) { background: ${rivet("6px 6px")}, ${rivet("calc(100% - 6px) 6px")}, var(--btn); }
${button}[data-work-look="bolted"]::before { ${nick("24%", "top: 0")} }
`;
}
