// The wiki's site in the game's own inks and letters (packages/wiki/src/site/look.ts): the night the roofs stand in, snow for what is written on it,
// the yellow of a token for what can be followed, and the cards' snow. Its letters are the game's own (../client/fonts), carried in the sheet.

import { readFileSync } from "node:fs";
import type { WikiLook } from "../../../packages/wiki/src/site/look.ts";
import { INK as c } from "../client/inks.ts";

const face = (family: string, file: string, weight: string): string =>
  `@font-face { font-family: "${family}"; font-weight: ${weight}; font-display: swap; src: url("data:font/woff2;base64,${readFileSync(new URL(`../client/fonts/${file}`, import.meta.url), "base64")}") format("woff2"); }`;
const DISPLAY = '"Sofia Cut", "Arial Narrow", Arial, sans-serif', READ = '"Sofia Words", "Trebuchet MS", Arial, sans-serif';
const words = { text: c.snow, head: c.snow, mark: c.light, soft: c.ice, line: c.mid };

/** The picture the front page opens with, by its art key: the game's cover. */
export const FRONT = "panel/cover";

export const LOOK: WikiLook = {
  page: { ...words, fill: c.night, foot: c.ink },
  box: { ...words, fill: c.room },
  card: { fill: c.snow, text: c.ink, head: c.ink, mark: c.red, soft: c.mid, line: c.ink },
  foe: c.blush,
  rarity: { uncommon: { ink: c.mid, name: "blue" }, rare: { ink: c.red, name: "red" } },
  behind: c.mid,
  shape: { card: "3 / 2", foe: "1 / 1" },
  front: FRONT,
  faces: { display: DISPLAY, text: READ, label: READ },
  sheet: `
${face("Sofia Cut", "sofia-cut.woff2", "800")}
${face("Sofia Words", "sofia-words.woff2", "500 700")}
body { font-size: 17px; }
h1, h2, h3, .brand-name, .lt-title, .tile-title, .cf-title, .te-name, .tc-name, .rm-name, .gl-name { font-weight: 800; letter-spacing: 0.02em; text-transform: uppercase; }
.lead-tile { display: flex; flex-direction: column; justify-content: flex-end; min-height: 400px; padding: 22px 26px; }
.lead-tile .lt-pic { position: absolute; inset: 0; width: auto; }
.lead-tile .lt-pic img { object-fit: cover; object-position: 50% 30%; }
.lead-tile .lt-kicker, .lead-tile .lt-title, .lead-tile .lt-sub { position: relative; z-index: 1; align-self: flex-start; padding: 2px 10px; background: ${c.night}; }
.lead-tile .lt-sub { max-width: 34em; }
.cf-cost, .cf-up .cf-cost { background: ${c.ink}; color: ${c.light}; border-color: ${c.ink}; border-radius: 0; }
.pic-figure img { padding: 5% 4% 0; }
.pic-figure.pic-big { aspect-ratio: auto; }
.pic-figure.pic-big img { height: auto; max-height: 480px; padding-bottom: 3%; }
.pic-relic img { padding: 13%; }
.pic-relic.pic-big { max-width: 300px; }
@media (max-width: 720px) { .lead-tile { min-height: 300px; padding: 16px; } .lead-tile .lt-pic { position: absolute; width: auto; aspect-ratio: auto; margin: 0; } }
`,
};
