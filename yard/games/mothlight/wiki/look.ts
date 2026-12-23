// The site of the wiki in the game's own inks and type (packages/wiki/src/site/look.ts): the night the pages stand in,
// moonlight for lines and quiet words, the lamp for what can be followed, and the cards' warm paper. Its letters are the
// game's own (client/fonts), carried in the sheet, so the site asks no other for them.

import { readFileSync } from "node:fs";
import type { WikiLook } from "../../../packages/wiki/src/site/look.ts";
import { INK as c } from "../client/skin/ink.ts";

const face = (family: string, file: string, weight: string): string =>
  `@font-face { font-family: "${family}"; font-weight: ${weight}; font-display: swap; src: url("data:font/woff2;base64,${readFileSync(new URL(`../client/fonts/${file}`, import.meta.url), "base64")}") format("woff2"); }`;
const DISPLAY = '"Gabriela", "Iowan Old Style", Georgia, serif', READ = '"Cabin", "Gill Sans", "Segoe UI", sans-serif';
const words = { text: c.paper, head: c.paper, mark: c.lamp, soft: c.mist, line: c.stone };

/** The picture the front page opens with, by its art key: the opening's first, Pip at the rail of a dark lighthouse. */
export const FRONT = "panel/harbour";

export const LOOK: WikiLook = {
  page: { ...words, fill: c.night, foot: c.depth },
  box: { ...words, fill: c.slate },
  card: { fill: c.card, text: c.ink, head: c.ink, mark: c.red, soft: c.dusk, line: c.stone },
  foe: c.violet,
  rarity: { uncommon: { ink: c.blue, name: "blue" }, rare: { ink: c.gold, name: "gold" } },
  // Moonlight on the water under it.
  behind: `radial-gradient(ellipse at 50% 100%, ${c.dusk} 0%, transparent 64%), linear-gradient(${c.depth}, ${c.night})`,
  shape: { card: "4 / 3", foe: "1 / 1" },
  front: FRONT,
  faces: { display: DISPLAY, text: READ, label: READ },
  sheet: `
${face("Gabriela", "gabriela-latin-400.woff2", "400")}
${face("Cabin", "cabin-latin-500.woff2", "400 600")}
${face("Cabin", "cabin-latin-700.woff2", "700")}
body { font-size: 17px; }
h1, h2, h3, .brand-name, .lt-title, .tile-title, .cf-title, .te-name, .tc-name, .rm-name, .gl-name { font-weight: 400; letter-spacing: 0; text-transform: none; }
/* The front page opens on Pip at the rail, looking for the ferry. */
.lead-tile { display: flex; flex-direction: column; justify-content: flex-end; min-height: 400px; padding: 22px 26px; }
.lead-tile .lt-pic { position: absolute; inset: 0; width: auto; }
.lead-tile .lt-pic img { object-fit: cover; object-position: 50% 40%; }
.lead-tile::after { content: ""; position: absolute; inset: 0; background: linear-gradient(12deg, ${c.night} 14%, transparent 56%); }
.lead-tile .lt-kicker, .lead-tile .lt-title, .lead-tile .lt-sub { position: relative; z-index: 1; }
.lead-tile .lt-sub { max-width: 34em; }
.cf-cost, .cf-up .cf-cost { background: ${c.lamp}; color: ${c.night}; border-color: ${c.night}; }
.pic-relic, .relic .pic-relic { border: 0; }
.pic-figure img { padding: 6% 6% 4%; }
@media (max-width: 720px) { .lead-tile { min-height: 300px; padding: 16px; } .lead-tile .lt-pic { position: absolute; width: auto; aspect-ratio: auto; margin: 0; } }
`,
};
