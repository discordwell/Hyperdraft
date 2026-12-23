// What the inks and faces of skin.tsx are cut into: buttons, tips, drawers, the bar, and the card. The shell draws a card's
// parts and fits its words; here its frame is taken away and a plate put under it, a white sheet with one lame of its
// kind's colour laid over the top, ribbed once, twice or three times by its rarity, on one hard shadow.

import { MANNER } from "./book/manner.ts";
import { bookCss } from "./book/sheet.ts";
import { DRAWN } from "./glyphs.tsx";
import { AIM, AIMS } from "./pages/aims.ts";
import { PAGES_CSS } from "./pages/style.ts";
import { SIGN_CSS } from "./signs/signs.ts";
import { FACES_CSS, INK } from "./skin.tsx";

const url = (svg: string): string => `url("data:image/svg+xml,${svg.replace(/"/g, "'").replace(/[%#<>{}]/g, (c) => `%${c.charCodeAt(0).toString(16).padStart(2, "0")}`)}")`;
const sheet = (body: string): string => url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 280" preserveAspectRatio="none">${body}</svg>`);

const CARD_SHAPE = "M9 0H191L200 9V269C167 283 133 283 100 272C67 283 33 283 0 269V9Z";
/** The lame's lower edge, or a rib `y` under it. */
const edge = (y: number): string => `M0 ${y}C33 ${y + 11} 67 ${y + 11} 100 ${y}C133 ${y + 11} 167 ${y + 11} 200 ${y}`;

const KINDS = {
  attack: { lame: INK.horn, on: INK.iron, glyph: "hit" },
  skill: { lame: INK.lobster, on: INK.flake, glyph: "guard" },
  habit: { lame: INK.verdigris, on: INK.flake, glyph: "habit" },
  junk: { lame: INK.umber, on: INK.flake, glyph: "junk" },
} as const;
export type CardKind = keyof typeof KINDS;
const RIBS = { starter: 0, common: 1, uncommon: 2, rare: 3, special: 1 } as const;

const lame = (kind: CardKind): string => `<path d="M9 0H191L200 9V54C167 65 133 65 100 54C67 65 33 65 0 54V9Z" fill="${KINDS[kind].lame}"/>`;
function ribsOf(rarity: keyof typeof RIBS): string {
  const rib = rarity === "rare" ? INK.hornDark : rarity === "uncommon" ? INK.verdigris : INK.iron;
  return Array.from({ length: RIBS[rarity] }, (_, i) => `<path d="${edge(59.5 + i * 4.6)}" fill="none" stroke="${rib}" stroke-width="${rarity === "rare" ? 2.2 : 1.7}"/>`).join("");
}

/** `narrow`: a card of a phone's hand, whose own marks stand where the kind's would. */
function plate(kind: CardKind, rarity: keyof typeof RIBS, narrow = false): string {
  const of = sheet(`<path d="${CARD_SHAPE}" fill="${INK.flake}"/>${ribsOf(rarity)}${lame(kind)}`);
  return narrow ? of : `${foot(kind)}, ${of}`;
}

/** The head and its ribs alone, on white down to where a card's picture begins: laid over the picture's upper edge, so that nothing else lies on it. */
function head(kind: CardKind, rarity: keyof typeof RIBS): string {
  const n = RIBS[rarity], down = n === 0 ? 54 : 59.5 + n * 4.6 - 1.4;
  return sheet(`<path d="M9 0H191L200 9V${down}C167 ${down + 11} 133 ${down + 11} 100 ${down}C67 ${down + 11} 33 ${down + 11} 0 ${down}V9Z" fill="${INK.flake}"/>${ribsOf(rarity)}${lame(kind)}`);
}

/** The mark of its kind at a card's foot: its side in shares of the card's width, and how far it stands from the edge, in px. The words' box ends over it (`.card-text`), so no text is ever fitted into it (tools/feet.mjs measures every card). */
const FOOT = { side: 7.6, up: 9 } as const;
const foot = (kind: CardKind): string => url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g opacity=".55">${DRAWN[KINDS[kind].glyph]!.svg.replaceAll("currentColor", KINDS[kind].lame === INK.horn ? INK.hornDark : KINDS[kind].lame)}</g></svg>`);

const plates = (Object.keys(KINDS) as CardKind[]).flatMap((k) => (Object.keys(RIBS) as (keyof typeof RIBS)[]).map((r) => `.card[data-card-kind="${k}"][data-rarity="${r}"]::after { background-image: ${plate(k, r)}; } .card[data-card-spine][data-card-kind="${k}"][data-rarity="${r}"]::after { background-image: ${plate(k, r, true)}; } .card[data-card-kind="${k}"][data-rarity="${r}"] { --head: ${head(k, r)}; --from: ${RIBS[r] * 4 + (RIBS[r] > 0 ? 2 : 0)}px; }`)).join("\n");

/** What holds the parts of a card with a picture, or with what stands in for one (art.tsx `emblem`). */
const ART = ".card:not([data-card-spine]) > div:has(> .card-window > [data-art])";

const CARD = `
.card { isolation: isolate; }
.card > svg:first-child { display: none; }
.card::before, .card::after { content: ""; position: absolute; inset: 0; background-size: 100% 100%; pointer-events: none; }
.card::before { z-index: -2; transform: translate(3.2%, 2.8%); background-image: ${sheet(`<path d="${CARD_SHAPE}" fill="${INK.iron}" fill-opacity=".27"/>`)}; }
.card::after { z-index: -1; --side: ${FOOT.side}; --up: ${FOOT.up}; background-repeat: no-repeat; background-size: ${FOOT.side}% auto, 100% 100%; background-position: 50% calc(100% - ${FOOT.up}px), 0 0; }
.card[data-card-spine]::after { background-size: 100% 100%; background-position: 0 0; }
${plates}
.card[data-selected="true"] { outline: none; }
.card[data-selected="true"]::before { background-image: ${sheet(`<path d="${CARD_SHAPE}" fill="${INK.sky}"/>`)}; }
.card .card-bar { min-height: 19.4%; padding: 5px 2px 0 0 !important; align-items: center !important; gap: 5px !important; color: ${INK.flake}; }
.card[data-card-kind="attack"] .card-bar { color: ${INK.iron}; }
.card .card-bar .display { font-weight: 600; letter-spacing: 0; }
.card .card-bar[style*="wrap"] > .display:not(.card-cost) { color: ${INK.iron}; }
.m-face .card-bar { height: 15.5%; min-height: 0 !important; }
.m-face .card-bar > .display:not(.card-cost) { transform: scale(var(--grown, 1.32)); transform-origin: 0 50%; margin-right: 19%; }
.card .card-cost { background: none; border: none; color: inherit; font-size: 32px !important; font-weight: 700; line-height: .8; box-shadow: none; }
.card .card-cost[style*="width: 22px"] { font-size: 25px !important; }
.card .card-cost[data-playable="false"] { background: none; border: none; color: inherit; opacity: .5; }
.card .card-cost[data-new] { box-shadow: none; text-decoration: underline; text-decoration-thickness: 3px; }
.card .card-window { background: none; border: none; color: ${INK.lobster}; }
.card[data-card-kind="attack"] .card-window { color: ${INK.hornDark}; }
.card[data-card-kind="habit"] .card-window { color: ${INK.verdigris}; }
.card[data-card-kind="junk"] .card-window { color: ${INK.umber}; }
.card .card-window > svg, .card .card-window > [data-glyph] { position: absolute; left: 50%; top: 13%; translate: -50% 0; width: auto; height: 76%; filter: drop-shadow(9px 6px 0 ${INK.cast}); }
.card .card-kind { display: none; }
/* On a narrow card two lines of a name come near the lame's edge: the bar's words stand a little higher there. */
@container (max-width: 159.9px) { .card .card-bar > * { translate: 0 -3.5px; } }
/* Its picture: the whole width of the card, from under the head down to the words. The words take what they need and stand on the foot; the picture has all the rest, up to the whole of it (3 to 2), and is cut below where that is less. --row is one height for the cards of a row (pages/face.tsx, useLevel). */
.card { container-type: inline-size; }
${ART} { --in: 7px; overflow: visible !important; }
${ART}::before { content: ""; position: absolute; z-index: 1; inset: calc(-1 * var(--in)); background: var(--head) 0 0 / 100% 100% no-repeat; pointer-events: none; }
${ART} > .card-bar { position: relative; z-index: 2; }
${ART} > .card-window { overflow: visible !important; flex: 1000 0 auto !important; max-height: min(var(--row, 999px), calc(66.7cqw + 4px + var(--from))); }
${ART} > .card-window:has(+ [data-fit-art="5"]) { flex: none !important; }
${ART} > .card-text { flex: 1 1 auto !important; }
${ART} > .card-window > [data-art] { position: absolute; left: calc(-1 * var(--in)); top: var(--from); width: 100cqw !important; height: calc(100% + 4px - var(--from)) !important; max-width: none; object-position: 50% var(--aim, ${AIM}); }
${ART} > .card-window > [data-art-status="drawn"] { object-fit: contain !important; object-position: 50% 50%; }
/* A hand of nine or ten: the shell keeps less round the parts of a card this narrow, and its words give before its picture does. */
@container (max-width: 135.9px) {
  ${ART} { --in: 5px; }
  ${ART} > .card-text { font-size: 14px !important; }
}
${Object.entries(AIMS).map(([id, at]) => `[data-art="card/${id}"] { --aim: ${at}; }`).join("\n")}
.card[data-card-spine]::after { box-shadow: -2px 0 0 ${INK.fall}; }
.card[data-card-spine] .card-window > svg, .card[data-card-spine] .card-window > [data-glyph] { top: 50px; width: 38px; height: 38px; filter: drop-shadow(4px 3px 0 ${INK.cast}); }
.card[data-card-spine] .card-cost { color: ${INK.flake}; font-size: 28px !important; }
.card[data-card-spine][data-card-kind="attack"] .card-cost { color: ${INK.iron}; }
.card .card-text { padding: 0 5px !important; margin-bottom: calc(${FOOT.up - 5.5}px + ${(FOOT.side * 1.085).toFixed(1)}%); line-height: 1.12; text-wrap: balance; }
@container (max-width: 135.9px) { .card .card-text { padding: 0 1px !important; margin-bottom: calc(${FOOT.up - 3.5}px + ${(FOOT.side * 1.085).toFixed(1)}%); } }
.card-new { background: none; box-shadow: none; color: ${INK.verdigris}; font-weight: 700; }
.kw { font-variant-caps: normal; letter-spacing: 0; border-bottom: none; font-weight: 700; }
`;

const PAGE = `
:root:root { --radius: 2px; --radius-card: 0px; --track-display: 0em; --stroke-hair: 1.5px; }
h1, h2, h3, .display { text-transform: none; font-weight: 600; letter-spacing: 0; }
button { text-transform: none; font-weight: 600; letter-spacing: 0; box-shadow: 3px 3px 0 ${INK.fall}; }
button:has([data-card]), button[data-stop] { box-shadow: none; }
button:active:not(:disabled) { translate: 2px 2px; box-shadow: 1px 1px 0 ${INK.fall}; }
button[data-selected="true"] { background: var(--game-lobster); color: var(--game-flake); outline: none; }
[data-region="drawer-settings"] button, [data-region="drawer-settings"] legend, [data-region="page-rules"] button, [data-region="take-out"] button { text-transform: lowercase; display: inline-block; }
[data-region="drawer-settings"] button::first-letter, [data-region="drawer-settings"] legend::first-letter, [data-region="page-rules"] button::first-letter, [data-region="take-out"] button::first-letter { text-transform: uppercase; }
.tip, .tip * { text-transform: none !important; }
.tip { --fs-lg: 23px; --fs-sm: 17px; }
[data-form="phone"] .tip { --fs-lg: 20px; --fs-sm: 15px; }
.tip { box-shadow: 4px 4px 0 ${INK.fall}; }
`;

/** The whole of it, for a page's own `<style>` or the document's. */
export const LOOK = `${FACES_CSS}\n${PAGE}\n${CARD}\n${PAGES_CSS}${MANNER.book === null ? "" : `\n${bookCss(MANNER.book)}\n${SIGN_CSS}`}`;

/** Puts it in the document once, after the skin's sheet. */
export function installLook(doc: Document | undefined = globalThis.document): void {
  if (doc === undefined || doc.getElementById("moult-look") !== null) return;
  const el = doc.createElement("style");
  el.id = "moult-look";
  el.textContent = LOOK;
  (doc.body ?? doc.head).appendChild(el);
}
