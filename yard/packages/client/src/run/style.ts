// The run screens' stylesheet (SPEC §7, §9): the case-file look of the board,
// the receipt, the Fence, Study, the summary and Room 9, written only in the
// skin's custom properties, so a re-skin restyles these screens with no edit
// here. Installed once, the first time a run screen module loads in a page.

import { TEACH_CSS } from "./teach/style.ts";
import { HUB_CSS } from "./hub/style.ts";
import { HIS_CSS } from "../shared/ui/his/style.ts";
import { FIRST, frontCss } from "./front.ts";
import { PAD_CSS } from "./pocket/style.ts";
import { LOSS_CSS } from "./loss/style.ts";

/** A zigzag bottom edge: a soured lead's torn folder (SPEC §4.2 `soured`) and the bottom of a receipt. */
function zigzag(teeth: number, depth: string): string {
  const pts = ["0 0", "100% 0"];
  for (let i = teeth; i >= 0; i--) pts.push(`${((i / teeth) * 100).toFixed(2)}% ${i % 2 === 0 ? "100%" : `calc(100% - ${depth})`}`);
  return `polygon(${pts.join(", ")})`;
}

export const RUN_CSS = `
.run-screen, .close-slip { --torn-edge: ${zigzag(28, "9px")}; --receipt-edge: ${zigzag(36, "7px")}; }
/* The run screens stand on the slate, their boxes in the charcoal (screen R4: on charcoal they measured 32 to 88% near-black,
   "all of your designs are primarily orange/black", the owner, 2026-12-03). */
.run-screen { position: absolute; inset: 0; background: var(--ink); color: var(--paper); }
/* A page lies right of his leaf and his block, under the tabs. */
.run-body { position: absolute; left: var(--his-column); right: 0; top: var(--his-head); bottom: 0; }
.run-body[data-whole="true"] { left: 0; }
/* The place the fight was in, its lights down, darkest at the foot where the deck's counts and SKIP stand. */
.run-room { position: absolute; inset: 0; overflow: hidden; }
.run-room > img { display: block; width: 100%; height: 100%; }
.run-room::after { content: ""; position: absolute; inset: 0; background: linear-gradient(to bottom, color-mix(in srgb, var(--ink) 42%, transparent) 0 70%, color-mix(in srgb, var(--ink) 86%, transparent) 94%); }
/* The fight just won lies under this page until it has come over it (shared/app/App.tsx useLiesUnder): only the light goes
   down, and the stamp on its file is this page's own by now. */
.fight { position: absolute; inset: 0; }
.fight[data-under] { isolation: isolate; }
.fight[data-under] [data-region="closed-stamp"] { visibility: hidden; }
.fight[data-under] ~ .run-screen { background: none; }
.fight[data-under] ~ .run-screen > .run-room > * { visibility: hidden; }
.fight[data-under] ~ .run-screen > .run-room::after { animation: lamp-down calc(240ms * var(--pace)) linear; }
@keyframes lamp-down { from { opacity: 0; } }
/* What is left on its table goes off by the nearest edge, and what is his comes in by its own. */
.fight[data-under] :is(.enc-case, [data-region="player-plate"]) { --off: 420px 0 0; }
.fight[data-under] [data-region="his-health"] { --off: 0 0 0 -200px; }
.fight[data-under] .fight-kept { --off: -80px 0 0; }
.fight[data-under] :is(.enc-case, [data-region="player-plate"], [data-region="his-health"], .fight-kept) { animation: slides-off calc(160ms * var(--pace)) cubic-bezier(0.5, 0, 0.9, 0.5) forwards; }
@keyframes slides-off { to { margin: var(--off); } }
.fight[data-under] ~ .run-screen :is(.his-leaf, .his-block-at, .deck-strip) { animation: slides-on calc(160ms * var(--pace)) var(--ease-out) backwards; }
.fight[data-under] ~ .run-screen .his-leaf { --from: 0 -110%; }
.fight[data-under] ~ .run-screen .his-block-at { --from: -240px 0; }
.fight[data-under] ~ .run-screen .deck-strip { --from: 0 120px; }
@keyframes slides-on { from { translate: var(--from); } }
.kicker { font-family: var(--font-display); text-transform: uppercase; letter-spacing: 0.14em; font-size: var(--fs-xs); line-height: 1.1; }
.typed { font-family: var(--font-type); line-height: 1.45; }
.serif { font-family: var(--font-body); }
.num { font-family: var(--font-display); font-variant-numeric: tabular-nums; }
.spot-fill { background: var(--spot); color: var(--on-spot); }

/* Controls on paper: ink fill; knocked out to paper with a dashed ink frame when disabled (SPEC §9.2: a state is a shape). */
.on-paper button { background: var(--ink); color: var(--paper); border: var(--stroke-hair) solid var(--ink); }
.on-paper button:disabled { background: var(--paper); color: var(--on-paper); border: var(--stroke-hair) dashed var(--ink); }
.on-paper button:focus-visible { outline: 3px solid var(--ink); outline-offset: 2px; box-shadow: 0 0 0 1px var(--paper); }
.on-paper button[data-selected="true"] { background: var(--spot); color: var(--on-spot); border-color: var(--ink); }
.btn-wide { width: 100%; }
.btn-big { font-size: var(--fs-xl); min-height: calc(var(--tap-min) * 1.2); }
.link { color: inherit; font-family: var(--font-display); text-transform: uppercase; letter-spacing: var(--track-display); text-underline-offset: 4px; }

/* A fact of the rules as a symbol and its number (screen R4): its words are its tooltip. */
.fact { display: inline-flex; align-items: center; gap: 4px; font-family: var(--font-display); line-height: 1; color: var(--on-paper); --cut: var(--paper); border-radius: 4px; flex: none; }
.fact-n { font-variant-numeric: tabular-nums; }
.fact[data-tone="hot"] { color: var(--mark); }
.fact[data-tone="spot"] { color: var(--spot-on-ink); --cut: var(--ink); }
/* On paper (a lead card, a map pin's tag, a station's tag) the spot is a chip, its glyph in the colour drawn on the spot,
   ringed in ink. Regression (Her Mark 4a's look, finding 4): the spot meant for ink drew the hot tip and the soured mark
   cream on cream paper in Act 2 (and yellow and lime on it in Acts 1 and 3); only the glyph's dark offset showed. */
.lead-facts .fact[data-tone="spot"], .pin-tag .fact[data-tone="spot"], .station .tag .fact[data-tone="spot"] { background: var(--spot); color: var(--on-spot); --cut: var(--spot); padding: 2px; border: var(--stroke-hair) solid var(--ink); }
.fact[data-tone="paper"] { color: var(--paper); --cut: var(--ground); }
.fact[data-tone="dim"] { opacity: 0.5; }
.fact:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.count-pips { display: inline-flex; gap: 6px; align-items: center; flex: none; }
.count-pip { width: 16px; height: 16px; border-radius: 50%; border: 2px solid var(--paper); }
.count-pip[data-on="true"] { background: var(--paper); }
/* One that goes if today is spent another way. */
.count-pip[data-on="goes"] { background: var(--paper); border-color: var(--ground); outline: 3px solid var(--spot); }
[data-anim="on"] .count-pip[data-on="goes"] { animation: pip-goes 1.1s ease-in-out infinite alternate; }
@keyframes pip-goes { to { background: transparent; } }
.count-pips:focus-visible { outline: 2px solid var(--paper); outline-offset: 3px; }

/* The calendar (SPEC §7.1): a day's number, a past day's picture or symbol, the leads' pictures on their last days. */
.cal { display: flex; gap: 4px; height: 100%; align-items: stretch; }
.cal-day { position: relative; flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; padding: 4px 6px; background: var(--ground); border: var(--stroke-hair) solid var(--line); border-radius: var(--radius); overflow: hidden; }
.cal-day .d { font-family: var(--font-display); font-size: var(--fs-xl); line-height: 1; }
.cal-day[data-past="true"] { border-style: dashed; }
.cal-day[data-past="true"] .d { text-decoration: line-through; text-decoration-thickness: 2px; }
.cal-day[data-past="true"] .cal-thumb { opacity: 0.7; }
.cal-day[data-today="true"] { background: var(--spot); color: var(--on-spot); border: var(--stroke) solid var(--spot); }
.cal-day[data-today="true"] .fact { color: var(--on-spot); --cut: var(--spot); }
.cal-day[data-boss="true"] { border-width: var(--stroke); }
.cal[data-narrow="true"] .cal-day { padding: 2px 4px; }
.cal[data-narrow="true"] .cal-day .d { font-size: var(--fs-lg); }
.cal-tags { display: flex; gap: 3px; flex-wrap: wrap; min-height: 0; overflow: hidden; }
.cal-thumb { position: relative; display: block; flex: none; width: 46px; height: 28px; overflow: hidden; border: 2px solid var(--paper); border-radius: 2px; }
.cal-day > .cal-thumb { width: 100%; height: auto; flex: 1; min-height: 0; }
.cal-thumb[data-elite="true"] { border-color: var(--mark); box-shadow: 0 0 0 1px var(--mark); }
.cal-thumb:focus-visible { outline: 2px solid var(--paper); outline-offset: 1px; }
.cal[data-narrow="true"] .cal-thumb { width: 32px; height: 16px; }
.cal[data-narrow="true"] .cal-day > .cal-thumb { width: 100%; height: auto; }

/* A lead (SPEC §7.1, screen R4; BUILD-WORDS W5): its picture, its name, its bringer's one speech; its facts as symbols; FOLLOW. */
.lead { position: absolute; display: flex; flex-direction: column; padding-top: 8px; }
.lead-pin { position: absolute; top: 0; left: 50%; width: 16px; height: 16px; border-radius: 50%; background: var(--mark); border: 2px solid var(--ink); transform: translateX(-50%); z-index: 2; box-shadow: var(--shadow-hard); }
.lead-body { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; padding: 10px 10px 12px; background: var(--paper); color: var(--on-paper); border-radius: var(--radius); }
.lead-body[data-soured="true"] { clip-path: var(--torn-edge); padding-bottom: 20px; }
.lead-face { flex: 1; min-height: 0; display: flex; flex-direction: column; align-items: stretch; gap: 8px; }
/* Who brought the lead, in its picture's corner (BUILD-WORDS W5): their portrait, or the thing that brought it. */
.lead-corner-at { position: absolute; left: -4px; top: -4px; width: 34%; max-width: 76px; display: flex; flex-direction: column; align-items: flex-start; gap: 3px; z-index: 1; pointer-events: none; }
.lead-corner-at[data-thing="true"] { width: 46%; max-width: 110px; }
/* A face is no taller than the picture it stands on, however low a card of many words makes that, and its name stands beside
   it. Regression (a new player, 2026-12-23): THE LANDLADY lay under the face, over the title. */
.lead-corner-at:not([data-thing="true"]) { width: auto; max-width: none; height: calc(100% + 4px); max-height: 80px; flex-direction: row; }
.lead-corner-at:not([data-thing="true"]) .lead-corner { width: auto; height: 100%; }
.lead-corner { position: relative; width: 100%; aspect-ratio: 1; overflow: hidden; border: var(--stroke) solid var(--paper); outline: var(--stroke-hair) solid var(--ink); background: var(--paper); border-radius: 2px; box-shadow: var(--shadow-hard); }
.lead-corner[data-thing="true"] { aspect-ratio: 975 / 512; transform: rotate(-4deg); background: transparent; border: none; outline: none; box-shadow: none; }
/* The marks of what the run has done that the lead reads (rule 105), in the picture's other corner. */
.lead-marks { position: absolute; right: 4px; top: 4px; display: flex; gap: 4px; z-index: 1; }
.lead-marks .fact { background: var(--paper); border: var(--stroke-hair) solid var(--ink); border-radius: 50%; padding: 3px; }
.lead-marks .fact[data-tone="hot"] { background: var(--mark); color: var(--paper); --cut: var(--mark); }
/* Every lead's picture the same shape, so the titles beside each other line up (hub look, defect 15). */
.lead-pics { position: relative; flex: 0 100 auto; aspect-ratio: 5 / 4; min-height: 64px; display: flex; gap: 4px; }
/* A card with no speech (its title says it: Big Sal's card, the Packard) gives the room to its picture, not to a cream
   gap under the title (the words build's lookers, 2026-12-09: "Card body EMPTY"). */
.lead-face[data-silent="true"] .lead-pics { flex: 1 1 auto; aspect-ratio: auto; }
.lead-pic { position: relative; display: block; flex: 1; min-width: 0; overflow: hidden; border: var(--stroke-hair) solid var(--ink); border-radius: 2px; }
.lead-title { display: block; position: relative; flex: none; font-family: var(--font-display); font-size: var(--fs-xl); line-height: 1.05; text-transform: uppercase; letter-spacing: var(--track-display); }
/* The red pencil rings the title without crossing its first letter (VERIFY-client defect 14, 2026-12-03): the title steps in
   and the ring's left arc stands in the margin it leaves. */
.lead-title[data-pencil="true"] { padding-left: 10px; margin-top: 4px; }
.pencil { position: absolute; left: 0; top: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.lead-hook { display: block; flex: 0 1 auto; min-height: 1lh; overflow: hidden; font-family: var(--font-type); font-size: var(--fs-md); line-height: 1.35; }
.lead-hook > span { display: -webkit-box; -webkit-box-orient: vertical; overflow: hidden; }
.lead-facts { flex: none; display: flex; align-items: center; gap: 4px 8px; flex-wrap: wrap; padding-top: 7px; border-top: var(--stroke-hair) solid var(--ink); min-height: 34px; }
/* The kind of lead it is, stamped on its picture, and what that changes, under what was said. */
.job-stamp { position: absolute; right: 6px; bottom: 7px; z-index: 1; padding: 2px 7px 1px; transform: rotate(-4deg); background: var(--paper); color: var(--mark); border: 2px solid var(--mark); border-radius: 2px; font-family: var(--font-display); font-size: 17px; line-height: 1.1; text-transform: uppercase; letter-spacing: var(--track-display); pointer-events: none; }
.lead-job { flex: none; font-family: var(--font-body); font-size: 15px; line-height: 1.25; }
/* How ready a hard case is, over its facts. */
.lead-ready { flex: none; display: flex; align-items: center; gap: 2px 8px; flex-wrap: wrap; font-family: var(--font-body); font-size: 15px; }
.lead-pays, .pay, .pay-gets, .lead-fate { display: inline-flex; align-items: center; gap: 6px; }
.pay-gets { flex-wrap: wrap; row-gap: 0; }
.lead-fate { margin-left: auto; }
/* More than one way to be paid: a line each, the way it comes about on the left and what it pays on the right. */
.lead-pays[data-ways="true"] { flex: 1 0 100%; flex-direction: column; align-items: stretch; gap: 2px; }
.lead-pays[data-ways="true"] { order: 1; }
.lead-pays[data-ways="true"] .pay { flex-wrap: wrap; justify-content: space-between; gap: 0 6px; }
.lead-pays[data-ways="true"] .pay-gets { justify-content: flex-end; margin-left: auto; }
.pay-says, .pay-way, .pay-more { font-size: 14.5px; line-height: 1.2; }
.pay-more { align-self: flex-start; text-decoration: underline dotted; text-underline-offset: 3px; }
.pay-or { display: inline-block; width: 2px; height: 18px; background: var(--ink); transform: skewX(-18deg); margin: 0 3px; }
.hint-disc { display: inline-flex; flex: none; }
.hint-disc .fact { width: 30px; height: 30px; justify-content: center; border-radius: 50%; background: var(--spot); color: var(--on-spot); --cut: var(--spot); border: var(--stroke-hair) solid var(--ink); }
.day-pips { display: inline-flex; gap: 3px; }
.day-pip { width: 9px; height: 9px; border-radius: 50%; background: var(--on-paper); }
.day-pips[data-many="true"] { gap: 2px; }
.day-pips[data-many="true"] .day-pip { width: 7px; height: 7px; }
.day-pips[data-last="true"] .day-pip { background: var(--mark); }
.by-day { font-family: var(--font-display); font-size: 15px; line-height: 1; letter-spacing: 0.04em; white-space: nowrap; }
.by-day[data-last="true"] { color: var(--mark); }
.lead-shut { font-family: var(--font-body); font-size: 15px; line-height: 1.25; }
.day-pips:focus-visible { outline: 2px solid var(--on-paper); outline-offset: 2px; }
.lead-foot { flex: none; display: flex; align-items: center; gap: 8px; }
.lead-foot:empty { display: none; }
.lead-go { flex: 1; min-width: 0; display: flex; gap: 6px; }
.lead-go button { flex: 1; min-width: 0; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: var(--fs-xl); }
.lead[data-must="true"] .lead-body { box-shadow: 0 0 0 var(--stroke-heavy) var(--spot); }
.more-leads { position: absolute; z-index: 5; display: flex; justify-content: flex-end; gap: 6px; }
.more-leads button { min-height: 0; height: 100%; padding: 0 10px; font-size: var(--fs-md); }
.more-leads button[data-control="more-leads"]:not(:disabled) { background: var(--spot); color: var(--on-spot); border-color: var(--spot); }

[data-region="day-line"] { padding-top: 5px; display: flex; align-items: center; gap: 18px; white-space: nowrap; overflow: hidden; font-size: var(--fs-md); }
.day-line .news { display: inline-flex; align-items: center; gap: 6px; }
.day-line .news s { text-decoration-thickness: 2px; opacity: 0.85; }
.day-line .fact { --cut: var(--ink); }

/* The deck strip and the off-duty tiles (screen R4): what each day off gives as a symbol and a number. */
.deck-strip { display: flex; align-items: center; gap: 18px; font-family: var(--font-display); font-size: var(--fs-lg); letter-spacing: var(--track-display); }
.deck-strip .fact { --cut: var(--ink); }
.deck-strip .sym { display: inline-flex; align-items: center; gap: 5px; }
.deck-strip .ghost { outline: var(--stroke-hair) dotted var(--paper); outline-offset: 2px; padding: 0 3px; }
.duty-row { display: flex; gap: 14px; height: 100%; align-items: stretch; }
.duty-row > .count-pips { flex-direction: column; justify-content: center; padding: 0 4px; }
.duty-wrap { flex: 1; display: flex; min-width: 0; }
.duty { flex: 1; min-width: 0; height: 100%; display: flex; align-items: stretch; gap: 14px; padding: 8px 12px; text-align: left; text-transform: none; background: var(--ground); color: var(--paper); border: var(--stroke-hair) solid var(--line); border-radius: var(--radius); }
.duty .duty-face { position: relative; flex: none; height: 100%; aspect-ratio: 1; background: var(--paper); overflow: hidden; }
.duty .txt { display: flex; flex-direction: column; justify-content: center; gap: 8px; min-width: 0; }
.duty .ttl { font-family: var(--font-display); font-size: var(--fs-xl); line-height: 1; text-transform: uppercase; }
.duty .fact { --cut: var(--ground); }
.duty:disabled { border-style: dashed; }
.duty:disabled .duty-face img { filter: grayscale(1) brightness(0.5); }
.duty:disabled .txt { opacity: 0.6; }
.duty-closed { position: absolute; inset: 0; display: grid; place-items: center; }
.duty-closed .fact { --cut: var(--ground); }

/* The receipt (SPEC §7.3). */
.receipt { display: flex; flex-direction: column; gap: 10px; padding: 18px 18px 22px; background: var(--paper); color: var(--on-paper); clip-path: var(--receipt-edge); }
.receipt-facts { display: flex; gap: 16px; align-items: center; padding: 4px 0; border-top: var(--stroke-hair) dashed var(--ink); border-bottom: var(--stroke-hair) dashed var(--ink); font-size: var(--fs-lg); }
/* The optional step's pay, dashed as its tile is on the band. */
.receipt-optional { display: inline-flex; gap: 6px; align-items: center; padding: 2px 6px; border: var(--stroke-hair) dashed var(--ink); border-radius: 4px; }
/* An elite's or a boss's portrait heads its receipt (BUILD-WORDS W6): whose take the cards are. */
.receipt-head { display: block; flex: none; width: 112px; height: 112px; align-self: center; overflow: hidden; border: var(--stroke) solid var(--ink); background: var(--paper); }
/* The stamp the fight brings down (ui/ClosedStamp.tsx), smaller. */
.stamp-big { display: inline-block; font-family: var(--font-display); font-size: var(--fs-xl); line-height: 1; padding: 0.08em 0.3em; background: var(--hot); color: var(--on-hot); border: 0.05em solid var(--hot); outline: 0.035em solid var(--on-hot); outline-offset: -0.085em; transform: rotate(-4deg); align-self: flex-start; }
.offer { display: flex; flex-direction: column; gap: 10px; align-items: stretch; }
.relic-offer { display: flex; flex-direction: column; }

/* A thing to take or buy is its own button (screen R4): the card or the relic itself, its price on its foot. */
button.ware, span.ware { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 6px; margin: 0; background: transparent; color: var(--paper); border: var(--stroke-hair) solid transparent; border-radius: var(--radius); text-transform: none; letter-spacing: normal; font-family: var(--font-body); font-size: var(--fs-md); min-width: 0; min-height: 0; }
button.ware:hover:not(:disabled, [aria-disabled="true"]) { outline: var(--stroke) solid var(--spot); outline-offset: 0; }
button.ware:focus-visible { outline: 3px solid var(--paper); outline-offset: 2px; }
/* What you cannot afford is drawn dark and grey, not see-through, so the shop's painting does not show through it (hub look, defect 12). */
.ware[data-cannot="true"] > :first-child { filter: grayscale(0.7) brightness(0.55); }
.ware[data-cannot="true"]:focus-visible { outline: 2px solid var(--paper); outline-offset: 2px; }
.relic-face { display: flex; flex-direction: column; gap: 10px; align-items: stretch; width: 100%; flex: 1; padding: 14px; background: var(--paper); color: var(--on-paper); border-radius: var(--radius); text-align: left; }
.relic-face .emblem { width: 72px; height: 72px; align-self: center; }
.reward-grid .relic-offer .emblem { width: 150px; height: 150px; }
.relic-face .nm { font-family: var(--font-display); font-size: var(--fs-xl); line-height: 1.05; text-transform: uppercase; text-align: center; }
.relic-face .tx { font-family: var(--font-body); font-size: 16px; line-height: 1.35; }
.piece-offers { display: flex; align-items: stretch; justify-content: center; gap: 20px; max-width: 100%; }
.piece-offer { gap: 10px; }
.piece-offer .relic-face { position: relative; box-sizing: border-box; }
.piece-new { position: absolute; top: 8px; left: 8px; padding: 1px 7px; background: var(--ink); color: var(--paper); font-size: var(--fs-md); }
.piece-symbol { display: flex; align-items: center; justify-content: center; gap: 6px; font-size: var(--fs-md); }
.piece-offer[data-new="true"] .relic-face { outline: var(--stroke) solid var(--spot); outline-offset: calc(-1 * var(--stroke)); }
.relic-offer > .ware, .fence-relics .ware { width: 100%; height: 100%; }
.relic-ware { background: transparent; color: var(--paper); padding: 0; gap: 6px; align-items: center; }
.relic-ware .emblem { width: 96px; height: 96px; filter: drop-shadow(0 8px 6px color-mix(in srgb, var(--ink) 70%, transparent)); }
.relic-tag { display: flex; flex-direction: column; gap: 4px; width: 100%; box-sizing: border-box; padding: 8px 10px; background: var(--paper); color: var(--on-paper); border: 2px solid var(--ink); border-radius: 2px; box-shadow: 0 4px 10px color-mix(in srgb, var(--ink) 45%, transparent); transform: rotate(-1deg); }

/* The Fence (SPEC §7.4). */
/* A relic picked up off the counter (PickedUp.tsx): half as large again. */
.relic-in-hand { display: block; width: 340px; max-width: 100%; margin: 0 auto; font-size: var(--fs-lg); }
.relic-in-hand .relic-ware .emblem { width: 180px; height: 180px; }
.price { display: inline-flex; align-items: center; justify-content: center; gap: 6px; font-family: var(--font-display); font-size: var(--fs-xl); color: var(--paper); --cut: var(--ink); line-height: 1; }
.price s { font-size: var(--fs-md); text-decoration-thickness: 2px; opacity: 0.8; }
.price[data-short] { color: var(--mark); }
.price .short-by { margin-left: 6px; white-space: nowrap; color: var(--paper); }
.sold { display: flex; align-items: center; justify-content: center; width: 100%; height: calc(212px * var(--face-k, 1) + 34px); border: var(--stroke) dashed var(--line); border-radius: var(--radius); }
.sold-relic { height: 100%; min-height: 160px; }
.sold .fact { --cut: var(--ink); }
.fence-rosa .rosa-line { color: var(--paper); }
.rosa-gold .fact { --cut: var(--ink); }
.ware-remove { justify-content: center; }
.remove-face { display: flex; flex-direction: column; width: 100%; flex: 1; min-height: 100px; overflow: hidden; border: var(--stroke) solid var(--paper); background: var(--paper); color: var(--on-paper); border-radius: var(--radius); font-family: var(--font-display); font-size: var(--fs-lg); letter-spacing: var(--track-display); }
.remove-pic { position: relative; flex: 1; min-height: 0; }
.remove-pic img { position: absolute; inset: 0; display: block; width: 100%; height: 100%; }
.remove-said { flex: none; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 4px 6px; }
.remove-face .fact { --cut: var(--paper); }
button.ware-remove { color: var(--paper); }
.dialog { position: absolute; z-index: var(--z-dialog); background: var(--ground); color: var(--paper); border: var(--stroke) solid var(--paper); border-radius: var(--radius); display: flex; flex-direction: column; gap: 12px; padding: 16px; }
.dialog .price, .dialog .fact { --cut: var(--ground); }
.pick { padding: 0; min-height: 0; min-width: 0; border: var(--stroke) solid transparent; background: transparent; text-transform: none; text-align: left; letter-spacing: normal; font-family: var(--font-body); font-size: var(--fs-md); }
.pick[data-selected="true"] { border-color: var(--spot); background: var(--spot); }
.pick:disabled, .pick[data-stays="true"] { border: var(--stroke-hair) dashed var(--paper); opacity: 0.5; }

/* Study (SPEC §7.5, screen R4): each card once, its upgrade marked on it; the card is the button. */
.picked-up-behind { position: absolute; inset: 0; z-index: var(--z-dialog); background: var(--ink); opacity: 0.6; }
.picked-up { left: 50%; top: 50%; transform: translate(-50%, -50%); padding: 20px 24px; gap: 18px; }
/* A list of cards and the large one beside it (run/CardRoom.tsx). */
.card-room { flex: 1; min-width: 0; min-height: 0; display: flex; align-items: stretch; }
.card-room-list { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; }
.beside { flex: none; min-height: 0; display: flex; flex-direction: column; justify-content: center; padding: 16px; }
.beside-in { display: flex; flex-direction: column; gap: 18px; min-height: 0; }
.run-screen .beside { background: color-mix(in srgb, var(--ink) 72%, transparent); }
.drawer .card-room { gap: 4px; }
.drawer .card-room-list { display: block; overflow-y: auto; padding: 8px 8px 12px 0; }
.drawer .beside { padding: 0 4px 0 16px; border-left: var(--stroke-hair) dashed var(--ink); }
.many { position: absolute; right: 0; top: -6px; z-index: 1; min-width: 34px; padding: 2px 7px; font-family: var(--font-display); font-size: 20px; line-height: 1.1; text-align: center; background: var(--ink); color: var(--paper); border: var(--stroke-hair) solid var(--paper); border-radius: var(--radius); pointer-events: none; }
.study-head { align-items: center; gap: 18px; padding: 12px 16px; border-bottom: var(--stroke-hair) solid var(--paper); flex-wrap: nowrap; }
.study-head .count-sym { display: inline-flex; color: var(--paper); --cut: var(--ground); }
.study-head .count-sym[data-on="false"] { filter: brightness(0.35); }
.study-grid[data-closed="true"] .study-slot { filter: brightness(0.6) saturate(0.6); }
.study-head h1 { line-height: 1; }
.study-slot { position: relative; display: flex; justify-content: center; }
.study-slot[data-done="true"] > :first-child { opacity: 0.55; }
button.study-card { padding: 4px; margin: 0; background: transparent; border: var(--stroke-hair) solid transparent; min-width: 0; min-height: 0; text-transform: none; letter-spacing: normal; font-family: var(--font-body); font-size: var(--fs-md); }
button.study-card:hover:not(:disabled) { outline: var(--stroke) solid var(--spot); outline-offset: 0; }
.plus-stamp { position: absolute; right: 4px; top: -8px; width: 50px; height: 50px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--spot); color: var(--on-spot); border: var(--stroke) solid var(--ink); transform: rotate(-8deg); }
/* The stamp coming down on the card in his hand (Stamped.tsx). */
.stamping { position: absolute; transform-origin: 0 0; }
.stamping .plus-stamp { right: 12px; top: -14px; width: 84px; height: 84px; animation: plus-falls calc(var(--fall) * var(--pace)) cubic-bezier(0.5, 0, 0.9, 0.5) calc(var(--falls) * var(--pace)) backwards; }
@keyframes plus-falls { from { visibility: hidden; scale: 1.8; } 1% { visibility: visible; } }
.plus-stamp .fact { color: var(--on-spot); --cut: var(--spot); }

/* The summary (SPEC §7.8, screen R4): the run as a row of days, the deck, the relics. */
/* The act's card: its painting comes up, and its number slides in from the side it stands at. */
.act-card { animation: act-comes calc(240ms * var(--pace)) linear; }
@keyframes act-comes { from { opacity: 0; } }
.act-word { animation: act-word calc(160ms * var(--pace)) var(--ease-out) calc(80ms * var(--pace)) backwards; }
@keyframes act-word { from { translate: -140% 0; } }
.over-days { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 10px; }
/* A run past its first act: an act to a row, so its deck and its relics stand on the page under it. */
@media (min-width: 1600px) {
  .over-days[data-acts="true"] { grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 6px; }
  .over-days[data-acts="true"] .day-tile { padding: 3px; gap: 2px; }
}
/* Who finished him, or whoever came home with him. */
.end-people { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px 18px; margin-block: auto; }
.end-face { margin: 0; display: flex; flex-direction: column; align-items: center; gap: 8px; }
.end-face figcaption { font-family: var(--font-display); font-size: var(--fs-lg); letter-spacing: 0.04em; text-transform: uppercase; }
[data-form="phone"] .end-people { flex-wrap: nowrap; justify-content: flex-start; gap: 8px; }
[data-form="phone"] .end-face { flex-direction: row; }
/* On a phone several stand in one row, their names a tap away. */
[data-form="phone"] .end-face:not(:only-child) figcaption { display: none; }
.day-tile { position: relative; display: flex; flex-direction: column; gap: 4px; padding: 4px; background: var(--ground); border: var(--stroke-hair) solid var(--line); border-radius: var(--radius); }
.day-tile:focus-visible { outline: 2px solid var(--paper); outline-offset: 2px; }
.day-pic { position: relative; display: block; width: 100%; aspect-ratio: 16 / 9; overflow: hidden; border-radius: 2px; }
.day-hp { display: flex; gap: 8px; align-items: center; justify-content: center; font-size: var(--fs-md); }
.day-hp .fact, .day-off .fact { --cut: var(--ground); }
.day-off { align-items: center; justify-content: center; min-height: 64px; border-style: dashed; }
.over-deck { display: flex; gap: 14px; align-items: flex-start; min-height: 0; overflow-y: auto; }
.over-deck .fact, .over-relics .fact { --cut: var(--ink); }
.deck-list { flex: 1; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; font-family: var(--font-body); font-size: var(--fs-md); line-height: 1.2; }
.deck-list li { list-style: none; display: inline-flex; align-items: center; gap: 6px; padding: 3px 8px; background: var(--card); color: var(--on-card); border-radius: 4px; }
.over-relics { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
.over-relic { display: block; width: 44px; height: 44px; }
.over-relic:focus-visible { outline: 2px solid var(--paper); outline-offset: 2px; }

/* Screen grids at 1440, then their 1024 rules (the design box equals the viewport between the two sizes). */
/* The offers stand on the screen's middle, the receipt left of them: a third column as wide as the receipt's, empty,
   balances it, the receipt narrowing from 288 to 190 before the offers move off the middle (tidy, 2026-12-06: at 1920
   by 1080 the three cards sat 208 px right of centre; the tidy look: at 1280 by 800, held at 240, 53 px). */
.reward-grid { position: absolute; inset: 0; display: grid; grid-template-columns: minmax(190px, 1fr) auto minmax(0, 1fr); grid-template-rows: 1fr auto; gap: 16px 24px; padding: 16px; }
.reward-receipt { min-height: 0; overflow-y: auto; max-width: 288px; }
/* The page as it comes: the receipt from below, under the stamp; what is offered face down, and turned over down the row
   (TurnUp.tsx). As he chooses: what he takes flies (Flights.tsx), and the rest drop off the page. */
.reward-receipt { animation: from-below calc(240ms * var(--pace)) var(--ease-out) backwards; }
[data-region="options"] > * { animation: from-below calc(200ms * var(--pace)) var(--ease-out) backwards; }
@keyframes from-below { from { translate: 0 100vh; } }
.turn-up { position: relative; display: flex; flex-direction: column; flex: 1; align-self: stretch; }
.turn-face { display: flex; flex-direction: column; flex: 1; animation: turns-up calc(var(--turn-back) * var(--pace)) var(--ease-out) calc((var(--turn-at) + var(--turn-back)) * var(--pace)) backwards; }
@keyframes turns-up { from { scale: 0 1; } }
.turn-back { position: absolute; inset: 0; display: grid; place-items: center; background: var(--back); color: var(--on-back); border: var(--stroke) solid var(--paper); border-radius: var(--radius-card); animation: turns-away calc(var(--turn-back) * var(--pace)) var(--ease-in) calc(var(--turn-at) * var(--pace)) both; }
.turn-back::before { content: ""; width: 20%; aspect-ratio: 10 / 14; background: currentColor; clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%); }
@keyframes turns-away { to { scale: 0 1; visibility: hidden; } }
.flies { display: block; }
.flights { position: absolute; inset: 0; z-index: calc(var(--z-flight) + 1); pointer-events: none; }
[data-flown], [data-bought] .ware > :not(.price) { visibility: hidden; }
[data-bought] .ware { background: none; border-color: transparent; }
.flying-coin { position: absolute; visibility: hidden; color: var(--spot); transform: translate(-50%, -50%) scale(1.4); filter: drop-shadow(0 3px 0 color-mix(in srgb, var(--ink) 60%, transparent)); }
.sold .stamp-big { align-self: center; transform: rotate(-9deg); font-size: calc(var(--fs-xl) * 2); }
.sold .stamp-big[data-falls="true"] { animation: sold-falls calc(110ms * var(--pace)) cubic-bezier(0.5, 0, 0.9, 0.5) backwards; }
@keyframes sold-falls { from { scale: 1.8; } }
[data-goes] > :not([data-taken]) { animation: drops-off calc(140ms * var(--pace)) var(--ease-in) calc(25ms * var(--nth, 0) * var(--pace)) forwards; }
@keyframes drops-off { to { translate: 0 110vh; rotate: 5deg; } }
[data-goes] button:disabled { background: transparent; border-style: solid; }
/* Under the pointer the card comes nearer where it lies: lifted, the word pointed at slid away before its explanation came, and its name went under the paper clip (12-23). */
.offer .turn-up, .relic-offer .turn-up { transition: scale calc(90ms * var(--pace)) var(--ease-out); }
@media (hover: hover) { :is(.offer, .relic-offer) > button.ware:hover:not(:disabled) > .turn-up { scale: 1.03; } }
.reward-foot { grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
/* The reward: the case's file lies open (frame.md, part 4). On its left side the sheet with the place's
   picture, the stamp across it, its name and what it paid; on its right side what he may take, under clips; the way out is
   the tag on its string. The foot under it is the deck's symbols, beside the block. On a narrow page, a phone, and where more
   than three things lie in it, the sheet goes along the file's upper edge. Lengths are the drawing's, on 1728 by 934. */
.tag-picture, .offer-clip { display: none; }
.open-file { --f: calc(var(--his-k) * 1px); gap: 0; }
.open-file::before { content: ""; z-index: 1; background: linear-gradient(95deg, color-mix(in srgb, var(--manila-dark) 42%, transparent), color-mix(in srgb, var(--manila-lit) 42%, transparent) 4%, color-mix(in srgb, var(--manila-lit) 50%, transparent) 40%, color-mix(in srgb, var(--manila) 42%, transparent)), var(--file) 0 0 / 100% 100%; box-shadow: calc(10 * var(--f)) calc(14 * var(--f)) 0 color-mix(in srgb, var(--paper-shade) 55%, transparent); transform-origin: 0 50%; }
.open-file > * { z-index: 1; }
.open-file .offer, .open-file .relic-offer { position: relative; }
.open-file .enc-line { color: var(--ink); }
.open-file [data-kept-back] { border-color: var(--ink) !important; }
.open-file .stamp-big { white-space: nowrap; flex: none; }
.open-file .receipt { clip-path: none; }
.open-file .receipt-facts { flex-wrap: nowrap; border-bottom: 0; }
.open-file .receipt-facts .fact-n { font-size: inherit !important; }
.open-file .receipt-facts .fact svg { width: 0.72em; height: 0.72em; }
.open-file .receipt-facts [data-healed] svg { color: var(--mark); }
.open-file .deck-strip > .fact { display: none; }
.open-file .deck-strip .sym svg { width: 0.85em; height: 0.85em; }
.open-file .tag-out { position: absolute; right: 0; padding: 0; background: none; border: 0; box-shadow: none; color: var(--slip-ink); min-height: 0; width: calc(298 * var(--tag)); height: calc(206 * var(--tag)); }
.open-file .tag-picture { display: block; position: absolute; inset: 0; }
.open-file .tag-word { position: absolute; left: calc(88 * var(--tag)); top: calc(72 * var(--tag)); width: calc(170 * var(--tag)); text-align: center; font-size: calc(74 * var(--tag)); line-height: 1.03; letter-spacing: 0.02em; rotate: 25deg; white-space: nowrap; }
.open-file .tag-word[data-small] { font-size: calc(44 * var(--tag)); top: calc(88 * var(--tag)); }
.open-file .tag-out:hover:not(:disabled) .tag-picture { filter: brightness(1.08); }
[data-form="desk"] .open-file { --tag: var(--f); grid-template-columns: calc(404 * var(--f)) minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) calc(148 * var(--f)); padding: calc(40 * var(--f)) calc(26 * var(--f)) 0 0; }
[data-form="desk"] .open-file::before { grid-area: 1 / 2 / 2 / 3; }
[data-form="desk"] .open-file::after { content: ""; grid-area: 1 / 1 / 2 / 2; background: linear-gradient(100deg, color-mix(in srgb, var(--manila-dark) 30%, transparent), color-mix(in srgb, var(--manila-lit) 45%, transparent) 60%, color-mix(in srgb, var(--manila-dark) 40%, transparent)), var(--file) 0 0 / 260% 100%; box-shadow: calc(10 * var(--f)) calc(14 * var(--f)) 0 color-mix(in srgb, var(--paper-shade) 55%, transparent); }
[data-form="desk"] .open-file > .reward-receipt { grid-area: 1 / 1 / 2 / 2; max-width: none; overflow: visible; padding: calc(44 * var(--f)) calc(24 * var(--f)) 0; }
[data-form="desk"] .open-file > .col { grid-area: 1 / 2 / 2 / 3; justify-content: flex-start !important; padding: calc(74 * var(--f)) calc(14 * var(--f)) 0; }
[data-form="desk"] .open-file > .col:has(> .enc-line) { padding-top: calc(20 * var(--f)); gap: calc(46 * var(--f)) !important; }
[data-form="desk"] .open-file > .col > .enc-line { align-self: flex-start; margin-left: calc(12 * var(--f)); font-size: calc(44 * var(--f)) !important; line-height: 1; }
[data-form="desk"] .open-file > .col:has(.relic-offer) { padding: calc(120 * var(--f)) calc(36 * var(--f)) 0; }
[data-form="desk"] .open-file > .reward-foot { grid-area: 2 / 1 / 3 / -1; padding: 0 0 0 calc(10 * var(--f)); }
[data-form="desk"] .open-file .deck-strip { gap: calc(30 * var(--f)); font-size: calc(40 * var(--f)); }
[data-form="desk"] .open-file .tag-out { bottom: calc(100 * var(--f)); }
.file-string { position: absolute; left: calc(378 * var(--f)); bottom: calc(184 * var(--f)); width: calc(820 * var(--f)); overflow: visible; pointer-events: none; transform-origin: 3.4% 54%; }
[data-form="desk"] .open-file .offer-clip { display: block; position: absolute; z-index: 2; left: 50%; top: calc(-62 * var(--f)); width: calc(43 * var(--f)); translate: -50% 0; fill: none; stroke-linecap: round; overflow: visible; pointer-events: none; }
.open-file :is(.ware-card, .ware-relic) { filter: drop-shadow(5px 7px 0 color-mix(in srgb, var(--paper-shade) 45%, transparent)); }
.open-file[data-sheet="side"] .receipt { position: relative; rotate: -1.4deg; box-shadow: calc(4 * var(--f)) calc(6 * var(--f)) 0 color-mix(in srgb, var(--paper-shade) 40%, transparent); gap: calc(12 * var(--f)); padding: calc(18 * var(--f)); }
.receipt-place { display: block; overflow: hidden; }
.open-file[data-sheet="side"] .receipt-place { height: calc(200 * var(--f)); }
.open-file[data-sheet="side"] .receipt-head { position: absolute; right: calc(8 * var(--f)); top: calc(-26 * var(--f)); width: calc(112 * var(--f)); height: calc(112 * var(--f)); }
.open-file[data-sheet="side"] .stamp-big { position: absolute; z-index: 1; left: calc(-20 * var(--f)); top: calc(96 * var(--f)); font-size: calc(88 * var(--f)); transform: rotate(-6deg); }
.open-file[data-sheet="side"] .receipt-case { font-size: calc(42 * var(--f)) !important; }
.open-file[data-sheet="side"] .receipt-facts { flex-wrap: wrap; font-size: calc(62 * var(--f)); gap: calc(8 * var(--f)) calc(26 * var(--f)); }
/* The sheet along the file's upper edge. */
.open-file[data-sheet="edge"] .receipt { flex-direction: row; flex-wrap: nowrap; align-items: center; background: none; }
.open-file[data-sheet="edge"] .receipt > :not(.stamp-big) { background: var(--paper); }
.open-file[data-sheet="edge"] .receipt-place { display: none; }
.open-file[data-sheet="edge"] .stamp-big { transform: rotate(-3deg); }
.open-file[data-sheet="edge"] .receipt-facts { border: 0; }
[data-form="desk"] .open-file[data-sheet="edge"] { grid-template-columns: minmax(0, 1fr); padding-top: calc(66 * var(--f)); }
[data-form="desk"] .open-file[data-sheet="edge"]::before { grid-area: 1 / 1 / 2 / 2; }
[data-form="desk"] .open-file[data-sheet="edge"]::after { content: none; }
[data-form="desk"] .open-file[data-sheet="edge"] > .reward-receipt { position: absolute; inset: 0; padding: 0 0 0 calc(18 * var(--f)); pointer-events: none; }
.open-file[data-sheet="edge"] .receipt > * { pointer-events: auto; }
[data-form="desk"] .open-file[data-sheet="edge"] > .col { grid-area: 1 / 1 / 2 / 2; padding-top: calc(150 * var(--f)); }
[data-form="desk"] .open-file[data-sheet="edge"] > .col:has(> .enc-line) { padding-top: calc(100 * var(--f)); }
[data-form="desk"] .open-file[data-sheet="edge"] .receipt { gap: 14px; padding: 0; min-height: calc(104 * var(--f)); }
[data-form="desk"] .open-file[data-sheet="edge"] .receipt > :not(.stamp-big, .receipt-head) { padding: 6px 12px; }
[data-form="desk"] .open-file[data-sheet="edge"] .receipt-head { width: calc(88 * var(--f)); height: calc(88 * var(--f)); }
/* What the case told him lies at the file's foot, where there is room for its lines. */
[data-form="desk"] .open-file[data-sheet="edge"] .found-list { position: absolute; left: calc(26 * var(--f)); bottom: calc(24 * var(--f)); max-width: 60%; }
[data-form="desk"] .open-file[data-sheet="edge"] .stamp-big { font-size: calc(72 * var(--f)); }
[data-form="desk"] .open-file[data-sheet="edge"] .receipt-facts { font-size: calc(54 * var(--f)); }
/* On a phone the stamp and what it paid, and the symbols on the file itself; what the case told him is in the casebook. */
[data-form="phone"] .reward-grid.open-file { --tag: calc(0.51 * 1px); grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) 48px; padding: 8px 8px 0 4px; }
[data-form="phone"] .reward-grid.open-file[data-many] { --tag: calc(0.4 * 1px); }
[data-form="phone"] .reward-grid.open-file::before { position: absolute; left: -8px; top: 0; right: 6px; bottom: 6px; box-shadow: 5px 6px 0 color-mix(in srgb, var(--paper-shade) 55%, transparent); }
[data-form="phone"] .reward-grid.open-file > .reward-receipt { position: absolute; left: 0; top: -40px; grid-row: auto; overflow: visible; }
[data-form="phone"] .reward-grid.open-file > .col { grid-area: 1 / 1 / 2 / 2; align-items: flex-start !important; justify-content: flex-start !important; }
[data-form="phone"] .reward-grid.open-file > .reward-foot { grid-area: 2 / 1 / 3 / 2; padding-left: 8px; }
[data-form="phone"] .reward-grid.open-file [data-region="options"] { align-self: stretch; }
[data-form="phone"] .reward-grid.open-file .receipt { flex-direction: row; align-items: center; gap: 10px; padding: 0; height: 40px; clip-path: none; }
[data-form="phone"] .reward-grid.open-file .receipt > :is(.receipt-head, .receipt-case, .found-list) { display: none; }
[data-form="phone"] .reward-grid.open-file .receipt > :not(.stamp-big) { height: 36px; padding: 0 10px; box-sizing: border-box; }
[data-form="phone"] .reward-grid.open-file .receipt-exhibit-name { display: none; }
[data-form="phone"] .reward-grid.open-file .receipt-exhibits { flex-direction: row; align-items: center; }
[data-form="phone"] .reward-grid.open-file .stamp-big { font-size: 32px; }
[data-form="phone"] .reward-grid.open-file .receipt-facts { flex-wrap: nowrap; font-size: 28px; }
[data-form="phone"] .reward-grid.open-file .deck-strip { gap: 22px; flex-wrap: nowrap; color: var(--ink); font-size: 26px; }
[data-form="phone"] .reward-grid.open-file .reward-foot > .enc-line { margin: 0 158px 0 auto; }
[data-form="phone"] .reward-grid.open-file .tag-out { right: -4px; bottom: 0; }
/* It comes up from below shut and opens; as he chooses, its string pulls tight and it shuts over what is left in it. */
.open-file::before, .open-file > .col, .file-string, .open-file .tag-out { animation: file-opens calc(240ms * var(--pace)) var(--ease-out) backwards; }
.open-file::after { animation: from-below calc(240ms * var(--pace)) var(--ease-out) backwards; }
.open-file > .col { transform-origin: 0 50%; }
.open-file .tag-out { transform-origin: calc(-1000 * var(--tag)) 50%; }
.open-file [data-region="options"] > * { animation: none; }
@keyframes file-opens { from { translate: 0 100vh; scale: 0 1; } 55% { translate: 0 0; scale: 0 1; } }
.open-file:has([data-goes])::before, .open-file:has([data-goes]) > .col, .open-file:has([data-goes]) .tag-out { animation: file-shuts calc(170ms * var(--pace)) var(--ease-in) calc(60ms * var(--pace)) forwards; }
.open-file:has([data-goes]) .file-string { animation: string-tight calc(230ms * var(--pace)) var(--ease-in) forwards; }
@keyframes file-shuts { to { scale: 0 1; } }
@keyframes string-tight { 30% { scale: 1 0.25; } to { scale: 0 0.25; } }
.fence-grid { position: absolute; inset: 0; display: grid; grid-template-columns: 176px 1fr; gap: 24px 18px; padding: 16px 16px 16px 8px; }
.fence-shelves { gap: 18px; justify-content: center; }
.fence-cards { display: grid; grid-template-columns: repeat(6, calc(var(--card-w) * 1.15)); gap: 10px; }
.fence-cards { --face-k: 1.15; }
.fence-cards .ware { padding: 0; }
.under-counter { font-family: var(--font-display); font-size: var(--fs-sm); letter-spacing: 0.08em; color: var(--mark); }
.fence-relics { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 16px; align-items: stretch; }
/* The deck to pawn from: every card the same height, and room under the last row so it never reads as cut (hub look, defect 12). */
.remove-grid { flex: 1; min-height: 0; overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, calc(var(--card-w) * var(--face-k) + 6px)); gap: 12px 8px; align-content: start; justify-content: space-evenly; padding: 8px 2px 12px; }
.dialog .beside { padding: 0 0 0 16px; }
.study-grid { flex: 1; min-height: 0; overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, calc(var(--card-w) * var(--face-k) + 12px)); gap: 14px 8px; padding: 16px 12px; align-content: start; justify-content: space-evenly; }
.over-grid { position: absolute; inset: 0; display: grid; grid-template-columns: 440px 1fr; gap: 28px; padding: 24px 28px; }
@media (max-width: 1279px) {
  .reward-grid { grid-template-columns: 1fr; grid-template-rows: auto 1fr auto; padding: 12px; gap: 12px; }
  .reward-receipt { max-width: none; }
  .reward-grid .receipt { flex-direction: row; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding: 10px 14px; clip-path: none; }
  .reward-grid .receipt .line { border-bottom: 0; padding: 0; gap: 6px; }
  .reward-grid .receipt .relic { max-width: 360px; }
  .reward-grid .receipt-head { width: 64px; height: 64px; }
  .fence-grid { grid-template-columns: 1fr; grid-template-rows: 1fr auto; gap: 10px; padding: 10px 12px; }
  .fence-rosa { order: 2; display: grid !important; grid-template-columns: 64px 1fr auto 200px; align-items: center; column-gap: 14px; }
  .fence-rosa .rosa-bust { width: 64px !important; }
  .fence-rosa .rosa-gold { margin-top: 0 !important; }
  .fence-cards { grid-template-columns: repeat(6, var(--card-w)); gap: 8px; }
  .fence-cards { --face-k: 1; }
  .fence-relics { gap: 8px; }
  .fence-relics .relic-face { padding: 8px; gap: 6px; }
  .fence-relics .relic-face .emblem { width: 44px; height: 44px; }
  .fence-relics .tx { font-size: var(--fs-sm) !important; }
  .over-grid { grid-template-columns: 300px 1fr; gap: 18px; padding: 16px; }
  .over-days { gap: 6px; }
  .deck-list { font-size: var(--fs-sm); }
  .lead-hook { font-size: var(--fs-sm); }
  .lead-body { padding: 8px 8px 10px; gap: 6px; }
  .lead-title { font-size: var(--fs-lg); }
  .lead-facts { gap: 6px; }
  .duty .ttl { font-size: var(--fs-lg); }
}

/* The phone form (the YARD kit, DESIGN 1.1; sizes in shared/layout/run-phone.ts RUN_PHONE). The reward: the receipt a
   column at the left, the offers right of it over the deck strip and SKIP. The Fence: the host a column at the left
   (her face, your gold, LEAVE), the shelves beside her scrolling down. A big button is a tap and a bit. */
[data-form="phone"] .btn-big { min-height: 48px; }
[data-form="phone"] .reward-grid { grid-template-columns: 176px minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; padding: 8px; gap: 12px; }
[data-form="phone"] .reward-receipt { grid-row: 1 / -1; max-width: none; }
/* Nothing on the receipt: what is offered has the whole width. */
[data-form="phone"] .reward-grid:has(> .reward-receipt:empty) { grid-template-columns: minmax(0, 1fr); }
[data-form="phone"] .reward-receipt:empty { display: none; }
[data-form="phone"] .reward-receipt:empty ~ .reward-foot { grid-column: 1; }
[data-form="phone"] .reward-grid .receipt { flex-direction: column; flex-wrap: nowrap; align-items: stretch; gap: 6px; padding: 10px 10px 16px; clip-path: var(--receipt-edge); }
[data-form="phone"] .reward-grid .receipt-head { width: 56px; height: 56px; }
[data-form="phone"] .reward-grid .receipt .display { font-size: var(--fs-lg) !important; }
[data-form="phone"] .reward-grid .receipt-facts { flex-wrap: wrap; gap: 6px 12px; }
[data-form="phone"] .reward-foot { grid-column: 2; min-height: 48px; }
[data-form="phone"] .reward-foot .deck-strip { gap: 10px; flex-wrap: wrap; }
/* A relic offered on a phone: its emblem and words drawn as the Fence's are, and its column scrolls rather than run up
   over the bar (unit hermark-phone, mend r1: at 750 by 340 three offers lay over the bar's Deck, Casebook and Log). */
[data-form="phone"] .reward-grid > .col:has(.relic-offer) { justify-content: safe center !important; overflow-y: auto; }
[data-form="phone"] .reward-grid .relic-face { padding: 8px; gap: 6px; }
[data-form="phone"] .reward-grid .relic-face .emblem { width: 44px; height: 44px; }
[data-form="phone"] .piece-offers { gap: 10px; }
[data-form="phone"] .reward-grid .relic-face .nm { font-size: var(--fs-lg); }
[data-form="phone"] .reward-grid .relic-face .tx { font-size: var(--fs-sm); }
[data-form="phone"] .fence-grid { grid-template-columns: 148px minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); gap: 12px; padding: 8px; }
[data-form="phone"] .fence-rosa { order: 0; display: flex !important; flex-direction: column; gap: 8px !important; min-height: 0; overflow-y: auto; }
[data-form="phone"] .fence-rosa .rosa-bust { width: 72px !important; align-self: center; }
[data-form="phone"] .fence-rosa .rosa-line { font-size: var(--fs-sm) !important; }
[data-form="phone"] .fence-shelves { justify-content: flex-start; min-height: 0; overflow-y: auto; gap: 12px; padding-bottom: 8px; }
[data-form="phone"] .fence-cards { gap: 8px; }
[data-form="phone"] .fence-relics { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
[data-form="phone"] .fence-relics .tx { font-size: var(--fs-sm) !important; }
/* The run's end on a phone: the ending's picture and Strand's face drawn smaller, and the left column scrolls, so NEW
   RUN and TITLE stand on the screen (unit hermark-phone, verify r1: TITLE ran 27 px past the foot of a 390 window). */
[data-form="phone"] .over-grid { grid-template-columns: 280px minmax(0, 1fr); gap: 16px; padding: 12px; }
[data-form="phone"] .over-grid > section:first-child { overflow-y: auto; gap: 10px !important; }
[data-form="phone"] .over-ending { width: auto !important; height: 78px; flex: none; align-self: flex-start; }
/* A day's tile on a phone is some 55 px within its padding: what the case cost and what its close healed stand closer and
   smaller there. Regression (2026-12-21, at 750 by 340): "−7 +5" ran over both edges of its tile. */
[data-form="phone"] .day-hp { gap: 2px; justify-content: space-evenly; }
[data-form="phone"] .day-hp .fact { gap: 1px; }
[data-form="phone"] .day-hp .fact svg { width: 11px; height: 11px; }
[data-form="phone"] .day-hp .fact-n { font-size: 12px !important; }
/* A card of the deck explains itself to a tap, so on a phone its name stands a tap high. */
[data-form="phone"] .deck-list li { min-height: 44px; }
[data-form="phone"] .over-grid [data-portrait] { width: 72px !important; height: 72px !important; }
[data-form="phone"] .over-grid [data-region="strand"] blockquote { font-size: var(--fs-md) !important; }
/* A run won on Hard (Bench.tsx): the run above, Strand, and the bench of four under him, each of them one button. The
   sizes are shares of the page, so four cards hold the same words at 1024 and at 1920. */
.won { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: space-between; gap: clamp(8px, 2vh, 24px); padding: clamp(12px, 2.6vh, 32px) clamp(16px, 2.3vw, 48px); overflow-y: auto; }
.won-head { display: flex; gap: clamp(16px, 2.1vw, 44px); align-items: flex-start; }
.won-ending { flex: none; width: min(27.7vw, 48vh); aspect-ratio: 16 / 9; border: var(--stroke) solid var(--paper); }
.won-result { flex: 0 1 19vw; min-width: 190px; display: flex; flex-direction: column; gap: 10px; align-items: flex-start; }
.won-result h1 { margin: 0; font-size: calc(var(--fs-title) * 0.9); line-height: 0.95; }
.won-head .over-days { flex: 1; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 6px; }
/* A run of one act (June Lacey's) fills the same place with half as many to a row. */
.won-head .over-days:not([data-acts]) { grid-template-columns: repeat(6, minmax(0, 1fr)); }
.won-head .day-tile { padding: 3px; gap: 2px; }
.won-head .day-hp { flex-direction: column; gap: 0; font-size: var(--fs-sm); }
.won-head .day-hp .fact svg { width: 12px; height: 12px; }
.deck-peek { position: relative; display: inline-block; }
.deck-peek > button { padding: 4px 0; font-size: var(--fs-md); border: none; border-bottom: var(--stroke-hair) solid var(--line); min-height: 0; background: none; color: inherit; font-family: var(--font-body); }
.deck-peek-list { position: absolute; left: 0; top: 100%; z-index: 5; width: min(60vw, 960px); max-height: 46vh; overflow-y: auto; padding: 14px; background: var(--ink); border: var(--stroke) solid var(--paper); }
.won-strand { display: flex; gap: 20px; align-items: center; }
.won-bust { flex: none; width: clamp(64px, 5.6vw, 120px); aspect-ratio: 1; border: var(--stroke) solid var(--paper); background: var(--ink); overflow: hidden; }
.won-strand blockquote { margin: 0; display: flex; flex-direction: column; gap: 6px; font-family: var(--font-body); font-style: italic; }
.won-kept { font-family: var(--font-body); font-style: italic; font-size: clamp(16px, 1.2vw, 26px); line-height: 1.3; opacity: 0.85; }
.won-call { font-family: var(--font-body); font-style: italic; font-size: clamp(19px, 1.62vw, 34px); line-height: 1.25; }
.bench { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: clamp(10px, 1.16vw, 24px); }
.called { display: grid; grid-template-columns: auto minmax(0, 1fr); grid-template-rows: auto 1fr; gap: clamp(8px, 1.6vh, 20px) clamp(10px, 1.05vw, 22px); padding: clamp(10px, 1vw, 22px); align-items: start; text-align: left; background: var(--ground); color: var(--paper); border: var(--stroke) solid var(--line); text-transform: none; letter-spacing: normal; white-space: normal; cursor: pointer; }
.called[data-first="true"] { border-color: var(--spot); }
.called:hover, .called:focus-visible { border-color: var(--paper); background: color-mix(in srgb, var(--paper) 9%, var(--ground)); }
.called-face { width: clamp(72px, 8.56vw, 180px); aspect-ratio: 1; border: var(--stroke) solid var(--paper); background: var(--ink); overflow: hidden; }
.called-who { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.called-name { font-size: clamp(22px, 2.2vw, 46px); line-height: 1; text-transform: uppercase; }
.called-rule { grid-column: 1 / -1; font-family: var(--font-body); font-size: clamp(14px, 1.1vw, 23px); line-height: 1.4; }
.won-foot { display: flex; gap: 10px; }
.over-head { flex: 1 0 auto; display: flex; flex-direction: column; gap: 14px; }
/* The folder on the new-run page: everybody who tells it another way, small, a signature under one who has signed. */
.folder { display: flex; flex-wrap: wrap; gap: 8px; }
button.filed { position: relative; width: 48px; height: 48px; min-height: 0; padding: 0; background: var(--ink); border: var(--stroke-hair) solid var(--line); overflow: visible; }
button.filed:hover:not(:disabled), button.filed:focus-visible { border-color: var(--spot); }
.filed-face { display: block; width: 100%; height: 100%; overflow: hidden; }
.filed[data-seen="false"] .filed-face { filter: brightness(0); opacity: 0.7; }
.filed-signed { position: absolute; left: -2px; right: -4px; bottom: -7px; width: 54px; height: 18px; color: var(--paper); filter: drop-shadow(0 0 2px var(--ink)) drop-shadow(0 0 1px var(--ink)); }
[data-form="phone"] .won { padding: 6px 10px; gap: 6px; }
[data-form="phone"] .won-head { gap: 14px; align-items: center; }
[data-form="phone"] .won-result { flex: 0 1 200px; gap: 2px; min-width: 0; }
[data-form="phone"] .won-result h1 { font-size: 32px; }
[data-form="phone"] .won-result [data-region="run-count"] svg { height: 16px; width: auto; }
[data-form="phone"] .won-result [data-region="run-count"] span { font-size: 13.5px !important; line-height: 1.2 !important; }
[data-form="phone"] .won-strand { flex: 1; min-width: 0; gap: 10px; }
[data-form="phone"] .won-bust { width: 48px; }
[data-form="phone"] .won-strand blockquote { gap: 2px; }
[data-form="phone"] .won-kept { font-size: 14px; }
[data-form="phone"] .won-call { font-size: 16.5px; line-height: 1.2; }
[data-form="phone"] .bench { flex: 1; gap: 8px; }
[data-form="phone"] .called { padding: 8px; gap: 6px 8px; grid-template-rows: auto auto 1fr; align-items: center; }
[data-form="phone"] .called-face { width: 52px; }
[data-form="phone"] .called-who { display: contents; }
[data-form="phone"] .called-name { font-size: 21px; }
[data-form="phone"] .called-rule { font-size: 13.5px; line-height: 1.3; align-self: start; }
[data-form="phone"] .over-head { flex: none; }
[data-form="phone"] .won-sheet { position: absolute; inset: 0; overflow-y: auto; display: flex; flex-direction: column; gap: 12px; padding: 10px; }
[data-form="phone"] .won-sheet > button { position: sticky; bottom: 0; align-self: flex-start; background: var(--ink); }
/* Room 9 out of the dark: the bulb catches, goes, and holds. A press goes on through it. */
.bulb-on { position: absolute; inset: 0; z-index: 2; pointer-events: none; animation: bulb-on calc(620ms * var(--pace)) step-end both; }
@keyframes bulb-on { 0% { opacity: 1; } 48.5% { opacity: 0.25; } 57% { opacity: 0.94; } 68% { opacity: 0.2; } 74% { opacity: 0.7; } 82% { opacity: 0.12; } 100% { opacity: 0; } }
/* The statement comes down the page line by line, as it is typed. */
.typed-row { animation: typed-row calc(110ms * var(--pace)) linear calc(var(--at, 0ms) * var(--pace)) backwards; }
@keyframes typed-row { from { clip-path: inset(0 0 100% 0); } to { clip-path: inset(0); } }
/* The paper lands on the page. */
.paper-drops { animation: paper-drops calc(320ms * var(--pace)) cubic-bezier(0.5, 0, 0.8, 0.6) backwards; }
@keyframes paper-drops { from { translate: 0 -110vh; rotate: -16deg; } }
/* Room 9's two ways on: the next run, large and lit, and the statement of the last. Room 9 shows no act's colour. */
.room9-proved { display: block; margin-top: 4px; }
/* The draft a run opens with (Draft.tsx): a page of cards or relics all in sight, a tick on each picked up. */
.draft { position: absolute; inset: 0; display: flex; flex-direction: column; gap: 14px; padding: 16px; }
.draft-head { flex: none; height: 76px; display: flex; gap: 16px; align-items: center; justify-content: center; }
.draft-face { width: 72px; height: 72px; flex: none; border: var(--stroke) solid var(--paper); background: var(--ink); overflow: hidden; }
.draft-asks { font-size: calc(var(--fs-title) * 0.5); line-height: 1; }
.draft-after { font-family: var(--font-body); font-size: var(--fs-lg); opacity: 0.8; }
.draft-cards { flex: 1; min-height: 0; display: grid; grid-auto-rows: max-content; grid-template-columns: repeat(var(--across), max-content); gap: 14px; justify-content: center; align-content: center; }
.draft-relics { flex: 1; min-height: 0; display: grid; grid-auto-rows: minmax(max-content, auto); grid-template-columns: repeat(var(--across), minmax(0, 300px)); gap: 14px; justify-content: center; align-content: center; }
.draft-foot { flex: none; min-height: 52px; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.pick { position: relative; cursor: pointer; }
.pick[data-pick="on"] { border-color: var(--spot) !important; box-shadow: 0 0 0 3px var(--spot); }
.pick[data-full="true"] { opacity: 0.55; }
.pick-mark { position: absolute; right: -8px; top: -8px; width: 34px; height: 34px; display: grid; place-items: center; background: var(--spot); color: var(--ink); border-radius: 50%; z-index: 2; --cut: var(--spot); }
[data-form="phone"] .draft { padding: 6px 10px; gap: 6px; }
[data-form="phone"] .draft-head { height: 44px; gap: 10px; justify-content: flex-start; }
[data-form="phone"] .draft-head > div { display: flex; gap: 14px; align-items: baseline; }
[data-form="phone"] .draft-face { width: 42px; height: 42px; }
[data-form="phone"] .draft-asks { font-size: 24px; }
[data-form="phone"] .draft-after { font-size: 15px; }
[data-form="phone"] .draft-cards { gap: 8px 6px; overflow-y: auto; align-content: start; padding: 8px 0; }
[data-form="phone"] .draft-relics { gap: 8px; overflow-y: auto; align-content: start; padding: 8px 0; }
[data-form="phone"] .draft-relics .relic-face { padding: 8px; gap: 4px; }
[data-form="phone"] .draft-relics .emblem { width: 44px; height: 44px; }
[data-form="phone"] .draft-relics .nm { font-size: var(--fs-lg); }
[data-form="phone"] .draft-relics .tx { font-size: var(--fs-sm); }
[data-form="phone"] .draft-foot .deck-strip { gap: 10px; }
/* A lead's card on a phone: a band of its picture with whoever brought it, its name whole, as many lines of what they say
   as there is room for, its pay, and at the foot what it asks and how long it waits beside FOLLOW. Nothing scrolls. */
[data-form="phone"] .lead-body { padding: 8px 8px 9px; gap: 5px; }
[data-form="phone"] .lead-face { gap: 4px; }
[data-form="phone"] .lead-pin { left: auto; right: 6px; transform: none; }
[data-form="phone"] .lead-pics { flex: 1 1 50px; min-height: 34px; aspect-ratio: auto; }
[data-form="phone"] .lead-corner-at { width: auto; max-width: none; height: calc(100% + 4px); max-height: 76px; flex-direction: row; }
[data-form="phone"] .lead-corner { width: auto; height: 100%; }
[data-form="phone"] .lead-corner-at[data-thing="true"] { max-height: 46px; }
[data-form="phone"] .lead-marks .fact { padding: 1px; }
[data-form="phone"] .job-stamp { right: 4px; bottom: 4px; font-size: 13px; padding: 1px 5px 0; }
[data-form="phone"] .lead-title { font-size: var(--fs-lg); line-height: 1; }
[data-form="phone"] .lead-title[data-pencil="true"] { margin: 6px 6px 5px; }
[data-form="phone"] .lead-hook { flex-shrink: 100; font-size: 12px; line-height: 1.3; }
[data-form="phone"] :is(.lead-job, .lead-shut) { font-size: 12px; line-height: 1.2; }
[data-form="phone"] .lead-ready { font-size: 12px; gap: 0 6px; }
[data-form="phone"] .lead-facts { gap: 2px 6px; padding-top: 4px; min-height: 0; }
[data-form="phone"] .lead-pays[data-ways="true"] :is(.pay, .pay-gets) { column-gap: 4px; }
[data-form="phone"] :is(.pay-says, .pay-way, .pay-more) { font-size: 12px; line-height: 1.1; }
[data-form="phone"] .lead-when { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 4px; flex: none; width: 46px; }
[data-form="phone"] .lead-when .day-pips { gap: 2px; }
[data-form="phone"] .lead-when .day-pip { width: 7px; height: 7px; }
[data-form="phone"] .lead-when .hint-disc { flex: 1 0 100%; justify-content: center; }
[data-form="phone"] .lead-when .hint-disc .fact { width: 28px; height: 28px; }
[data-form="phone"] .lead-when .lead-fate { gap: 3px; margin-left: 0; }
[data-form="phone"] .lead-when .by-day { font-size: 12px; white-space: normal; text-align: center; }

/* The title at a desk (TitlePage.tsx): its words on the picture itself, in the dark at its left. \`--k\`: how large they are
   on this page against 1728 by 934. Every row's letters begin under the name's, the yellow bar's a little inside it. */
${frontCss((n) => `calc(${n}px * var(--k))`)}
.front-room { position: absolute; left: 0; top: calc(470px * var(--k)); bottom: calc(60px * var(--k)); width: calc(700px * var(--k)); }
.front-side { position: absolute; inset: 0; }
.front-menu { position: absolute; left: calc(64px * var(--k)); right: 0; bottom: 0; display: flex; flex-direction: column; align-items: flex-start; gap: calc(9px * var(--k)); }
.front-menu .serif { font-size: max(15px, calc(18px * var(--k))) !important; line-height: 1.3; max-width: calc(480px * var(--k)); }
.front-menu .hard-does { max-width: none; white-space: nowrap; padding-bottom: calc(6px * var(--k)); }
.front-menu [data-region="streaks"] { padding-bottom: calc(8px * var(--k)); }
.new-run-start { padding-bottom: calc(6px * var(--k)); }
.front-small { gap: calc(16px * var(--k)); }
button.front-choice, a.front-choice {
  position: relative; isolation: isolate; overflow: hidden; display: flex; align-items: center; gap: calc(24px * var(--k)); text-align: left; text-decoration: none; white-space: nowrap;
  min-height: calc(50px * var(--k)); min-width: 0; padding: 0 calc(14px * var(--k)); margin-left: calc(-14px * var(--k)); border: 0; border-radius: 0; background: none; color: var(--paper);
  font-family: var(--font-display); font-size: calc(33px * var(--k)); letter-spacing: var(--track-display); text-transform: uppercase; line-height: 1;
}
.front-choice[data-small] { font-size: max(17px, calc(26px * var(--k))); min-height: calc(40px * var(--k)); }
.front-small .front-choice + .front-choice { margin-left: 0; }
.front-choice[data-first] { width: calc(${FIRST.wide}px * var(--k)); min-height: calc(${FIRST.high}px * var(--k)); padding: 0 calc(20px * var(--k)); margin-left: 0; font-size: calc(42px * var(--k)); background: var(--spot); color: var(--on-spot); --cut: var(--spot); }
.front-choice:not([data-first])::before { content: ""; position: absolute; inset: 0; z-index: -1; background: var(--spot); transform: translateX(-101%); transition: transform calc(90ms * var(--pace)) var(--ease-out); }
.front-choice:not([data-first]) { transition: color calc(90ms * var(--pace)) linear, translate calc(90ms * var(--pace)) var(--ease-out); }
.front-choice:not([data-first]):is(:hover, :focus-visible) { color: var(--on-spot); filter: none; }
.front-choice:not([data-first]):is(:hover, :focus-visible)::before { transform: none; }
.front .front-choice:hover { outline: none; }
.title-run { display: inline-flex; align-items: center; gap: calc(12px * var(--k, 1)); }
.front .title-run { font-size: 0.72em; }
.title-hp { display: inline-flex; align-items: center; gap: calc(8px * var(--k, 1)); }
/* What he leaves goes off at the left and what he came to comes in from there, a row after a row. */
.front-side[data-goes] > * { animation: front-goes calc(100ms * var(--pace)) var(--ease-in) both; }
.front-side[data-comes] > .front-menu > * { animation: front-comes calc(160ms * var(--pace)) var(--ease-out) both; }
${[1, 2, 3, 4, 5, 6, 7, 8].map((i) => `.front-side[data-comes] > .front-menu > :nth-child(${i + 1}) { animation-delay: calc(${i * 40}ms * var(--pace)); }`).join("\n")}
@keyframes front-goes { to { translate: calc(-640px * var(--k)) 0; } }
@keyframes front-comes { from { translate: calc(-640px * var(--k)) 0; } }

/* Title rain (SPEC §7.9). */
.run-screen [data-coming] { animation: yard-coming 700ms ease-in-out infinite alternate; }
@keyframes yard-coming { to { opacity: 0.55; } }

/* One-shot effects for a step's cues (SPEC §8): a lead pinned, the day's page turned. */
@keyframes yard-pin { from { transform: translateY(-36px) rotate(-2deg); opacity: 0; } 60% { opacity: 1; } to { transform: none; opacity: 1; } }
@keyframes yard-turn { from { transform: rotateX(80deg); } to { transform: none; } }
@keyframes yard-rise { from { transform: translateY(8px); opacity: 0; } to { transform: none; opacity: 1; } }
[data-anim="on"] .lead[data-arrived="true"] { animation: yard-pin var(--t-slow) var(--ease-snap) both; }
[data-anim="on"] .cal-day[data-today="true"][data-turned="true"] { animation: yard-turn var(--t-beat) var(--ease-out) both; transform-origin: top; }
[data-anim="on"] .rise { animation: yard-rise var(--t-slow) var(--ease-out) both; }

/* A rare offered is a find (shared/ui/card/rarity.tsx Find; the owner, 2026-12-06, BRIEF 5.14): gold rays behind the
   card and, once as the screen opens, a glint across it. */
.find { position: relative; display: block; isolation: isolate; }
.find-rays { position: absolute; left: -26%; right: -26%; top: -16%; bottom: -16%; width: 152%; height: 132%; z-index: -1; pointer-events: none; }
.find-glint { position: absolute; inset: 0; overflow: hidden; pointer-events: none; border-radius: var(--radius-card); }
/* The glint is a band of light: off the card's left as the screen opens, off its right (and so not drawn) once it has crossed. */
.find-glint::after { content: ""; position: absolute; top: -10%; bottom: -10%; left: -80%; width: 40%; transform: translateX(600%) skewX(-16deg); background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--paper) 75%, transparent), transparent); }
[data-anim="on"] .find-glint::after { animation: yard-glint 900ms var(--ease-out) 300ms both; }
@keyframes yard-glint { from { transform: translateX(0) skewX(-16deg); } to { transform: translateX(600%) skewX(-16deg); } }

/* The last act's kit (rules 189-193; Her Mark 4c, K4, shared/ui/Piece.tsx): a piece drawn small, its name under the
   pointer; the run bar's four slots, an empty one a hairline frame; a piece that went in with the last step lands in its
   slot, one after another (the top-up as the boss case opens); a piece put out or refused struck through. */
.piece-mark { position: relative; display: inline-block; flex: none; }
.piece-cross { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
.piece-cross path { stroke: var(--mark); stroke-width: 1.2; stroke-linecap: round; fill: none; vector-effect: non-scaling-stroke; }
.piece-mark[data-crossed="true"] img { opacity: 0.55; filter: grayscale(0.6); }
.kit-slots { display: inline-flex; align-items: center; gap: 3px; flex: none; }
.kit-slot { display: inline-block; flex: none; }
.kit-slot[data-kit-slot="empty"] { border: var(--stroke-hair) dashed color-mix(in srgb, var(--paper) 55%, transparent); border-radius: 3px; box-sizing: border-box; }
@keyframes yard-kit-land { from { transform: translateY(-22px) scale(1.7); opacity: 0; } 70% { opacity: 1; } to { transform: none; opacity: 1; } }
[data-anim="on"] .kit-slot[data-landed="true"] { animation: yard-kit-land var(--t-slow) var(--ease-snap) both; animation-delay: calc(var(--land-i, 0) * 240ms); }
.blotter-kit { position: absolute; display: flex; align-items: flex-end; justify-content: center; gap: 4%; pointer-events: auto; }
.lead-find { display: inline-flex; align-items: center; }
.receipt-find { display: inline-flex; align-items: center; gap: 8px; }
.receipt-find-row { display: flex; align-items: center; padding: 2px 0 4px; border-bottom: var(--stroke-hair) dashed var(--ink); font-size: var(--fs-lg); }
.receipt-page { display: flex; max-width: 100%; }
/* The exhibits a fight gave (Her Mark 5): each its Casebook mark and its name, on the receipt's paper. */
.receipt-exhibits { display: flex; flex-direction: column; gap: 4px; padding: 2px 0 4px; border-bottom: var(--stroke-hair) dashed var(--ink); }
.receipt-exhibit-name { font-size: var(--fs-md); line-height: 1.15; }
`;

let installed = false;

/** Adds the stylesheet to the page once. A no-op in Node, where tests render to markup. */
export function installRunCss(doc: Document | undefined = globalThis.document): void {
  if (installed || doc === undefined) return;
  installed = true;
  const el = doc.createElement("style");
  el.id = "yard-run";
  el.textContent = RUN_CSS + TEACH_CSS + HUB_CSS + PAD_CSS + HIS_CSS + LOSS_CSS;
  doc.head.appendChild(el);
}

installRunCss();
