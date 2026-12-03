// The run screens' stylesheet (SPEC §7, §9): the case-file look of the board,
// the receipt, the Fence, Study, the summary and Room 9, written only in the
// skin's custom properties, so a re-skin restyles these screens with no edit
// here. Installed once, the first time a run screen module loads in a page.

import { TEACH_CSS } from "./teach/style.ts";

/** A zigzag bottom edge: a soured lead's torn folder (SPEC §4.2 `soured`) and the bottom of a receipt. */
function zigzag(teeth: number, depth: string): string {
  const pts = ["0 0", "100% 0"];
  for (let i = teeth; i >= 0; i--) pts.push(`${((i / teeth) * 100).toFixed(2)}% ${i % 2 === 0 ? "100%" : `calc(100% - ${depth})`}`);
  return `polygon(${pts.join(", ")})`;
}

export const RUN_CSS = `
.run-screen { --torn-edge: ${zigzag(28, "9px")}; --receipt-edge: ${zigzag(36, "7px")}; }
.run-screen { position: absolute; inset: 0; display: flex; flex-direction: column; background: var(--ground); color: var(--paper); }
.run-screen > [data-region="run-bar"] { flex: none; }
.run-body { position: relative; flex: 1; min-height: 0; }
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

/* The calendar (SPEC §7.1). */
.cal { display: flex; gap: 4px; height: 100%; align-items: stretch; }
.cal-day { position: relative; flex: 1; min-width: 0; display: flex; flex-direction: column; justify-content: space-between; padding: 4px 6px; background: var(--ink); border: var(--stroke-hair) solid var(--line); border-radius: var(--radius); overflow: hidden; }
.cal-day .d { font-family: var(--font-display); font-size: var(--fs-xl); line-height: 1; }
.cal-day .what { font-family: var(--font-display); font-size: var(--fs-2xs); letter-spacing: 0.04em; text-transform: uppercase; line-height: 1.1; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.cal-day[data-past="true"] { border-style: dashed; }
.cal[data-narrow="true"] .cal-day { padding: 2px 4px; }
.cal[data-narrow="true"] .cal-day .d { font-size: var(--fs-lg); }
.cal[data-narrow="true"] .cal-day .what { -webkit-line-clamp: 1; }
.cal[data-narrow="true"] .cal-tag { font-size: var(--fs-xs); padding: 1px 4px; }
.cal-day[data-past="true"] .d { text-decoration: line-through; text-decoration-thickness: 2px; }
.cal-day[data-today="true"] { background: var(--spot); color: var(--on-spot); border: var(--stroke) solid var(--spot); }
.cal-day[data-boss="true"] { border-width: var(--stroke); }
.cal-tags { display: flex; gap: 3px; flex-wrap: wrap; }
.cal-tag { font-family: var(--font-display); font-size: var(--fs-sm); line-height: 1; padding: 2px 5px; background: var(--paper); color: var(--on-paper); }
.cal-tag[data-elite="true"] { background: var(--spot); color: var(--on-spot); }
.cal-off { flex: none; display: flex; flex-direction: column; justify-content: space-between; padding: 4px 0 4px 10px; }
.tokens { display: flex; gap: 6px; }
.token { width: 18px; height: 18px; border: var(--stroke-hair) solid var(--paper); }
.token[data-left="true"] { background: var(--paper); }
.token[data-left="false"] { position: relative; }
.token[data-left="false"]::after { content: ""; position: absolute; left: -2px; right: -2px; top: 50%; border-top: 2px solid var(--paper); transform: rotate(-45deg); }

/* A lead as a case folder (SPEC §7.1): tab, title, typed slip, the facts in one order. */
.lead { position: absolute; display: flex; flex-direction: column; padding-top: 22px; }
.lead-tab { position: absolute; top: 0; left: 14px; height: 24px; min-width: 64px; padding: 2px 14px 0; background: var(--paper); color: var(--on-paper); font-family: var(--font-display); font-size: var(--fs-lg); line-height: 22px; text-align: center; clip-path: polygon(8px 0, calc(100% - 8px) 0, 100% 100%, 0 100%); }
.lead-body { position: relative; flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 10px; padding: 14px 16px 14px; background: var(--paper); color: var(--on-paper); border-radius: 0 var(--radius) var(--radius) var(--radius); }
.lead-body[data-soured="true"] { clip-path: var(--torn-edge); padding-bottom: 22px; }
.lead-head { display: flex; align-items: flex-start; gap: 10px; }
.lead-title { position: relative; flex: 1; font-family: var(--font-display); font-size: var(--fs-xl); line-height: 1.05; text-transform: uppercase; letter-spacing: var(--track-display); }
/* The red pencil rings the title without crossing its first letter (VERIFY-client defect 14, 2026-12-03): the title steps in
   and the ring's left arc stands in the margin it leaves. */
.lead-title[data-pencil="true"] { padding-left: 10px; }
.pencil { position: absolute; left: -14px; top: -10px; width: calc(100% + 26px); height: calc(100% + 18px); overflow: visible; pointer-events: none; }
.hint { flex: none; display: flex; gap: 4px; }
.hint-disc { width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: var(--spot); color: var(--on-spot); border: var(--stroke-hair) solid var(--ink); }
.lead-marks { display: flex; gap: 8px; align-items: center; min-height: 0; flex-wrap: wrap; }
.tag-elite { font-family: var(--font-display); font-size: var(--fs-md); letter-spacing: 0.12em; padding: 1px 8px; background: var(--spot); color: var(--on-spot); }
.tag-must { font-family: var(--font-display); font-size: var(--fs-md); letter-spacing: 0.08em; padding: 1px 8px; background: var(--ink); color: var(--paper); }
.lead-text { flex: 1; min-height: 0; overflow-y: auto; font-family: var(--font-type); font-size: var(--fs-md); line-height: 1.5; padding-right: 2px; }
.lead-warn { font-family: var(--font-body); font-style: italic; font-size: var(--fs-sm); line-height: 1.3; padding-left: 10px; border-left: var(--stroke) solid var(--ink); }
.facts { display: grid; grid-template-columns: max-content 1fr; column-gap: 12px; row-gap: 4px; align-items: baseline; padding-top: 8px; border-top: var(--stroke-hair) solid var(--ink); }
.facts dt { font-family: var(--font-display); font-size: var(--fs-sm); letter-spacing: 0.08em; text-transform: uppercase; }
.facts dd { margin: 0; font-family: var(--font-body); font-size: var(--fs-md); line-height: 1.25; }
.facts dd.last { font-family: var(--font-display); font-size: var(--fs-md); letter-spacing: 0.06em; }
.last-day { display: inline-block; padding: 0 6px; background: var(--spot); color: var(--on-spot); }
.lead-go { display: flex; flex-direction: column; gap: 6px; }
.more-leads { position: absolute; z-index: 5; display: flex; justify-content: flex-end; gap: 6px; }
.more-leads button { min-height: 0; height: 100%; padding: 0 10px; font-size: var(--fs-md); }
.more-leads button[data-control="more-leads"]:not(:disabled) { background: var(--spot); color: var(--on-spot); border-color: var(--spot); }
.lead-go button { width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px; font-size: var(--fs-xl); }
.soured-stamp { position: absolute; right: 10px; top: 46px; transform: rotate(8deg); font-family: var(--font-display); font-size: var(--fs-xl); letter-spacing: 0.1em; padding: 0 8px; border: var(--stroke) solid var(--ink); color: var(--on-paper); background: var(--paper); pointer-events: none; }

/* The deck strip and the off-duty tiles. */
.deck-strip { display: flex; align-items: center; gap: 18px; font-family: var(--font-display); font-size: var(--fs-lg); letter-spacing: var(--track-display); }
.deck-strip .sym { display: inline-flex; align-items: center; gap: 5px; }
.deck-strip .ghost { outline: var(--stroke-hair) dotted var(--paper); outline-offset: 2px; padding: 0 3px; }
.duty-row { display: flex; gap: 16px; height: 100%; }
.duty { flex: 1; height: 100%; display: flex; align-items: stretch; gap: 14px; padding: 10px 14px; text-align: left; text-transform: none; background: var(--ink); color: var(--paper); border: var(--stroke-hair) solid var(--line); border-radius: var(--radius); }
.duty .duty-face { flex: none; height: 100%; aspect-ratio: 1; background: var(--paper); }
.duty .txt { display: flex; flex-direction: column; justify-content: space-between; min-width: 0; }
.duty .ttl { font-family: var(--font-display); font-size: var(--fs-xl); line-height: 1; text-transform: uppercase; }
.duty .say { font-family: var(--font-body); font-size: var(--fs-md); line-height: 1.25; }
.duty:disabled { border-style: dashed; }

/* The receipt (SPEC §7.3). */
.receipt { display: flex; flex-direction: column; gap: 10px; padding: 18px 18px 22px; background: var(--paper); color: var(--on-paper); clip-path: var(--receipt-edge); }
.receipt .line { display: flex; justify-content: space-between; gap: 8px; font-family: var(--font-type); font-size: var(--fs-md); border-bottom: var(--stroke-hair) dashed var(--ink); padding-bottom: 4px; }
.stamp-big { display: inline-block; font-family: var(--font-display); font-size: var(--fs-xl); letter-spacing: 0.12em; padding: 2px 10px; border: var(--stroke) solid currentColor; transform: rotate(-4deg); align-self: flex-start; }
.offer { display: flex; flex-direction: column; gap: 10px; align-items: stretch; }
.relic-offer { display: flex; flex-direction: column; gap: 12px; padding: 18px; background: var(--paper); color: var(--on-paper); border-radius: var(--radius); }
.relic-offer .emblem { width: 96px; height: 96px; align-self: center; }
.relic-offer .nm { font-family: var(--font-display); font-size: var(--fs-xl); line-height: 1.05; text-transform: uppercase; text-align: center; }
.relic-offer .tx { font-family: var(--font-body); font-size: 16px; line-height: 1.35; flex: 1; }

/* The Fence (SPEC §7.4). */
.price { display: flex; align-items: baseline; justify-content: center; gap: 8px; font-family: var(--font-display); font-size: var(--fs-lg); }
.price s { font-size: var(--fs-md); text-decoration-thickness: 2px; }
.need { font-family: var(--font-display); font-size: var(--fs-sm); letter-spacing: 0.06em; text-align: center; }
.sold { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; pointer-events: none; }
.sold span { font-family: var(--font-display); font-size: calc(var(--fs-xl) * 1.5); letter-spacing: 0.1em; padding: 0 10px; border: var(--stroke-heavy) solid var(--ink); color: var(--on-paper); background: var(--paper); transform: rotate(-14deg); }
.shelf-label { font-family: var(--font-display); font-size: var(--fs-md); letter-spacing: 0.16em; }
.dialog { position: absolute; z-index: var(--z-dialog); background: var(--ink); color: var(--paper); border: var(--stroke) solid var(--paper); border-radius: var(--radius); display: flex; flex-direction: column; gap: 12px; padding: 16px; }
.pick { padding: 0; min-height: 0; min-width: 0; border: var(--stroke) solid transparent; background: transparent; text-transform: none; text-align: left; letter-spacing: normal; font-family: var(--font-body); font-size: var(--fs-md); }
.pick[data-selected="true"] { border-color: var(--spot); background: var(--spot); }
.pick:disabled { border: var(--stroke-hair) dashed var(--paper); }

/* Study (SPEC §7.5). */
.pair { display: flex; flex-direction: column; gap: 8px; padding: 12px; background: var(--ink); border: var(--stroke-hair) solid var(--line); border-radius: var(--radius); }
.pair-faces { display: flex; align-items: center; gap: 8px; }
.pair-arrow { font-family: var(--font-display); font-size: var(--fs-xl); }
.pair .diff { font-family: var(--font-body); font-size: var(--fs-sm); line-height: 1.3; min-height: 2.6em; }
.pair .diff u, .changed { text-decoration: underline; text-decoration-color: var(--spot); text-decoration-thickness: 3px; text-underline-offset: 3px; }
.pair[data-done="true"] { border-style: dashed; }
.plus-stamp { position: absolute; right: -10px; top: -14px; width: 54px; height: 54px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: var(--font-display); font-size: 40px; background: var(--spot); color: var(--on-spot); border: var(--stroke) solid var(--ink); transform: rotate(-8deg); }

/* The summary (SPEC §7.8). */
.report { padding: 22px 26px; background: var(--paper); color: var(--on-paper); border-radius: var(--radius); display: flex; flex-direction: column; gap: 10px; min-height: 0; }
.report table { border-collapse: collapse; width: 100%; font-family: var(--font-type); font-size: var(--fs-md); }
.report td { padding: 5px 8px 5px 0; border-bottom: var(--stroke-hair) dashed var(--ink); vertical-align: top; }
.report td.k { font-family: var(--font-display); font-size: var(--fs-md); letter-spacing: 0.06em; white-space: nowrap; }
.report tr[data-fatal="true"] td { border-bottom: var(--stroke) solid var(--ink); }
.deck-list { columns: 2; column-gap: 18px; font-family: var(--font-body); font-size: var(--fs-md); line-height: 1.5; }
.deck-list li { break-inside: avoid; list-style: none; display: flex; justify-content: space-between; gap: 8px; }

/* Screen grids at 1440, then their 1024 rules (the design box equals the viewport between the two sizes). */
.reward-grid { position: absolute; inset: 0; display: grid; grid-template-columns: 288px 1fr; grid-template-rows: 1fr auto; gap: 16px 24px; padding: 16px; }
.reward-receipt { min-height: 0; overflow-y: auto; }
.reward-foot { grid-column: 1 / -1; display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.offer-face { --face-k: 1.4; }
.fence-grid { position: absolute; inset: 0; display: grid; grid-template-columns: 220px 1fr; gap: 24px; padding: 16px; }
.fence-cards { display: grid; grid-template-columns: repeat(6, calc(var(--card-w) * 1.15)); gap: 16px; }
.fence-cards { --face-k: 1.15; }
.fence-relics { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; align-items: stretch; }
.remove-grid { flex: 1; min-height: 0; overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(calc(var(--card-w) * 0.8 + 6px), 1fr)); gap: 10px; align-content: start; }
.study-grid { flex: 1; min-height: 0; overflow-y: auto; display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 16px; padding: 16px; align-content: start; }
.over-grid { position: absolute; inset: 0; display: grid; grid-template-columns: 440px 1fr; gap: 28px; padding: 24px 28px; }
.over-bottom { flex: none; display: grid; grid-template-columns: 3fr 2fr; gap: 24px; max-height: 40%; overflow-y: auto; }
@media (max-width: 1279px) {
  .reward-grid { grid-template-columns: 1fr; grid-template-rows: auto 1fr auto; padding: 12px; gap: 12px; }
  .reward-grid .receipt { flex-direction: row; flex-wrap: wrap; align-items: center; gap: 8px 16px; padding: 10px 14px; clip-path: none; }
  .reward-grid .receipt .line { border-bottom: 0; padding: 0; gap: 6px; }
  .reward-grid .receipt .relic { max-width: 360px; }
  .offer-face { --face-k: 1.2; }
  .fence-grid { grid-template-columns: 1fr; grid-template-rows: 1fr auto; gap: 10px; padding: 10px 12px; }
  .fence-rosa { order: 2; display: grid !important; grid-template-columns: 64px auto 1fr auto 200px; align-items: center; column-gap: 14px; }
  .fence-rosa .rosa-bust { width: 64px !important; }
  .fence-rosa .rosa-gold { margin-top: 0 !important; font-size: var(--fs-xl) !important; }
  .fence-cards { grid-template-columns: repeat(6, var(--card-w)); gap: 8px; }
  .fence-cards { --face-k: 1; }
  .fence-relics { gap: 8px; }
  .fence-relics .relic-offer { padding: 8px !important; }
  .fence-relics .tx { font-size: var(--fs-sm) !important; }
  .over-grid { grid-template-columns: 300px 1fr; gap: 18px; padding: 16px; }
  .report { padding: 14px 16px; }
  .report table { font-size: var(--fs-sm); }
  .report td { padding: 4px 6px 4px 0; }
  .deck-list { font-size: var(--fs-sm); line-height: 1.4; }
  .lead-text { font-size: var(--fs-sm); line-height: 1.34; }
  .facts { row-gap: 2px; padding-top: 6px; }
  .lead-warn { font-size: var(--fs-xs); }
  .lead-body { padding: 12px 12px; gap: 8px; }
  .lead-title { font-size: var(--fs-lg); }
  .duty .ttl { font-size: var(--fs-lg); }
  .duty .say { font-size: var(--fs-sm); }
}

/* Title rain (SPEC §7.9). */
.rain line { stroke: var(--paper); stroke-width: 1.5; stroke-linecap: round; }
.rain g { animation: yard-rain 900ms linear infinite; }
@keyframes yard-rain { from { transform: translate(0, -120px); } to { transform: translate(-18px, 0); } }

/* One-shot effects for a step's cues (SPEC §8): a lead pinned, the day's page turned, a lead lifted as it is followed. */
@keyframes yard-pin { from { transform: translateY(-36px) rotate(-2deg); opacity: 0; } 60% { opacity: 1; } to { transform: none; opacity: 1; } }
@keyframes yard-turn { from { transform: rotateX(80deg); } to { transform: none; } }
@keyframes yard-rise { from { transform: translateY(8px); opacity: 0; } to { transform: none; opacity: 1; } }
[data-anim="on"] .lead[data-arrived="true"] { animation: yard-pin var(--t-slow) var(--ease-snap) both; }
[data-anim="on"] .cal-day[data-today="true"][data-turned="true"] { animation: yard-turn var(--t-beat) var(--ease-out) both; transform-origin: top; }
[data-anim="on"] .lead[data-lifting="true"] { transform: translateY(-14px) scale(1.04); transition: transform var(--t-slow) var(--ease-out); z-index: 2; }
[data-anim="on"] .rise { animation: yard-rise var(--t-slow) var(--ease-out) both; }
[data-anim="off"] .rain g { animation: none; }
`;

let installed = false;

/** Adds the stylesheet to the page once. A no-op in Node, where tests render to markup. */
export function installRunCss(doc: Document | undefined = globalThis.document): void {
  if (installed || doc === undefined) return;
  installed = true;
  const el = doc.createElement("style");
  el.id = "yard-run";
  el.textContent = RUN_CSS + TEACH_CSS;
  doc.head.appendChild(el);
}

installRunCss();
