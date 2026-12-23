// The page as a leaf of the book. It is laid after the page's own rules (look.ts), which say where things stand; this says
// what they are made of, all of it from the manner's row (manner.ts): vellum, ink, four pigments and gold.

import { LINE } from "../hand/lay.ts";
import { INK } from "../inks.ts";
import type { Book, Laid } from "./manner.ts";
import { FLOOR_CSS } from "./places.tsx";

type Kind = keyof Book["initial"];
type Rarity = "starter" | "common" | "uncommon" | "rare" | "special";

const url = (svg: string): string => `url("data:image/svg+xml,${svg.replace(/"/g, "'").replace(/[%#<>{}]/g, (c) => `%${c.charCodeAt(0).toString(16).padStart(2, "0")}`)}")`;
const at = (l: Laid): string => `url("${l.url}") 0 0 / ${l.px}px`;

/** How wide the painted border of a miniature is, px. */
export const BORDER = 26;

/** A frame of lines one inside the other, from the outside in, as a border-image: it takes no room, and its lines are as thick on every size. */
function frame(lines: readonly (readonly [colour: string, px: number])[], out = 0): string {
  const all = lines.reduce((n, l) => n + l[1], 0), side = Math.ceil(all) * 2 + 8, cut = Math.ceil(all);
  let x = 0;
  const rects = lines.map(([colour, px]) => { const r = `<rect x="${x + px / 2}" y="${x + px / 2}" width="${side - 2 * x - px}" height="${side - 2 * x - px}" fill="none" stroke="${colour}" stroke-width="${px}"/>`; x += px; return colour === "none" ? "" : r; }).join("");
  return `${url(`<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}" viewBox="0 0 ${side} ${side}">${rects}</svg>`)} ${cut} / ${cut}px / ${out}px stretch`;
}

/** Gold with the light on it. */
const LIT = "#ffeeb8";
/** The flowers of the blue diaper and of the dark one, alone and lit, where both sheets have them. */
const FLOWERS = `${url(`<svg xmlns="http://www.w3.org/2000/svg" width="42" height="42"><path fill="${LIT}" d="${[[21, 0], [21, 42], [0, 21], [42, 21]].flatMap(([x, y]) => [[0, -2.5], [2.5, 0], [0, 2.5], [-2.5, 0]].map(([a, b]) => `M${x! + a! - 1.8} ${y! + b!}a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0`)).join("")}"/></svg>`)} 0 0 / 42px`;

export function bookCss(b: Book): string {
  const { lit, gold, low } = b.fillet, ink = INK.iron;
  const line = frame([[ink, 1.6]]), leaf = frame([[ink, 2]]);
  const filleted = frame([[ink, 1.6], [gold, 3], [ink, 1]]);
  /** A flat painted panel: its fillet is drawn in vellum, and turns to gold under the pointer. */
  const panel = frame([[ink, 1.8], ["none", 2.6], [INK.flake, 1.2]]), panelOver = frame([[ink, 1.8], ["none", 1.6], [lit, 2.4]]);

  const behind: Readonly<Record<Rarity, (k: Kind) => string>> = {
    starter: () => "transparent", common: (k) => b.behind[k], special: (k) => b.behind[k], uncommon: (k) => b.behind[k], rare: () => at(b.gold),
  };
  const kinds = (Object.keys(b.initial) as Kind[]).flatMap((k) => [
    `.card[data-card-kind="${k}"] .card-cost { background: ${b.initial[k]} !important; }`,
    ...(Object.keys(behind) as Rarity[]).map((r) => `.card[data-card-kind="${k}"][data-rarity="${r}"] .card-window, [data-kind="${k}"][data-rarity="${r}"] [data-art^="card/"] { background: ${behind[r](k)} !important; }`),
    ...(Object.keys(behind) as Rarity[]).map((r) => `.card.card.card[data-card-kind="${k}"][data-rarity="${r}"]::after { background: ${at(b.vellum)}; }`),
  ]).join("\n");

  const SHEETS = ':root, body, .m-page, .m-told, .m-front, .m-out, .m-large, [data-region^="drawer-"], [data-region="take-out"], [data-region="wiki"] > [role="dialog"]';
  const SLIP = ".m-tile, .m-tile:hover, .m-choice, .m-choice:hover, .m-done, button.m-tile.m-tile:disabled";
  /** The one way on of a page. */
  const MAIN = ".m-way.m-main, .m-told nav > button:last-child, .m-spread > .m-more, .m-take.m-take:not(:disabled)";
  return `
${SHEETS} { background: ${INK.flake} ${at(b.vellum)} !important; color: ${ink}; }
.b-leaf { position: absolute; background: ${at(b.vellum)}; overflow: hidden; }
.b-ruled { position: absolute; background: repeating-linear-gradient(180deg, transparent 0 ${LINE - 1}px, ${INK.line} ${LINE - 1}px ${LINE}px); opacity: .26; }
.b-ruled::before, .b-ruled::after { content: ""; position: absolute; top: -400px; bottom: -40px; width: 5px; border: solid ${INK.line}; border-width: 0 1px; }
.b-ruled::before { left: 0; } .b-ruled::after { right: 0; }
.b-pricks { position: absolute; width: 3px; background: radial-gradient(circle at 50% 50%, ${ink} 0 1.1px, transparent 1.5px) 0 0 / 3px 26px; opacity: .6; }
.b-miniature { position: absolute; }
.b-miniature { --in: ${BORDER - 2}px; }
.b-miniature > * { position: absolute; inset: var(--in); }
.b-field[data-field="gold"] { background: ${at(b.sheets)}, ${at(b.gold)}; } .b-field[data-field="blue"] { background: ${at(b.blue)}; } .b-field[data-field="dark"] { background: ${at(b.dark)}; }
.b-field { overflow: hidden; }
/* Worn to its red ground: finely along the joins of the sheets, which lie at the same place, and where a hand has rubbed one corner; only over the heads of whoever stands there. */
.b-field > i { position: absolute; left: 0; top: 0; height: 100px; background: url("${b.worn.url}") 0 0 / ${b.worn.px}px 200px; }
.b-field > [data-worn="joins"] { right: 0; } .b-field > [data-worn="corner"] { width: 170px; background-position: 0 -100px; }
/* The lit patch goes one way and the tooling in it as far the other, so that the scrolls stand still under the light. */
.b-gleam { position: absolute; left: 0; top: 0; width: 760px; height: 620px; overflow: hidden; opacity: 0; will-change: transform, opacity; mask-image: radial-gradient(closest-side, #000 0, rgb(0 0 0 / .62) 38%, transparent 100%); transition: transform 1.1s cubic-bezier(.2, .55, .3, 1), opacity .7s; background: radial-gradient(closest-side, rgb(255 240 190 / .5), transparent); }
.b-gleam > div { position: absolute; left: -2400px; top: -1200px; width: 5200px; height: 3000px; background: url("${b.gleam.url}") 2400px 1200px / ${b.gleam.px}px; will-change: transform; transition: transform 1.1s cubic-bezier(.2, .55, .3, 1); }
.b-gleam[data-lit="pointer"] { opacity: .8; }
.b-gleam[data-lit="blow"], .b-gleam[data-lit="blow"] > div { transition-duration: .16s; } .b-gleam[data-lit="blow"] { opacity: 1; }
/* The light that goes by itself (light.ts): its window leans, and what is lit in it stands still. It is there all the time, unseen: whatever lies over it would be drawn anew as it came, and would stir. */
.b-field > .b-light, .b-miniature > .b-light { position: absolute; inset: 0 auto 0 0; width: 100%; overflow: hidden; opacity: 0; will-change: transform, opacity; pointer-events: none; mask-image: linear-gradient(100deg, transparent calc(50% - var(--half)), #000 calc(50% - .2 * var(--half)), #000 calc(50% + .1 * var(--half)), transparent calc(50% + var(--half))); }
.b-light.b-light[data-goes] { opacity: 1; }
.b-light > div { height: 100%; will-change: transform; }
[data-field="gold"] > .b-light > div { background: url("${b.gleam.url}") 0 0 / ${b.gleam.px}px, linear-gradient(rgb(255 238 178 / .5) 0 0); }
:is([data-field="blue"], [data-field="dark"]) > .b-light > div { background: ${FLOWERS}; }
.b-falls { overflow: hidden; pointer-events: none; } .b-falls > span { position: absolute; left: 0; top: 0; width: 0; height: 0; } .b-falls svg { position: absolute; translate: -50% -50%; overflow: visible; }
.b-light[data-on="border"] svg { display: block; width: 100%; height: 100%; } .b-light[data-on="border"] rect { fill: none; stroke: ${LIT}; stroke-width: 3; }
/* What is worn off the field lies over it and its light, and under whatever is painted on it. */
.b-wear > canvas { display: block; width: 100%; height: 100%; }
${FLOOR_CSS}
.b-ground { width: calc(100% - 2 * var(--in)); height: calc(100% - 2 * var(--in)); object-fit: cover; object-position: 50% 100%; }
.b-along { display: flex; justify-content: center; align-items: flex-end; overflow: hidden; }
/* Where they meet a hair of each is cut off: some are painted no further than that. */
.b-along > img { flex: none; width: 46%; clip-path: inset(0 .5%); margin: 0 calc(-.23% - .5px); }
.b-along > img:nth-child(odd) { transform: scaleX(-1); }
.b-miniature > .b-border { inset: 0; width: 100%; height: 100%; overflow: visible; }
.b-miniature > .b-chips { width: 100%; height: 100%; overflow: visible; fill: #8a4a32; stroke: ${low}; stroke-width: 1.4; }

${SLIP} { background: ${INK.flake} ${at(b.vellum)} !important; box-shadow: none !important; border-image: ${line}; outline: none; }
button { border-radius: 0 !important; box-shadow: none !important; }
button[data-control="end-turn"], button[data-control="moult"], button[data-control="undo"], button[data-control="give"] { background: ${b.initial.skill}; color: ${INK.flake}; border: none; border-image: ${panel}; text-transform: lowercase; }
button[data-control="undo"] { background: ${b.initial.junk}; }
${MAIN} { background: ${b.initial.skill}; color: ${INK.flake}; border: none; border-image: ${panel}; }
${MAIN.split(", ").map((s) => `${s}:hover:not(:disabled)`).join(", ")} { background: ${b.initial.skill}; color: ${INK.flake}; border-image: ${panelOver}; }
.m-many { background: ${INK.flake} ${at(b.vellum)}; border-image: ${line}; }
button[data-control="end-turn"]:hover:not(:disabled), button[data-control="moult"]:hover:not(:disabled), button[data-control="undo"]:hover:not(:disabled) { border-image: ${panelOver}; }
button[data-control="end-turn"]::first-letter, button[data-control="undo"] > span::first-letter { text-transform: uppercase; }
button[data-control="undo"] > span { display: block; }
button[data-control="moult"]:disabled { background: none; color: ${ink}; border-image: ${line}; opacity: 1; }
button[data-control="moult"] { text-transform: none; }
/* Her own control has the outline of a plate with two corners struck off, and End turn, when nothing is left to play, a gold edge: neither is taken for the other in passing. */
button[data-control="moult"]:not(:disabled) { clip-path: polygon(14px 0, 100% 0, 100% calc(100% - 14px), calc(100% - 14px) 100%, 0 100%, 0 14px); background: linear-gradient(135deg, ${ink} 11.5px, ${INK.flake} 11.5px 13px, transparent 13px) 0 0, linear-gradient(315deg, ${ink} 11.5px, ${INK.flake} 11.5px 13px, transparent 13px) 0 0, ${b.initial.skill}; }
button[data-control="moult"]:focus-visible { outline-offset: -6px; }
button[data-control="end-turn"][data-spent]:not(:disabled) { border-image: ${frame([[ink, 1.8], [lit, 5], [ink, 1.4]])}; }

.tip { background: ${INK.flake} ${at(b.vellum)} !important; color: ${ink} !important; border: none !important; border-radius: 0; box-shadow: none !important; border-image: ${line} !important; }
/* A gloss begins with the rubricator's mark. */
.tip .display[style*="fs-lg"]::before { content: ""; display: inline-block; width: .62em; height: .74em; margin-right: .3em; background: ${url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 13.4 16"><path d="M7 1.2C2.8 1.2 .6 3.4 .6 6.5S2.8 11.8 7 11.8Z" fill="${b.initial.attack}"/><path d="M6.6 1.5H13M7 1.5V15.6M10.6 1.5V15.6" fill="none" stroke="${b.initial.attack}" stroke-width="1.5"/></svg>`)} no-repeat 50% / contain; }
.keycap { border-radius: 0; background: ${INK.hollow}; color: ${ink}; box-shadow: none; }

[data-held] { border: none !important; border-radius: 0 !important; overflow: visible !important; }

/* A page's name begins with a painted letter. */
.m-page h1::first-letter, [data-region^="drawer-"] h2::first-letter, [data-region="wiki"] [role="dialog"] h2::first-letter { background: ${b.initial.skill}; color: ${lit}; padding: .02em .13em .06em; margin-right: .08em; box-shadow: inset 0 0 0 .035em ${ink}, inset 0 0 0 .075em ${gold}; }
/* A card is a small leaf: its cost a painted initial, its miniature in a frame, and as much gold as it is rare. */
.card.card.card { --head: none; --from: 0px; }
.card.card.card::before, .card.card.card > div::before { display: none; }
.card.card::after { border-image: ${leaf}; box-shadow: none; }
.card.card[data-selected="true"]::after { border-image: ${frame([[ink, 1.8], [lit, 1.4], [gold, 4], [ink, 1.6]], 5)}; }
.card.card.card .card-bar, .card.card.card[data-card-kind] .card-bar { min-height: 42px; padding: 2px 5px 3px 1px !important; gap: 7px !important; color: ${ink}; }
.card.card.card .card-bar:not(:has(.card-cost)) { padding-left: 7px !important; }
.card .card-bar .display, .card .card-bar[style*="wrap"] > .display:not(.card-cost) { font-weight: 700; color: ${ink}; }
.card.card.card .card-cost { flex: none; width: 36px !important; height: 36px !important; display: inline-grid !important; place-items: center; padding: 0 !important; line-height: 1 !important; color: ${INK.flake}; font-size: 29px !important; border-radius: 0; border-image: ${frame([[ink, 1.6], ["none", 1.8], [INK.flake, 1]])}; }
.card.card.card[data-rarity="rare"] .card-cost { border-image: ${frame([[ink, 1.6], [gold, 3.2], [ink, 0.8]])}; }
.card.card.card .card-cost[data-playable="false"] { opacity: 1; background: ${INK.line} !important; }
.card.card.card.card > div > .card-window { overflow: hidden !important; max-height: min(var(--row, 999px), 64cqw); color: ${ink} !important; }
/* Its frame is drawn over the picture. */
[data-region="rack"] > span { opacity: .42 !important; }
.card.card .card-window::after { content: ""; position: absolute; inset: 0; border-image: ${frame([[ink, 1.6]])}; pointer-events: none; }
.card.card[data-rarity="uncommon"] .card-window::after, .card.card[data-rarity="rare"] .card-window::after { border-image: ${filleted}; }
.card.card.card.card > div > .card-window > [data-art] { inset: 0; left: 0 !important; top: 0 !important; width: 100% !important; height: 100% !important; }
.card.card .card-window > svg, .card.card .card-window > [data-glyph] { filter: none; }
.card.card .card-text { font-weight: 500; margin-bottom: 2px; }
${kinds}

/* Captions: a figure's numbers are written under its miniature, on the vellum. */
[data-form="phone"] [data-region="fight"] [data-plate-of] { translate: 0 5px; }
.plate { background: none; border: none; border-radius: 0; }
[data-plate-of] .display { background: none !important; }
[data-plate-of] .display span { opacity: 1 !important; }
[data-hp-bar] { border: 1.6px solid ${ink} !important; border-radius: 0 !important; background: ${INK.hollow} !important; }
/* Health is green on everybody, and blue is Shell (the lead, 2026-12-23). */
[data-hp-bar="hero"] { --hp-hero: ${INK.chafer}; }
[data-hp-bar="hero"] > span:first-child, [data-hp-bar="enemy"] > span:first-child { background: ${INK.chafer} !important; }
[data-hp-bar="boss"] > span:first-child { background: ${b.initial.junk} !important; }
[data-hp-soon] { background: repeating-linear-gradient(135deg, ${b.initial.attack} 0 3px, ${INK.hollow} 3px 6px) !important; }
[data-status] > .display { background: none !important; border-color: transparent !important; padding-left: 0 !important; }
/* As large as on a phone, and so read as soon as the bar over them (a stranger, 2026-12-23). */
[data-form="desk"] [data-status] > .display { font-size: 21px !important; min-height: 26px !important; border-width: 0 !important; padding-top: 0 !important; padding-bottom: 0 !important; } [data-form="desk"] [data-status] > .display svg[data-glyph] { width: 26px; height: 26px; }
[data-form="desk"] [data-status-row] { gap: 0 var(--signs-apart, 4px) !important; }
/* A second row of them stands close under the first, and the hand under it (plates.ts). */
[data-form="desk"] [data-sign-rows]:not([data-sign-rows="1"]) [data-status-row] { margin-top: -4px; }

/* She would not live through it: the label itself is red. */
[data-deadly] [data-intent-of] [data-chip-glyph="hit"] > .display { background: ${b.initial.attack} !important; color: ${INK.flake} !important; border-image: ${frame([[ink, 1.8], ["none", 1.6], [INK.flake, 1.4]])} !important; }
[data-deadly] [data-intent-of] [data-chip-glyph="hit"] .display > :first-child { background: ${INK.flake}; }
/* Energy and the two piles, in one row under her Shell. */
[data-region="band"] > .col.plate { flex-direction: row; align-items: center; padding: 0 !important; }
/* What a foe means to do: a small painted panel over its head. A blow is red. */
[data-intent-of] [data-chip-glyph] > .display { background: ${INK.flake} ${at(b.vellum)} !important; border-color: transparent !important; border-radius: 0 !important; border-image: ${line} !important; padding: 3px 8px !important; font-size: 25px !important; }
[data-intent-of] [data-chip-glyph="hit"] > .display { color: ${b.initial.attack} !important; font-weight: 700 !important; border-image: ${frame([[ink, 1.8], ["none", 1.6], [b.initial.attack, 1.6]])} !important; }
[data-intent-of] [data-chip-glyph] svg { width: 26px; height: 26px; }
[data-region="answers"] > b { color: ${b.initial.attack}; font-weight: 700; }
/* A foe with two blows: which way she ends the turn, and the other blow, small. */
[data-region="other-blow"], [data-region="fight"] [data-tip-clear] > [role="img"][aria-label="Soft"], [data-region="fight"] [data-tip-clear] > [role="img"][aria-label="In Shell"] { background: ${INK.flake} ${at(b.vellum)} !important; border: none !important; border-radius: 0 !important; border-image: ${line} !important; opacity: 1 !important; }
[data-region="other-blow"] { font-size: 18px !important; padding: 3px 7px 4px !important; }

.m-doing.m-doing { box-shadow: none !important; border-image: ${panel}; }
.m-doing.m-doing:hover:not(:disabled) { border-image: ${panelOver}; }
button.m-doing.m-doing.m-doing:disabled:not([data-held]) { background: none !important; border-image: ${line}; }
`;
}
