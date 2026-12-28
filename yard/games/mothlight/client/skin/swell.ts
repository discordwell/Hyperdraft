// The hand on the water (afloat.tsx): what can be paid for rides high in Pip's light, and what cannot lies low in the
// dark; the energy that pays for it, as small flames afloat, the last of them on the wick; and the board the turn ends by.

import { svgUrl } from "../../../../packages/shell/src/art/seed.ts";
import { LIFT } from "../phone/layout.ts";
import { boardUrl, lampUrl } from "./turn-board.ts";

const NIGHT = "7, 13, 34";
const LAMP = "255, 207, 120";
const MOON = "214, 236, 246";

const url = (w: number, h: number, body: string, more = ""): string => `url("${svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"${more}>${body}</svg>`)}")`;
const whole = (w: number, h: number) => ` width="${w}" height="${h}"`;
const stretched = ' preserveAspectRatio="none"';

/** A flame, a tongue of it at its left: the energy left is so many of them, each on its wick by the hand. */
const FLAME = "M17.500 .8C17 6 27.500 13 29 23.500C30.200 33 24 39.200 15.600 39.200C7.200 39.200 1 33.300 1.800 24.500C2.300 19.500 5.200 17 5.600 11.500C8.200 13.200 9.600 15.400 10.200 18C14.200 13.500 18.200 7.500 17.500 .8Z";
const HEART = "M16.800 13.500C17.200 18.500 23.600 21.500 23.600 28.800A8.200 8.400 0 0 1 7.200 28.800C7.200 25.500 8.600 24 9 21.500C10.400 22.300 11 23.200 11.400 24.400C14 21.500 16.900 18 16.800 13.500Z";

/** What a card costs is written on a candle, as the energy that pays for it stands in candles by the hand: a flame alone is Flame, which is damage ("The cost on a card is a flame ... I thought: two more energy", a stranger, 2026-12-23). */
const WAX = "M3.500 16.500C3.500 13.800 9 12.600 15.500 12.600S27.500 13.800 27.500 16.500V36.500C27.500 38.200 22 39.300 15.500 39.300S3.500 38.200 3.500 36.500Z";
const RUNS = "M3.500 16.500C3.500 13.800 9 12.600 15.500 12.600S27.500 13.800 27.500 16.500C27.500 18 27 21.600 25.700 21.600S24.300 18.600 22.600 18.500 20.500 17.900 15.500 18 8.600 18.100 7.900 18.900 7.300 25 5.600 25 3.500 19.500 3.500 16.500Z";
const TONGUE = "M15.500 .6C16 3.400 19.600 5.200 19.600 9A4.100 4.200 0 0 1 11.400 9C11.400 6.400 14.600 4.400 15.500 .6Z";
const burning = url(31, 40, `<defs><linearGradient id="w"><stop stop-color="#d9b878"/><stop offset=".22" stop-color="#fbeecb"/><stop offset=".7" stop-color="#f6e2b2"/><stop offset="1" stop-color="#b98f52"/></linearGradient><linearGradient id="f" x2="0" y2="1"><stop stop-color="#ff9d33"/><stop offset=".6" stop-color="#ffd272"/><stop offset="1" stop-color="#fff3cf"/></linearGradient></defs><path d="${WAX}" fill="url(#w)" stroke="#6b4a20" stroke-width="1.200"/><path d="${RUNS}" fill="#fff8e2" opacity=".85"/><path d="M15.500 14V10" stroke="#2a1a0a" stroke-width="1.600" stroke-linecap="round"/><path d="${TONGUE}" fill="url(#f)" stroke="#8f4d12" stroke-width=".9"/>`, whole(31, 40));
const unlit = url(31, 40, `<path d="${WAX}" fill="#0f2038" stroke="#8fb0c4" stroke-width="1.400"/><path d="${RUNS}" fill="#8fb0c4" opacity=".26"/><path d="M15.500 14C15.300 11.500 16.400 10.500 17.600 9.400" fill="none" stroke="#8fb0c4" stroke-width="1.600" stroke-linecap="round"/>`, whole(31, 40));

const light = url(31, 40, `<defs><linearGradient id="f" x2="0" y2="1"><stop stop-color="#ff9d33"/><stop offset=".5" stop-color="#ffc255"/><stop offset=".86" stop-color="#ffdf98"/><stop offset="1" stop-color="#8fc3ff"/></linearGradient></defs><path d="${FLAME}" fill="url(#f)"/><path d="${HEART}" fill="#fffbe6"/>`, whole(31, 40));
/** What a small flame floats on, and its light on the water under it: a disc of cork. */
const cork = url(44, 40, `<ellipse cx="22" cy="7" rx="13" ry="4.6" fill="#0a1527"/><path d="M10 4.5h24v3.4a12 4 0 0 1-24 0Z" fill="#5a4a3b"/><ellipse cx="22" cy="4.5" rx="12" ry="3.8" fill="#8d765c"/><path d="M22 5V1" stroke="#1c1410" stroke-width="2" stroke-linecap="round"/>`, whole(44, 40));
const streak = url(44, 40, `<g fill="none" stroke="#ffcf78" stroke-linecap="round"><path d="M13 12h18" stroke-width="2.4" opacity=".75"/><path d="M16 17h13" stroke-width="2.2" opacity=".55"/><path d="M15 22h10" stroke-width="2" opacity=".4"/><path d="M20 27h8" stroke-width="1.8" opacity=".26"/></g>`, whole(44, 40));
/** The wick itself: a rope's end in a dish of brass, where the last flame stands. */
const dish = url(72, 48, `<defs><linearGradient id="b" x2="1"><stop stop-color="#e9c27a"/><stop offset=".45" stop-color="#a97b38"/><stop offset="1" stop-color="#5b4122"/></linearGradient></defs><ellipse cx="36" cy="33" rx="33" ry="8" fill="#0a1527" opacity=".8"/><path d="M5 22C8 36 22 40 36 40S64 36 67 22Z" fill="url(#b)"/><ellipse cx="36" cy="22" rx="31" ry="7.6" fill="#d9ae62"/><ellipse cx="36" cy="22.6" rx="26" ry="5.6" fill="#2a1d14"/><path d="M50 24C43 27 32 27 33 20C33.500 15 36 13 36 6" fill="none" stroke="#3b2c20" stroke-width="8" stroke-linecap="round"/><path d="M50 24C43 27 32 27 33 20C33.500 15 36 13 36 6" fill="none" stroke="#cdb48c" stroke-width="5.400" stroke-linecap="round"/><path d="M45 23.500l-2.400 3.600M39.500 24l-3 2.800M35.500 21.500l-4-.6M36 17l-3.600-2.200M37.600 12l-3.600-1.600" stroke="#7d6546" stroke-width="1.500" stroke-linecap="round"/>`, whole(72, 48));

/** The water round a card's foot: its crest across the card, and what it draws out on both sides. */
const water = (crest: string, body: string) => url(240, 74, `<defs><linearGradient id="w" x2="0" y2="1"><stop stop-color="${body}" stop-opacity=".42"/><stop offset=".35" stop-color="${body}" stop-opacity=".84"/><stop offset="1" stop-color="${body}" stop-opacity=".97"/></linearGradient><linearGradient id="c"><stop stop-color="${crest}" stop-opacity="0"/><stop offset=".09" stop-color="${crest}" stop-opacity=".9"/><stop offset=".6" stop-color="${crest}"/><stop offset=".92" stop-color="${crest}" stop-opacity=".7"/><stop offset="1" stop-color="${crest}" stop-opacity="0"/></linearGradient></defs>
  <path d="M17 10C38 5 58 13 82 9S132 5 152 10S196 12 223 8V74H17Z" fill="url(#w)"/>
  <g fill="none" stroke="url(#c)" stroke-linecap="round"><path d="M2 12C20 13 24 7 44 7S70 12.500 88 8.500S134 5.500 154 10S196 12 214 8.500S230 10 238 11.500" stroke-width="2.200"/><path d="M10 20C40 16 70 23 104 19S170 17 198 21S224 19 230 19.500" stroke-width="1.300" opacity=".5"/><path d="M34 29C70 26 96 32 132 28.500S184 29 206 28" stroke-width="1.200" opacity=".3"/></g>`, stretched);

const board = `url("${boardUrl()}")`, dark = `url("${lampUrl(false)}")`, lit = `url("${lampUrl(true)}")`;

const CARDS = '[data-region="fight"] [data-hand-card]', SLOTS = '[data-region="fight"] .ph-slot[data-uid]';
/** What is seen of a card in its place on the desk: the shell has it go aside for a raised one, and the place answers the pointer where it was (ui/hand/Hand.tsx). */
const ASIDE = `${CARDS} [data-aside]`;
/** A card's place in the hand, on the desk or on a phone. It stays while what is drawn in it is made anew. */
const PLACES = '[data-region="fight"] :is([data-hand-card], .ph-slot[data-uid])';
/** Drawn of a place while its card is still in the air. */
const FLIES = `:has(> button .card[style*="visibility"])`;
const UNPAID = ':has(.card-cost[data-playable="false"], .ph-cost:not([data-live]))';
/** A card shown large, and the same as it goes back to its place (the shell's ui/hand/moves.ts): one that can't be paid for was white for that moment (filmed 2026-12-24). */
const LARGE = '[data-region="fight"] :is([data-peek], [data-fx="peek"])';
const LOOKS_DARK = `:is(${LARGE}, .ph-held)${UNPAID}`, GOES_DARK = `:is(${LARGE}, .ph-held, [data-region="fx"] [data-fx="card"])${UNPAID}`;
/**
 * How far a card on the desk lies in the dark, of all the way, by how much of its picture its words leave (the shell's
 * `ART_STEPS`): they float up over the picture as it sinks, and one with a small picture has no more room for them. In a
 * hand of ten the words of Moth Dance lay over its name and its cost (filmed 2026-12-24).
 */
export const DEPTHS = [1, 0.85, 0.6, 0.5, 0.3, 0] as const;
/** How far its words float up, of how far it lies in the dark. */
export const FLOATS = 1.1;
/** From what a thing is on a dry card to what it is on one in the dark. */
const dims = (dry: string, dark: string): string => `color-mix(in srgb, ${dark} calc(var(--dark) * 100%), ${dry})`;

export const SWELL_CSS = `
/* A card's cost is so many candles: written on one that burns, or on one that is out. */
body .card-cost, body .card-cost[data-playable="false"] { width: 31px !important; height: 40px !important; margin: -1px -1px -13px -3px; padding: 11px 0 0; border: none; border-radius: 0; background: ${burning} center / 100% 100% no-repeat; color: #33200a; font-size: 21px !important; z-index: 1; filter: drop-shadow(0 1px 1px rgba(${NIGHT}, 0.35)); }
body .card-cost[data-playable="false"] { background-image: ${unlit}; color: #dcebf4; }
/* Alone on its line, over a name as wide as the card, it is no taller than the line. */
body .card-bar[style*="flex-wrap"] .card-cost { width: 24px !important; height: 31px !important; margin: -4px 0 -1px -2px; padding-top: 8px; font-size: 17px !important; }
/* With no picture under the line for it to hang over, no taller than the line either: the words lay over its foot in a hand of ten (2026-12-25). It takes as much of the line as the tall one, or the name beside it would be set anew. */
body .card:has(.card-text[data-fit-art="${DEPTHS.length - 1}"]) .card-cost { width: 24px !important; height: 31px !important; margin: -4px 4px -1px -1px; padding-top: 8px; font-size: 17px !important; }
/* In the dark the words float up over all of a small picture, and that candle's foot hung into it: it burns down as far. */
${CARDS} .card:has(.card-text:not([data-fit-art="0"], [data-fit-art="${DEPTHS.length - 1}"])) .card-bar:not([style*="flex-wrap"]) .card-cost { transform: scale(calc(1 - 0.25 * var(--dark, 0))); transform-origin: 0 0; }
body .card-cost[data-new] { box-shadow: none; filter: drop-shadow(0 0 5px rgb(${LAMP})) drop-shadow(0 0 2px rgb(${LAMP})); }

/* Pip's light on the near water, falling from the lantern over the hand. */
.glade { position: absolute; left: 0; right: 0; bottom: 0; pointer-events: none; background: radial-gradient(62% 52% at var(--lamp-x) 52%, rgba(${LAMP}, 0.26), rgba(${LAMP}, 0.13) 40%, rgba(${LAMP}, 0)), linear-gradient(to bottom, rgba(${NIGHT}, 0) 12%, rgba(${NIGHT}, 0.36) 60%, rgba(${NIGHT}, 0.5)); }

/* The hand. A card's place does not move: the card does, in it. How far it is in the dark, and on a phone how near to us,
   are the place's: the shell draws a card anew as it can't be played any more. A desk's card is raised by the shell. */
@property --dark { syntax: "<number>"; inherits: true; initial-value: 0; }
@property --near { syntax: "<number>"; inherits: true; initial-value: 0; }
@property --here { syntax: "<number>"; inherits: true; initial-value: 1; }
[data-region="fight"] { --dry-card: var(--card); --dry-on: var(--on-card); --dry-frame: var(--card-frame); --dry-rare: var(--rarity-rare); --dry-uncommon: var(--rarity-uncommon); }
${PLACES} {
  --dark: 0; --near: 0; --here: 1; --low: var(--sinks);
  --card: ${dims("var(--dry-card)", "color-mix(in srgb, #26446a calc(var(--near) * 100%), #1a304c)")}; /* The ink turns while the card is between the two, or it would be lost on it. */ --on-card: color-mix(in srgb, #d9e8f0 calc(clamp(0, (var(--dark) - 0.4) * 5, 1) * 100%), var(--dry-on)); --card-frame: ${dims("var(--dry-frame)", "#46688a")}; --rarity-rare: ${dims("var(--dry-rare)", "#86713f")}; --rarity-uncommon: ${dims("var(--dry-uncommon)", "#31688f")};
  transition: --dark 200ms cubic-bezier(0.45, 0, 0.35, 1) var(--late, 0ms), --near 150ms cubic-bezier(0.2, 0.8, 0.3, 1), --here 200ms;
}
${PLACES}[data-cant] { --dark: 1; }
${DEPTHS.map((deep, step) => (deep === 1 ? "" : `${CARDS}:has(:where([data-fit-tall="0"])[data-fit-art="${step}"]) { --low: calc(var(--sinks) * ${deep}); }`)).join("\n")}
/* A narrow one has its name at its foot: it lies less deep. */
${CARDS}:has([data-card-spine]) { --low: calc(var(--sinks) * 0.6); }
${ASIDE} > * { transform-origin: 50% 100%; transform: translateY(calc(var(--dark) * var(--low))); }
:is(${ASIDE}, ${SLOTS}) > * { animation: swell var(--beat, 6s) ease-in-out var(--phase, 0s) infinite alternate; }
@keyframes swell {
  from { translate: 0 calc((1 - var(--near)) * var(--laps, 2.4px) * -1); rotate: calc((1 - var(--near)) * var(--lean, 0.45deg)); }
  to { translate: 0 calc((1 - var(--near)) * var(--laps, 2.4px)); rotate: calc((1 - var(--near)) * var(--lean, 0.45deg) * -0.8); }
}
/* What light falls on it, and what it throws on the water under it; the water at its foot, which waits dark and whole for a card on its way. */
:is(${ASIDE}, ${SLOTS})::before, :is(${ASIDE}, ${SLOTS})::after { content: ""; position: absolute; pointer-events: none; }
${ASIDE}::before { z-index: -1; left: -16%; right: -16%; top: 34%; bottom: -34px; background: radial-gradient(closest-side, rgba(${LAMP}, 0.62), rgba(${LAMP}, 0.2) 58%, transparent); opacity: calc(var(--here) * (1 - var(--dark))); }
${ASIDE}::after { z-index: 2; left: -15px; right: -15px; bottom: -69px; height: 74px; background: ${water("#ffe2a6", "#0b1c36")} center / 100% 100% no-repeat; opacity: var(--here); transform: translateY(calc(var(--dark) * -7px)); }
${CARDS}[data-cant] [data-aside]::after, ${SLOTS}[data-cant]::after { background-image: ${water("#9cc3d8", "#081428")}; }
${PLACES}${FLIES} { --here: 0; transition: none; }
${CARDS} .card { border-radius: 10px; }
${CARDS} .card::after { content: ""; position: absolute; inset: 2px; border-radius: 9px; pointer-events: none; background: linear-gradient(102deg, rgba(255, 190, 84, 0.3), rgba(255, 190, 84, 0.07) 46%, rgba(30, 60, 110, 0.1)); opacity: calc(var(--warm, 1) * (1 - var(--dark))); }
${PLACES} :is(.card-window, .ph-art)::after { content: ""; position: absolute; inset: 0; background: rgb(8, 20, 44); opacity: calc(var(--dark) * (0.58 - 0.24 * var(--near))); }
${CARDS} [data-card-spine] :is([data-card-name], [data-card-marks]) { translate: 0 calc(var(--dark) * var(--low) * -0.75); }
${CARDS}[data-cant] [data-card-spine] :is([data-card-name], [data-card-marks]) { text-shadow: 0 1px 3px rgba(${NIGHT}, 0.9); }
/* Its words float up as it goes under, over the foot of its picture: all of them are read where it lies (a card of five lines lost its last, 2026-12-23). */
${CARDS} .card-text { translate: 0 calc(var(--dark) * var(--low) * -${FLOATS}); background: var(--card); z-index: 1; }
${CARDS} [data-cant-play] { display: none; }
${CARDS} .card-kind { z-index: 1; padding: 0 9px 1px; color: var(--dry-card); filter: brightness(calc(1 - 0.2 * var(--dark))); }
/* The place of the card the dark has taken: only a piece of deep water. */
[data-region="fight"] [data-region="lost-to-dark"] { border-color: transparent !important; color: #b9d0de !important; opacity: 1 !important; background: radial-gradient(closest-side, rgba(3, 7, 20, 0.86), rgba(3, 7, 20, 0.6) 62%, transparent) !important; }
[data-drag-ghost] .card, [data-peek] .card, [data-fx="peek"] .card { box-shadow: 0 0 36px 4px rgba(${LAMP}, 0.5); border-radius: 10px; }
/* Out of the water it is in the dark still, if it can't be paid for: shown large, or on its way to a pile. What is said of a large one stands over it. */
${GOES_DARK} { --card: #1a304c; --on-card: #d9e8f0; --card-frame: #46688a; --rarity-rare: #86713f; --rarity-uncommon: #31688f; }
${LOOKS_DARK} { --card: #26446a; }
${GOES_DARK} .ph-art { position: relative; }
${GOES_DARK} :is(.card-window, .ph-art)::after { content: ""; position: absolute; inset: 0; background: rgb(8, 20, 44); opacity: 0.34; }
:root[data-input="keys"]:has([data-region="fight"] [data-peek]) [data-region="refused"] { margin-top: -72px; }

/* With little health left the night closes in from the edges (faint.tsx), and breathes: wine red, for black on the night was not seen (looked at 2026-12-24). */
.faint { position: absolute; inset: 0; pointer-events: none; opacity: min(1, calc(var(--faint) * 1.2)); transition: opacity 700ms ease-out; }
.faint > i { position: absolute; inset: 0; background: radial-gradient(ellipse 60% 66% at 44% 44%, transparent 42%, rgba(84, 6, 30, 0.5) 78%, rgba(60, 0, 20, 0.95) 118%); animation: faints 1.7s ease-in-out infinite alternate; }
@keyframes faints { from { opacity: 1; } to { opacity: 0.72; } }
[data-region="fight"][data-still-water] .faint > i, [data-resting] .faint > i { animation: none; }

/* The energy: flames afloat by the hand, and their number. */
/* One layer, under what flies and under the dark of the lesson (filmed 2026-12-23: its count and candles stayed bright as the lantern went out). */
.lights { position: absolute; z-index: calc(var(--z-flight) - 1); pointer-events: auto; }
.lights-n { position: absolute; left: 0; top: var(--n-top, 30px); font-size: var(--n-size, 84px); line-height: 1; color: #fff4d6; text-shadow: 0 0 18px rgba(${NIGHT}, 0.9), 0 2px 5px rgba(${NIGHT}, 0.9); transition: color 200ms; }
.lights[data-catches] .lights-n { color: rgb(${LAMP}); }
.lights[data-none] .lights-n { color: #a9c2d2; }
.light { position: absolute; width: 0; height: 0; scale: var(--k, 1); }
.light > i { position: absolute; background-repeat: no-repeat; }
.light-cork { left: -22px; top: -5px; width: 44px; height: 40px; background-image: ${cork}; }
.light-streak { left: -22px; top: -5px; width: 44px; height: 40px; background-image: ${streak}; transition: opacity 160ms; }
.light-halo { left: -46px; top: -66px; width: 92px; height: 92px; background: radial-gradient(closest-side, rgba(${LAMP}, 0.5), rgba(${LAMP}, 0.14) 50%, transparent); transition: opacity 160ms, scale 240ms; }
.light-flame { left: -14px; top: -37px; width: 28px; height: 36px; background: ${light} center / 100% 100%; transform-origin: 50% 96%; transition: opacity 120ms, scale 200ms cubic-bezier(0.3, 1.5, 0.5, 1); animation: burns var(--beat, 1.3s) ease-in-out var(--phase, 0s) infinite alternate; }
@keyframes burns { 0% { transform: scale(1, 0.94) rotate(-2deg); } 35% { transform: scale(0.95, 1.04) rotate(1.5deg); } 70% { transform: scale(1.03, 0.97) rotate(-0.5deg); } 100% { transform: scale(0.97, 1.05) rotate(2.5deg); } }
.light:not([data-lit]) :is(.light-streak, .light-halo) { opacity: 0; }
.light:not([data-lit]) .light-flame { opacity: 0; scale: 0.2; }
/* What the card held would take of them. */
.light[data-goes] .light-flame { opacity: 0.5; scale: 0.5; }
.light[data-goes] .light-halo { opacity: 0.25; }
.lights[data-would] .lights-n { color: var(--focus); }
/* What comes along to the next fight burns larger, but what the card held would take of it. */
.lights[data-comes] .light[data-lit]:not([data-goes]) .light-halo { scale: 1.75; }
.lights[data-comes] .light[data-lit]:not([data-goes]) .light-flame { scale: 1.3; }
.lights-comes { position: absolute; left: 0; top: 2px; z-index: 200; display: inline-flex; align-items: center; gap: 4px; white-space: nowrap; font-size: 22px; line-height: 1; color: rgb(${LAMP}); text-shadow: 0 0 12px rgba(${NIGHT}, 0.95), 0 1px 4px rgba(${NIGHT}, 0.95); }
.ph .lights-comes { top: -13px; font-size: 13px; gap: 2px; }
.light-dish { left: -36px; top: -8px; width: 72px; height: 48px; background-image: ${dish}; }
.lights[data-catches] .light[data-wick] .light-flame { scale: 1.6; }
.lights[data-catches] .light[data-wick] .light-halo { scale: 2.1; }
.spent-light { position: absolute; width: 28px; height: 36px; margin: -30px 0 0 -14px; background: ${light} center / 100% 100%; pointer-events: none; z-index: var(--z-flight); filter: drop-shadow(0 0 8px rgb(${LAMP})); }

/* Flame is warm wherever its sign stands on the dark. */
[data-region="fight"] :is([data-status="grit"], [data-chip-glyph="grit"], [data-region="lantern"]) svg[data-glyph="grit"] { color: rgb(${LAMP}); }

/* What the plays have left standing, over the button. */

/* The way a turn ends: a board on two posts, and the lamp on it, whose wick catches while ending now would light it. */
.turn-ends, .ph .ph-end { --lamp-on-it: ${dark}; }
[data-control="end-turn"]:is([data-lit], [data-ready]), .ph .ph-warm { --lamp-on-it: ${lit}; }
button.turn-ends, button.turn-ends:disabled { position: relative; isolation: isolate; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px; min-height: 120px; padding: 12px 12px 24px 62px; border: none; border-radius: 12px; background: ${board} center / 100% 100% no-repeat; color: #fff6e2; line-height: 1.12; text-shadow: 0 1px 3px rgba(${NIGHT}, 0.75); }
.turn-ends::before, .ph .ph-end[data-control="end-turn"]::after { content: ""; position: absolute; z-index: -1; left: 11px; top: 17px; width: 52px; height: 78px; background: var(--lamp-on-it) center / 100% 100% no-repeat; pointer-events: none; }
[data-control="end-turn"]:is([data-lit], [data-ready])::before, .ph .ph-end[data-control="end-turn"]:is([data-lit], [data-ready])::after { filter: drop-shadow(0 0 14px rgba(${LAMP}, 0.9)) drop-shadow(0 0 34px rgba(${LAMP}, 0.6)); }
.turn-ends b { font-weight: 400; font-size: 29px; }
.turn-ends small { font-size: 19px; }
.turn-ends [data-region="turn-wick"] { font: 600 16px/1.2 var(--font-body); letter-spacing: 0; color: #c9dcec; white-space: nowrap; }
.turn-ends [data-region="turn-wick"] [data-glyph], .turn-ends [data-region="turn-wick"] svg { vertical-align: -1px; }
.turn-ends [data-region="turn-wick"][data-lit] { color: #ffdf9c; }
.turn-ends [data-region="turn-wick"][data-out] { color: #ffb0a6; }
.turn-ends:hover:not(:disabled) { filter: brightness(1.14); }
button.turn-ends:hover:not(:focus-visible, [data-would]) { outline: none; }
[data-control="end-turn"] { transition: filter 200ms, opacity 200ms, translate 80ms; }
/* Nothing else is left to do: it stands in the light of its lamp. */
[data-control="end-turn"][data-ready] { filter: brightness(1.34) saturate(1.08) drop-shadow(0 0 20px rgba(${LAMP}, 0.6)); transition-duration: 420ms; }
[data-control="end-turn"][data-ready]:hover { translate: 0 -2px; filter: brightness(1.5) saturate(1.08) drop-shadow(0 0 26px rgba(${LAMP}, 0.75)); }
/* It says what the card held would make of the turn's end: ringed as what the card does is, over the plates. */
[data-control="end-turn"][data-would] { outline: 2px solid var(--focus); outline-offset: 3px; }

/* A figure's health and its marks lie on the water, each on a ground no larger than itself, as on a phone: the panel under them was a dark box, half of it empty (filmed 2026-12-23). */
.plate { background: none; border-color: transparent; box-shadow: none; }
.plate [data-value-of$=".hp"] { text-shadow: none; }
.plate [data-hp-bar] { border: none !important; border-radius: 7px !important; height: 14px !important; box-shadow: 0 0 0 3px rgba(${NIGHT}, 0.72); background: rgba(${NIGHT}, 0.72) !important; }
.plate span:has(> [data-value-of]).display { background: rgba(${NIGHT}, 0.72) !important; padding: 3px 7px !important; border-radius: 9px !important; }
/* What stands over the board, on the open water. 1 energy is what the game turns on, so its sign is the largest word there after the board's own. */
.on-one { display: flex; align-items: center; gap: 12px; padding: 4px 12px 4px 9px; border-radius: 12px; background: rgba(${NIGHT}, 0.72); box-shadow: inset 0 0 0 1.5px rgba(156, 191, 210, 0.3); font: 600 18px/1.2 var(--font-body); white-space: nowrap; color: #c6d6e4; cursor: default; transition: color 160ms, box-shadow 160ms; }
.on-one:not(.ph-on-one) { min-width: 146px; }
.on-one b { display: flex; align-items: center; gap: 1px; font-weight: 400; font-size: 31px; line-height: 1; }
.on-one:has(b[data-more]) { gap: 8px; }
.on-one-gives { display: grid; gap: 3px; }
.on-one-gives > span { display: flex; align-items: center; gap: 7px; }
.on-one-gives > span > i { min-width: 1.7em; font-style: normal; text-align: right; }
.on-one[data-lit] { box-shadow: inset 0 0 0 1.5px rgba(${LAMP}, 0.66), 0 0 18px rgba(255, 176, 70, 0.3); }
.on-one[data-lit] b, .on-one [data-now] { color: rgb(${LAMP}); }
/* The press under Pip's lantern in a beacon's fight (spend.tsx): lit as the lantern is. */
.spend-at { position: absolute; translate: -50% 0; z-index: var(--z-live); }
.spend { display: grid; justify-items: center; gap: 2px; padding: 7px 16px 8px; border: none; border-radius: 14px; background: rgba(${NIGHT}, 0.78); box-shadow: inset 0 0 0 2px rgba(${LAMP}, 0.8), 0 0 26px rgba(255, 176, 70, 0.42); color: rgb(${LAMP}); font-size: 21px; line-height: 1.15; white-space: nowrap; transition: box-shadow 160ms, translate 80ms; }
.spend:hover { translate: 0 -1px; box-shadow: inset 0 0 0 2px rgb(${LAMP}), 0 0 38px rgba(255, 176, 70, 0.7); }
.spend:active { translate: 0 1px; }
.spend b { font-weight: 400; }
.spend small { display: flex; align-items: center; gap: 12px; font: 600 18px/1.2 var(--font-body); color: #f3ead6; }
.spend .token-sum { display: inline-flex; align-items: center; gap: 4px; }
.spend .token-sum[data-of="dark"] { color: #8fb2c8; }
.ph-spend .spend { min-height: calc(44px * var(--k, 1)); padding: 3px 10px 4px; border-radius: 10px; font-size: calc(14px * var(--k, 1)); }
.ph-spend .spend small { gap: 8px; font-size: calc(13px * var(--k, 1)); }
[data-region="fight"] [data-region="lantern"] { text-shadow: 0 0 4px rgb(${NIGHT}), 0 1px 3px rgb(${NIGHT}); }
[data-form="desk"] [data-region="fight"] [data-control="undo"] { min-width: 66px; min-height: 52px; font-size: 16px !important; }

/* A phone's hand (phone/hand.tsx): a thumb's cards, whose names stand at their feet, so what can't be paid for lies a finger's breadth lower and no more. */
.ph .glade { left: -260px; right: -260px; bottom: -260px; background: radial-gradient(330px 110px at calc(260px + var(--lamp-x)) 110px, rgba(${LAMP}, 0.24), rgba(${LAMP}, 0.11) 45%, rgba(${LAMP}, 0)), linear-gradient(to bottom, rgba(${NIGHT}, 0) 20px, rgba(${NIGHT}, 0.42) 120px, rgba(${NIGHT}, 0.62) 220px); }
${SLOTS} { --laps: 1.200px; }
${SLOTS}[data-lifted] { --near: 1; }
${SLOTS} > * { transform-origin: 0 100%; transform: translateY(calc(var(--dark) * (1 - var(--near)) * var(--low) - var(--near) * ${LIFT}px)); }
${SLOTS} .ph-art { position: relative; }
${SLOTS}[data-cant] .ph-marks svg { color: #8fb2c8; }
${SLOTS} :is(.ph-marks, .ph-name) { translate: 0 calc(var(--dark) * (1 - var(--near)) * var(--low) * -0.7); }
${SLOTS}::after { z-index: 2; left: -7px; right: -7px; bottom: -35px; height: 38px; background: ${water("#ffe2a6", "#0b1c36")} center / 100% 100% no-repeat; opacity: calc(var(--here) * (1 - var(--near))); }
.ph .ph-cost { position: absolute; z-index: 1; left: 0; top: -2px; width: 27px; height: 35px; box-sizing: border-box; padding: 9px 0 0; display: grid; place-items: center; font-size: 18px; line-height: 1; background: ${burning} center / 100% 100% no-repeat; color: #33200a; }
.ph .ph-cost:not([data-live]) { background: ${unlit} center / 100% 100% no-repeat; color: #dcebf4; }
.ph .ph-slot .card-cost { visibility: hidden; }
.ph .lights { --n-size: 36px; --n-top: 0px; }
.ph .ph-end { isolation: isolate; border: none; background: none; color: #fff6e2; text-shadow: 0 1px 2px rgba(${NIGHT}, 0.8); }
.ph .ph-end::before { content: ""; position: absolute; z-index: -1; inset: -9px -9px -5px; background: ${board} center / 100% 100% no-repeat; }
.ph .ph-end[data-control="end-turn"]::after { left: 1px; top: 18%; width: 24px; height: 36px; }
.ph .ph-end { padding: 0 2px 5px; }
.ph .ph-end[data-control="end-turn"] { padding-left: 24px; line-height: 1.04; }
.ph .ph-end b { font-size: 18.5px; }
.ph .ph-end span { font-size: 14.5px; }
.ph .ph-end[data-control="end-turn"][data-tight] { line-height: 1; padding-bottom: 6px; }
.ph .ph-end small { color: #d8e6ee; }
.ph .ph-end[data-control="end-turn"]:has(small) { padding-bottom: 7px; line-height: 1; }
.ph .ph-end:has(small) b { font-size: 17.5px; }
.ph .ph-end small[data-lit] { color: #ffdf9c; }
.ph .ph-end small[data-out], .ph .ph-end [data-falls] { color: #ffb0a6; }
.ph .ph-end[data-tight] b { font-size: 16px; }
.ph .ph-end[data-tight] span { font-size: 13px; }
.ph :is(.ph-stake, [data-control="undo"]) { text-shadow: 0 0 3px rgb(${NIGHT}), 0 0 6px rgb(${NIGHT}); }
[data-resting] :is(${SLOTS} > *, .ph .light-flame) { animation-play-state: paused; }

/* Motion off: everything is where it belongs, at once. */
[data-region="fight"][data-still-water] :is([data-aside], .ph-slot) > *, [data-region="fight"][data-still-water] .light * { animation: none !important; }
[data-region="fight"][data-still-water] :is([data-hand-card], .ph-slot, .light, .light *) { transition: none !important; }
`;
