// A game's own look on its wiki's pages (pack.ts `PackWikiData.look`; the owner of Pelagic, 2026-12-22: its wiki wore the
// first game's navy, red and yellow). A game states its colours and faces by what they are for, and the site's one
// stylesheet (assets.ts) is dressed by the sheet written here, which stands after it: its colours take the game's, its
// boxes lie flat with a thin line round them in place of the pulp cover's copy offset, and its headings, set for a face
// half as wide as any other, take sizes a device's own face fits at. A game that states none has the stylesheet alone.

import { contrast, lookOf } from "../plan/look.ts";

/** A ground and what is written on it, each a colour as `#rrggbb`. */
export type Ground = {
  readonly fill: string;
  readonly text: string;
  /** Its headings and names. */
  readonly head: string;
  /** What it marks: a link, a rule word's line, the section he is in. */
  readonly mark: string;
  /** Its quiet words: a label, a note. */
  readonly soft: string;
  /** The line round it, and between its rows. */
  readonly line: string;
};

export type WikiLook = {
  /** The page. `foot`: what its ground has become by the page's foot. */
  readonly page: Ground & { readonly foot: string };
  /** What stands on the page: the bars, the boxes and tiles, a table's head, an explanation. */
  readonly box: Ground;
  /** A card's face. */
  readonly card: Ground;
  /** The ink of what fights the player, on the page and on a box: a strike, a hard fight. */
  readonly foe: string;
  /** Each marked rarity's ink, as the card's frame and corner have it, and that colour's name in the glossary's words. */
  readonly rarity: Readonly<Record<"uncommon" | "rare", { readonly ink: string; readonly name: string }>>;
  /** What stands behind a picture with no ground of its own, a foe's or a relic's: a CSS background. */
  readonly behind: string;
  /** The shape of a card's picture and of a foe's, width over height, as the game draws them. */
  readonly shape: { readonly card: string; readonly foe: string };
  /** The game's name as its title page draws it, an SVG, and its width over its height: at the head of every page, and larger on the front page. */
  readonly name?: { readonly svg: string; readonly shape: number };
  /** Who stands on the front page, by an art key of the game's. */
  readonly front?: string;
  /** The faces, each a CSS font stack of what a device has: the page fetches none. */
  readonly faces: { readonly display: string; readonly text: string; readonly label: string };
};

const HEADS = [
  // The size of each heading and name, by what is set at it.
  [40, "h1"],
  [28, "h1.h1-long"],
  [26, ".brand-name"],
  [30, ".lt-title"],
  [20, "h2, .up-tab"],
  [18, ".tile-title, .card-pair .cf-title"],
  [17, ".gl-name, .tip .tip-n"],
  [16, "h3, .diff-n, .cf-cost, .te-name, .tc-name, .rm-name, .filters .count, .filters .fold, .flag-entry dt"],
  [15, ".cf-title, .in-name, .copies, ol.toc li"],
  [14, ".sitenav, .tp-name, .jump, .pager, .chip, .chips-line a.chip, dl.term-defs a.chip"],
  [13, ".rule-n, a.thumb, span.thumb, table.sortable th button, table.mini th"],
] as const;

/** What the stylesheet fills with its dark slate and writes on in cream. */
const BARS = ".masthead, .filters, .tile-enemy, .tile-case, .lead-tile, .rule-n, .diff-n, .sym, a.kw-symbol, .chip, table th, svg.gl-g, .tile-glyphs svg.g, .badge-order, .pic, .up-tab";
/** What stands on the page as a box: it has the thin line and the round corner. */
const BOXES = ".filters, .tile-enemy, .tile-case, .lead-tile, .relic, .person, .gl-entry, .diff, .tile, .tip, .results, .place, .thumb .pic, .tile-pics .pic";
const FIELDS = ".search input, .filters select, .filters input[type=search], .filter input";

const vars = (of: Readonly<Record<string, string>>): string => Object.entries(of).map(([k, v]) => `--${k}: ${v};`).join(" ");
/** Whether one colour is lighter than another. */
const lighter = (a: string, b: string): boolean => contrast(a, "#000000") > contrast(b, "#000000");
const faint = (colour: string, percent: number): string => `color-mix(in srgb, ${colour} ${percent}%, transparent)`;

/** The game's drawn name in place of a heading's letters, which stay in the page for a reader who hears it. */
const named = (of: string, height: number, shape: number): string => `${of} { width: ${Math.round(height * shape)}px; max-width: 100%; height: ${height}px; overflow: hidden; white-space: nowrap; color: transparent; background: var(--name) left center / contain no-repeat; }`;

/** The sheet that dresses the site's stylesheet, and the plan page's (plan/look.ts), in a game's look. */
export function lookCss(look: WikiLook): string {
  const { page, box, card, faces, rarity } = look;
  const plan = lookOf({ tokens: { ink: page.fill, paper: page.text, line: page.line, focus: page.mark, hot: { fill: page.mark }, plate: { health: { enemy: look.foe } } }, fonts: { faces: { display: faces.display, body: faces.text } } });
  return `
/* The game's own look (site/look.ts). */
html:root {
  ${vars({ paper: page.fill, ink: page.text, "slate-dark": page.head, slate: page.soft, red: page.mark, "deep-red": page.mark, yellow: page.mark, muted: page.soft, line: page.line, cream: box.fill, charcoal: "transparent", "chip-red": box.fill })}
  ${vars({ display: faces.display, serif: faces.text, mono: faces.label })}
  ${vars({ "rarity-uncommon": rarity.uncommon.ink, "rarity-uncommon-corner": rarity.uncommon.ink, "rarity-rare": rarity.rare.ink })}
  ${vars(Object.fromEntries(Object.entries({ ...plan, mark: page.mark }).map(([k, v]) => [`pl-${k}`, v])))}
  min-height: 100%;
  color-scheme: ${lighter(page.text, page.fill) ? "dark" : "light"};
}
body { background: linear-gradient(${page.fill}, ${page.foot}); }
${BARS} { ${vars({ "slate-dark": box.fill, slate: box.fill, red: box.fill, cream: box.text, yellow: box.mark })} }
.tip, .results, .chips-line a.chip, dl.term-defs a.chip { ${vars({ paper: box.fill, cream: box.fill, ink: box.text, "slate-dark": box.head, red: box.mark, muted: box.soft, line: box.line })} }
${FIELDS} { ${vars({ cream: page.fill, ink: page.text })} border: 1px solid ${box.line}; border-radius: 5px; }
.cardface, .rarity-sample { ${vars({ cream: card.fill, ink: card.text, "slate-dark": card.line, slate: card.soft, red: card.mark, "deep-red": card.mark, yellow: card.mark, muted: card.soft, line: card.line, bar: card.fill })} color: ${card.text}; border-width: 2px; }

h1, .lt-title { text-shadow: none; }
h2 { border-top: 1px solid var(--line); }
.masthead { border-bottom: 1px solid ${box.line}; }
.brand-tag, .te-meta, .tc-meta, .filters .f { color: ${box.soft}; }
${BOXES} { border: 1px solid ${box.line}; border-radius: 7px; overflow: hidden; }
.tip, .results { overflow: auto; }
.tile:hover, .tile-enemy:hover, .tile-case:hover { border-color: ${box.mark}; box-shadow: none; }
.lead-tile:hover { box-shadow: none; border-color: ${box.mark}; }
.tip.held, .gl-entry:target, .person:target { border-color: ${box.mark}; box-shadow: 0 0 0 1px ${box.mark}; }
details.spoiler { border: 1px dashed ${box.line}; border-radius: 7px; }
.pic, .tile-enemy .pic { border-radius: 5px; }
.tile-enemy .pic, .tile-case .pic { border-radius: 0; }
a.ent { text-decoration-color: ${faint(page.mark, 45)}; }
.results li a:hover, .results li a:focus, .results li.active a, .rule:target { background: ${faint(page.mark, 14)}; }
table.sortable tr:nth-child(even) td { background: ${faint(page.text, 5)}; }
.ex-label, .gl-meta .own, .chips-line a.chip:hover, dl.term-defs a.chip:hover { background: ${page.mark}; color: ${page.fill}; }
.chip { border-width: 1px; border-color: ${box.line}; }
.chip-harm, .chip-hurt, a.chip-harm:hover, a.chip-hurt:hover { background: ${box.fill}; color: ${look.foe}; border-color: ${look.foe}; }

/* A card's face, as the game's own: its name on the card's ground, its picture whole, its cost and kind as it writes them. */
.cf-bar { color: ${card.head}; padding-left: 10px; min-height: 0; }
.cf-cost + .cf-title { padding-left: 30px; }
.cf-art { aspect-ratio: ${look.shape.card}; border-width: 1px 0; border-radius: 0; }
.cf-type { font: 13px/1.35 var(--mono); text-transform: none; letter-spacing: 0; padding: 6px 8px 0; }
.cf-type::first-letter, .facts dd::first-letter { text-transform: uppercase; }
.cf-up { box-shadow: 0 0 0 2px ${page.mark}; }
.rarity-corner path.g { fill: ${card.fill}; }
.up-tab, .up-tab:hover, .up-tab[aria-pressed="true"] { border: 1px solid ${box.mark}; }
.up-tab:hover, .up-tab[aria-pressed="true"] { background: ${box.mark}; color: ${box.fill}; }

.pic-thumb { aspect-ratio: ${look.shape.card}; }
.pic-figure { aspect-ratio: ${look.shape.foe}; }
.pic-figure, .pic-relic { background: ${look.behind}; }
.hero-figure .pic-figure.pic-big { max-width: none; }

.diff-n { box-shadow: 0 0 0 1px ${box.mark}; }
.lead-tile { position: relative; padding-right: 330px; }
.lead-tile .lt-pic { position: absolute; right: 28px; top: 12px; bottom: 12px; width: 280px; background: none; border: 0; }
.lt-pic img { object-fit: contain; }
.filters .f-check input { accent-color: ${box.mark}; }
/* The plan's map: a chance's cell stays under its light number, and past the half it is light under a dark one. */
.pl .pl-cell { background: color-mix(in srgb, var(--pl-bar) calc(6% + var(--p, 0) * 34%), var(--pl-panel)); }
.pl .pl-cell.deep { background: color-mix(in srgb, var(--pl-bar) calc(55% + var(--p, 0) * 40%), var(--pl-panel)); }
::placeholder { color: ${page.soft}; opacity: 1; }

${HEADS.map(([px, of]) => `${of} { font-size: ${px}px; }`).join("\n")}
@media (max-width: 720px) {
  h1 { font-size: 30px; }
  h1.h1-long { font-size: 24px; }
  .brand-name { font-size: 22px; }
  .sitenav { font-size: 13px; }
  .cf-title { font-size: 13px; }
  .te-name { font-size: 14px; }
  .lead-tile { padding-right: 22px; }
  .lead-tile .lt-pic { position: static; width: 100%; aspect-ratio: 3 / 2; margin-top: 8px; }
}
${look.name === undefined ? "" : `html:root { --name: url("data:image/svg+xml,${encodeURIComponent(look.name.svg).replace(/'/g, "%27")}"); }
${named(".brand-name", 38, look.name.shape)}
${named("main:has(.lead-tile) > h1", 76, look.name.shape)}
`}`;
}
