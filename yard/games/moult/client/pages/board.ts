// The settings: the inside of the back board. Oak, the leather of the cover turned in over its edges, and a leaf pasted
// on it with the lines. Every setting is a strap sewn to the leaf, with a hole for each of its choices and a pin in the
// one that holds; what goes by degrees is a slit in a strap, and the pin is drawn along it. All of it is laid over the
// shell's own drawer (packages/shell/src/ui/Settings.tsx).

import { MANNER } from "../book/manner.ts";
import { INK } from "../inks.ts";
import { SKINS, THREAD, dice, url } from "./leather.ts";

const { fillet, vellum } = MANNER.book, { dye, lit, deep, mark, pressed } = SKINS.settings;

/** A grain over what it is laid on: `fx`, `fy` how fine across and along, `much` how much of it shows. */
const grain = (id: string, fx: number, fy: number, seed: number, much: number): string => `<filter id="${id}" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="${fx} ${fy}" numOctaves="3" seed="${seed}"/><feColorMatrix values="0 0 0 0 .1  0 0 0 0 .05  0 0 0 0 0  0 0 0 -2.6 ${much}"/><feComposite in2="SourceGraphic" operator="in"/></filter>`;
/** From one end to the other in steps of about 40, never quite straight. */
function cut(from: readonly [number, number], to: readonly [number, number], by: number, r: () => number): string {
  const n = Math.max(1, Math.round(Math.hypot(to[0] - from[0], to[1] - from[1]) / 40)), flat = Math.abs(to[0] - from[0]) > Math.abs(to[1] - from[1]);
  return Array.from({ length: n }, (_, i) => { const u = (i + 1) / n, off = i === n - 1 ? 0 : r() * by; return `L${(from[0] + (to[0] - from[0]) * u + (flat ? 0 : off)).toFixed(1)} ${(from[1] + (to[1] - from[1]) * u + (flat ? off : 0)).toFixed(1)}`; }).join("");
}

/** The board as a border: its corners are `CORNER` px of it, and the leather is turned in as far as `TURNED`. */
const BOARD = 600, CORNER = 60, TURNED = 27;
function board(): string {
  const r = dice(5), a = TURNED, b = BOARD - TURNED, inner = `M${a} ${a}${cut([a, a], [b, a], 2.4, r)}${cut([b, a], [b, b], 2.4, r)}${cut([b, b], [a, b], 2.4, r)}${cut([a, b], [a, a], 2.4, r)}Z`;
  const turned = `M0 0H${BOARD}V${BOARD}H0Z${inner}`, mitres = [[0, 0, 1, 1], [BOARD, 0, -1, 1], [BOARD, BOARD, -1, -1], [0, BOARD, 1, -1]].map(([x, y, i, j]) => `M${x} ${y}L${x! + i! * (a + 3)} ${y! + j! * (a - 1)}`).join("");
  return url(`<svg xmlns="http://www.w3.org/2000/svg" width="${BOARD}" height="${BOARD}" viewBox="0 0 ${BOARD} ${BOARD}"><defs>${grain("o", 0.22, 0.012, 9, 1.55)}${grain("l", 0.3, 0.42, 21, 1.5)}</defs><path d="M0 0H${BOARD}V${BOARD}H0Z" fill="#a57c4c"/><path d="M0 0H${BOARD}V${BOARD}H0Z" filter="url(#o)" opacity=".62"/><path d="${inner}" fill="none" stroke="#2a1a0d" stroke-width="7" opacity=".34"/><path d="${turned}" fill="#5f422c" fill-rule="evenodd"/><path d="${turned}" fill-rule="evenodd" filter="url(#l)" opacity=".5"/><path d="${mitres}" fill="none" stroke="${INK.iron}" stroke-width="1.5"/><path d="${inner}" fill="none" stroke="#8d6848" stroke-width="4.4"/><path d="${inner}" fill="none" stroke="${INK.iron}" stroke-width="1.6"/><path d="M1 1H${BOARD - 1}V${BOARD - 1}H1Z" fill="none" stroke="${INK.iron}" stroke-width="2"/></svg>`);
}

/** A strap `HIGH` px high and about as long as it will lie there, `long` px: it is drawn out or in to what is on it, and its ends with it. */
const HIGH = 44;
function strap(long: number, seed: number): string {
  const r = dice(seed), x = 9, R = long - 3, T = 2.5, B = HIGH - 4.5, m = (T + B) / 2;
  const of = `M${x} ${T + 0.6}${cut([x, T + 0.6], [R - 17, T], 1.1, r)}Q${R - 3} ${T + 2} ${R} ${m}Q${R - 3} ${B - 2} ${R - 17} ${B}${cut([R - 17, B], [x, B - 0.4], 1.1, r)}Z`;
  const sewn = [0.31, 0.69].map((u) => { const d = `M1.6 ${(HIGH * u + 1.4).toFixed(1)}L18 ${(HIGH * u - 3.6).toFixed(1)}`; return `<path d="${d}" stroke="${INK.iron}" stroke-width="3.8"/><path d="${d}" stroke="${THREAD}" stroke-width="2.1"/>`; }).join("");
  return url(`<svg xmlns="http://www.w3.org/2000/svg" width="${long}" height="${HIGH}" viewBox="0 0 ${long} ${HIGH}" preserveAspectRatio="none"><defs><linearGradient id="s" x2="0" y2="1"><stop offset="0" stop-color="${lit}"/><stop offset=".4" stop-color="${dye}"/><stop offset=".8" stop-color="${dye}"/><stop offset="1" stop-color="${deep}"/></linearGradient>${grain("g", 0.3, 0.5, seed, 1.5)}</defs><path d="${of}" transform="translate(1 2.6)" fill="#3a2410" opacity=".32"/><path d="${of}" fill="url(#s)"/><path d="${of}" filter="url(#g)" opacity=".3"/><path d="M24 ${T + 4.6}H${R - 18}M24 ${B - 4.6}H${R - 18}" stroke="${pressed}" stroke-width="1" opacity=".6"/><path d="${of}" fill="none" stroke="${INK.iron}" stroke-width="1.6" stroke-linejoin="round"/><g stroke-linecap="round">${sewn}</g></svg>`);
}

/** A hole in a strap, with the light on its lower edge. */
const HOLE = url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><circle cx="10" cy="10.7" r="6.6" fill="${pressed}"/><circle cx="10" cy="10" r="6.4" fill="${deep}"/><circle cx="10" cy="10" r="5" fill="${INK.iron}"/></svg>`);
/** The head of a brass pin. */
const PIN = url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12.6" cy="13.6" r="9.6" fill="#3a2410" opacity=".4"/><circle cx="12" cy="12" r="9.6" fill="${fillet.gold}"/><path d="M4.6 15.6A8.6 8.6 0 0 0 20.4 13A9.4 9.4 0 0 1 4.6 15.6Z" fill="${fillet.low}"/><path d="M6 10.6A6.6 6.6 0 0 1 12.6 5.4" fill="none" stroke="#fff3c4" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="12" r="9.6" fill="none" stroke="${INK.iron}" stroke-width="1.7"/></svg>`);
/** A slit that is a hair at the one end and wide at the other: how much there is of it. */
const SLIT = url(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 20" preserveAspectRatio="none"><path d="M2 10.6L294 3.8Q300 10.6 294 17.4Z" fill="${pressed}"/><path d="M2 10L294 3Q300 10 294 16.6Z" fill="${INK.iron}"/></svg>`);

const S = '[data-region="drawer-settings"]', PHONE = `${S}[data-sheet]`, SET = `${S} [role="radiogroup"]`, SLIDES = `${S} .row:has(> input[type="range"])`, NAMED = `${S} fieldset:has(> [data-control="rules"], > [data-control="credits"])`;
const slides = (of: string, how: string): string => ["-webkit-slider-", "-moz-range-"].map((by) => `${S} input[type="range"]::${by}${of === "track" && by === "-webkit-slider-" ? "runnable-track" : of} { ${how} }`).join("\n");

/** One under another they are not cut alike. Where there is no room for all of its holes beside one another it is two straps. */
const straps = (of: string, long: number, odd: number, even: number): string => [["odd", odd], ["even", even]].map(([nth, seed]) => `${of.replace(`${S} `, `${S} fieldset:nth-of-type(${nth}) `)} { background: ${strap(long, Number(seed))} 0 0 / 100% ${HIGH}px repeat-y; }`).join("\n");

/** How high a row is on a phone, px, and one with a line of words under its strap; and each line more. From the title the last row is what is recorded, which has two. */
const ROW = 58, SAID = 71, LINE = 18, LAST = 'fieldset:last-child [data-setting^="record"]';

export const BOARD_CSS = `
${S}[role="dialog"] { --round: 44px; width: min(796px, 82%) !important; padding: calc(var(--round) + 14px) calc(var(--round) + 26px) calc(var(--round) + 6px) !important; border: none !important; background: none !important; border-image: ${board()} ${CORNER} fill / ${CORNER}px / 0 stretch !important; box-shadow: -7px 0 0 rgb(60 38 16 / .2) !important; }
${S}::before { content: ""; position: absolute; z-index: -1; inset: var(--round); background: ${INK.flake} url("${vellum.url}") 0 0 / ${vellum.px}px; box-shadow: 0 0 0 1.5px ${INK.iron}, 1px 3px 0 1px rgb(42 26 13 / .4), inset 0 0 26px rgb(150 108 58 / .34); }
${PHONE}[role="dialog"] { --round: 15px; padding: calc(var(--round) + 3px) calc(var(--round) + 15px) var(--round) !important; border-image-width: 22px !important; }
@media (max-height: 820px) { ${S}[role="dialog"]:not([data-sheet]) { --round: 26px; border-image-width: 36px !important; } }

/* What each is at the left, its strap beside it, so that all of them are in sight at once. */
${S} .col:has(> fieldset) { gap: 0 !important; padding: 0 !important; }
${S} fieldset { display: grid !important; grid-template-columns: 138px minmax(0, 1fr); align-items: center; gap: 2px 14px !important; padding: 9px 0 !important; border-top: 1.5px solid ${INK.line}88 !important; }
${S} legend { float: left; grid-area: 1 / 1; font-size: 20px !important; font-weight: 600; white-space: nowrap; }
${S} fieldset > .small { grid-area: 2 / 2; font-size: 17px !important; line-height: 1.22; padding-left: 10px; }
${S} fieldset > .row, ${S} fieldset > button { grid-column: 2; grid-row: 1; justify-self: start; }
${PHONE} fieldset { grid-template-columns: 110px minmax(0, 1fr); gap: 0 8px !important; } ${PHONE} legend { font-size: 17px !important; } ${PHONE} fieldset > .small { font-size: 15px !important; }
@media (max-height: 820px) { ${S}:not([data-sheet]) fieldset { padding: 5px 0 !important; } }

${SET}, ${SLIDES} { gap: 0 !important; margin-left: -9px; padding: 0 16px 0 21px; transition: translate .12s ease-out; }
${straps(SET, 166, 13, 29)}
${straps(`${SET}:has(> :nth-child(3))`, 330, 37, 41)}
${straps(`${SET}:has(> :nth-child(4))`, 500, 61, 67)}
${straps(SLIDES, 350, 43, 53)}
/* It gives a little as the pin goes in. */
${SET}:has(> button:active) { translate: 2px 0; }
${SET} > button, ${SET} > button[data-selected="true"], ${SET} > button:is(:hover, :active) { position: relative; box-sizing: border-box; height: ${HIGH}px; min-height: ${HIGH}px; min-width: 44px; padding: 0 10px 3px 36px; background: none !important; border: none; box-shadow: none; translate: none; color: ${mark}; line-height: 1; }
${SET} > button[aria-checked="true"] { background: linear-gradient(${pressed}c0, ${pressed}c0) 2px 6px / calc(100% - 4px) ${HIGH - 15}px no-repeat !important; -webkit-text-stroke: .5px; }
${SET} > button::before, ${SET} > button::after { content: ""; position: absolute; left: 7px; top: 50%; width: 22px; height: 22px; margin-top: -12.5px; background: ${HOLE} 50% / 20px no-repeat; }
${SET} > button::after { left: 5px; width: 26px; height: 26px; margin-top: -14.5px; background: ${PIN} 50% / contain no-repeat; opacity: 0; translate: 0 -11px; scale: 1.2; transition: translate .13s cubic-bezier(.5, 0, .9, .6), scale .13s, opacity .05s; }
${SET} > button[aria-checked="true"]::after { opacity: 1; translate: none; scale: 1; }
@media (hover: hover) { ${SET} > button:hover:not([aria-checked="true"])::after { opacity: .5; translate: 0 -5px; } }
${SET} > button:not(:focus-visible), ${S} fieldset > button[data-control]:not(:focus-visible) { outline: none !important; }
${SET} > button:focus-visible { outline: 2.5px solid ${INK.iron}; outline-offset: -7px; }
${PHONE} [role="radiogroup"] { padding: 0 14px 0 18px; } ${PHONE} [role="radiogroup"] > button { padding: 0 9px 3px 35px; }

${SLIDES} { width: min(350px, 100%) !important; padding: 0 26px 0 28px; box-sizing: border-box; }
${S} input[type="range"] { appearance: none; -webkit-appearance: none; width: 100%; height: ${HIGH}px !important; margin: 0; padding: 0 0 3px; background: none; border: none; box-sizing: border-box; cursor: grab; } ${S} input[type="range"]:active { cursor: grabbing; }
${slides("track", `height: 16px; background: ${SLIT} 0 0 / 100% 100% no-repeat; border: none;`)}
${slides("thumb", `appearance: none; -webkit-appearance: none; box-sizing: border-box; width: 28px; height: 28px; border: none; border-radius: 0; background: ${PIN} 50% / contain no-repeat; box-shadow: none;`)}
${S} input[type="range"]::-webkit-slider-thumb { margin-top: -6px; }
${S} input[type="range"]:focus-visible { outline: 2.5px solid ${INK.iron}; outline-offset: -7px; }

/* On a phone the list comes to rest with a whole row under the heading, at its end too, where the last three have all of the room there is, or the last two, where the longest strap is in two. */
${PHONE} > div:has(> .col > fieldset) { container-type: size; scroll-snap-type: y mandatory; }
${PHONE} fieldset { scroll-snap-align: start; box-sizing: border-box; min-height: ${ROW}px; padding: 4px 0 3.5px !important; } ${PHONE} fieldset > .small { line-height: ${LINE}px; }
${PHONE} .col:has(> fieldset) { margin-top: 0 !important; padding-bottom: calc(100cqh - ${2 * SAID + LINE + ROW}px) !important; } ${PHONE} .col:has(> ${LAST}) { padding-bottom: calc(100cqh - ${3 * SAID + LINE}px) !important; }
@container (max-width: 610px) { ${PHONE} .col:has(> ${LAST}) { padding-bottom: calc(100cqh - ${2 * SAID + LINE}px) !important; } }
/* What leads somewhere is a word with its line, as on every page. */
${S} fieldset > button[data-control], ${S} fieldset > button[data-control]:is(:hover, :active) { min-height: ${HIGH}px; padding: 0 10px 5px; background: none; border: none; box-shadow: none; color: ${INK.iron}; font-size: 20px; text-decoration: underline ${INK.horn} 2px; text-underline-offset: 6px; } ${S} fieldset > button[data-control]:hover { text-decoration-thickness: 4px; }
/* Where the link says all that the row's name does, it stands alone, at the left; the name is there for whoever has the page read out. */
${NAMED} { display: flex !important; gap: 0 26px !important; } ${NAMED} > button[data-control][data-control] { padding-left: 0; padding-right: 0; }
${NAMED} > legend { position: absolute; width: 1px; height: 1px; padding: 0 !important; overflow: hidden; clip-path: inset(50%); }
${S}:has([data-setting="motion-reduced"][aria-checked="true"]) :is(.row, button, button::before, button::after) { transition: none; }
`;
