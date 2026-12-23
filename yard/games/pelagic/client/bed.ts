// The settings as a patch of sea floor (the frame made of the sea's own things, 2026-12-23). The page is the shell's
// (packages/shell/src/ui/Settings.tsx): every word, press, key and mark of it stays; this is only how it is drawn. How loud
// is a snail in a groove of three places, on and off is a clam that is open or shut, and speed and motion are a crab and a
// star in grooves of their own. A press on a clam opens it or shuts it: the choice that is not taken reaches over it.
// It comes with the drawings (deep.ts); until then the page is the shell's plain one.

import { crab, crest, grains, open, sand, shut, snail, star } from "../skin/bed.ts";

const url = (svg: string): string => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
const BED = '[data-region="drawer-settings"]';
const DESK = `${BED}:not([data-sheet])`;
/** The settings that are steps in a groove, and who goes along it. */
const GROOVES = [["music", snail], ["effects", snail], ["speed", crab], ["motion", star]] as const;
/** Those that are on or off, on first. */
const CLAMS = ["sound", "labels", "record"] as const;
/** Every choice that has a thing of its own here, by the shell's name for it (test/bed.test.tsx). */
export const LIES: { readonly grooves: readonly string[]; readonly clams: readonly string[] } = { grooves: GROOVES.map(([name]) => name), clams: CLAMS };
const groove = `${BED} [role="radiogroup"]:is(${GROOVES.map(([name]) => `[aria-label="${name}"]`).join(",")})`;
const clam = `${BED} [role="radiogroup"]:is(${CLAMS.map((name) => `[aria-label="${name}"]`).join(",")})`;
const has = (name: string): string => `${DESK} fieldset:has([aria-label="${name}"])`;

const SHEET = `
@property --bed-at { syntax: "<number>"; inherits: true; initial-value: 0; }
${BED} { color: var(--ink) !important; background: ${url(grains)}, linear-gradient(${sand.top}, ${sand.foot}) !important; border-radius: 0; }
${DESK} { left: 0; width: auto !important; top: 112px !important; border: none !important; padding: 0 !important; animation: bed-comes 300ms cubic-bezier(.2,.9,.3,1) backwards; }
${DESK}::before { content: ""; position: absolute; left: 0; right: 0; bottom: calc(100% - 2px); height: 96px; background: ${url(crest)} center / 100% 100% no-repeat; pointer-events: none; }
@keyframes bed-comes { from { transform: translateY(46px); } }
${DESK} > .row { position: relative; width: 100%; margin: -44px 0 0; padding: 0 40px 0 72px; z-index: 1; }
${DESK} > .row h2 { font-size: 34px; line-height: 1.1; }
${DESK} > .row + div { padding: 0 40px; }
${DESK} > .row + div > .col { display: grid; grid-template-columns: minmax(210px, 3fr) minmax(0, 5fr) minmax(0, 5fr); gap: 22px 44px !important; max-width: 1280px; margin: 10px auto 0 !important; padding-bottom: 14px; }
${BED} fieldset { border: none !important; padding: 0 !important; min-width: 0; align-items: center; align-self: start; }
${BED} legend { float: left; width: 100%; padding: 0 !important; text-align: center; font-size: 20px !important; font-weight: 700; }
${BED} fieldset > .small { order: 2; font-size: 16px; line-height: 1.3; text-align: center; max-width: 400px; text-wrap: balance; }
${DESK} fieldset > button { align-self: center !important; min-width: 220px; }
${has("sound")} { order: 1; } ${has("music")} { order: 2; } ${has("effects")} { order: 3; }
${has("labels")} { order: 4; } ${has("speed")} { order: 5; } ${has("motion")} { order: 6; }
${has("record")} { order: 7; } ${DESK} fieldset:has([data-control="rules"]) { order: 8; } ${DESK} fieldset:has([data-control="to-title"]) { order: 9; } ${DESK} fieldset:has([data-control="credits"]) { order: 10; grid-column: 2; }

${BED} [role="radiogroup"] { position: relative; width: 100%; flex-wrap: nowrap; }
${BED} [role="radiogroup"] button { background: none; border: none; color: var(--ink); outline: none; line-height: 1.15; font-size: 17px !important; border-radius: 10px; }
${BED} [role="radiogroup"] button[data-selected="true"] { font-weight: 800; }
${BED} [role="radiogroup"] button:not([data-selected="true"]):hover { background: color-mix(in srgb, ${sand.lit} 70%, transparent); }
${BED} [role="radiogroup"] button:focus-visible { outline: 3px solid var(--ink); outline-offset: -2px; box-shadow: 0 0 0 5px ${sand.lit}; }

${groove} { --n: 3; --bed-at: 0; display: grid !important; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); gap: 0 !important; transition: --bed-at 380ms cubic-bezier(.4,.1,.3,1); }
${groove}:has(> :nth-child(4)) { --n: 4; }
${[2, 3, 4].map((i) => `${groove}:has(> :nth-child(${i})[aria-checked="true"]) { --bed-at: ${i - 1}; }`).join("\n")}
/* The groove, the shine the snail leaves behind it, and a hollow at each place. */
${groove}::before { content: ""; position: absolute; top: 40px; height: 20px; left: calc(50% / var(--n) - 34px); right: calc(50% / var(--n) - 34px); border-radius: 10px; background: linear-gradient(${sand.deep}, ${sand.dug} 70%); border-bottom: 3px solid ${sand.lit}; box-shadow: inset 0 3px 0 rgba(27,65,53,.35); }
${groove}::after { content: ""; position: absolute; z-index: 1; top: 4px; width: 62px; height: 50px; left: calc((var(--bed-at) + .5) * 100% / var(--n) - 31px); background: center / contain no-repeat; pointer-events: none; }
${GROOVES.map(([name, who]) => `${BED} [role="radiogroup"][aria-label="${name}"]::after { background-image: ${url(who)}; }`).join("\n")}
${groove} button { position: relative; min-width: 0; min-height: 96px !important; padding: 64px 4px 6px; display: flex; align-items: flex-start; justify-content: center; white-space: normal; }
${groove} button::before { content: ""; position: absolute; top: 45px; left: calc(50% - 5px); width: 10px; height: 10px; border-radius: 50%; background: ${sand.lit}; opacity: .8; }

${clam} { justify-content: center; align-items: flex-end; gap: 4px !important; min-height: 140px; }
${clam}::before { content: ""; position: absolute; top: 2px; left: calc(50% - 70px); width: 140px; height: 100px; background: ${url(shut)} center / contain no-repeat; pointer-events: none; transform-origin: 50% 92%; transition: scale 140ms ease-out; }
${clam}:has(> :first-child[aria-checked="true"])::before { background-image: ${url(open)}; animation: bed-opens 320ms cubic-bezier(.3,1.5,.5,1); }
${clam}:has(> :last-child[aria-checked="true"])::before { animation: bed-shuts 220ms ease-out; }
${clam}:has(> button:not([aria-checked="true"]):hover)::before { scale: 1.06; }
@keyframes bed-opens { from { transform: scale(1.06, .66); } }
@keyframes bed-shuts { from { transform: scale(.98, 1.12); } 60% { transform: scale(1.04, .92); } }
${clam} button { min-height: 40px !important; min-width: 64px; }
${clam} button:not([aria-checked="true"])::after { content: ""; position: absolute; top: 0; left: calc(50% - 74px); width: 148px; height: 104px; }

/* Motion off holds here from the press on. */
${BED}:has([data-setting="motion-reduced"][aria-checked="true"]) :is([role="radiogroup"], [role="radiogroup"]::before) { transition: none; }
${BED}:has([data-setting="motion-reduced"][aria-checked="true"]) [role="radiogroup"]::before, ${BED}:has([data-setting="motion-reduced"][aria-checked="true"]) { animation: none; }
/* A phone's sheet: what is pressed and the clams two to a row, a groove the whole of it. */
${BED}[data-sheet] > .row + div > .col { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 22px 12px !important; padding-bottom: 12px; }
${BED}[data-sheet] fieldset:has(${GROOVES.map(([name]) => `[aria-label="${name}"]`).join(",")}) { grid-column: 1 / -1; }
${BED}[data-sheet] fieldset > button { align-self: center !important; }
`;

const ID = "pelagic-bed";
if (typeof document !== "undefined" && document.getElementById(ID) === null) {
  const el = document.createElement("style");
  el.id = ID;
  el.textContent = SHEET;
  document.head.appendChild(el);
}
