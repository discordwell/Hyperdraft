// The site of the wiki in the game's own colours and type (packages/wiki/src/site/look.ts): the dark the pages stand in,
// the slate plates and cards with their bone letters, the brass of the trim and the act, and the verdigris of what she is
// about to touch, so of a link. Every colour is the skin's (client/skin/inks.ts).

import type { WikiLook } from "../../../packages/wiki/src/site/look.ts";
import { DISPLAY, PALETTE as p } from "../client/skin/inks.ts";

/** The plates' and cards' letters at a width that is read by the page. */
const READ = '"Helvetica Neue", Helvetica, Arial, sans-serif';
const words = { text: p.bone, head: p.bone, mark: p.verdigris, soft: p.pearl };

export const LOOK: WikiLook = {
  page: { ...words, fill: p.ink, foot: p.night, line: p.line },
  box: { ...words, fill: p.slateDeep, line: p.line },
  card: { ...words, fill: p.slate, line: p.rule },
  foe: p.rose,
  rarity: { uncommon: { ink: p.brassDeep, name: "bronze" }, rare: { ink: p.brass, name: "brass" } },
  // The war's light low behind a figure, as on the stage.
  behind: `radial-gradient(ellipse at 50% 104%, ${p.roseDeep} 0%, transparent 66%), linear-gradient(${p.slate}, ${p.night})`,
  shape: { card: "2 / 1", foe: "1 / 1" },
  front: "front",
  faces: { display: DISPLAY, text: READ, label: DISPLAY },
  sheet: `
h2, .kind, .diff-n { color: ${p.brass}; }
h1 { letter-spacing: 0.02em; }
.sitenav, .brand-name { letter-spacing: 0.04em; }
/* The front page opens on her, coming down the longest stair in the city; so high on a desk that her board is in it. */
.lead-tile { display: flex; flex-direction: column; justify-content: flex-end; min-height: clamp(380px, 48vw, 560px); padding: 22px 26px; }
.lead-tile .lt-pic { position: absolute; inset: 0; width: auto; }
.lead-tile .lt-pic img { object-fit: cover; object-position: 50% 30%; }
.lead-tile::after { content: ""; position: absolute; inset: 0; background: linear-gradient(15deg, ${p.ink} 12%, transparent 58%); }
.lead-tile .lt-kicker, .lead-tile .lt-title, .lead-tile .lt-sub { position: relative; z-index: 1; }
.lead-tile .lt-title { font-size: 34px; }
.lead-tile .lt-sub { max-width: 34em; }
/* A sign stands in the line of words in its own ink, as on a card. */
a.kw.kw-symbol, .sym, a.kw.kw-symbol:hover, .sym:hover { background: none; box-shadow: none; border-radius: 0; width: 1.5em; height: 1.35em; margin: 0; }
a.kw.kw-symbol svg.g, .sym svg.g { width: 1.4em; height: 1.4em; }
a.kw.kw-symbol:hover svg.g { outline: 1px solid ${p.verdigris}; outline-offset: 1px; border-radius: 3px; }
svg.gl-g, .tile-glyphs svg.g { background: ${p.slate}; border: 1px solid ${p.line}; border-radius: 5px; }
svg.gl-g { width: 38px; height: 38px; padding: 5px; }
.tile-glyphs svg.g { width: 38px; height: 38px; padding: 5px; }
.chip svg.g { width: 22px; height: 22px; }
/* What a card costs, dark on its disc. */
.cf-cost, .cf-up .cf-cost { background: ${p.verdigris}; color: ${p.night}; border-color: ${p.night}; }
/* The quick start names each kind of trick beside its sign. */
.diff a.kw.kw-symbol { display: inline; width: auto; vertical-align: baseline; white-space: nowrap; }
.diff a.kw.kw-symbol svg.g { vertical-align: -0.35em; }
.diff a.kw.kw-symbol .vh { position: static; width: auto; height: auto; clip: auto; margin-left: 0.2em; color: ${p.bone}; }
/* A part's picture has a ground of its own. */
.pic-relic { border-radius: 5px; background: none; }
.pic-relic img { object-fit: cover; padding: 0; }
.relic .pic-relic { border: 0; }
/* A place is as wide as the stage. */
.pic-place { aspect-ratio: 8 / 3; }
.hero.hero-place { grid-template-columns: minmax(0, 800px) minmax(0, 1fr); }
.hero-place dl.facts { grid-template-columns: minmax(0, 1fr); gap: 0; }
.hero-place dl.facts dd { margin-bottom: 10px; }
.cases-grid { grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); }
ul.strip:has(.pic-place) { grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); }
.pic-figure img { padding: 6% 6% 0; }
@media (max-width: 720px) { .lead-tile { min-height: 300px; padding: 16px; } .lead-tile .lt-pic { position: absolute; width: auto; aspect-ratio: auto; margin: 0; } .lead-tile::after { background: linear-gradient(${p.ink}00 20%, ${p.ink} 78%); } }
@media (max-width: 900px) { .hero.hero-place { grid-template-columns: minmax(0, 1fr); } }
`,
};
