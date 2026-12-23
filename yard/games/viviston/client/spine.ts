// The chart in the hand of the open spine, on a trial: bone-white, or nearly black. One switch, and both are whole.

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
.pl, .pl-told { --ink: #2b1626; --faded: #6d5463; --chalk: #fdf3e7; --cream: #f6e6d6; --wine: #8c2433; --cost: #a72a22; --does: #3c5270; --melk: #cf6a24; --bitaxi: #3f9a6c; --court: #b3912f; --edge: #6d5064; --under: #dcbfb4; --bone: #ecd8c5; --boneLight: #fff6ea; --boneShade: #c3a59a; --disc: #fbf0e3; --discEdge: #a48b95; --red: #a92f33; --redShade: #7d1f2b; --slate: #525f7d; --slateShade: #38415a; --jointEdge: #5d4354; }
.v-case { stroke: var(--space); }
[data-flow="been"] .v-body { fill: #973a42; stroke: #5d1d2a; } [data-flow="been"] .v-shade { fill: #742834; } [data-flow="been"] .v-light { stroke: #c26a68; }
[data-flow="next"] .v-body { fill: #e8705a; stroke: #a53d3a; } [data-flow="next"] .v-shade { fill: #c9503f; } [data-flow="next"] .v-light { stroke: #ffc9b3; }
[data-flow="open"] .v-body { fill: #84557c; stroke: #84557c; } [data-flow="gone"] .v-body { fill: #a88f9a; stroke: #a88f9a; }
[data-flow="lit"] .v-body { fill: #5c1230; stroke: #330819; } [data-flow="lit"] .v-shade { fill: #3d0a20; } [data-flow="lit"] .v-light { stroke: #c4566a; }
[data-flow="later"] .v-body { fill: #f9e4d6; stroke: #5c1230; }
.v-twig { stroke: rgb(142 52 60 / .4); } .v-ring { stroke: var(--space); } .v-day { stroke: #2b1626; }
.pl-craft { filter: none; }
.hf[data-page="chart"] .hf-bar { background: #2b1626; } .hf[data-page="chart"] .hf-undo.hf-undo { color: #2b1626; }`,
};
const dark: Hand = {
  space: ["#1a0c19", "#1b0e1d", "#22111f"], cone: "#140812", orbit: "rgb(214 170 164 / .5)",
  bands: ["#d9a99c", "#ae606f", "#74465d", "#c58a87", "#6b4460", "#ae606f", "#dcb0a3", "#7b4b66", "#ae606f", "#5d3a55"], night: "#1a0c19",
  ring: ["#9b6275", "#5d3a55", "#b3788a", "#4d3049", "#83506a"], moons: [["#fbe7d6", "#ddbfae", "#8f6d70"], ["#cf8391", "#ab5569", "#6b3149"], ["#b9abbd", "#8d7f98", "#55495f"], ["#eec9b8", "#cb978e", "#7e5160"]],
  mist: [0, 0.5, 0.45], line: "#120710",
  css: `
.pl, .pl-told { --ink: #f7e8d8; --faded: #c3a5ab; --chalk: #3a2233; --cream: #2c1827; --wine: #f3a493; --cost: #ff8f79; --does: #a9c3e2; --melk: #ee8437; --bitaxi: #58bd8b; --court: #dcb94e; --edge: #b98f94; --under: #0c040b; --bone: #e3c9b6; --boneLight: #fff1e2; --boneShade: #a4827f; --disc: #2c1827; --discEdge: #8d6a72; --red: #f08a76; --redShade: #c25a52; --slate: #dfd3dd; --slateShade: #a497ad; --jointEdge: #120710; }
.v-case { stroke: var(--space); }
[data-flow="been"] .v-body { fill: #c04a40; stroke: #6a1f28; } [data-flow="been"] .v-shade { fill: #8c2f34; } [data-flow="been"] .v-light { stroke: #f0927f; }
[data-flow="next"] .v-body { fill: #e6b3a6; stroke: #8b5760; } [data-flow="next"] .v-shade { fill: #b98084; } [data-flow="next"] .v-light { stroke: #fff0e2; }
[data-flow="open"] .v-body { fill: #a26f7d; stroke: #a26f7d; } [data-flow="gone"] .v-body { fill: #644457; stroke: #644457; }
[data-flow="lit"] .v-body { fill: #fbe6d2; stroke: #a9686a; } [data-flow="lit"] .v-shade { fill: #dba79b; } [data-flow="lit"] .v-light { stroke: #ffffff; }
[data-flow="later"] .v-body { fill: #1a0c19; stroke: #fbe6d2; }
.v-twig { stroke: rgb(192 74 64 / .5); } .v-ring { stroke: #1a0c19; } .v-day { stroke: #fff3e4; }
.pl-craft { filter: drop-shadow(0 0 .8px #f3cfc0) drop-shadow(0 0 .8px #f3cfc0) brightness(1.18); }
.hf[data-page="chart"] .hf-bar { background: #0f060e; } .hf[data-page="chart"] .hf-undo.hf-undo { color: #f7e8d8; }`,
};
export const HAND: Hand = { pale, dark }[GROUND];

/** Cards, lines and joints: flat planes with a sure edge, whatever the ground. */
export const SPINE_CSS = `${CHART_CSS}${HAND.css}
.hf[data-page="chart"] .hf-undo.hf-undo { text-shadow: none; }
.pl-her { position: absolute; transform: translate(-50%, -50%); pointer-events: none; }
.pl-ways .v-case { fill: none; stroke-linecap: round; } .pl-ways .v-body { stroke-width: 1; stroke-linejoin: round; } .pl-ways .v-light { fill: none; stroke-linecap: round; } .pl-ways .v-twig { stroke-width: 1; stroke-linecap: round; } .pl-ways [data-flow="later"] .v-body { stroke-width: 1.8; }
.pl-ways [data-flow="been"] .v-body, .pl-ways [data-flow="next"] .v-body, .pl-ways [data-flow="lit"] .v-body, .pl-ways [data-flow="later"] .v-body { stroke-width: 1.2; }
.pl-ways[data-pointed="true"] g { opacity: .34; } .pl-ways[data-pointed="true"] g:is([data-flow="lit"], [data-flow="later"]) { opacity: 1; }
.pl-ways .far { stroke: var(--edge); } .pl-ways .there { fill: var(--wine); } .pl-ways .lies { stroke: var(--red); stroke-width: 4; stroke-linecap: round; }
.pl-told, .pl-tag { background: var(--cream); border: 1.5px solid var(--edge); border-radius: 5px; box-shadow: 5px 6px 0 var(--under); }
.pl-tag { box-shadow: 3px 3px 0 var(--under); color: var(--ink); }
.pl-city { background: var(--bone); border: 1.5px solid var(--edge); color: #2b1626; transform: none; box-shadow: 5px 6px 0 var(--under); }
.pl-stop[data-open="false"] .pl-sign, .pl-stop[data-off="true"] .pl-sign { filter: none; } .pl-stop[data-open="false"] .pl-ships { opacity: 1; } .pl-stop[data-off="true"] :is(.pl-sign, .pl-ships) { opacity: .4; }
`;
