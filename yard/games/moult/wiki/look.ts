// The site of the wiki in the game's own inks (packages/wiki/src/site/look.ts), all of them from the table the game's page
// takes its own from (client/book/manner.ts): vellum, brown-black words, blue for what may be pressed, red for a blow.

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { WikiLook } from "../../../packages/wiki/src/site/look.ts";
import { MANNER } from "../client/book/manner.ts";

const { ink, book } = MANNER;

/** A file as an address that carries it. */
const held = (url: string | URL, type: string): string => `data:${type};base64,${readFileSync(fileURLToPath(url)).toString("base64")}`;

/** "Moult" as the title page writes it (client/pages/style.ts `.m-name`), in its own pen; and the box it fills at 100 px. */
const NAME = { w: 274, h: 86, foot: 82 };
const name = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${NAME.w} ${NAME.h}"><style>@font-face{font-family:P;src:url(${held(new URL("../client/fonts/texturina-700.woff2", import.meta.url), "font/woff2")})}</style><text x="0" y="${NAME.foot}" font-family="P, Georgia, serif" font-size="100" letter-spacing="-1.5" textLength="271.4" fill="${ink.lobster}">Moult</text></svg>`;

const NEAR = '"Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif', PEN = `"${book.display}", ${NEAR}`, BODY = `"${book.body}", ${NEAR}`;
const words = { text: ink.iron, head: ink.iron, mark: ink.lobster, soft: "#6b5238", line: ink.line };

const face = (family: string, file: string, weight: string, size: string, over: string): string => `@font-face { font-family: "${family}"; src: url("${held(new URL(`../client/fonts/${file}.woff2`, import.meta.url), "font/woff2")}") format("woff2"); font-weight: ${weight}; size-adjust: ${size}; ascent-override: ${over}; descent-override: 25%; line-gap-override: 0%; }`;
const svg = (w: number, h: number, body: string): string => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}")`;

/** The painted border of a miniature (client/book/Border.tsx): a blue bar with small gold crosses between two fillets, gold in its corners; laid round a box of any size, a cross every 33 px. */
const BAR = 26, STEP = 33, SIDE = 2 * BAR + STEP;
const ring = (at: number, px: number, colour: string): string => `<rect x="${at + px / 2}" y="${at + px / 2}" width="${SIDE - 2 * at - px}" height="${SIDE - 2 * at - px}" fill="none" stroke="${colour}" stroke-width="${px}"/>`;
const cross = (x: number, y: number): string => [[0, -3], [3, 0], [0, 3], [-3, 0]].map(([dx, dy]) => `<circle cx="${x + dx!}" cy="${y + dy!}" r="2.1" fill="${book.fillet.gold}"/>`).join("");
const corner = (x: number, y: number): string => `<rect x="${x + 0.9}" y="${y + 0.9}" width="${BAR - 1.8}" height="${BAR - 1.8}" fill="${book.fillet.gold}" stroke="${ink.iron}" stroke-width="1.8"/><path transform="translate(${x + BAR / 2} ${y + BAR / 2})" d="M0-7L7 0L0 7L-7 0Z" fill="${ink.verdigris}" stroke="${ink.iron}" stroke-width="1.4"/>`;
const MID = 12.6, FAR = SIDE - MID, HALF = SIDE / 2, ENDS = [0, SIDE - BAR];
const BORDER = svg(SIDE, SIDE, `${ring(0, 26, book.initial.skill)}${ring(0, 1.6, ink.iron)}${ring(1.6, 3.2, book.fillet.gold)}${ring(4.8, 1.2, ink.iron)}${ring(19.2, 1.2, ink.iron)}${ring(20.4, 3.6, book.fillet.gold)}${ring(24, 2, ink.iron)}${cross(HALF, MID)}${cross(HALF, FAR)}${cross(MID, HALF)}${cross(FAR, HALF)}${ENDS.map((x) => ENDS.map((y) => corner(x, y)).join("")).join("")}`);
const fillet = `inset 0 0 0 1.6px ${ink.iron}, inset 0 0 0 4.6px ${book.fillet.gold}, inset 0 0 0 5.6px ${ink.iron}`;
const laid = `${ink.vellum} url("${held(book.vellum.url, "image/webp")}") 0 0 / ${book.vellum.px}px`, gold = `url("${held(book.gold.url, "image/webp")}") 0 0 / ${book.gold.px}px`;

/** What the page is made of, after client/book/sheet.ts: vellum, square corners, names as they are written, a painted letter at a page's head, and each picture in its frame. */
const SHEET = `
${face(book.display, "texturina-500", "400 600", "104%", "92%")}
${face(book.display, "texturina-700", "700 900", "104%", "92%")}
${face(book.body, "alegreya-500", "400 600", "113%", "72%")}
${face(book.body, "alegreya-700", "700 900", "113%", "72%")}
body { background: ${laid}; }
h1, h2, h3, .sitenav, .brand-tag, .crumbs, .kind, .stamp, .badge, .jump, .pager, .copies, .up-tab, .chip-word, .in-name, .ex-label, .lt-kicker, .lt-title, .tile-title, .tip .tip-k, .tip .tip-n, .results .r-kind, .cf-title, .filters .f, .filters .fold, .rm-name, .rm-rarity, .te-name, .te-meta, .tp-name, .tc-name, .tc-meta, a.thumb, span.thumb, .gl-name, .gl-kind, .gl-meta .own, dl.facts dt, .flag-entry dt, ol.toc li, table.mini caption, table.mini th, table.sortable th button, details.spoiler > summary { text-transform: none; letter-spacing: 0; }
main:not(:has(.lead-tile)) > h1::first-letter { background: ${book.initial.skill}; color: ${book.fillet.lit}; padding: .02em .13em .06em; margin-right: .08em; box-shadow: inset 0 0 0 .035em ${ink.iron}, inset 0 0 0 .075em ${book.fillet.gold}; }
.filters, .tile-enemy, .tile-case, .lead-tile, .relic, .person, .gl-entry, .diff, .tile, .tip, .results, .place, .thumb .pic, .tile-pics .pic, .pic, .tile-enemy .pic, .chip, .cardface, .search input, .filters select, .filters input[type=search], .filter input, details.spoiler { border-radius: 0; }
.tip, .results, .filters { background: ${laid}; }
.masthead, .tile, .lead-tile, .tile-enemy, .tile-case, .relic, .person, .gl-entry, .diff, .place, .cardface, .pic { background: none; }
h1 { line-height: 1.3; margin: 6px 0 10px; font-weight: 700; }
.stamp { transform: none; }

/* A card is a small leaf: its cost a painted initial in its kind's colour, its picture in a frame, with as much gold as it is rare. */
.cardface { border: 2px solid ${ink.iron}; overflow: visible; }
.cf-bar, .cf-junk .cf-bar { background: none; border-radius: 0; padding: 3px 8px 3px 4px; gap: 8px; min-height: 40px; }
.cf-title { font-weight: 700; }
.cf-cost + .cf-title { padding-left: 0; }
.cf-cost { position: static; flex: none; width: 34px; height: 34px; border: 0; border-radius: 0; font: 700 25px/33px var(--display); text-align: center; color: ${ink.flake}; background: ${book.initial.skill}; box-shadow: inset 0 0 0 1.6px ${ink.iron}, inset 0 0 0 3.4px transparent, inset 0 0 0 4.4px ${ink.flake}; }
${Object.entries(book.initial).map(([kind, colour]) => `.cf-${kind} .cf-cost { background: ${colour}; }`).join("\n")}
.cf-art { position: relative; border: 0; margin: 0 5px; }
${Object.entries(book.behind).map(([kind, colour]) => `.cf-${kind}:not([data-rarity="starter"]) .cf-art { background: ${colour}; }`).join("\n")}
.cardface.cardface[data-rarity="rare"] .cf-art { background: ${gold}; }
.cf-art::after { content: ""; position: absolute; inset: 0; box-shadow: inset 0 0 0 1.6px ${ink.iron}; }
.cardface[data-rarity="uncommon"] .cf-art::after, .cardface[data-rarity="rare"] .cf-art::after { box-shadow: ${fillet}; }

/* A beast is never cut: it stands whole in whatever window it has. */
.pic img[data-art^="char/"] { object-fit: contain; object-position: 50% 100%; }
/* On its own page it stands in the painted border. */
.pic-figure.pic-big { border: ${BAR}px solid transparent; border-image: ${BORDER} ${BAR} / ${BAR}px round; box-sizing: border-box; }
.lead-tile .pic-figure.pic-big { border: 0; }
`;

export const LOOK: WikiLook = {
  page: { ...words, fill: ink.chalk, foot: ink.chalk },
  box: { ...words, fill: ink.flake },
  // A card's cost stands in its mark, written in its line.
  card: { ...words, fill: ink.flake, mark: ink.horn, line: ink.iron },
  foe: ink.hornDark,
  // The gold of a rare card's window, as dark as a line on vellum wants it.
  rarity: { uncommon: { ink: ink.verdigris, name: "green" }, rare: { ink: book.fillet.low, name: "gold" } },
  behind: laid,
  shape: { card: "5 / 3", foe: "4 / 3" },
  name: { svg: name, shape: NAME.w / NAME.h },
  front: "hero/idle",
  faces: { display: PEN, text: BODY, label: BODY },
  sheet: SHEET,
};
