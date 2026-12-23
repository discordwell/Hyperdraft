// The chart as vessels, on a trial: bone-white, or nearly black. One switch, and both are whole.

import { CHART_CSS } from "./chart-css.ts";

export type GroundName = "pale" | "dark";
/** The switch. `?ground=dark` and `?ground=pale` show the one that is not set. */
const SET: GroundName = "pale";
const asked = typeof location === "undefined" ? null : new URLSearchParams(location.search).get("ground");
export const GROUND: GroundName = asked === "dark" || asked === "pale" ? asked : SET;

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

const pale: Hand = {
  space: ["#f8e6d5", "#f3dfd2", "#f1dcd2"], cone: "#dfc3c1", orbit: "rgb(84 78 104 / .62)",
  bands: ["#b795a1", "#8b5f75", "#5f5b72", "#a27a89", "#5f5b72", "#8b5f75", "#c4a5aa", "#6b6079", "#8b5f75", "#5f5b72"], night: "#33283f",
  ring: ["#cdb0b2", "#8b8194", "#dbbfbb", "#7c6d85", "#cbb0b4"], moons: [["#fbeee0", "#e2cdbe", "#b69c98"], ["#c79aa8", "#a16f84", "#6e4b62"], ["#c9c3cc", "#9c97a8", "#6a667b"], ["#f2ddcf", "#d5b4ad", "#a58088"]],
  mist: [0, 0.42, 0.4], line: "#4a3950",
  css: `
.pl, .pl-told, .pl-feed { --press: #fbf0e3; --ink: #2b1626; --faded: #6d5463; --chalk: #fdf3e7; --cream: #f6e6d6; --wine: #8c2433; --cost: #a72a22; --does: #3c5270; --melk: #cf6a24; --bitaxi: #3f9a6c; --court: #b3912f; --edge: #6d5064; --under: #dcbfb4; --bone: #ecd8c5; --disc: #fbf0e3; --rim: #84557c; --red: #a92f33; --redShade: #7d1f2b; --slate: #525f7d; --slateShade: #38415a; }
.v-case { stroke: var(--space); }
[data-flow="been"] .v-body { fill: #973a42; stroke: #5d1d2a; } [data-flow="been"] .v-shade { fill: #742834; } [data-flow="been"] .v-light { stroke: #c26a68; }
[data-flow="next"] .v-body { fill: #e8705a; stroke: #a53d3a; } [data-flow="next"] .v-shade { fill: #c9503f; } [data-flow="next"] .v-light { stroke: #ffc9b3; }
[data-flow="open"] .v-body { fill: #84557c; stroke: #84557c; } [data-flow="gone"] .v-body { fill: #a88f9a; stroke: #a88f9a; }
[data-flow="lit"] .v-body { fill: #5c1230; stroke: #330819; } [data-flow="lit"] .v-shade { fill: #3d0a20; } [data-flow="lit"] .v-light { stroke: #c4566a; }
[data-flow="later"] .v-body { fill: #f9e4d6; stroke: #5c1230; }
.v-ring { stroke: var(--space); } .v-day { stroke: #2b1626; }
.pl-craft { filter: none; }
.hf[data-page="chart"] .hf-bar { background: #2b1626; } .hf[data-page="chart"] .hf-undo.hf-undo { color: #2b1626; }`,
};
const dark: Hand = {
  space: ["#1a0c19", "#1b0e1d", "#22111f"], cone: "#140812", orbit: "rgb(214 170 164 / .5)",
  bands: ["#d9a99c", "#ae606f", "#74465d", "#c58a87", "#6b4460", "#ae606f", "#dcb0a3", "#7b4b66", "#ae606f", "#5d3a55"], night: "#1a0c19",
  ring: ["#9b6275", "#5d3a55", "#b3788a", "#4d3049", "#83506a"], moons: [["#fbe7d6", "#ddbfae", "#8f6d70"], ["#cf8391", "#ab5569", "#6b3149"], ["#b9abbd", "#8d7f98", "#55495f"], ["#eec9b8", "#cb978e", "#7e5160"]],
  mist: [0, 0.5, 0.45], line: "#120710",
  css: `
.pl, .pl-told, .pl-feed { --press: #ecd3c3; --ink: #f7e8d8; --faded: #c3a5ab; --chalk: #3a2233; --cream: #2c1827; --wine: #f3a493; --cost: #ff8f79; --does: #a9c3e2; --melk: #ee8437; --bitaxi: #58bd8b; --court: #dcb94e; --edge: #b98f94; --under: #0c040b; --bone: #e3c9b6; --disc: #2c1827; --rim: #e3c9b6; --red: #f08a76; --redShade: #c25a52; --slate: #dfd3dd; --slateShade: #a497ad; }
.v-case { stroke: var(--space); }
[data-flow="been"] .v-body { fill: #c04a40; stroke: #6a1f28; } [data-flow="been"] .v-shade { fill: #8c2f34; } [data-flow="been"] .v-light { stroke: #f0927f; }
[data-flow="next"] .v-body { fill: #e6b3a6; stroke: #8b5760; } [data-flow="next"] .v-shade { fill: #b98084; } [data-flow="next"] .v-light { stroke: #fff0e2; }
[data-flow="open"] .v-body { fill: #a26f7d; stroke: #a26f7d; } [data-flow="gone"] .v-body { fill: #644457; stroke: #644457; }
[data-flow="lit"] .v-body { fill: #fbe6d2; stroke: #a9686a; } [data-flow="lit"] .v-shade { fill: #dba79b; } [data-flow="lit"] .v-light { stroke: #ffffff; }
[data-flow="later"] .v-body { fill: #1a0c19; stroke: #fbe6d2; }
.v-ring { stroke: #1a0c19; } .v-day { stroke: #fff3e4; }
.pl-told .pl-sign, .pl-stop:not([data-off="true"]) .pl-sign { --disc: #ecd3c3; --red: #a82c33; --redShade: #75192a; --slate: #54496b; --slateShade: #352b48; --rim: #8b5760; }
.pl-craft { filter: drop-shadow(0 0 .8px #f3cfc0) drop-shadow(0 0 .8px #f3cfc0) brightness(1.18); }
.hf[data-page="chart"] .hf-bar { background: #0f060e; } .hf[data-page="chart"] .hf-undo.hf-undo { color: #f7e8d8; }`,
};
export const HAND: Hand = { pale, dark }[GROUND];

/** Cards and lines: flat planes with a sure edge, whatever the ground. */
export const SPINE_CSS = `${CHART_CSS}${HAND.css}
.hf[data-page="chart"] .hf-undo.hf-undo { text-shadow: none; }
.pl-ways .v-case { fill: none; stroke-linecap: round; } .pl-ways .v-body { stroke-width: 1; stroke-linejoin: round; } .pl-ways .v-light { fill: none; stroke-linecap: round; } .pl-ways [data-flow="later"] .v-body { stroke-width: 1.8; }
.pl-ways [data-flow="been"] .v-body, .pl-ways [data-flow="next"] .v-body, .pl-ways [data-flow="lit"] .v-body, .pl-ways [data-flow="later"] .v-body { stroke-width: 1.2; }
.pl-ways[data-pointed="true"] g { opacity: .34; } .pl-ways[data-pointed="true"] g:is([data-flow="lit"], [data-flow="later"]) { opacity: 1; }
.pl-ways .far { stroke: var(--edge); } .pl-ways .there { fill: var(--wine); } .pl-ways .lies { stroke: var(--red); stroke-width: 4; stroke-linecap: round; }
/* The line round a card is a shadow: a border takes its width from a row of parts that just fits, and the last of them fell off the page. */
.pl-told, .pl-tag { background: var(--cream); border: 0; border-radius: 5px; box-shadow: 0 0 0 1.5px var(--edge), 6px 7px 0 var(--under); }
.pl-tag { box-shadow: 0 0 0 1.5px var(--edge), 4px 4px 0 var(--under); color: var(--ink); }
/* What is pressed is bone-white on either ground, as the stops are. */
.hf .pl-feed .hf-plain { color: #2b1626; background: var(--press); border-radius: 5px; box-shadow: 0 0 0 1.5px var(--edge), 4px 5px 0 var(--under); } .hf .pl-feed .hf-plain:hover:not(:disabled) { background: #fff8ef; }
.pl-city { background: var(--bone); border: 1.5px solid var(--edge); color: #2b1626; transform: none; box-shadow: 5px 6px 0 var(--under); }
.pl-sign { overflow: visible; } .pl-stop[data-open="false"] .pl-sign, .pl-stop[data-off="true"] .pl-sign { filter: none; } .pl-stop[data-open="false"] .pl-ships { opacity: 1; } .pl-stop[data-off="true"] :is(.pl-ships, .pl-sign > g) { opacity: .4; } .pl-stop[data-off="true"] .pl-sign > circle { stroke-opacity: .4; fill: color-mix(in srgb, var(--disc) 40%, var(--space)); }
`;
