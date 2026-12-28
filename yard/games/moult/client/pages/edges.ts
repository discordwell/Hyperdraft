// What the binding looks like (binding.tsx): her margin with its ruled line, the edges of the leaves before the board of the
// cover, the five tabs, and under them the way back. Sizes are in `--k`, a pixel of a window of 1728 by 934; on a phone it is one of its own.

import { MANNER } from "../book/manner.ts";
import { INK } from "../inks.ts";
import type { Tab } from "./leather.ts";
import { SEWN, SKINS, STILL, markOf, stripOf } from "./leather.ts";

const LEAD = ["deck", "map", "rules", "sound", "settings"] as const, TABS = [...LEAD, "undo"] as const;
const k = (n: number): string => `calc(${n} * var(--k))`;
/** A tab wherever it stands: on the shell's bar, which gives two of them, and over a drawer. */
const on = (tab: Tab, tail = ""): string => `[data-region="run-bar"] > [data-control="${tab}"]${tail}`;
const all = (tail = ""): string => TABS.map((t) => on(t, tail)).join(", ");
/** The page it opens is the one she is on. */
const open = (tab: Tab): string => [on(tab, '[aria-pressed="true"]'), `body[data-page-over="drawer:${tab}"] [data-region="run-bar"] > [data-control="${tab}"]`, ...(tab === "rules" ? [`[data-region="app"]:has([data-region="wiki"]) [data-region="run-bar"] > [data-control="rules"]`] : [])].join(", ");
const LONE = `body:has(.m-out):has([inert] ${on("sound")}) [data-region="sound"]`;
const RULE = "#b59a6c";
/** How far a tab's end is from the window's edge, and an open one's is not. */
const IN = 12, IN_PHONE = 4, SEWN_PHONE = 10;
const P = '[data-region="app"][data-form="phone"]';
const phone = (of: string): string => of.split(", ").map((s) => (s.startsWith("[data-region=\"app\"]") ? s.replace('[data-region="app"]', P) : s.startsWith("body") ? s.replace("body", `body:has(> * ${P}, > ${P})`) : `${P} ${s}`)).join(", ");

export const EDGES_CSS = `
.m-fore { position: absolute; right: 0; top: 0; bottom: 0; width: calc(var(--f-leaves) + var(--f-board)); pointer-events: none; background: linear-gradient(90deg, #1d130b 0 ${k(1.6)}, #4a3524 ${k(1.6)} 35%, #33241a) 100% 0 / var(--f-board) 100% no-repeat, repeating-linear-gradient(90deg, #efe2c2 0 ${k(3)}, #8a6d45 ${k(3)} ${k(4)}) 0 0 / var(--f-leaves) 100% no-repeat; }
.m-running { position: absolute; left: var(--f-left); right: var(--f-right); top: ${k(6)}; text-align: center; font-family: var(--font-display); font-weight: 500; font-size: ${k(19)}; line-height: 1; color: ${INK.umber}; pointer-events: none; }
.m-folio { position: absolute; right: calc(var(--f-right) + ${k(32)}); top: ${k(5)}; font-family: var(--font-display); font-weight: 600; font-size: ${k(23)}; line-height: 1; color: ${MANNER.book.initial.attack}; }

.m-margin { position: absolute; left: 0; top: 0; bottom: 0; width: calc(var(--f-left) - ${k(4)}); padding-top: ${k(26)}; box-sizing: border-box; display: flex; flex-direction: column; align-items: center; gap: ${k(18)}; font-family: var(--font-display); color: ${INK.iron}; }
.m-margin:not([data-in][data-form="phone"])::after { content: ""; position: absolute; right: ${k(-4)}; top: 0; bottom: 0; width: 4px; box-sizing: border-box; border: solid ${RULE}; border-width: 0 1px; opacity: .8; pointer-events: none; }
.m-heart, .m-purse { position: relative; display: grid; justify-items: center; line-height: 1; }
.m-margin b { font-weight: 600; line-height: 1; }
.m-heart svg { width: ${k(38)}; height: ${k(36)}; }
.m-heart > b:first-of-type { display: grid; justify-items: center; font-size: ${k(35)}; }
.m-heart i { font-style: normal; font-weight: 500; font-size: ${k(21)}; margin-top: ${k(3)}; padding: ${k(3)} ${k(6)} 0; border-top: 1.5px solid ${RULE}; } .m-heart s { position: absolute; opacity: 0; font-size: 1px; }
.m-heart:has(.m-healed) > svg { translate: ${k(-19)}; } .m-margin .m-healed { position: absolute; left: calc(50% + ${k(3)}); top: ${k(9)}; margin: 0; padding: 0; background: none; color: ${INK.verdigris}; font-size: ${k(23)}; white-space: nowrap; }
.m-purse svg { width: ${k(34)}; height: ${k(34)}; }
.m-purse b { font-size: ${k(27)}; margin-top: ${k(2)}; }
.m-jars.m-jars { display: flex; justify-content: center; padding: 0; min-width: 0; min-height: 0; background: none !important; border: none; box-shadow: none !important; translate: none; }
.m-jars > .m-thing { width: ${k(31)}; height: ${k(40)}; } .m-jars > .m-thing > * { width: 100% !important; height: 100% !important; }
.m-jars > .m-thing[data-empty] > * { width: 88% !important; }
.m-margin .m-waits { display: grid; gap: ${k(8)}; justify-items: center; }
.m-margin .m-owed { height: auto; padding: 0 ${k(4)} ${k(9)}; gap: ${k(3)}; background: none; box-shadow: none; }
.m-margin .m-owed svg { width: ${k(27)}; height: ${k(27)}; } .m-margin .m-owed b { font-size: ${k(21)}; }
.m-margin .m-owed[data-foes] { background: ${INK.iron}; padding-top: ${k(3)}; } .m-margin .m-owed i { bottom: ${k(3)}; }
.m-badges { display: grid; grid-template-columns: repeat(2, ${k(46)}); gap: ${k(7)} ${k(3)}; } .m-badges:has(> .m-thing:first-child + .m-next) { grid-template-columns: ${k(46)}; } .m-next:empty { width: ${k(46)}; height: ${k(46)}; margin-bottom: ${k(-46)}; }
.m-badges[data-small] { grid-template-columns: repeat(3, ${k(31)}); gap: ${k(6)} ${k(2)}; }
.m-badges > .m-thing, .m-badges > button.m-thing:is(:hover, :active) { position: relative; width: auto; height: auto; min-width: 0; min-height: 0; aspect-ratio: 1; padding: 0; background: none !important; border: none; box-shadow: none !important; translate: none; }
.m-sewn { position: relative; display: block; width: 88%; height: 88%; margin: auto; } .m-sewn > svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; fill: none; stroke-width: 5; stroke-linecap: round; } .m-sewn > svg circle { fill: ${INK.iron}; }
.m-badges > .m-thing > b { right: -2%; bottom: -4%; font-size: ${k(17)}; line-height: 1.15; }

${all()} { position: absolute; right: calc(var(--at, 0px) + ${k(IN)}); min-width: 0; min-height: 0; box-sizing: border-box; padding: 0 ${k(5)} 0 ${k(SEWN + 2)}; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: ${k(4)}; border: none !important; box-shadow: none !important; translate: none; font-family: var(--font-display); font-weight: 600; line-height: 1; text-transform: none; transition: right .12s ease-out, padding .12s ease-out; }
${all("::before")} { content: ""; flex: none; width: ${k(27)}; height: ${k(27)}; background: var(--mark) 50% / contain no-repeat; } ${on("deck", "::before")}, ${on("map", "::before")} { width: ${k(40)}; height: ${k(40)}; }
${all(":hover")} { filter: brightness(1.13); }
${all(":hover:not(:focus-visible)")} { outline: none; }
${all(":focus-visible")} { outline: 3px solid ${INK.iron}; outline-offset: 1px; }
${LEAD.map((t) => `${on(t)} { --mark: ${markOf(t)}; }`).join(" ")}
:root[data-muted] ${on("sound")} { --mark: ${STILL}; }
${TABS.map((t) => `${on(t)} { top: var(--f-top-${t}); width: calc(var(--f-w-${t}) + ${k(SEWN)}); height: var(--f-h-${t}) !important; color: ${SKINS[t].mark}; } ${[on(t), on(t, ":hover"), on(t, ":active")].join(", ")} { background: ${stripOf(t, { deck: 66, map: 60, rules: 57, sound: 61, settings: 69, undo: 66 }[t] + SEWN, { deck: 126, map: 112, rules: 78, sound: 76, settings: 72, undo: 92 }[t], 1)} 0 0 / 100% 100% no-repeat !important; }`).join("\n")}
${LEAD.map((t) => open(t)).join(", ")} { right: var(--at, 0px); padding-right: ${k(5 + IN / 2)}; }
${LEAD.map((t) => `${open(t)} { width: calc(var(--f-w-${t}) + ${k(SEWN + IN)}); }`).join(" ")}
[data-region="run-bar"] > [data-control="map"][aria-pressed="true"] { cursor: default; filter: none; }
[data-region="run-bar"] > .m-tab b { font-size: ${k(25)}; font-weight: 600; } [data-region="run-bar"] > .m-tab span { font-size: ${k(20)}; } .m-tab b { order: 0; } .m-tab span { order: 1; }
/* The shell gives these three their sizes on themselves, and the wiki a book: on this tab its own sign stands. */
${on("rules")}, ${on("sound")}, ${on("settings")} { font-size: 0 !important; min-width: 0 !important; min-height: 0 !important; padding: 0 ${k(4)} 0 ${k(SEWN + 1)} !important; gap: ${k(5)}; }
${on("rules", "::after")}, ${on("sound", "::after")}, ${on("settings", "::after")} { font-size: ${k(15.5)}; } ${on("rules", " > svg")}, ${on("sound", " > svg")} { display: none !important; } ${on("sound", "::after")} { content: "Sound"; } :root[data-muted] ${on("sound", "::after")} { content: "Silent"; } ${on("rules", "::after")} { content: "Wiki"; } ${on("settings", "::after")} { content: "Settings"; }
/* The way back is the shell's button too: its sign is painted, and it is there only while there is something to take back. */
${on("undo")}, ${on("undo", ":hover:not(:disabled)")} { border-image: none !important; padding: 0 ${k(5)} 0 ${k(SEWN + 2)} !important; gap: ${k(5)} !important; font-size: ${k(19)} !important; text-transform: lowercase; }
${on("undo", "::before")} { content: none; } ${on("undo", " > svg")} { width: ${k(42)}; height: ${k(35)}; }
/* While the deck lies over the shop, that button stands over it once more. */
[inert] [data-region="run-bar"] > [data-control="undo"] { visibility: hidden; }
/* Over the page that asks which card goes the binding's own tabs stay in sight and take no press: the shell's lone speaker lies unseen on the one that says Sound, and not on the deck's. */
${LONE} { top: var(--f-top-sound) !important; right: 0 !important; width: calc(var(--f-w-sound) + ${k(SEWN)}); height: var(--f-h-sound); }
${LONE} > div { height: 100% !important; padding: 0 !important; }
${LONE} [data-control="sound"] { width: 100% !important; height: 100% !important; background: none !important; border: none !important; box-shadow: none !important; } ${LONE} svg { opacity: 0; }
.m-tabs-over { display: contents; --at: calc(-1 * var(--f-right)); } .m-tabs-over .m-tab[data-control="rules"] span, .m-tabs-over .m-tab[data-control="settings"] span { display: none; }

/* In the lesson there is nothing to go to but the lesson: it is not the shell's, whose rule goes by another name. */
[data-region="app"]:has([data-region="guide"][data-step]) [data-region="run-bar"] > button:not([data-control="sound"]) { visibility: hidden; }

/* What the shell has to say now and then: a tuning other than the game's own, and that nothing is being kept. */
[data-region="run-bar"] > :is([data-variant], .small) { position: absolute; left: calc(var(--f-left) + ${k(20)}); top: ${k(6)}; }
[data-region="run-bar"] > span:not([class]):not([data-variant]) { display: none; }

${phone(all())} { right: calc(var(--at, 0px) + ${IN_PHONE}px); padding: 0 3px 0 ${SEWN_PHONE}px; gap: 2px; }
${TABS.map((t) => `${phone(on(t))} { width: calc(var(--f-w-${t}) + ${SEWN_PHONE}px); } ${[phone(on(t)), phone(on(t, ":hover")), phone(on(t, ":active"))].join(", ")} { background: ${stripOf(t, { deck: 45, map: 48, rules: 41, sound: 42, settings: 43, undo: 45 }[t] + SEWN_PHONE, { deck: 78, map: 68, rules: 50, sound: 44, settings: 44, undo: 66 }[t], 0.72)} 0 0 / 100% 100% no-repeat !important; }`).join("\n")}
${LEAD.map((t) => `${phone(open(t))} { right: var(--at, 0px); width: calc(var(--f-w-${t}) + ${SEWN_PHONE + IN_PHONE}px); }`).join(" ")}
${phone(all("::before"))} { width: 24px; height: 24px; } ${phone(on("deck", "::before"))}, ${phone(on("map", "::before"))} { width: var(--f-tab-sign, 28px); height: var(--f-tab-sign, 28px); }
${phone(on("rules", "::after"))}, ${phone(on("sound", "::after"))}, ${phone(on("settings", "::after"))} { content: none !important; }
${phone(on("rules"))}, ${phone(on("sound"))}, ${phone(on("settings"))} { padding: 0 3px 0 ${SEWN_PHONE}px !important; }
${phone(on("undo"))}, ${phone(on("undo", ":hover:not(:disabled)"))} { padding: 0 3px 0 ${SEWN_PHONE}px !important; gap: 3px !important; font-size: 16px !important; } ${phone(on("undo", " > svg"))} { width: 30px; height: 25px; }
${P} [data-region="run-bar"] > .m-tab b { font-size: 20px; } ${P} [data-region="run-bar"] > .m-tab span { font-size: 16px; }
/* On a page too low for it the deck's tab has its sign and its number, and no word. */
${phone(on("deck", " > span"))} { display: var(--f-deck-word, inline); }

${P} .m-margin { width: calc(var(--f-left) - 3px); padding-top: 6px; gap: var(--f-gap, 5px); }
${P} .m-heart svg { width: 25px; height: 23px; } ${P} .m-heart > b:first-of-type { font-size: 26px; } ${P} .m-heart i { font-size: 18px; margin-top: 0; padding: 1px 4px 0; }
${P} .m-heart:has(.m-healed) > svg { translate: -14px; } ${P} .m-margin .m-healed { font-size: 16px; left: calc(50% - 1px); top: 4px; }
${P} .m-purse { min-height: 44px; } ${P} .m-margin:not([data-in="fight"]) .m-purse { min-height: var(--f-purse, 44px); } ${P} .m-purse svg { width: 22px; height: 22px; } ${P} .m-purse b { font-size: 20px; margin-top: 0; }
${P} .m-jars { height: var(--f-jars, 44px); align-items: center; } ${P} .m-jars > .m-thing { width: 18px; height: var(--f-jars, 44px); min-width: 0; min-height: 0; pointer-events: none; } ${P} .m-jars > .m-thing > * { height: 26px !important; }
${P} .m-margin .m-waits { gap: 1px; } ${P} .m-margin .m-owed { justify-content: center; gap: 2px; width: 52px; height: var(--wait, 44px); padding: 0 0 6px; box-sizing: border-box; } ${P} .m-margin .m-owed svg { width: 21px; height: 21px; } ${P} .m-margin .m-owed b { font-size: 16px; }
${P} .m-margin .m-owed i { left: 0; right: 0; justify-content: center; bottom: 2px; }
${P} .m-badges { display: flex; flex-direction: column; gap: 1px; } ${P} .m-badges > .m-thing { width: 44px; height: 44px; } ${P} .m-badges > .m-thing > b { font-size: 16px; right: -5px; bottom: 0; }

/* On a phone the fight has a column for all that is hers: her heart before her health, and her purse and her relics under it. */
${P} .m-margin[data-in="fight"] { left: 6px; top: calc(4px + var(--f-from)); bottom: auto; width: 146px; padding: 0; flex-flow: row wrap; justify-content: flex-start; gap: 2px 0; z-index: 1; }
${P} .m-margin[data-in="fight"] .m-heart { flex: 0 0 100%; justify-items: start; height: 50px; padding: 5px 0 0 1px; box-sizing: border-box; align-content: start; } ${P} .m-margin[data-in="fight"] .m-heart > b { display: none; }
${P} .m-margin[data-in="fight"] .m-purse { display: flex; align-items: center; gap: 3px; min-width: 56px; } ${P} .m-margin[data-in="fight"] .m-badges { flex-flow: row wrap; max-width: 86px; } ${P} .m-margin[data-in="fight"] .m-badges > .m-thing { width: 42px; } ${P} .m-margin[data-in="fight"] .m-badges > .m-next { margin-right: -46px; }

${P} .m-badges > .m-thing > .m-more { position: static; margin: auto; padding: 0 2px; background: none; color: ${INK.iron}; font-size: 20px; border-bottom: 2px solid ${MANNER.book.fillet.gold}; }
/* A page over it lies on the leaf alone, and what of hers stands beside the leaf was cut through its words (a player, 2026-12-27). */
${P}:has([data-region^="drawer-"]) [data-region="fight"] :is(.m-margin, [data-region="moult"], [data-region="band"], .m-feet[data-vellum]) { visibility: hidden !important; }

/* End turn keeps its corner under the thumb, on a piece of vellum over the cover's edge. */
${P} [data-region="fight"] [data-region="band"] > .row { background: ${INK.chalk}; }

/* A drawer lies on the leaf: her margin and the tabs stay in sight round it. */
[data-region^="drawer-"]:not([data-region="drawer-settings"], [data-region="drawer-credits"], [data-region="drawer-kept"]) { left: var(--f-left, 0px) !important; right: var(--f-right, 0px) !important; width: auto !important; }
[data-region="drawer-settings"] { right: var(--f-right, 0px) !important; }
/* Opened by a key it takes the focus, and has nothing on it to show for that. */
[data-region^="drawer-"][role="dialog"]:focus-visible { outline: none !important; }
${P}:has([data-region="run-bar"]) [data-region="drawer-settings"] { left: var(--f-left) !important; width: auto !important; max-width: none !important; }
/* The map is as wide as the leaf, and its name stands over it already. */
[data-region="drawer-map"][role="dialog"] { padding: 14px 0 0 !important; } [data-region="drawer-map"] > .row:first-child { padding: 0 ${k(30)}; } [data-region="drawer-map"] .m-ahead h1 { display: none; }
`;
