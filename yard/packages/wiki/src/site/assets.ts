// The site's one stylesheet and its script. The look is the game's skin B, the
// pulp cover (client/src/shared/theme/skin-b.ts): pulp red and lemon yellow on
// warm paper, slate and charcoal, a charcoal copy offset under every chip and
// panel, League Gothic for display, Source Serif 4 for reading, Courier Prime
// for labels. No framework; the script sorts and filters, draws the tooltips,
// and searches the index the build writes as assets/search-index.js (a script,
// not a fetch, so search works from disk too).

import type { SearchEntry } from "./pages.ts";

export const CSS = `
/*
 * What stands in for a web face till it is here: a face any device has, made as wide and as tall as it, so that the lines
 * break where they will and nothing moves when it comes. Regression (2026-12-23, over a slow line): the sections stood in
 * two rows for two seconds, and then the whole page rose by one. Measured at the sizes they are used in: League Gothic
 * is 0.54 of Arial's width in capitals and 0.58 in small letters, Source Serif 4 1.12 of Times New Roman's where it is
 * large and 1.16 where it is small. A narrow face, where the device has one, is 0.82 of Arial's width and stands larger.
 */
@font-face { font-family: "League Gothic capitals till it comes, narrow"; src: local("Arial Narrow"), local("ArialNarrow"), local("Liberation Sans Narrow"); size-adjust: 66%; ascent-override: 147%; descent-override: 35%; line-gap-override: 0%; }
@font-face { font-family: "League Gothic till it comes, narrow"; src: local("Arial Narrow"), local("ArialNarrow"), local("Liberation Sans Narrow"); size-adjust: 71%; ascent-override: 136%; descent-override: 33%; line-gap-override: 0%; }
@font-face { font-family: "League Gothic capitals till it comes"; src: local("Arial"), local("Liberation Sans"), local("Roboto"); size-adjust: 54%; ascent-override: 179%; descent-override: 43%; line-gap-override: 0%; }
@font-face { font-family: "League Gothic till it comes"; src: local("Arial"), local("Liberation Sans"), local("Roboto"); size-adjust: 58%; ascent-override: 167%; descent-override: 40%; line-gap-override: 0%; }
@font-face { font-family: "Source Serif 4 till it comes"; src: local("Times New Roman"), local("Liberation Serif"); size-adjust: 114%; ascent-override: 91%; descent-override: 29%; line-gap-override: 0%; }
@font-face { font-family: "Courier Prime till it comes"; src: local("Courier New"), local("Liberation Mono"); ascent-override: 78%; descent-override: 34%; line-gap-override: 0%; }
:root {
  --red: #D2312B;
  --yellow: #F2D03C;
  --cream: #F3ECDA;
  --paper: #F6F1E3;
  --charcoal: #26272B;
  --ink: #1D1A19;
  --slate: #3E5268;
  --slate-dark: #253140;
  --deep-red: #7E2420;
  --chip-red: #C62C27;
  --grey: #8A8D90;
  --green: #3D6B45;
  --line: #d8ccb0;
  --muted: #5b5a57;
  --display: "League Gothic", "League Gothic capitals till it comes, narrow", "League Gothic capitals till it comes", "Arial Narrow", system-ui, sans-serif;
  --serif: "Source Serif 4", "Source Serif 4 till it comes", Georgia, serif;
  --mono: "Courier Prime", "Courier Prime till it comes", ui-monospace, monospace;
  --cut: var(--paper);
  --rarity-uncommon: #3f78b0;
  --rarity-uncommon-corner: #a6c8ea;
  --rarity-rare: #c9a52c;
  color-scheme: light;
}
* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body { margin: 0; background: var(--paper); color: var(--ink); font: 17px/1.55 var(--serif); overflow-x: hidden; }
a { color: var(--deep-red); text-decoration-thickness: 1px; text-underline-offset: 2px; }
a:hover { color: var(--red); text-decoration-thickness: 2px; }
.vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
.sprite, .defs { position: absolute; width: 0; height: 0; overflow: hidden; }
/* A long press shows the tooltip; iOS's own link preview would cover it. */
[data-tip] { -webkit-touch-callout: none; }
svg.g { width: 1.05em; height: 1.05em; fill: currentColor; vertical-align: -0.16em; flex: none; }

/* Masthead: the cover's slate band, the title in yellow on a charcoal copy, a red rule. */
.masthead { background: var(--slate-dark); color: var(--cream); border-bottom: 6px solid var(--red); }
.masthead-inner { max-width: 1400px; margin: 0 auto; padding: 12px 16px 6px; display: flex; flex-wrap: wrap; gap: 10px 24px; align-items: center; justify-content: space-between; }
.brand { color: var(--yellow); text-decoration: none; display: inline-flex; align-items: baseline; gap: 12px; }
.brand:hover { color: var(--yellow); }
/* A game that asks for its title as its manifest writes it gets it so, not in capitals (own.ts titleAsWritten; W1 r1
   p1, looker-screen 3; delve's LN672: "Delve!"). */
.brand-name { font: 44px/1 var(--display); text-transform: uppercase; letter-spacing: 0.02em; text-shadow: 3px 3px 0 var(--charcoal); }
.brand-name.as-written { text-transform: none; }
.brand-tag { font: 13px var(--mono); color: var(--cream); text-transform: uppercase; letter-spacing: 0.14em; }
/* The nav wraps to a second row where its links do not fit, never scrolling them out of sight (W1 r1 p1, looker-screen
   11: with the web fonts blocked, Manual was out of view at 1024). Its labels and the type line, stamp and kinds are
   13px at least (looker-screen 12). */
.sitenav { max-width: 1400px; margin: 0 auto; padding: 0 16px 8px; display: flex; flex-wrap: wrap; gap: 2px 18px; font: 20px/1.3 var(--display); text-transform: uppercase; letter-spacing: 0.03em; }
.sitenav a { color: var(--cream); text-decoration: none; padding: 2px 0; border-bottom: 3px solid transparent; white-space: nowrap; }
.sitenav a:hover, .sitenav a[aria-current="page"] { color: var(--yellow); border-bottom-color: var(--yellow); }
.search { position: relative; flex: 1 1 240px; max-width: 420px; }
.search input { width: 100%; font: 15px var(--mono); padding: 8px 10px; background: var(--cream); color: var(--ink); border: 2px solid var(--charcoal); border-radius: 0; box-shadow: 3px 3px 0 var(--charcoal); }
.search input:focus { outline: 3px solid var(--yellow); outline-offset: 0; }
.results { position: absolute; z-index: 30; left: 0; right: 0; top: 100%; margin: 6px 0 0; padding: 0; list-style: none; background: var(--paper); color: var(--ink); border: 2px solid var(--charcoal); box-shadow: 5px 5px 0 var(--charcoal); max-height: 70vh; overflow: auto; }
.results li a { display: block; padding: 8px 12px; color: var(--ink); text-decoration: none; border-bottom: 1px solid var(--line); }
.results li a:hover, .results li a:focus, .results li.active a { background: #f2d03c55; outline: none; }
.results .r-kind { display: block; font: 13px var(--mono); text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted); }
.results .r-snip { display: block; font-size: 14px; color: var(--muted); }
.results .r-none { padding: 8px 12px; color: var(--muted); font-style: italic; }

main { max-width: 1100px; margin: 0 auto; padding: 18px 16px 56px; }
main.wide { max-width: 1400px; }
/* The starter deck: each card with its copies over it and its keywords' counts under it. */
.starter-card { list-style: none; }
.starter-card .copies { margin: 0 0 4px; font: 20px/1 var(--display); text-transform: uppercase; color: var(--slate-dark); }
.starter-card .small { margin: 6px 0 0; }
/* The face keeps its own height here: a gallery's full-height face pushed the counts under it onto the next row's card
   and the page's sentences (W1 r1 p1, looker-screen 2). */
.starter-card .faces { height: auto; }

/* A wide screen gives the galleries more columns (W1 r2, looker-screen 12: a column of about 1,070 px at 2560). */
@media (min-width: 1920px) { main.wide, .masthead-inner, .sitenav { max-width: 1760px; } main { max-width: 1240px; } }
.crumbs { font: 13px var(--mono); text-transform: uppercase; letter-spacing: 0.06em; color: var(--muted); }
.crumbs a { color: var(--muted); }
.kind { margin: 12px 0 0; font: 13px var(--mono); text-transform: uppercase; letter-spacing: 0.14em; color: var(--red); }
h1 { font: clamp(40px, 7vw, 64px)/0.98 var(--display); text-transform: uppercase; color: var(--slate-dark); margin: 4px 0 12px; text-shadow: 3px 3px 0 var(--yellow); letter-spacing: 0.01em; }
h1.as-written { text-transform: none; }
h1.h1-long { font-size: clamp(28px, 3.6vw, 40px); line-height: 1.02; }
h2 { font: 30px/1.05 var(--display); text-transform: uppercase; color: var(--red); margin: 30px 0 10px; padding-top: 8px; border-top: 3px solid var(--slate-dark); letter-spacing: 0.02em; }
h3 { font: 23px/1.1 var(--display); text-transform: uppercase; color: var(--slate-dark); margin: 20px 0 6px; }
.lede { font-size: 19px; max-width: 46em; margin: 0 0 16px; }
.muted { color: var(--muted); }
.small { font-size: 14px; }
ul.plain { padding-left: 1.2em; }

/* Glossary links: a dotted red underline; a status leads with its glyph; a symbol is its glyph on a slate chip. */
a.kw, a.ent { color: inherit; text-decoration: underline dotted var(--red); text-decoration-thickness: 2px; text-underline-offset: 3px; }
a.ent { text-decoration-style: solid; text-decoration-color: #d2312b66; }
a.kw:hover, a.kw:focus, a.ent:hover, a.ent:focus { color: var(--red); }
a.kw-status svg.g { margin-right: 2px; color: var(--red); }
a.kw-symbol:not(.chip), .sym { display: inline-grid; place-items: center; width: 1.45em; height: 1.45em; border-radius: 50%; background: var(--slate-dark); color: var(--cream); --cut: var(--slate-dark); text-decoration: none; vertical-align: -0.32em; box-shadow: 1px 1px 0 var(--charcoal); margin: 0 1px; }
a.kw-symbol:not(.chip):hover, a.sym:hover { background: var(--red); color: var(--cream); --cut: var(--red); }
a.kw-symbol:not(.chip) svg.g, .sym svg.g { width: 0.95em; height: 0.95em; vertical-align: 0; }

/* Tooltip. It stands in the page, so a held one stays by its word as the page scrolls (W1 r2, looker-screen 7). The
   first, until it is held, lets the pointer through to the words under it (looker-screen 5: a rule word on the next line
   could not be hovered); a right click on its word holds it, and then the pointer can move into it (LN536). */
.struck-out { display: inline-block; width: 2.6em; height: 0.74em; overflow: hidden; white-space: nowrap; background: #000; color: #000; text-shadow: none; box-shadow: 0 0 0 1px #dcf0f2; }
.tip { position: absolute; z-index: 50; max-width: min(320px, calc(100vw - 24px)); background: var(--paper); color: var(--ink); border: 2px solid var(--charcoal); box-shadow: 5px 5px 0 var(--charcoal); padding: 10px 12px; font: 15px/1.4 var(--serif); }
.tip.held { border-color: var(--red); box-shadow: 5px 5px 0 var(--red); }
#tip:not(.held) { pointer-events: none; }
.tip[id^="tip-"] { z-index: 51; }
.tip .tip-k { display: block; font: 13px var(--mono); text-transform: uppercase; letter-spacing: 0.12em; color: var(--red); }
.tip .tip-n { display: flex; align-items: center; gap: 6px; font: 24px/1.05 var(--display); text-transform: uppercase; color: var(--slate-dark); margin: 2px 0 4px; }
.tip .tip-n svg { width: 22px; height: 22px; fill: currentColor; }
.tip p { margin: 0; }
.tip .tip-f { margin-top: 6px; font: italic 14px/1.35 var(--serif); color: var(--muted); }

/* Pictures: the game's art; without it, a drawn slate ground. */
.pic { display: block; position: relative; overflow: hidden; background: linear-gradient(160deg, var(--slate) 0%, var(--slate-dark) 70%); }
.pic img { display: block; width: 100%; height: 100%; object-fit: cover; }
.pic img:not([src]) { visibility: hidden; }
.pic-figure { aspect-ratio: 3 / 4; background: radial-gradient(ellipse at 50% 92%, #3e5268 0%, var(--slate-dark) 55%, var(--charcoal) 100%); }
.pic-figure img { object-fit: contain; object-position: 50% 100%; }
.pic-bust { aspect-ratio: 1; border-radius: 50%; border: 3px solid var(--slate-dark); background: radial-gradient(circle at 50% 35%, var(--slate) 0%, var(--slate-dark) 75%); }
.pic-bust img { object-fit: cover; object-position: 50% 20%; }
/* A person with no portrait shows the full figure, its head in the circle; one painted into a place shows the place. */
.pic-as-figure img { object-fit: cover; object-position: 50% 4%; transform: scale(1.9); transform-origin: 50% 8%; }
.pic-as-place img { object-fit: cover; transform: scale(2.4); }
.pic-relic { aspect-ratio: 1; background: radial-gradient(circle, var(--cream) 0%, #e8dcc0 70%); border-radius: 50%; }
.pic-relic img { object-fit: contain; padding: 6%; }
.pic-place { aspect-ratio: 16 / 9; }
.pic-big { width: 100%; max-width: 360px; }
.pic-thumb { width: 100%; aspect-ratio: 4 / 3; }

/* A card's face, as skin B draws it: slate frame, cream face, the type's colour on the name bar, cost on a yellow disc. */
.cardface { --bar: var(--slate); position: relative; display: flex; flex-direction: column; background: var(--cream); border: 3px solid var(--slate-dark); border-radius: 9px; box-shadow: 4px 4px 0 var(--charcoal); overflow: visible; min-height: 100%; }
.cf-attack { --bar: var(--red); }
.cf-skill { --bar: var(--slate); }
.cf-habit { --bar: var(--green); }
.cf-junk { --bar: var(--grey); }
.cf-bar { background: var(--bar); color: var(--cream); padding: 5px 8px 4px 40px; border-radius: 6px 6px 0 0; min-height: 34px; display: flex; align-items: center; }
.cf-junk .cf-bar { color: var(--ink); padding-left: 10px; }
.cf-title { font: 22px/1 var(--display); text-transform: uppercase; color: inherit; text-decoration: none; letter-spacing: 0.02em; }
.cf-plus { font-weight: 400; font-size: 1.4em; line-height: 0; vertical-align: -0.09em; margin-left: 1px; color: var(--yellow); -webkit-text-stroke: 0.05em currentColor; }
a.cf-title:hover { color: var(--yellow); }
.cf-cost { position: absolute; left: -8px; top: -9px; width: 40px; height: 40px; border-radius: 50%; background: var(--yellow); border: 3px solid var(--slate-dark); color: var(--slate-dark); font: 26px/34px var(--display); text-align: center; box-shadow: 2px 2px 0 var(--charcoal); }
.cf-up .cf-cost { background: var(--yellow); }
.cf-up .cf-title::after { content: ""; }
.cf-art { aspect-ratio: 5 / 3; border-top: 2px solid var(--slate-dark); border-bottom: 2px solid var(--slate-dark); }
.cf-type { font: 13px var(--mono); text-transform: uppercase; letter-spacing: 0.14em; color: var(--slate); text-align: center; padding-top: 4px; }
.cf-text { flex: 1; margin: 0; padding: 4px 12px 6px; font: 15px/1.4 var(--serif); text-align: center; }
.cf-syms { display: flex; justify-content: center; gap: 6px; padding: 0 8px 10px; min-height: 12px; }
.cf-syms .sym { width: 30px; height: 30px; font-size: 20px; }
.cf-up { box-shadow: 4px 4px 0 var(--red); }
/* A card's rarity (faces.ts rarityCorner; the game's shared/ui/card/rarity.tsx and skin B's inks): a printed corner on
   the face's top right and the frame in its ink, an uncommon's corner small and pale blue with a diamond in a blue
   frame, a rare's large and gold with a star in a gold frame. An upgraded face keeps its rarity's frame and shows the
   upgrade by its red shadow (the tidy look, 2026-12-06: it took the red frame in place of the gold). */
.cardface[data-rarity="uncommon"] { border-color: var(--rarity-uncommon); }
.cardface[data-rarity="rare"] { border-color: var(--rarity-rare); }
.rarity-corner { position: absolute; top: -3px; right: -3px; width: 28px; height: 28px; display: block; z-index: 1; overflow: hidden; border-top-right-radius: 9px; }
.cardface[data-rarity="rare"] > .rarity-corner { width: 40px; height: 40px; }
.rarity-corner svg { display: block; width: 100%; height: 100%; }
.rarity-corner path { fill: var(--rarity-uncommon-corner); }
.rarity-corner[data-rarity-mark="rare"] path { fill: var(--rarity-rare); }
.rarity-corner path.g { fill: var(--ink); }
.rarity-glyph[data-rarity="uncommon"] { color: var(--rarity-uncommon); }
.rarity-glyph[data-rarity="rare"] { color: var(--rarity-rare); }
.rarity-sample { position: relative; display: inline-block; vertical-align: middle; width: 46px; height: 34px; margin-right: 10px; background: var(--cream); border: 2px solid var(--ink); }
.rarity-sample[data-rarity="uncommon"] { border-color: var(--rarity-uncommon); }
.rarity-sample[data-rarity="rare"] { border-color: var(--rarity-rare); }
.rarity-sample[data-rarity="rare"] > .rarity-corner { width: 30px; height: 30px; border-radius: 0; }
.rarity-sample[data-rarity="uncommon"] > .rarity-corner { width: 21px; height: 21px; border-radius: 0; }

.faces { position: relative; height: 100%; }
.faces.has-up > .cf-up { display: none; }
.faces.has-up:has(.up-tab:hover) > .cardface:first-child, .faces.flip > .cardface:first-child, .show-up .faces.has-up:not(.flip) > .cardface:first-child { display: none; }
.faces.has-up:has(.up-tab:hover) > .cf-up, .faces.flip > .cf-up, .show-up .faces.has-up:not(.flip) > .cf-up { display: flex; }
.show-up .faces.flip > .cf-up { display: none; }
.show-up .faces.flip > .cardface:first-child { display: flex; }
.up-tab { position: absolute; bottom: -10px; right: -8px; width: 34px; height: 34px; border-radius: 50%; border: 3px solid var(--slate-dark); background: var(--red); color: var(--yellow); font: 26px/1 var(--display); cursor: pointer; box-shadow: 2px 2px 0 var(--charcoal); padding: 0; z-index: 2; }
.up-tab:hover, .up-tab[aria-pressed="true"] { background: var(--yellow); color: var(--red); }

/* Galleries. */
.filters { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: end; padding: 12px 14px; margin: 8px 0 18px; background: var(--slate-dark); color: var(--cream); box-shadow: 4px 4px 0 var(--charcoal); position: sticky; top: 0; z-index: 20; }
.filters .f { display: flex; flex-direction: column; gap: 2px; font: 13px var(--mono); text-transform: uppercase; letter-spacing: 0.1em; }
.filters select, .filters input[type=search] { font: 15px var(--serif); padding: 5px 6px; border: 2px solid var(--charcoal); background: var(--cream); color: var(--ink); border-radius: 0; min-width: 7em; }
.filters .f-q input { min-width: 12em; }
.filters .f-check { flex-direction: row; align-items: center; gap: 6px; padding-bottom: 6px; font-size: 13px; }
.filters .f-check input { width: 18px; height: 18px; accent-color: var(--yellow); }
.filters .count { font: 22px var(--display); color: var(--yellow); margin-left: auto; padding-bottom: 2px; }
.filters .fold { display: none; }
ul.gallery { list-style: none; padding: 0; margin: 0; display: grid; gap: 22px 18px; }
.cards-grid { grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); }
.relics-grid { grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); }
.enemies-grid { grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); }
.cases-grid { grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); }
.people-grid { grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); }
.small-grid { grid-template-columns: repeat(auto-fill, minmax(160px, 1fr)); }
.g-item[hidden] { display: none; }
.g-item.spoils:not(.shown) { display: none; }
.g-none { margin: 18px 0; font: italic 16px/1.4 var(--serif); color: var(--muted); }

.relic { display: flex; gap: 12px; align-items: flex-start; background: var(--cream); border: 3px solid var(--slate-dark); box-shadow: 4px 4px 0 var(--charcoal); padding: 10px; height: 100%; }
.relic .pic-relic { width: 84px; flex: none; }
.rm-body { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.rm-name { font: 23px/1 var(--display); text-transform: uppercase; color: var(--slate-dark); text-decoration: none; }
a.rm-name:hover { color: var(--red); }
.rm-rarity { font: 13px var(--mono); text-transform: uppercase; letter-spacing: 0.12em; color: var(--red); }
.rm-text { margin: 4px 0 0; font-size: 15px; line-height: 1.4; }
.rm-boss { border-color: var(--red); }
.rm-rare .rm-rarity, .rm-boss .rm-rarity { font-weight: 700; }

.tile-enemy { display: flex; flex-direction: column; height: 100%; background: var(--slate-dark); color: var(--cream); text-decoration: none; border: 3px solid var(--charcoal); box-shadow: 4px 4px 0 var(--charcoal); }
.tile-enemy:hover { color: var(--cream); border-color: var(--yellow); }
.te-name { font: 24px/1 var(--display); text-transform: uppercase; color: var(--yellow); padding: 8px 10px 0; }
.te-meta { font: 13px var(--mono); text-transform: uppercase; letter-spacing: 0.08em; padding: 2px 10px 6px; color: var(--cream); }
/* The chips sit at the tile's foot, so a meta line that wraps leaves a row's chips level (W1 r2, looker-screen 13). */
.te-chips { display: flex; flex-wrap: wrap; gap: 5px; padding: 0 8px 10px; margin-top: auto; }

/* Intent chips: red costs you, slate hardens the enemy, paper moves people, yellow touches the case. */
.chips { display: inline-flex; flex-wrap: wrap; gap: 4px; }
.chip { display: inline-flex; align-items: center; gap: 2px; padding: 1px 7px 1px 4px; border-radius: 999px; border: 2px solid; font: 18px/1.15 var(--display); box-shadow: 2px 2px 0 var(--charcoal); white-space: nowrap; }
.chip svg.g { width: 20px; height: 20px; vertical-align: 0; }
.chip b { font-weight: 400; }
/* A glyph the game gives no drawing: its name, small, where the drawing would stand. */
.chip-word { font: 13px/1.2 var(--mono); text-transform: uppercase; letter-spacing: 0.06em; padding: 0 3px 0 2px; }
.chip-harm, a.chip-harm:hover, a.chip-harm:focus { background: var(--chip-red); color: var(--cream); border-color: var(--cream); --cut: var(--chip-red); }
.chip-self, a.chip-self:hover, a.chip-self:focus { background: var(--slate); color: var(--cream); border-color: var(--cream); --cut: var(--slate); }
.chip-board, a.chip-board:hover, a.chip-board:focus { background: var(--paper); color: var(--ink); border-color: var(--ink); --cut: var(--paper); }
.chip-case, a.chip-case:hover, a.chip-case:focus { background: var(--yellow); color: var(--slate-dark); border-color: var(--slate-dark); --cut: var(--yellow); }
.chip-hurt, a.chip-hurt:hover, a.chip-hurt:focus { background: var(--paper); color: var(--red); border-color: var(--red); --cut: var(--paper); }
.chip-help, a.chip-help:hover, a.chip-help:focus { background: var(--slate); color: var(--cream); border-color: var(--yellow); --cut: var(--slate); }
ul.intents { list-style: none; padding: 0; margin: 8px 0; }
ul.intents a.chip:hover, ul.intents a.chip:focus { outline: 3px solid var(--yellow); outline-offset: 1px; }
.chips .chip[data-tip] { cursor: help; }
ul.intents li { display: grid; grid-template-columns: auto 1fr; gap: 2px 10px; padding: 8px 0; border-bottom: 1px solid var(--line); align-items: center; }
.in-name { font: 21px/1.1 var(--display); text-transform: uppercase; color: var(--slate-dark); }
.in-text { grid-column: 1 / -1; font-size: 15px; }
.intent { font-weight: 700; }

.tile-person { display: flex; flex-direction: column; align-items: center; gap: 6px; text-decoration: none; color: var(--ink); text-align: center; }
.tile-person .pic-bust { width: 120px; }
.tp-name { font: 20px/1.05 var(--display); text-transform: uppercase; color: var(--slate-dark); }
.person { display: flex; gap: 12px; align-items: flex-start; background: var(--cream); border: 3px solid var(--slate-dark); box-shadow: 4px 4px 0 var(--charcoal); padding: 12px; scroll-margin-top: 16px; }
.person:target { border-color: var(--red); }
.person-wide { grid-column: 1 / -1; }
.person .tile-person .pic-bust { width: 96px; }
.person-body p { margin: 0 0 4px; }
.pic-none { display: block; }
.people-strip .pic-bust { width: 88px; }

.tile-case { display: flex; flex-direction: column; text-decoration: none; color: var(--cream); background: var(--slate-dark); border: 3px solid var(--charcoal); box-shadow: 4px 4px 0 var(--charcoal); height: 100%; }
.tile-case:hover { border-color: var(--yellow); color: var(--cream); }
.tc-name { font: 23px/1.05 var(--display); text-transform: uppercase; color: var(--yellow); padding: 8px 10px 0; }
.tc-meta { font: 13px var(--mono); text-transform: uppercase; letter-spacing: 0.08em; padding: 2px 10px 10px; }
.tc-foes { font-size: 15px; line-height: 1.35; padding: 0 10px 10px; font-variant-numeric: tabular-nums; }
.place { border: 3px solid var(--slate-dark); box-shadow: 5px 5px 0 var(--charcoal); }
.hero.hero-place { grid-template-columns: minmax(0, 560px) minmax(0, 1fr); }

/* Strips of small pictures under a page: a card's deck, a relic's rarity, a case's people. */
ul.strip { list-style: none; padding: 0; margin: 8px 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(118px, 1fr)); gap: 12px; }
a.thumb, span.thumb { display: flex; flex-direction: column; gap: 4px; text-decoration: none; color: var(--ink); font: 17px/1.05 var(--display); text-transform: uppercase; }
.thumb .pic { border: 2px solid var(--slate-dark); box-shadow: 3px 3px 0 var(--charcoal); }
a.thumb:hover { color: var(--red); }

/* A page's head: the picture, and its facts beside it. */
.hero { display: grid; grid-template-columns: minmax(0, auto) minmax(0, 1fr); gap: 18px 28px; align-items: start; margin: 8px 0; }
/* A picture as wide as its column gives the column no width of its own: in Safari an auto column fell to 0 and the picture was gone. */
.hero.hero-figure { grid-template-columns: minmax(0, 360px) minmax(0, 1fr); }
.hero-side h2:first-of-type { margin-top: 10px; }
.card-pair { display: grid; grid-template-columns: repeat(2, minmax(0, 340px)); gap: 22px; }
.card-pair.card-one { grid-template-columns: minmax(0, 340px); }
.card-pair .cf-title { font-size: 27px; }
.card-pair .cf-text { font-size: 17px; }
.big-text { font-size: 21px; line-height: 1.45; margin-top: 0; }
dl.facts { display: grid; grid-template-columns: max-content 1fr; gap: 6px 16px; margin: 0 0 8px; }
dl.facts dt { font: 13px/1.9 var(--mono); text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted); }
dl.facts dd { margin: 0; }
dl.term-defs dt { margin-top: 10px; }
dl.term-defs dd { margin: 4px 0 0; }
.syms-inline { display: inline-flex; gap: 4px; }
a.chip, .chip.kw-term, .chip.kw-keyword, .chip.kw-status, .chip.kw-symbol { text-decoration: none; }
.chips-line a.chip, dl.term-defs a.chip { display: inline-flex; align-items: center; gap: 4px; padding: 2px 10px; border: 2px solid var(--slate-dark); border-radius: 999px; background: var(--cream); color: var(--slate-dark); font: 19px/1.1 var(--display); text-transform: uppercase; box-shadow: 2px 2px 0 var(--charcoal); }
.chips-line a.chip:hover, dl.term-defs a.chip:hover { background: var(--yellow); }
dd a.chip { display: inline-flex; align-items: center; gap: 4px; text-decoration: none; }

/* The glossary. */
.jump { font: 20px var(--display); text-transform: uppercase; }
dl.glossary { margin: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr)); gap: 12px 18px; }
.gl-entry { background: var(--cream); border: 2px solid var(--slate-dark); box-shadow: 3px 3px 0 var(--charcoal); padding: 10px 12px; scroll-margin-top: 16px; }
.gl-entry:target { border-color: var(--red); box-shadow: 4px 4px 0 var(--red); }
.gl-entry > dt { display: flex; align-items: center; gap: 8px; }
.gl-name { font: 26px/1 var(--display); text-transform: uppercase; color: var(--slate-dark); }
.gl-kind { font: 13px var(--mono); text-transform: uppercase; letter-spacing: 0.12em; color: var(--red); margin-left: auto; }
.gl-chip { box-shadow: none; padding: 2px 4px; }
svg.gl-g { width: 30px; height: 30px; padding: 4px; border-radius: 50%; background: var(--slate-dark); color: var(--cream); --cut: var(--slate-dark); }
.gl-entry > dd { margin: 6px 0 0; }
.gl-entry dd p { margin: 0; }
.gl-asked { margin: 8px 0; }
.gl-asked dt { font-weight: 700; margin-top: 6px; }
.gl-asked dd { margin: 0; }
.gl-meta { margin-top: 6px !important; font-size: 14px; color: var(--muted); }
.gl-meta .fam { font-style: italic; }
.gl-meta .own { font: 13px var(--mono); text-transform: uppercase; letter-spacing: 0.1em; background: var(--yellow); color: var(--slate-dark); padding: 1px 6px; }
.gl-more { display: block; margin-top: 2px; }
dl.glossary dt[id] { scroll-margin-top: 16px; }
/* A flag: its name over its lines, in one entry (W1 r2, looker-screen 10: each name stood 17 px over its sentence). */
.flag-entry dt { display: block; font: 22px/1.1 var(--display); text-transform: uppercase; color: var(--slate-dark); }
.flag-entry dd p + p { margin-top: 6px; }

/* How it differs. */
ul.standard { padding-left: 1.2em; }
ul.standard li { margin: 4px 0; }
.diffs { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 460px), 1fr)); gap: 14px 18px; }
.diff { background: var(--cream); border: 3px solid var(--slate-dark); box-shadow: 4px 4px 0 var(--charcoal); padding: 12px 14px; }
.diff h3 { margin: 0 0 6px; display: flex; align-items: center; gap: 10px; color: var(--slate-dark); }
.diff-n { display: inline-grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; background: var(--red); color: var(--yellow); font: 24px/1 var(--display); box-shadow: 2px 2px 0 var(--charcoal); flex: none; }
.diff p { margin: 0 0 6px; }
.diff-rules { font: 13px var(--mono); color: var(--muted); }
.next { font-size: 19px; margin-top: 24px; }

/* Rules. */
.badge { display: inline-block; font: 13px/1.4 var(--mono); text-transform: uppercase; letter-spacing: 0.1em; padding: 1px 6px; vertical-align: 0.12em; }
.badge-order { background: var(--slate-dark); color: var(--yellow); }
.stamp { display: inline-block; font: 13px var(--mono); text-transform: uppercase; letter-spacing: 0.1em; padding: 1px 6px; border: 2px solid var(--red); color: var(--red); font-weight: 700; transform: rotate(-2deg); }
ol.rules { list-style: none; padding: 0; margin: 12px 0; }
.rule { display: grid; grid-template-columns: 2.6em 1fr; gap: 0 12px; padding: 10px 0; border-bottom: 1px solid var(--line); scroll-margin-top: 16px; }
.rule:target { background: #f2d03c40; }
.rule-n { display: inline-grid; place-items: center; width: 2.3em; height: 2.3em; border-radius: 50%; background: var(--slate-dark); color: var(--cream); font: 18px/1 var(--display); }
.rule-order .rule-n { background: var(--red); color: var(--yellow); }
.rule-body p { margin: 0; }
.rule-meta { margin-top: 4px !important; font-size: 14px; color: var(--muted); }
a.rule-ref { font-family: var(--mono); font-size: 0.9em; }
ol.toc { list-style: none; padding: 0; columns: 2 260px; }
ol.toc li { padding: 6px 0; border-bottom: 1px solid var(--line); break-inside: avoid; font: 22px/1.1 var(--display); text-transform: uppercase; }
ol.toc li .small { font: 13px var(--mono); text-transform: none; }
.pager { display: flex; justify-content: space-between; gap: 12px; margin-top: 30px; font: 20px var(--display); text-transform: uppercase; flex-wrap: wrap; }
.chips-line { margin: 4px 0 12px; display: flex; flex-wrap: wrap; gap: 8px; }
table.mini { border-collapse: collapse; margin: 8px 0 16px; font-size: 15px; }
table.mini caption { text-align: left; font: 13px var(--mono); text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted); padding-bottom: 4px; }
table.mini th, table.mini td { border: 1px solid var(--line); padding: 3px 12px; text-align: center; }
table.mini th { background: var(--slate-dark); color: var(--cream); font: 16px var(--display); text-transform: uppercase; }
/* A thing's chance by the end of each act, and how often each that can bring it has it (pages.ts \`comesFrom\`). */
.odds-ends { display: flex; flex-wrap: wrap; gap: 4px 34px; margin: 4px 0 2px; }
.odds-ends div { display: flex; align-items: baseline; gap: 8px; }
.odds-ends dt { color: var(--muted); font-size: 15px; }
.odds-ends dd { margin: 0; font-size: 26px; font-weight: 700; font-variant-numeric: tabular-nums; }
table.odds { border-collapse: collapse; margin: 10px 0 14px; font-size: 16px; font-variant-numeric: tabular-nums; }
table.odds caption { text-align: left; color: var(--muted); padding-bottom: 2px; }
table.odds th, table.odds td { text-align: left; font-weight: 400; padding: 4px 20px 4px 0; border-top: 1px solid var(--line); }
table.odds thead th { border: 0; color: var(--muted); font-size: 14px; }
table.odds .n { text-align: right; padding: 4px 0 4px 24px; }

/* Tables. */
.filter input { font: 15px var(--serif); padding: 6px 8px; border: 2px solid var(--slate-dark); background: var(--cream); }
.table-wrap { overflow-x: auto; margin: 10px 0; }
table.sortable { border-collapse: collapse; width: 100%; font-size: 15px; }
table.sortable th { text-align: left; background: var(--slate-dark); color: var(--cream); }
table.sortable th button { all: unset; cursor: pointer; display: block; padding: 6px 8px; font: 17px var(--display); text-transform: uppercase; letter-spacing: 0.03em; }
table.sortable td { padding: 6px 8px; border-bottom: 1px solid var(--line); vertical-align: top; }
table.sortable tr:nth-child(even) td { background: #efe6cf; }

/* Spoilers. */
details.spoiler { border: 3px dashed var(--red); padding: 10px 14px; margin: 14px 0; background: var(--cream); }
details.spoiler > summary { cursor: pointer; font: 14px var(--mono); text-transform: uppercase; letter-spacing: 0.06em; }
details.spoiler[open] > summary { margin-bottom: 10px; }
.spoiler-name { border-top: none; margin-top: 4px; }

/* Cases. */
ol.steps li { margin: 6px 0; }
.on-fill { font-style: italic; }
.behaviour { margin: 6px 0; }

/* Home. */
.lead-tile { display: flex; flex-direction: column; gap: 4px; margin: 6px 0 22px; padding: 18px 22px; background: var(--red); color: var(--cream); text-decoration: none; border: 3px solid var(--charcoal); box-shadow: 6px 6px 0 var(--charcoal); }
.lead-tile:hover { color: var(--cream); transform: translate(-2px, -2px); box-shadow: 8px 8px 0 var(--charcoal); }
.lt-kicker { font: 13px var(--mono); text-transform: uppercase; letter-spacing: 0.16em; color: var(--yellow); }
.lt-title { font: clamp(36px, 6vw, 54px)/1 var(--display); text-transform: uppercase; color: var(--yellow); text-shadow: 3px 3px 0 var(--charcoal); }
.lt-sub { font-size: 18px; max-width: 46em; }
.tiles { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); gap: 18px; }
.tile { display: flex; flex-direction: column; gap: 4px; padding: 12px; border: 3px solid var(--slate-dark); background: var(--cream); color: var(--ink); text-decoration: none; box-shadow: 4px 4px 0 var(--charcoal); transition: transform 0.08s; }
.tile:hover { transform: translate(-2px, -2px); color: var(--ink); box-shadow: 6px 6px 0 var(--red); }
.tile-pics { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-bottom: 6px; }
.tile-pics .pic { border: 2px solid var(--slate-dark); }
/* A part's paintings side by side, as high as each other, with their captions. */
.paintings { display: flex; flex-wrap: wrap; gap: 16px; margin: 8px 0 16px; }
.paintings figure { margin: 0; }
.pic-painting { height: min(360px, 60vw); width: fit-content; max-width: 100%; border: 3px solid var(--slate-dark); }
.pic-painting img { width: auto; max-width: 100%; }
.paintings figcaption { font-size: 14px; margin-top: 4px; }
/* A part's pictures as the fight's page shows them, each with its number and what it says. */
.own-signs { list-style: none; margin: 4px 0 12px; padding: 0; display: flex; flex-wrap: wrap; gap: 6px 18px; }
.own-signs li { display: inline-flex; align-items: center; gap: 8px; }
.own-sign { display: inline-flex; align-items: center; gap: 4px; padding: 3px 9px; border-radius: 6px; background: var(--slate-dark); color: var(--cream); --cut: var(--slate-dark); }
.own-sign svg.g { width: 26px; height: 26px; vertical-align: 0; }
.own-sign b { font: 20px/1 var(--display); }
.tile-glyphs { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 6px; }
.tile-glyphs:empty { display: none; }
.tile-glyphs svg.g { width: 34px; height: 34px; padding: 6px; border-radius: 50%; background: var(--slate-dark); color: var(--cream); --cut: var(--slate-dark); }
.tile-title { font: 28px/1 var(--display); text-transform: uppercase; color: var(--slate-dark); }
.tile-sub { font-size: 15px; color: var(--muted); }

/* Examples. */
ol.script { padding-left: 1.4em; }
.ex-label { font: 13px var(--mono); text-transform: uppercase; letter-spacing: 0.08em; background: var(--yellow); color: var(--slate-dark); padding: 1px 6px; }
.ex-action { font-weight: 700; margin: 8px 0 2px; }
ul.narration { margin: 0; color: var(--muted); font-size: 15px; }
.caption { font-size: 18px; }

/* The build's report. */
.check h2 { font-size: 22px; }

/* Between a phone held upright and a desk, a card's two faces leave no room beside them, and a place leaves half. */
@media (max-width: 1040px) {
  .hero:not(.hero-figure):not(.hero-place) { grid-template-columns: minmax(0, 1fr); }
  .hero.hero-place { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
}
@media (max-width: 720px) {
  body { font-size: 16px; }
  .brand-name { font-size: 34px; }
  .sitenav { font-size: 18px; gap: 2px 14px; flex-wrap: wrap; white-space: normal; overflow-x: visible; }
  h2 { font-size: 26px; }
  .hero, .hero.hero-place, .hero.hero-figure { grid-template-columns: minmax(0, 1fr); }
  .hero-figure .pic-big { max-width: none; width: 100%; }
  .hero-figure .pic-figure.pic-big { max-width: 320px; margin: 0 auto; }
  .filters .fold { display: block; flex-basis: 100%; text-align: left; background: none; border: 0; padding: 0; color: var(--yellow); font: 22px var(--display); text-transform: uppercase; cursor: pointer; }
  .filters .fold::after { content: " ▾"; }
  .filters.folded .fold::after { content: " ▸"; }
  /* Folded from the first, as the script leaves it: the list rose by half a phone when it folded them. */
  .filters.folded .f { display: none; }
  .card-pair, .card-pair.card-one { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .cards-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 12px; }
  .enemies-grid, .small-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px 12px; }
  .cases-grid { grid-template-columns: 1fr; }
  .relics-grid, .people-grid { grid-template-columns: 1fr; }
  .cf-title { font-size: 18px; }
  .cf-text { font-size: 13.5px; padding: 4px 8px 6px; }
  .cf-bar { padding-left: 34px; min-height: 30px; }
  table.odds th, table.odds td, table.odds .n { padding-left: 0; padding-right: 9px; }
  .cf-cost { width: 34px; height: 34px; font-size: 22px; line-height: 28px; }
  .cf-syms .sym { width: 26px; height: 26px; font-size: 17px; }
  .te-name { font-size: 20px; }
  .filters { position: static; gap: 8px; }
  .filters .f { flex: 1 1 40%; }
  .filters select, .filters input[type=search] { min-width: 0; width: 100%; }
  .filters .f-q { flex-basis: 100%; }
  .rule { grid-template-columns: 2.2em 1fr; gap: 0 8px; }
  ol.toc { columns: 1; }
}
@media (max-height: 500px) {
  .filters { position: static; }
}
`;

export const JS = `
(function () {
  var root = document.documentElement.getAttribute("data-root") || "";
  // A name that is struck out, as html.ts draws it on the page.
  function struckOut(html) { return html.replace(/(<[^>]*>)|█+/g, function (boxes, tag) { return tag || '<span class="struck-out" role="img" aria-label="redacted,">' + boxes + "</span>"; }); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  // Pictures: an image that fails to load is dropped, and its frame's drawn ground shows.
  function dropBroken(img) { img.removeAttribute("src"); img.closest(".pic") && img.closest(".pic").classList.add("pic-none"); }
  document.querySelectorAll("img[data-art][src]").forEach(function (img) {
    if (img.complete && img.naturalWidth === 0) dropBroken(img);
    img.addEventListener("error", function () { dropBroken(img); });
  });

  // Sortable tables.
  document.querySelectorAll("table.sortable").forEach(function (table) {
    var heads = table.querySelectorAll("thead th");
    heads.forEach(function (th, col) {
      var button = th.querySelector("button");
      if (!button) return;
      button.addEventListener("click", function () {
        var asc = th.getAttribute("aria-sort") !== "ascending";
        heads.forEach(function (h) { h.removeAttribute("aria-sort"); });
        th.setAttribute("aria-sort", asc ? "ascending" : "descending");
        var body = table.tBodies[0];
        var rows = Array.prototype.slice.call(body.rows);
        var key = function (row) { var cell = row.cells[col]; if (!cell) return ""; var k = cell.getAttribute("data-sort"); return k !== null ? k : cell.textContent.trim(); };
        var numeric = rows.every(function (r) { var k = key(r); return k === "" || !isNaN(Number(k)); });
        rows.sort(function (a, b) { var x = key(a), y = key(b); var d = numeric ? Number(x) - Number(y) : x.localeCompare(y); return asc ? d : -d; });
        rows.forEach(function (r) { body.appendChild(r); });
      });
    });
  });
  document.querySelectorAll("input[data-filter-for]").forEach(function (input) {
    var table = document.getElementById(input.getAttribute("data-filter-for"));
    if (!table) return;
    input.addEventListener("input", function () {
      var words = input.value.toLowerCase().split(/\\s+/).filter(Boolean);
      Array.prototype.forEach.call(table.tBodies[0].rows, function (row) {
        var text = row.textContent.toLowerCase();
        row.hidden = !words.every(function (w) { return text.indexOf(w) >= 0; });
      });
    });
  });

  // Galleries: every filter, the sort and the toggles act at once, and the address keeps them (?deck=bruiser&kw=block).
  document.querySelectorAll("form[data-gallery-for]").forEach(function (form) {
    var grid = document.getElementById(form.getAttribute("data-gallery-for"));
    if (!grid) return;
    var items = Array.prototype.slice.call(grid.querySelectorAll(":scope > .g-item"));
    var fields = Array.prototype.slice.call(form.querySelectorAll("[data-f]"));
    var sort = form.querySelector("[data-sort]");
    var up = form.querySelector("[data-upgraded]");
    // A box for each act folded away: ticking one shows that act's alone.
    var acts = Array.prototype.slice.call(form.querySelectorAll("[data-spoilers]"));
    var open = function (n) { return acts.some(function (b) { return b.checked && b.getAttribute("data-spoilers") === n; }); };
    var away = function (it) { return it.classList.contains("spoils") && !open(it.getAttribute("data-from")); };
    var count = form.querySelector("[data-count]");
    var param = function (f) { return f === "q" ? "find" : f; };
    // A field that lists several values matches any one of them (looker-screen 7: an enemy with two intents' icons).
    var listed = { sym: 1, kw: 1, act: 1, icon: 1 };
    var params = new URLSearchParams(window.location.search);
    fields.forEach(function (el) { var v = params.get(param(el.getAttribute("data-f"))); if (v !== null) el.value = v; });
    if (sort && params.get("sort")) sort.value = params.get("sort");
    if (up && params.get("upgraded") === "1") up.checked = true;
    // An address from before there was a box an act says 1 for the one there was, the last act's.
    var asked = (params.get("spoilers") || "").split(" ");
    acts.forEach(function (b, i) {
      var n = b.getAttribute("data-spoilers");
      if (asked.indexOf(n) >= 0 || params.get("act") === n || (asked.indexOf("1") >= 0 && i === acts.length - 1)) b.checked = true;
    });
    function key(it, k) {
      var v = it.getAttribute("data-" + k) || "";
      if (k === "cost") return v === "x" ? 99 : Number(v);
      if (k === "rank" || k === "hp") return Number(v);
      if (k === "act") return Number(v.split(" ")[0] || 0);
      return v;
    }
    function apply() {
      var shown = 0;
      var want = {};
      fields.forEach(function (el) { want[el.getAttribute("data-f")] = el.value.trim().toLowerCase(); });
      items.forEach(function (it) {
        var ok = true;
        for (var f in want) {
          var v = want[f];
          if (!v) continue;
          if (f === "q") { ok = ok && ((it.getAttribute("data-name") || "") + " " + (it.getAttribute("data-text") || "")).indexOf(v) >= 0; continue; }
          var have = (it.getAttribute("data-" + f) || "").toLowerCase();
          ok = ok && (listed[f] ? have.split(" ").indexOf(v) >= 0 : have === v);
        }
        it.hidden = !ok;
        it.classList.toggle("shown", !away(it));
        if (ok && !away(it)) shown++;
      });
      if (sort) {
        var k = sort.value;
        var sorted = items.slice().sort(function (a, b) {
          var x = key(a, k), y = key(b, k);
          var d = typeof x === "number" ? x - y : String(x).localeCompare(String(y));
          return d || String(key(a, "name")).localeCompare(String(key(b, "name")));
        });
        sorted.forEach(function (it) { grid.appendChild(it); });
      }
      if (up) grid.classList.toggle("show-up", up.checked);
      if (count) count.textContent = shown + " of " + items.length;
      // A filter that leaves nothing says so by the grid, and what a hidden act would show (looker-screen 15).
      var none = form.parentNode.querySelector("[data-none]");
      if (!none) { none = document.createElement("p"); none.setAttribute("data-none", ""); none.className = "g-none"; grid.parentNode.insertBefore(none, grid.nextSibling); }
      var hiddenMatch = items.some(function (it) { return !it.hidden && away(it); });
      none.hidden = shown > 0;
      none.textContent = hiddenMatch ? "Nothing shown: what matches is hidden with its act. Tick the box to show it." : "Nothing matches these filters.";
      var out = new URLSearchParams();
      fields.forEach(function (el) { if (el.value) out.set(param(el.getAttribute("data-f")), el.value); });
      if (sort && sort.selectedIndex > 0) out.set("sort", sort.value);
      if (up && up.checked) out.set("upgraded", "1");
      var shownActs = acts.filter(function (b) { return b.checked; }).map(function (b) { return b.getAttribute("data-spoilers"); });
      if (shownActs.length > 0) out.set("spoilers", shownActs.join(" "));
      var qs = out.toString();
      try { history.replaceState(null, "", qs ? "?" + qs : window.location.pathname); } catch (e) {}
    }
    var fold = form.querySelector(".fold");
    if (fold) {
      var setFold = function (on) { form.classList.toggle("folded", on); fold.setAttribute("aria-expanded", on ? "false" : "true"); };
      setFold(window.matchMedia("(max-width: 720px)").matches && window.location.search === "");
      fold.addEventListener("click", function () { setFold(!form.classList.contains("folded")); });
    }
    form.addEventListener("input", apply);
    form.addEventListener("change", apply);
    apply();
  });

  // A card's + tab shows its upgraded face while pointed at, and keeps it on a tap or a click.
  document.querySelectorAll(".up-tab").forEach(function (b) {
    b.addEventListener("click", function () { var f = b.closest(".faces"); var on = f.classList.toggle("flip"); b.setAttribute("aria-pressed", on ? "true" : "false"); });
  });

  // Tooltips (LN496, LN536, LN537): hover, keyboard focus, or a long press on a touch screen shows a thing's explanation.
  // Until it is held the pointer passes through it to the words it covers (the stylesheet's #tip:not(.held)). A right
  // click on its word while it shows holds it open until a click outside every explanation, and the pointer can then
  // move into it; inside a held one, hovering a rule word opens that word's explanation beside it, clear of the one it
  // came from, nested at most TIP_DEPTH deep, and a click on a word follows its link to the wiki's page. A tap still
  // follows the link.
  var TIP_DEPTH = 3;
  var tips = window.YARD_TIPS || {};
  var glyphs = window.YARD_GLYPHS || {};
  var first = document.getElementById("tip");
  var stack = []; // each { box, anchor, held }
  var hideTimer = null, pressTimer = null, pressed = null;
  function boxAt(level) {
    if (level === 0) return first;
    var id = "tip-" + level;
    var box = document.getElementById(id);
    if (!box && first) { box = first.cloneNode(false); box.id = id; box.hidden = true; document.body.appendChild(box); }
    return box;
  }
  function levelOf(node) {
    for (var i = 0; i < stack.length; i++) if (stack[i].box.contains(node)) return i;
    return -1;
  }
  function heldBelow(level) { for (var i = 0; i < level && i < stack.length; i++) if (stack[i].held) return true; return false; }
  function drop(from) {
    while (stack.length > from) { var top = stack.pop(); top.box.hidden = true; top.box.classList.remove("held"); if (top.anchor) top.anchor.removeAttribute("aria-describedby"); }
  }
  function show(el, level) {
    var t = tips[el.getAttribute("data-tip")];
    var box = boxAt(level);
    if (!box || !t) return;
    if (stack[level] && stack[level].anchor === el) return;
    drop(level);
    var g = t.g && glyphs[t.g] ? '<svg viewBox="0 0 24 24" aria-hidden="true">' + glyphs[t.g] + "</svg>" : "";
    // The page's sprite holds the glyphs of its own words, and may hold none of a tip's.
    var said = t.h ? t.h.replace(/<use href="#g-([\\w-]+)"><\\/use>/g, function (_, name) { return glyphs[name] || ""; }) : esc(t.d);
    box.innerHTML = struckOut('<span class="tip-k">' + esc(t.k) + '</span><span class="tip-n">' + g + esc(t.n) + "</span><p>" + said + "</p>" + (t.f ? '<p class="tip-f">' + esc(t.f) + "</p>" : ""));
    // The table's links are from the site's root; this page may sit deeper.
    box.querySelectorAll("a[href]").forEach(function (a) { a.setAttribute("href", root + a.getAttribute("href")); });
    box.hidden = false;
    place(box, el, level);
    el.setAttribute("aria-describedby", box.id);
    stack.push({ box: box, anchor: el, held: false });
  }
  function place(box, el, level) {
    var r = el.getBoundingClientRect();
    var w = box.offsetWidth, h = box.offsetHeight;
    var vw = window.innerWidth, vh = window.innerHeight;
    var x, y;
    if (level === 0) {
      x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), vw - w - 8);
      y = r.bottom + 8;
      if (y + h > vh - 8) y = Math.max(8, r.top - h - 8);
    } else {
      // A nested explanation stands clear of the one it came from, so every word of that one stays readable and in
      // reach (W1 r2, looker-screen 4: at its word's edge it lay over a quarter of its parent): to its right, else its
      // left, else below it, else above it; only where none of these fits does it stand beside its word.
      // It stands clear of every explanation under it, not its parent alone (W1 r1 p1, looker-screen 9: at 1024 a third
      // lay over the first): beside its parent first, then beside all of them; where none is clear, the first that fits.
      var p = stack[level - 1].box.getBoundingClientRect();
      var under = stack.slice(0, level).map(function (s) { return s.box.getBoundingClientRect(); });
      var top = Math.min(Math.max(8, r.top - 8), vh - h - 8);
      var mid = Math.min(Math.max(8, r.left), vw - w - 8);
      var R = Math.max.apply(null, under.map(function (b) { return b.right; }));
      var L = Math.min.apply(null, under.map(function (b) { return b.left; }));
      var B = Math.max.apply(null, under.map(function (b) { return b.bottom; }));
      var T = Math.min.apply(null, under.map(function (b) { return b.top; }));
      var tries = [[p.right + 8, top], [p.left - 8 - w, top], [mid, p.bottom + 8], [mid, p.top - 8 - h], [R + 8, top], [L - 8 - w, top], [mid, B + 8], [mid, T - 8 - h]];
      var fits = function (c) { return c[0] >= 8 && c[1] >= 8 && c[0] + w <= vw - 8 && c[1] + h <= vh - 8; };
      var clear = function (c) { return under.every(function (b) { return c[0] + w <= b.left || c[0] >= b.right || c[1] + h <= b.top || c[1] >= b.bottom; }); };
      var pick = tries.filter(function (c) { return fits(c) && clear(c); })[0] || tries.filter(fits)[0] || [Math.min(Math.max(8, r.right + 12), vw - w - 8), top];
      x = pick[0]; y = pick[1];
    }
    // In the page, not the window: the box keeps its place by its word as the page scrolls.
    box.style.left = x + (window.scrollX || 0) + "px";
    box.style.top = y + (window.scrollY || 0) + "px";
  }
  function hold(level) { for (var i = 0; i <= level && i < stack.length; i++) { stack[i].held = true; stack[i].box.classList.add("held"); } }
  function soon(fn) { if (hideTimer) clearTimeout(hideTimer); hideTimer = setTimeout(fn, 160); }
  document.addEventListener("mouseover", function (ev) {
    var node = ev.target;
    var el = node.closest && node.closest("[data-tip]");
    var inside = levelOf(node);
    if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
    if (inside >= 0) {
      // In an explanation: a word in a held one opens its own beside it, up to the depth.
      if (el && stack[inside].held && inside + 1 < TIP_DEPTH && stack[inside].box.contains(el)) show(el, inside + 1);
      else if (!el || !stack[inside].box.contains(el)) soon(function () { var keep = inside + 1; while (keep < stack.length && stack[keep].held) keep++; drop(keep); });
      return;
    }
    if (el) { if (!heldBelow(stack.length)) show(el, 0); return; }
    // Off every word and explanation: what is not held goes, after a moment to move into it.
    soon(function () { var keep = 0; while (keep < stack.length && stack[keep].held) keep++; drop(keep); });
  });
  document.addEventListener("focusin", function (ev) { var el = ev.target.closest && ev.target.closest("[data-tip]"); if (el && levelOf(el) < 0 && !heldBelow(stack.length)) show(el, 0); });
  document.addEventListener("focusout", function (ev) { if (levelOf(ev.target) < 0 && !heldBelow(stack.length)) drop(0); });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") drop(0); });
  window.addEventListener("scroll", function () { if (stack.length > 0 && !stack[0].held) drop(0); }, { passive: true });
  document.addEventListener("contextmenu", function (ev) {
    var node = ev.target;
    var inside = levelOf(node);
    var el = node.closest && node.closest("[data-tip]");
    // On a word whose own explanation shows (a page word, or a word inside a held one), that explanation is held too.
    var at = -1;
    for (var i = 0; i < stack.length; i++) if (el && stack[i].anchor === el) at = i;
    if (at >= 0) { ev.preventDefault(); hold(at); return; }
    if (inside >= 0) { ev.preventDefault(); hold(inside); return; }
    if (pressed && el) ev.preventDefault();
  });
  document.addEventListener("touchstart", function (ev) {
    var el = ev.target.closest && ev.target.closest("[data-tip]");
    if (levelOf(ev.target) >= 0) return;
    if (!el) { drop(0); pressed = null; return; }
    pressTimer = setTimeout(function () { pressed = el; show(el, 0); hold(0); }, 450);
  }, { passive: true });
  function cancel() { if (pressTimer) clearTimeout(pressTimer); pressTimer = null; }
  document.addEventListener("touchend", cancel, { passive: true });
  document.addEventListener("touchmove", cancel, { passive: true });
  document.addEventListener("click", function (ev) {
    var el = ev.target.closest && ev.target.closest("[data-tip]");
    if (el && pressed === el) { ev.preventDefault(); pressed = null; return; }
    // A click outside every explanation lets the held ones go; a click on a word inside one follows its link.
    if (levelOf(ev.target) < 0) drop(0);
  }, true);

  // Search.
  var input = document.getElementById("q");
  var list = document.getElementById("results");
  var index = (window.YARD_SEARCH || []).map(function (e) {
    return { e: e, title: (e.f || e.t).toLowerCase(), words: (e.f || e.t + " " + e.k + " " + e.x + " " + (e.m || "")).toLowerCase().split(/[^a-z0-9+%]+/).filter(Boolean) };
  });
  var active = -1;
  function score(item, terms) {
    var s = 0;
    for (var i = 0; i < terms.length; i++) {
      var t = terms[i], hit = false;
      if (item.title === t || item.title === "the " + t) { s += 30; hit = true; }
      else if (item.title.indexOf(t) === 0) { s += 15; hit = true; }
      else if (item.title.indexOf(t) > 0) { s += 8; hit = true; }
      for (var j = 0; j < item.words.length && !hit; j++) if (item.words[j].indexOf(t) === 0) { s += 2; hit = true; }
      if (!hit) return 0;
    }
    if (item.e.k.indexOf("Rule") === 0) s -= 1;
    return s;
  }
  function render() {
    var q = input.value.toLowerCase().trim();
    active = -1;
    if (q === "") { list.hidden = true; list.innerHTML = ""; return; }
    var terms = q.split(/[^a-z0-9+%]+/).filter(Boolean);
    var hits = index.map(function (it) { return { it: it, s: score(it, terms) }; }).filter(function (h) { return h.s > 0; });
    hits.sort(function (a, b) { return b.s - a.s || a.it.e.t.localeCompare(b.it.e.t); });
    hits = hits.slice(0, 14);
    list.innerHTML = hits.length === 0 ? '<li class="r-none">Nothing found.</li>' : struckOut(hits.map(function (h) {
      var e = h.it.e;
      var snip = e.x.length > 140 ? e.x.slice(0, 137) + "…" : e.x;
      return '<li><a href="' + esc(root + e.u) + '"><span class="r-kind">' + esc(e.k) + "</span>" + esc(e.t) + (snip ? '<span class="r-snip">' + esc(snip) + "</span>" : "") + "</a></li>";
    }).join(""));
    list.hidden = false;
  }
  function move(d) {
    var items = list.querySelectorAll("li a");
    if (items.length === 0) return;
    active = (active + d + items.length) % items.length;
    list.querySelectorAll("li").forEach(function (li, i) { li.classList.toggle("active", i === active); });
    items[active].scrollIntoView({ block: "nearest" });
  }
  if (input && list) {
    input.addEventListener("input", render);
    input.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowDown") { ev.preventDefault(); move(1); }
      else if (ev.key === "ArrowUp") { ev.preventDefault(); move(-1); }
      else if (ev.key === "Enter") { var items = list.querySelectorAll("li a"); var pick = items[active >= 0 ? active : 0]; if (pick) window.location.href = pick.getAttribute("href"); }
      else if (ev.key === "Escape") { input.value = ""; render(); }
    });
    document.addEventListener("click", function (ev) { if (!ev.target.closest(".search")) list.hidden = true; });
    input.addEventListener("focus", function () { if (input.value) render(); });
    var asked = new URLSearchParams(window.location.search).get("q");
    if (asked) { input.value = asked; render(); }
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "/" && document.activeElement !== input && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { ev.preventDefault(); input.focus(); }
    });
  }
})();
`;

export function searchIndexJs(entries: readonly SearchEntry[]): string {
  return `window.YARD_SEARCH = ${JSON.stringify(entries)};\n`;
}
