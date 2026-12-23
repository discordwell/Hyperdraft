// The chart in the dark, on a trial (asked for so, 2026-12-23): space almost black with a breath of plum, the ways as pale rose
// vessels. It has its own colours here, so that the other pages keep theirs.

import { CHART_CSS } from "./chart-css.ts";

const INK = { abyss: "#150b15", deep: "#20101c", tide: "#3a2536", shoal: "#77626f", fog: "#a59098", chalk: "#fbefe3", bone: "#f3e2d2", linen: "#e6cdbd", ash: "#b99c94", ink: "#25121f", faded: "#6a4c58", wine: "#562543", plum: "#341526", rose: "#d3a39c", flesh: "#edccbd", skin: "#f6e6d6", teal: "#5b3b73", lagoon: "#b7a6c4", steel: "#211c24", gun: "#4b434d", sheen: "#a194a3", lamp: "#ffe9c6", hurt: "#a8302f", white: "#ffffff", night: "#170a17", panel: "#fbefe3", raised: "#fff8ef", blood: "#a52f3a", cold: "#b7a6c4", heat: "#b5443a", city: "#ffe9c6", gain: "#5b3b73", cost: "#a8302f" } as const;

/** Three values of one plane, from the side towards the light to the side away from it. */
type Plane = readonly [light: string, body: string, shade: string];
export type Hand = {
  /** An act's empty space; in the last, `cone` is where the planet's shadow lies. */
  readonly space: readonly [string, string, string];
  readonly cone: string;
  readonly orbit: string;
  /** The planet's bands, its night, its ring, and its moons. `mist`: how far it draws back into space where it lies under the chart, by act. */
  readonly bands: readonly string[];
  readonly night: string;
  readonly ring: readonly string[];
  readonly moons: readonly Plane[];
  readonly mist: readonly [number, number, number];
  readonly line: string;
  readonly css: string;
};

export const HAND: Hand = {
  space: [INK.night, INK.night, INK.deep], cone: INK.night, orbit: "rgb(214 170 164 / .5)",
  bands: ["#d9a99c", "#ae606f", "#74465d", "#c58a87", "#6b4460", "#ae606f", "#dcb0a3", "#7b4b66", "#ae606f", "#5d3a55"], night: INK.night,
  ring: ["#9b6275", "#5d3a55", "#b3788a", "#4d3049", "#83506a"], moons: [["#fbe7d6", "#ddbfae", "#8f6d70"], ["#cf8391", "#ab5569", "#6b3149"], ["#b9abbd", "#8d7f98", "#55495f"], ["#eec9b8", "#cb978e", "#7e5160"]],
  mist: [0, 0.5, 0.45], line: "#120710",
  css: `
.pl, .pl-told, .pl-feed { --press: var(--game-bone); --ink: var(--game-chalk); --faded: #c3a5ab; --chalk: var(--game-tide); --cream: var(--game-tide); --wine: #f2907f; --cost: #f2907f; --does: var(--game-lagoon); --melk: #d08a63; --bitaxi: #58bd8b; --court: #dcb94e; --edge: var(--game-rose); --under: #0c040b; --disc: var(--game-bone); --hers: #f2907f; --passed: var(--game-deep); --passedRim: var(--game-flesh); }
.v-case { stroke: var(--space); }
[data-flow="been"] .v-body { fill: #a2505a; stroke: #5b2433; } [data-flow="been"] .v-shade { fill: #7a3745; } [data-flow="been"] .v-light { stroke: #cf8580; }
[data-flow="next"] .v-body { fill: #e6b3a6; stroke: #8b5760; } [data-flow="next"] .v-shade { fill: #b98084; } [data-flow="next"] .v-light { stroke: #fff0e2; }
[data-flow="open"] .v-body { fill: #a26f7d; stroke: #a26f7d; } [data-flow="gone"] .v-body { fill: #644457; stroke: #644457; }
[data-flow="lit"] .v-body { fill: #fbe6d2; stroke: #a9686a; } [data-flow="lit"] .v-shade { fill: #dba79b; } [data-flow="lit"] .v-light { stroke: #ffffff; }
[data-flow="later"] .v-body { fill: var(--game-night); stroke: #fbe6d2; }
.v-ring { stroke: var(--game-night); } .v-day { stroke: var(--ink); }
.pl-stop:is([data-off="true"], [data-open="false"]:not([data-lit="true"], [data-next="true"])) .pl-sign { --disc: var(--game-tide); --rim: var(--game-flesh); --red: #f2907f; --redShade: #c25a52; --slate: #dfd3dd; --slateShade: #a497ad; }
.pl-craft { filter: drop-shadow(0 0 .8px #f3cfc0) drop-shadow(0 0 .8px #f3cfc0) brightness(1.18); } /* A light round every thread fills its net. */ .pl-craft[data-ship="bumboat"] { filter: brightness(1.45); }
.hf[data-page="chart"] .hf-undo.hf-undo { color: var(--game-chalk); }`,
};

/** Cards and lines: flat planes with a sure edge, whatever the ground. */
export const SPINE_CSS = `${CHART_CSS}
.hf[data-page="chart"] { ${Object.entries(INK).map(([name, colour]) => `--game-${name}: ${colour};`).join(" ")} }${HAND.css}
.hf[data-page="chart"] .hf-undo.hf-undo { text-shadow: none; }
.pl-ways .v-case { fill: none; stroke-linecap: round; } .pl-ways .v-body { stroke-width: 1; stroke-linejoin: round; } .pl-ways .v-light { fill: none; stroke-linecap: round; } .pl-ways [data-flow="later"] .v-body { stroke-width: 1.8; }
.pl-ways [data-flow="been"] .v-body, .pl-ways [data-flow="next"] .v-body, .pl-ways [data-flow="lit"] .v-body, .pl-ways [data-flow="later"] .v-body { stroke-width: 1.2; }
.pl-ways[data-pointed="true"] g { opacity: .34; } .pl-ways[data-pointed="true"] g:is([data-flow="lit"], [data-flow="later"]) { opacity: 1; }
.pl-ways .far { stroke: var(--edge); } .pl-ways .there { fill: var(--wine); } .pl-ways .lies { stroke: var(--hers); stroke-width: 4; stroke-linecap: round; }
/* The line round a card is a shadow: a border takes its width from a row of parts that just fits, and the last of them fell off the page. */
.pl-told, .pl-tag { background: var(--cream); border: 0; border-radius: 5px; box-shadow: 0 0 0 1.5px var(--edge), 6px 7px 0 var(--under); }
.pl-tag { box-shadow: 0 0 0 1.5px var(--edge), 4px 4px 0 var(--under); color: var(--ink); }
/* What is pressed is bone-white on either ground, as the stops are. */
.hf .pl-feed .hf-plain { color: var(--game-ink); background: var(--press); border-radius: 5px; box-shadow: 0 0 0 1.5px var(--edge), 4px 5px 0 var(--under); } .hf .pl-feed .hf-plain:hover:not(:disabled) { background: var(--game-raised); }
.pl-city { background: var(--game-bone); border: 1.5px solid var(--edge); color: var(--game-ink); transform: none; box-shadow: 5px 6px 0 var(--under); }
/* What a ship may carry lies on the plate itself. */ .pl-may .hf-row > :is(button, span) { background: none; } .pl-carried > span { position: relative; overflow: hidden; display: grid; justify-items: center; align-items: start; } .pl-carried > span:has(> img) { mask-image: linear-gradient(#000 80%, transparent); } .pl-carried .hf-organ { display: grid; place-items: center; } .pl-carried .hf-organ > img { width: 100%; height: 100%; object-fit: contain; } .pl-carried > span > .hf-grip-of { left: 0; top: 0; color: var(--ink); } .pl-carried > span > .hf-grip-of b { text-shadow: 0 0 .1em var(--under), 0 0 .2em var(--under), 0 0 .34em var(--under); }
.pl-sign { overflow: visible; } .pl-sign > image { filter: drop-shadow(0 0 .8px #f3cfc0) brightness(1.14); transition: filter .18s; } .pl-stop[data-open="false"]:not([data-lit="true"], [data-next="true"]) .pl-sign > image { filter: brightness(.8); } .pl-stop[data-off="true"] .pl-sign.pl-sign > image { filter: brightness(.42) saturate(.7); }
.pl-stop[data-open="false"] .pl-sign, .pl-stop[data-off="true"] .pl-sign { filter: none; } .pl-stop[data-open="false"] .pl-ships { opacity: 1; } .pl-stop[data-off="true"] :is(.pl-ships, .pl-sign > g) { opacity: .4; } .pl-stop[data-off="true"] .pl-sign > circle { stroke-opacity: .4; fill: color-mix(in srgb, var(--disc, var(--game-chalk)) 40%, var(--space)); }
/* The fine ends of the vessels, and the stop that calls. */
.pl-ways .v-twig { fill: #8d5f6d; opacity: .62; } .pl-ways[data-pointed="true"] .v-twig { opacity: .3; }
.pl-calls { position: absolute; width: 0; height: 0; pointer-events: none; } .pl-calls::before { content: ""; position: absolute; left: -29px; top: -29px; width: 58px; height: 58px; border-radius: 50%; box-shadow: 0 0 0 3px #fbe6d2, 0 0 30px 9px rgb(251 214 196 / .62); animation: pl-breathes 2.1s cubic-bezier(.45, 0, .55, 1) infinite alternate; } @keyframes pl-breathes { from { transform: scale(.94); opacity: .4; } to { transform: scale(1.12); opacity: 1; } }
.pl[data-still] .pl-calls::before { animation: none; } @media (prefers-reduced-motion: reduce) { .pl-calls::before { animation: none; } }
.pl-hint { position: absolute; left: 0; right: 0; bottom: 30px; margin: 0; text-align: center; font-size: 17px; color: #c3a5ab; pointer-events: none; }
.hf .pl-new { position: absolute; z-index: 3; left: 40px; bottom: 24px; min-height: 40px; font-size: 18px; }
.pl-head > span { text-shadow: none; color: #d9bcb8; }
.hf[data-page="chart"] .hf-undo.hf-undo:disabled { visibility: hidden; }
/* The city hangs in the dark without a box, and goes over into it (asked for so, 2026-12-23). */
.pl-city { background: none; border: 0; box-shadow: none; color: var(--game-chalk); /* an orbit goes by behind the words */ text-shadow: 0 0 2px #180a1a, 0 0 4px #180a1a, 0 0 6px #180a1a, 0 0 10px #180a1a; } .pl-city > span { -webkit-mask-image: radial-gradient(closest-side, #000 46%, transparent); mask-image: radial-gradient(closest-side, #000 46%, transparent); }
`;

/** The title of the trial: what the ways on are stands in the middle over all of them, under her and on the dark (asked for so, 2026-12-23). */
export const TITLE_CSS = `
.hf:not([data-form="phone"]) .hf-new { display: block; } .hf:not([data-form="phone"]) .hf-new > small { position: absolute; left: 50%; bottom: 100%; width: auto; margin-bottom: 9px; translate: -50% 0; }
`;

/** The bar on every page in the same dark plum as over the chart, and the dark she comes out of (the trial, asked for so, 2026-12-23). */
export const BAR_CSS = `
.hf .hf-bar { --game-chalk: ${INK.chalk}; --game-city: ${INK.city}; --game-lamp: ${INK.lamp}; background: linear-gradient(180deg, rgb(23 10 23 / .92), rgb(23 10 23 / .7) 74%, transparent); }
.hf-dark { position: absolute; z-index: 4; inset: -2px; background: #0d0310; pointer-events: none; transition: opacity .6s cubic-bezier(.4, 0, .5, 1); } .hf-dark[data-up="true"] { opacity: 0; }
[data-page="fight"] :is(.hf-foot, .hf-undo) { transition: opacity .6s cubic-bezier(.4, 0, .5, 1); } .hff-note { transition: opacity .3s .7s; } [data-dark] :is([data-page="fight"] :is(.hf-foot, .hf-undo), .hff-note) { opacity: 0; transition: none; }
@media (prefers-reduced-motion: reduce) { .hff-note { transition: none; } }
`;
