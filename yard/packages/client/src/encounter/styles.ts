// The encounter screen's own rules, written once as a <style> element by the
// screen. Tokens only (SPEC §9): every colour, face, line and size is a var().
// What moves here answers the pointer (a card of the hand stands up); every
// motion of a game event comes from the effects layer on the replay's clock.

import { PAYS } from "../shared/layout/encounter.ts";
import { LAID, TURNED } from "../shared/timeline/durations.ts";
import { asText, asTextOf } from "../shared/theme/text.ts";
import { RAISED_K } from "../shared/layout/encounter.ts";

/** The case's file: manila, its front at the top left, a piece of it where symbols are handed in. */
const MANILA = "linear-gradient(170deg, var(--manila-lit), var(--manila))";

export const ENCOUNTER_CSS = `
/* What is written on the file is written in ink. */
.enc-file { background: ${MANILA}; box-shadow: 4px 6px 0 color-mix(in srgb, var(--paper-shade) 50%, transparent); }
.enc-on-file { --paper: var(--slip-ink); --spot-on-ink: var(--slip-ink); --cut: var(--manila-edge); --panel: var(--manila-edge); color: var(--slip-ink); }
.enc-paper-clip { position: absolute; width: 24px; height: auto; fill: none; stroke-linecap: round; overflow: visible; pointer-events: none; z-index: 4; }
/* His health, on a slip at his feet; on a phone under the file. */
.enc-health { flex: none; box-sizing: border-box; display: inline-flex; align-items: center; justify-content: center; gap: 0.12em; min-width: 2.92em; height: 1.08em; padding: 0 0.2em; background: var(--slip); color: var(--slip-ink); font-family: var(--font-display); line-height: 1; white-space: nowrap; box-shadow: 3px 4px 0 color-mix(in srgb, var(--paper-shade) 50%, transparent); font-variant-numeric: tabular-nums; }
.enc-health b { font-weight: 400; }
.enc-health svg { color: var(--mark); }
.enc-health small { font-size: 0.5em; line-height: 1; align-self: flex-end; margin-bottom: 0.28em; color: var(--slip-soft); }
/* The cards he has yet to draw: the block with the rubber band, and how many on its slip. Beside it, loose, those done with. */
button.enc-block { position: absolute; min-width: 0; min-height: 0; padding: 0; border: 0; background: none; background-size: 102.5% auto; background-repeat: no-repeat; container-type: size; }
button.enc-block:hover { filter: none; translate: 0 -2px; }
button.enc-loose { position: absolute; min-width: 0; min-height: 0; padding: 0; border: 0; background: none; display: grid; place-items: center; font-family: var(--font-display); color: var(--slip-ink); line-height: 1; }
button.enc-loose[data-pile-count="0"] { visibility: hidden; }
button.enc-loose > i { position: absolute; inset: 0; background: var(--slip); border: 2px solid var(--sym-lit-ink); border-radius: 5px; box-shadow: 2px 3px 0 color-mix(in srgb, var(--paper-shade) 40%, transparent); }
button.enc-loose > i:nth-of-type(1) { rotate: -13deg; translate: -5px 3px; }
button.enc-loose > i:nth-of-type(2) { rotate: 9deg; translate: 3px 2px; }
button.enc-loose > i:nth-of-type(3) { rotate: -3deg; }
button.enc-loose > span { position: relative; display: grid; justify-items: center; gap: 1px; --cut: var(--slip); }
button.enc-loose:hover > i { background: var(--slip-lit); }
/* A case no lead card named: its name over the first frame as the hand is dealt (BUILD-WORDS W3), on a band of ink
   across the stage so it reads on any picture. A cut in and a cut out, as every hover here is. */
.case-name { display: flex; justify-content: center; z-index: var(--z-flight); }
.case-name h1 { margin: 0; padding: 10px 48px 12px; font-size: calc(var(--fs-title) * 1.05); line-height: 1; color: var(--paper); text-align: center;
  background: linear-gradient(to right, transparent, color-mix(in srgb, var(--ink) 78%, transparent) 18%, color-mix(in srgb, var(--ink) 78%, transparent) 82%, transparent); }
/* A boss comes (BossComes.tsx): nothing lies on the table until his name has stood. His steps shake the room, each nearer. */
.boss-comes { z-index: var(--z-flight); }
.boss-comes .boss-name { text-align: center; line-height: 1; white-space: nowrap; color: var(--paper); -webkit-text-stroke: 0.09em var(--ink); paint-order: stroke fill; animation: boss-name calc(110ms * var(--pace)) cubic-bezier(0.5, 0, 0.9, 0.5) backwards; }
.boss-comes:is([data-phase="light"], [data-phase="name"], [data-phase="table"]) .boss-dark { opacity: 0; transition: opacity calc(240ms * var(--pace)) ease-in; }
.enc-reduced .boss-comes * { transition: none; animation: none; }
@keyframes boss-name { from { scale: 1.5; opacity: 0; } }
:is([data-comes="dark"], [data-comes="steps"], [data-comes="light"], [data-comes="name"]) > :not([data-region="backdrop"], .boss-comes) { visibility: hidden; opacity: 0; }
[data-comes="table"] > :not([data-region="backdrop"], .boss-comes) { animation: boss-table calc(160ms * var(--pace)) ease-out; }
@keyframes boss-table { from { opacity: 0; } }
[data-comes="steps"] > :is([data-region="backdrop"], .boss-comes) { animation: boss-steps calc(780ms * var(--pace)) linear; }
@keyframes boss-steps { 0% { translate: 0 0; } 4% { translate: 0 4px; } 14%, 33.3% { translate: 0 0; } 37% { translate: 0 7px; } 48%, 66.6% { translate: 0 0; } 70% { translate: 0 12px; } 84% { translate: 0 0; } }
/* He walks into a case: outside it nothing of his is there but the block of cards he came with; then the table is laid under
   his walk, each thing from the edge it lies nearest, and what is said is said once he stands. */
[data-comes="away"] > :not([data-region="backdrop"], .enc-leaves[data-by="left"]),
[data-comes="away"] > .enc-leaves > :not([data-region="left-column"]),
[data-comes="away"] [data-region="left-column"] > :not([data-region="piles"]),
[data-comes="laid"] > .enc-say { visibility: hidden !important; opacity: 0; }
[data-comes="laid"] :is(.enc-case, .enc-leaves:not([data-by="left"]), [data-region="left-column"] > :not([data-region="piles"]), .enc-leaves > [data-region="in-play"], [data-region="player-plate"], [data-region="his-health"], [data-region="run-bar"]) { animation: enc-laid calc(${LAID.each}ms * var(--pace)) cubic-bezier(0.16, 0.8, 0.3, 1) calc((${LAID.after}ms + var(--nth, 0) * ${LAID.apart}ms) * var(--pace)) backwards; }
[data-comes="laid"] :is(.enc-case, [data-region="run-bar"]) { --off: 0 -240px; }
[data-comes="laid"] :is([data-region="player-plate"], .enc-leaves[data-by="bottom"]) { --off: 0 420px; --nth: 1; }
[data-comes="laid"] :is([data-region="left-column"] > *, [data-region="in-play"], [data-region="his-health"]) { --off: -240px 0; --nth: 2; }
[data-comes="laid"] .enc-leaves[data-by="right"] { --nth: 3; }
@keyframes enc-laid { from { translate: var(--off); } }
/* As a fight ends what lies on the table slides off it by the nearest edge, one after another, slow first (fx.ts
   getEnding). Won, his own bar stays, and the case's file, which comes to the middle; lost, nothing does. */
[data-along] { --walk: 0px; translate: var(--walk); transition: opacity calc(90ms * var(--pace)); }
[data-along][data-coming] { opacity: 0; transition: none; }
.enc-say[data-along][data-coming] { opacity: 1; translate: none; }
/* What a foe is about to do swells as he does it and is gone as his blow lands; his next comes down on him once all have struck (fx.ts deed). */
[data-intent-of] { transition: opacity calc(90ms * var(--pace)), scale calc(90ms * var(--pace)) var(--ease-out); }
[data-intent-of]:is([data-deed="does"], [data-deed="done"]) { scale: 1.15; }
[data-intent-of][data-deed="done"] { opacity: 0; pointer-events: none; }
[data-intent-of][data-deed="next"] { transition: none; animation: enc-next calc(160ms * var(--pace)) var(--ease-out) backwards; }
@keyframes enc-next { from { opacity: 0; margin-bottom: 22px; } }
/* A number that changes as he is pointed at, or as a card is clipped, is seen to change. */
/* What the card held out brings at once (chips.ts, now), in the aim's own rim. */
[data-chip-now] { outline: calc(4 * var(--u)) solid var(--aim-tag); }
[data-ticks="odd"] { animation: enc-tick-odd calc(160ms * var(--pace)) var(--ease-out); }
[data-ticks="even"] { animation: enc-tick-even calc(160ms * var(--pace)) var(--ease-out); }
@keyframes enc-tick-odd { from, 25% { scale: var(--tick, 1.2); } }
@keyframes enc-tick-even { from, 25% { scale: var(--tick, 1.2); } }
button.enc-block { --tick: 1.05; }
/* What a scry turned up comes in as one stack, face down, and is turned over card by card (ScryPanel.tsx). A card takes a
   press from where it stands, face down too: only what is drawn on that place turns. Regression (2026-12-25): the place
   itself had no width until its face was up, and a quick finger's first tap was lost. */
.enc-scry-new { animation: enc-scry-in calc(${TURNED.in}ms * var(--pace)) var(--ease-out); }
.enc-scry-new > :not([data-tip-acts]), .enc-scry-new > [data-tip-acts] > * { animation: enc-scry-up calc(${TURNED.turn / 2}ms * var(--pace)) var(--ease-out) calc((${TURNED.in + TURNED.turn / 2}ms + ${TURNED.apart}ms * var(--nth)) * var(--pace)) both; }
.enc-scry-new > .enc-scry-back { animation: enc-scry-off calc(${TURNED.turn / 2}ms * var(--pace)) ease-in calc((${TURNED.in}ms + ${TURNED.apart}ms * var(--nth)) * var(--pace)) both; }
@keyframes enc-scry-in { from { translate: var(--from) 0; } }
@keyframes enc-scry-up { from { scale: 0 1; } }
@keyframes enc-scry-off { to { scale: 0 1; } }
/* What ending the turn takes slides in behind the bar's end as he ends it, and out again with the new hand; the bar keeps its length. */
.enc-heart { display: inline-flex; flex: none; clip-path: inset(-12px -12px -12px -3px); }
.enc-heart > * { transition: translate calc(90ms * var(--pace)) cubic-bezier(0.16, 0.8, 0.3, 1); }
.enc-heart[data-away] > * { translate: calc(-100% - 6px) 0; visibility: hidden; transition: translate calc(60ms * var(--pace)) cubic-bezier(0.5, 0, 0.9, 0.5), visibility 0s calc(60ms * var(--pace)); }
/* His energy goes dull when it is gone, and fills as his turn comes. */
[data-energy-burst] .burst-art { transition: filter 90ms; }
[data-energy="0"] > .burst-art { filter: saturate(0.4) brightness(0.62); }
[data-energy-burst][data-ticks] { animation-duration: calc(240ms * var(--pace)); }
.enc-leaves { position: absolute; inset: 0; pointer-events: none; }
:where(.enc-leaves > *) { pointer-events: auto; }
.enc-leaves[data-by="left"] { --off: -420px 0; --after: 70ms; }
.enc-leaves[data-by="top"] { --off: 0 -420px; --after: 105ms; }
.enc-leaves[data-by="right"] { --off: 420px 0; --after: 35ms; }
.enc-leaves[data-by="bottom"] { --off: 0 320px; --after: 0ms; }
[data-ends] .enc-leaves { translate: var(--off); visibility: hidden; transition: translate calc(160ms * var(--pace)) cubic-bezier(0.5, 0, 0.9, 0.5) calc(var(--after) * var(--pace)), visibility 0s calc((160ms + var(--after)) * var(--pace)); }
/* Their bars go out where they stand, with their light (Along.tsx). */
[data-ends="won"] .enc-leaves [data-enemy-uid] { visibility: hidden; }
[data-ends="lost"] .enc-leaves [data-enemy-uid] { transform: translateY(840px); transition: transform calc(160ms * var(--pace)) cubic-bezier(0.5, 0, 0.9, 0.5) calc(105ms * var(--pace)); }
[data-ends] .enc-pays-list { display: none; }
[data-ends="lost"] .enc-leaves { --after: 0ms; }
[data-ends="lost"] :is([data-region="player-plate"], [data-region="his-health"], .enc-case, [data-region="run-bar"]) { translate: 0 var(--gone); visibility: hidden; transition: translate calc(240ms * var(--pace)) cubic-bezier(0.5, 0, 0.9, 0.5), visibility 0s calc(240ms * var(--pace)); }
[data-ends="lost"] { --gone: -300px; }
[data-ends="lost"] :is([data-region="player-plate"], [data-region="his-health"]) { --gone: 420px; }
/* The interface stands on the picture (the maintainer's ruling, 2026-12-03): what used to sit on flat ink gets a
   panel, spread past its box so nothing inside it moves. */
.enc-panel { background: var(--panel); box-shadow: 0 0 0 6px var(--panel); border-radius: var(--radius); }
/* The card under the pointer grows from its foot and rises, and all the others move aside: quick to come, softer to
   go. --pace is 1 at Normal and 0 with motion off (shared/app/pace.ts). */
.enc-hand-card { touch-action: none; transition: transform calc(90ms * var(--pace)) cubic-bezier(0.16, 0.8, 0.3, 1); }
/* The row closes up behind a card that has left it. One on its way in is moved by its flight. */
.enc-hand-card:not([data-arriving]) { transition: transform calc(90ms * var(--pace)) cubic-bezier(0.16, 0.8, 0.3, 1), left calc(160ms * var(--pace)) cubic-bezier(0.16, 0.8, 0.3, 1), top calc(90ms * var(--pace)) cubic-bezier(0.16, 0.8, 0.3, 1); }
/* Laid down by hand: none quite straight. */
.enc-hand-card > .enc-lift { transform-origin: 50% 0; rotate: var(--tilt, 0deg); transition: transform calc(140ms * var(--pace)) cubic-bezier(0.2, 0.7, 0.3, 1), rotate calc(140ms * var(--pace)); }
.enc-hand-card[data-up="true"] > .enc-lift { rotate: 0deg; transform: translateY(var(--up)) scale(${RAISED_K}); transition-duration: calc(90ms * var(--pace)); animation: enc-widens calc(90ms * var(--pace)) cubic-bezier(0.16, 0.8, 0.3, 1); }
/* Out of a full hand it comes wider than its place, too. */
@keyframes enc-widens { from { scale: var(--grew) 1; translate: var(--slid) 0; } }
/* The strip that is clear under a risen card is still the card's. */
.enc-hand-card[data-up="true"] > .enc-lift::after { content: ""; position: absolute; left: 0; right: 0; top: 100%; height: var(--under); }
/* Pressed, its frame and its controls come out from behind it. */
@keyframes enc-frame-out { from { outline-offset: calc(-1 * var(--stroke-heavy)); } }
@keyframes enc-controls-out { from { clip-path: var(--shut); } to { clip-path: inset(-6px); } }
.enc-controls { --shut: inset(0 0 0 100%); }
.enc-controls[data-controls-by="left"] { --shut: inset(0 100% 0 0); }
.enc-controls { z-index: 2; display: flex; gap: 6px; align-items: stretch; animation: enc-controls-out calc(90ms * var(--pace)) cubic-bezier(0.16, 0.8, 0.3, 1); }
.enc-controls > * { flex: none; min-height: 0; padding: 0 12px; display: flex; align-items: center; white-space: nowrap; font-size: var(--fs-lg); line-height: 1; }
.enc-controls > .paper { padding: 0 10px; font-size: ${asText(16)}; border: var(--stroke-hair) dashed var(--ink); }
.enc-phone-controls > span > button, .enc-phone-controls > span > span > button { flex: 1; }
.enc-phone-tab .enc-slot-no { left: 2px; top: 2px; }
.enc-hand-card[data-selected="true"] > .enc-lift > .enc-card { outline: var(--stroke-heavy) solid var(--spot); outline-offset: 2px; animation: enc-frame-out calc(90ms * var(--pace)) cubic-bezier(0.16, 0.8, 0.3, 1); }
.enc-hand-card:focus-visible > .enc-lift > .enc-card { outline: 3px solid var(--paper); outline-offset: 3px; }
/* A slot number is a badge on its card's top-left corner, 6 px above the card (layout/encounter.ts SLOT_NO), and
   lifts with it. Regression (2026-12-03, VERIFY-client-b defects 1 and 2): a row of numbers over the cards took the
   22 px the plates and the intent lane needed. */
.enc-slot-no {
  position: absolute; top: -6px; left: -6px; z-index: 3; height: 16px; min-width: 16px; padding: 0 3px;
  font-family: var(--font-display); font-size: var(--fs-xs); line-height: 16px; text-align: center; pointer-events: none;
  background: var(--paper); color: var(--on-paper); border-radius: 3px; box-shadow: 0 0 0 1.5px var(--card-frame);
}
/* A line of story over its speaker (ui-v2 D16): italic serif on paper, its tail at the speaker's head. */
.enc-say {
  position: relative; padding: 0.4em 0.75em 0.45em; background: var(--paper); color: var(--on-paper); font-family: var(--font-body);
  font-style: italic; line-height: 1.25; border-radius: 0.55em; box-shadow: var(--shadow-hard); text-wrap: balance;
}
/* A line that would lie on the odd rule comes once that is back in the file. */
[data-region="app"]:has(.enc-slip[data-out]) .enc-say[data-on-rule] { visibility: hidden !important; }
/* Who is still to come stands under the file and what hangs from it, but on the head the slip has left bare for him. Regression (2026-12-27, a phone 667 wide): in four rooms his sign lay behind the slip. */
[data-region="app"]:has(.enc-slip[data-out][data-bare]) { --comes-z: calc(var(--z-live) + 1); }
/* The odd rule (Says.tsx): yellow paper, never taken for somebody's speech, that lies under the case's file and slides out below it. Only what is out from under it shows. */
.enc-slip { --in: translateY(calc(-100% - 8px)); position: absolute; z-index: -1; transform-origin: 0 0; clip-path: inset(0 -12px -12px -12px); pointer-events: none; }
.enc-says { display: block; padding: 0 0.7em 0.5em; background: linear-gradient(to bottom, color-mix(in srgb, var(--ink) 55%, transparent), transparent 0.5em) var(--spot); color: var(--on-spot); font-family: var(--font-body); font-weight: 700; line-height: 1.22; text-wrap: pretty; white-space: normal; box-shadow: var(--shadow-hard); transform: var(--in); visibility: hidden; transition: transform calc(107ms * var(--pace)) cubic-bezier(0.6, 0, 0.9, 0.5), visibility 0s calc(107ms * var(--pace)); }
.enc-slip[data-beside] { --in: translateX(calc(-100% - 8px)); clip-path: inset(-12px -12px -12px 0); }
.enc-slip[data-beside] > .enc-says { padding: 0.5em 0.6em 0.5em 0.8em; background: linear-gradient(to right, color-mix(in srgb, var(--ink) 55%, transparent), transparent 0.5em) var(--spot); }
.enc-slip[data-out] > .enc-says { transform: none; visibility: visible; transition: transform calc(160ms * var(--pace)) cubic-bezier(0.16, 0.8, 0.3, 1); }
/* Where there is more to know than it says it is pointed at, as a sign is. */
.enc-slip[data-out] > .enc-says[data-tip] { pointer-events: auto; }
/* It is back under the file before the file comes out into the middle, as the case ends. */
:is([data-ends], [data-comes="laid"]) .enc-slip > .enc-says { transform: var(--in); visibility: hidden; transition: transform calc(107ms * var(--pace)) cubic-bezier(0.6, 0, 0.9, 0.5), visibility 0s calc(107ms * var(--pace)); }
/* What it folds into (RuleSign.tsx): a tab of the same paper, out from under the file's end. Only what is out from under it shows. */
.enc-sign { position: absolute; z-index: -1; left: 100%; top: calc(8 * var(--u)); transform-origin: 0 0; clip-path: inset(-12px -12px -12px 0); }
.enc-sign[data-under] { left: auto; right: 0; top: 100%; transform-origin: 100% 0; clip-path: inset(0 -12px -12px -12px); }
.enc-sign[data-apart] { clip-path: none; }
.enc-sign[data-apart] > .enc-sign-paper { background: var(--spot); animation: none; }
.enc-sign-paper { display: inline-flex; align-items: center; gap: 0.28em; padding: 0.22em 0.42em 0.22em 0.5em; background: linear-gradient(to right, color-mix(in srgb, var(--ink) 55%, transparent), transparent 0.35em) var(--spot); color: var(--on-spot); --cut: var(--spot); font-family: var(--font-display); line-height: 1; white-space: nowrap; box-shadow: var(--shadow-hard); cursor: help; animation: enc-sign-out calc(200ms * var(--pace)) cubic-bezier(0.16, 0.8, 0.3, 1) calc(90ms * var(--pace)) backwards; }
.enc-sign[data-under] > .enc-sign-paper { background: linear-gradient(to bottom, color-mix(in srgb, var(--ink) 55%, transparent), transparent 0.35em) var(--spot); padding-top: 0.42em; animation-name: enc-sign-down; }
@keyframes enc-sign-out { from { transform: translateX(calc(-100% - 8px)); } }
@keyframes enc-sign-down { from { transform: translateY(calc(-100% - 8px)); } }
/* The same at the head of the slip's own words, standing in their first row. */
.enc-sign-head { display: inline-flex; align-items: center; gap: 0.28em; margin-right: 0.4em; padding: 0 0.28em; border: 1.5px solid currentColor; border-radius: 0.2em; vertical-align: -0.2em; line-height: 0.85; font-family: var(--font-display); font-weight: 400; white-space: nowrap; --cut: var(--spot); }
/* Whoever tells the run, at the head of what is different their way, two of its rows tall. */
.enc-says-teller { float: left; width: 2.3em; height: 2.3em; margin: 0.1em 0.5em 0 0; box-sizing: border-box; border: 2px solid currentColor; overflow: hidden; background: var(--ink); }
/* Its words may take one row; the paper is as tall as the photograph even so. */
.enc-says:has(> .enc-says-teller) { display: flow-root; }
/* What a first fight is told before its rule. */
.enc-says-first { display: block; }
.enc-sign-pic { position: relative; display: inline-flex; }
.enc-sign-n { display: inline-flex; align-items: center; gap: 0.12em; font-variant-numeric: tabular-nums; }
.enc-sign-n[data-preview] { outline: none; opacity: 0.75; }
.enc-sign-word { font-size: 0.72em; text-transform: uppercase; }
[data-ends] .enc-sign { display: none; }
.enc-rule { position: absolute; z-index: 2; display: flex; flex-direction: column; align-items: flex-start; padding: 2px 8px; background: var(--panel); --cut: var(--panel); }
.enc-rule:empty { display: none; }
.enc-rule .fact { color: var(--paper); --cut: var(--panel); }
[data-form="phone"] [data-region="gone-now"] { padding: 3px 8px; background: var(--panel); color: var(--paper); --cut: var(--panel); }
.enc-pays { display: inline-flex; align-items: center; gap: 0.4em; font-family: var(--font-body); color: var(--paper); }
.enc-pays .fact { color: var(--paper); --cut: var(--panel); }
.enc-pays-list { position: absolute; left: 0; display: flex; flex-direction: column; gap: calc(${PAYS.gap} * var(--u)); padding: calc(${PAYS.pad} * var(--u)) calc(11 * var(--u)); background: var(--panel); border-radius: calc(4 * var(--u)); width: max-content; pointer-events: none; transition: top calc(160ms * var(--pace)) cubic-bezier(0.16, 0.8, 0.3, 1); }
.enc-pays-list .enc-pays { gap: 0.6em; pointer-events: auto; cursor: help; height: calc(${PAYS.line} * var(--u)); }
.enc-pays[data-pays="not"] { opacity: 0.5; }
.enc-pays-list .enc-pays[data-pays="now"] .fact { color: var(--spot-on-ink); }
.enc-pays-things { display: flex; align-items: center; gap: 0.7em; }
/* What a foe does instead if you provoke him (SecondMove.tsx): small, beside the move he shows. */
.enc-second { display: inline-flex; align-items: center; background: var(--panel); --cut: var(--panel); color: var(--paper); border: 2px dashed var(--paper); font-family: var(--font-display); line-height: 1; white-space: nowrap; }
/* What the band plays (Tune.tsx), chalked on the board over the dance floor. */
.enc-tune { display: inline-flex; align-items: center; gap: 0.35em; padding: 0.14em 0.6em; background: var(--ink); color: var(--spot-on-ink); --cut: var(--ink); border: 3px solid var(--spot-on-ink); box-shadow: var(--shadow-hard); font-family: var(--font-display); line-height: 1; }
.enc-tune-next { display: inline-flex; align-items: center; gap: 0.25em; margin-left: 0.2em; color: var(--paper); opacity: 0.85; }
/* Your cards in his hands, and his hand on one of yours (Holds.tsx). */
.enc-holds { position: absolute; left: 0; bottom: calc(100% + 4px); display: flex; flex-wrap: wrap-reverse; width: max-content; max-width: 150%; pointer-events: auto; }
.enc-held { display: inline-flex; align-items: center; gap: 0.3em; padding: 0.15em 0.4em 0.15em 0.2em; border-radius: 4px; border-top: 4px solid; background: var(--paper); color: var(--ink); box-shadow: var(--shadow-hard); line-height: 1; max-width: 100%; box-sizing: border-box; }
.enc-held-name { min-width: 0; overflow-wrap: anywhere; }
.enc-held-cost { flex: none; width: 1.35em; height: 1.35em; border-radius: 50%; display: grid; place-items: center; background: var(--cost); color: var(--on-cost); border: 1.5px solid var(--cost-ring); }
.enc-wanted { display: inline-flex; --cut: var(--ink); position: absolute; left: 50%; top: 0; transform: translate(-50%, -88%); z-index: 3; padding: 0.18em 0.5em; border-radius: 0.3em; background: var(--ink); color: var(--spot-on-ink); box-shadow: 0 0 0 2px var(--spot-on-ink); font-family: var(--font-display); line-height: 1; white-space: nowrap; }
.enc-price { display: inline-flex; align-items: center; gap: 0.1em; border-radius: 0.2em; }
.enc-tab-marks { position: absolute; right: 0; bottom: 0; z-index: 3; display: flex; align-items: stretch; border-radius: 3px 0 0 0; overflow: hidden; }
.enc-tab-paired { display: grid; place-items: center; padding: 1px 3px; background: var(--ink); --cut: var(--ink); color: var(--paper); }
.enc-phone-tab .enc-wanted { position: static; transform: none; align-items: center; padding: 1px 3px; border-radius: 0; box-shadow: none; }
/* Over the tab's picture where it has one, clear of the name. */
.enc-phone-tab:has([data-tab-picture]) .enc-tab-marks { top: 0; bottom: auto; border-radius: 0 0 0 3px; }
/* On a tab, whose line is measured for its symbols alone, a lit one is no wider than the rest. */
.enc-phone-tab .sym-lit { padding: 0; border-radius: 1px; box-shadow: 0 0 0 1px var(--sym-lit); }
/* Cuffed (Hand.tsx): the card you are about to play has the one after it by the wrist, and that one shows it goes to the case. */
/* Moved as the cards are, so that a busy stage never leaves it behind on their symbols (seen, 2026-12-24). */
.enc-cuff-link, .enc-pair-tie { transition: transform calc(90ms * var(--pace)) cubic-bezier(0.16, 0.8, 0.3, 1); }
.enc-cuff-link { display: grid; place-items: center; border-radius: 50%; background: var(--ink); color: var(--paper); box-shadow: 0 0 0 2px var(--paper); }
@media (hover: none) { .enc-cuff-link, .enc-pair-tie { pointer-events: none; } }
/* The chain two cards of a pair hang on (Hand.tsx): over the gap, outlined so that it reads on a card's foot and on the table. */
.enc-pair-tie { display: grid; place-items: center; color: var(--paper); filter: drop-shadow(0 0 0 var(--ink)) drop-shadow(0 1px 0 var(--ink)) drop-shadow(0 -1px 0 var(--ink)) drop-shadow(1px 0 0 var(--ink)) drop-shadow(-1px 0 0 var(--ink)); }
.enc-hand-card[data-pulls="now"] + .enc-hand-card, .enc-hand-card[data-pulls][data-up="true"] + .enc-hand-card { outline: 4px solid var(--spot); outline-offset: 2px; border-radius: var(--radius-card); }
/* The card beside the one he holds out that it would have him spend (Hand.tsx \`Reach\`): it stands up lit, and lit it stays while it may go on the case. */
.enc-hand-card[data-asked] { outline: 4px solid var(--spot); outline-offset: 2px; border-radius: var(--radius-card); translate: 0 -14px; }
.enc-phone-tab[data-asked] { outline-offset: 0; border-radius: 6px; translate: 0 -5px; }
.enc-reach { background: var(--spot); color: var(--on-spot); --cut: var(--spot); box-shadow: 0 0 0 2px var(--ink); pointer-events: none; }
.enc-in-fist { display: inline-flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 5px; font-size: 26px; line-height: 1; }
.enc-torn { display: inline-grid; place-items: center; min-width: 38px; height: 38px; box-sizing: border-box; border-radius: 19px; font-size: 19px; line-height: 1; background: var(--pip-on); color: var(--pip-ring); border: 3px solid var(--pip-ring); }
.enc-over-him { position: absolute; z-index: var(--z-inspect); transform: translate(-50%, -50%); pointer-events: none; line-height: 1; color: var(--paper); -webkit-text-stroke: 0.13em var(--ink); paint-order: stroke fill; }
.enc-over-him-n { display: inline-block; animation: enc-blow-grows calc(180ms * var(--pace)) cubic-bezier(0.2, 1.6, 0.4, 1); }
.enc-over-him-more { position: absolute; left: 100%; top: 0; font-size: 0.5em; color: var(--spot); animation: enc-blow-more calc(700ms * var(--pace)) ease-out forwards; }
@keyframes enc-blow-grows { from { transform: scale(1.7) rotate(-6deg); } }
@keyframes enc-blow-more { 60% { opacity: 1; } to { opacity: 0; translate: 0 -0.9em; } }
.enc-reduced .enc-tile[data-tears] [data-pip="on"], .enc-reduced .enc-over-him-n { animation: none; }
.enc-ghost {
  border: var(--stroke-hair) dashed var(--paper); color: var(--paper); display: flex; flex-direction: column;
  align-items: center; justify-content: center; gap: 4px; text-align: center; padding: 6px;
}
/* The room, for a card that names nobody (RoomFrame.tsx): its frame comes in as the card is lifted. It lies on the floor's
   own layer, as the rings do, and the ring on the one it will hit closes on him. */
.enc-room { position: absolute; left: 0; top: 0; pointer-events: none; animation: enc-room-in calc(90ms * var(--pace)) cubic-bezier(0.16, 0.8, 0.3, 1); }
@keyframes enc-room-in { from { transform: translate(0, 22px); } }
[data-aim-solid] { transform-box: fill-box; transform-origin: center; animation: enc-ring-closes calc(90ms * var(--pace)) cubic-bezier(0.3, 0, 0.9, 0.6); }
@keyframes enc-ring-closes { from { transform: scale(1.25); } }
/* The case band (ui-v2 D9 to D11; final/tools/screen.css #band): one panel of tiles at the picture's top left, every
   size a multiple of the screen's u (--u, set on the panel). A tray holds a beat of steps open together. */
.enc-case {
  --step-band: var(--manila-edge); --step-join: var(--slip-ink); --step-join-done: var(--step-tie);
  display: flex; align-items: flex-start; gap: calc(6 * var(--u)); padding: calc(7 * var(--u)); background: ${MANILA}; border-radius: 0 0 calc(3 * var(--u)) calc(3 * var(--u)); box-shadow: 0 calc(-14 * var(--u)) 0 var(--manila-lit), 4px 6px 0 color-mix(in srgb, var(--paper-shade) 50%, transparent); white-space: nowrap; color: var(--slip-ink); }
.enc-case:focus-visible { outline: 3px solid var(--paper); outline-offset: 3px; }
.enc-beat { display: flex; align-items: flex-start; gap: calc(4 * var(--u)); }
.enc-tray { padding: calc(4 * var(--u)); border: 2px solid color-mix(in srgb, var(--slip-ink) 45%, transparent); border-radius: calc(8 * var(--u)); }
.enc-join { align-self: center; display: inline-flex; color: var(--step-join); --cut: var(--step-band); }
.enc-join[data-join="or"] { padding: 0 calc(7 * var(--u)); }
.enc-join[data-done="true"] { color: var(--step-join-done); }
.enc-tile {
  position: relative; box-sizing: border-box; min-width: calc(64 * var(--u)); height: calc(68 * var(--u));
  padding: calc(5 * var(--u)) calc(8 * var(--u)) calc(4 * var(--u)); border-radius: calc(7 * var(--u)); cursor: pointer;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: calc(4 * var(--u));
}
/* What is done is a tick and no more, and steps done together stand close; so do those that wait, where the band is crowded. */
.enc-tile[data-tone="done"] { min-width: calc(40 * var(--u)); padding-inline: calc(4 * var(--u)); }
.enc-tray:is([data-beat-state="done"], [data-folded]) > .enc-join[data-join="plus"] { display: none; }
[data-folded] > .enc-tile { min-width: calc(50 * var(--u)); padding-inline: calc(5 * var(--u)); }
.enc-tile[data-tone="now"] { background: var(--step-now); color: var(--on-step-now); border: 3px solid var(--step-ring); box-shadow: 0 0 0 3px var(--step-halo); --cut: var(--step-now); }
/* While symbols are on their way to it a step stands out over the place, from its corner so that it stays on the page, and each ring closes on its own. */
.enc-tile { transform-origin: 0 0; transition: translate calc(90ms * var(--pace)) cubic-bezier(0.16, 0.8, 0.3, 1), scale calc(90ms * var(--pace)) cubic-bezier(0.16, 0.8, 0.3, 1), box-shadow calc(90ms * var(--pace)) cubic-bezier(0.16, 0.8, 0.3, 1); }
/* A step that takes the card he has in hand: the spend's yellow round it, dashed as an empty slot is; twice round where the
   card would fill it or close the case; whole while the card lies there. */
.enc-tile[data-lit="true"], .enc-optional[data-lit="true"] { outline: 3px dashed var(--ink); outline-offset: 1px; box-shadow: 0 0 0 5px var(--spot), 0 0 0 6.5px var(--ink); z-index: 1; }
/* Symbols come off this step, one a press: they stand out of it, each ready to be pulled. */
.enc-tile[data-tears] { outline: 3px solid var(--ink); outline-offset: 1px; box-shadow: 0 0 0 6px var(--spot), 0 0 0 8px var(--ink); z-index: 1; }
.enc-tile[data-tears] [data-pip="on"] { animation: enc-loose calc(420ms * var(--pace)) ease-in-out infinite alternate; }
@keyframes enc-loose { from { transform: rotate(-9deg) scale(1.12); } to { transform: rotate(9deg) scale(1.3); } }
.enc-tile[data-strong="true"], .enc-optional[data-strong="true"] { box-shadow: 0 0 0 5px var(--spot), 0 0 0 7px var(--ink), 0 0 0 11px var(--spot), 0 0 0 12.5px var(--ink); }
.enc-tile[data-hot="true"] { translate: 0 -4px; }
.enc-tile[data-takes="true"], .enc-tile[data-hot="true"] { outline: none; box-shadow: 0 0 0 5px var(--spot), 0 6px 0 5px var(--ink); }
.enc-tile [data-pip="on"] { transform-box: fill-box; transform-origin: center; animation: enc-ring-closes calc(90ms * var(--pace)) cubic-bezier(0.3, 0, 0.9, 0.6); }
/* A circle that is empty again once this turn is over: its disc goes out of a red ring. */
.enc-tile [data-pip][data-goes] circle { stroke: var(--mark) !important; stroke-width: 4; animation: enc-pip-goes calc(900ms * var(--pace)) ease-in-out infinite alternate; }
@keyframes enc-pip-goes { from { fill-opacity: 1; } to { fill-opacity: 0; } }
.enc-reduced .enc-tile [data-pip][data-goes] circle { animation: none; fill-opacity: 0.4; }
.enc-tile[data-tone="wait"] { background: var(--step-wait); color: var(--on-step-wait); border: 2px solid var(--step-tray); --cut: var(--step-wait); }
/* Gone by and never filled: as one that waits, struck through. */
.enc-tile[data-tone="over"] { background: var(--step-wait); color: var(--on-step-wait); border: 2px solid var(--step-tray); --cut: var(--step-wait); }
.enc-tile[data-tone="over"]::after { content: ""; position: absolute; inset: 0; border-radius: inherit; background: linear-gradient(to top right, transparent calc(50% - 2px), var(--on-step-wait) calc(50% - 2px) calc(50% + 2px), transparent calc(50% + 2px)); }
.enc-tile[data-tone="done"] { background: var(--step-done); color: var(--on-step-done); border: 2px solid var(--on-step-done); --cut: var(--step-done); }
.enc-tile[data-tone="lost"] { background: var(--chip-harm); color: var(--on-chip-harm); border: 2px solid var(--chip-harm-rim); --cut: var(--chip-harm); }
.enc-tile[data-tone="optional"] { background: none; color: var(--step-join); border: 2px dashed var(--step-join); --cut: var(--step-band); }
/* The optional step (BUILD-WORDS W7): one dotted frame round the step and its pay, so the pay is drawn on it. */
.enc-optional { align-items: center; gap: calc(2 * var(--u)); padding: calc(2 * var(--u)) calc(7 * var(--u)) calc(2 * var(--u)) calc(2 * var(--u)); border: calc(3 * var(--u)) dotted var(--step-join); border-radius: calc(9 * var(--u)); }
.enc-optional .enc-tile[data-tone="optional"] { border-color: transparent; }
.enc-optional[data-done="true"] { border-style: solid; border-color: var(--on-step-done); }
/* Open, it is pressed to go first: its frame lights under the pointer, and is solid once it goes first; its pay lights when
   ending the turn now fills it. */
.enc-optional[data-control] { position: relative; cursor: pointer; }
.enc-optional:where([data-control]:hover) { background: color-mix(in srgb, var(--step-join) 12%, transparent); }
.enc-optional[data-selected="true"] { border-style: solid; border-color: var(--step-join-done); }
.enc-optional[data-hot="true"] { border-style: solid; border-color: var(--step-join-done); background: color-mix(in srgb, var(--spot) 60%, transparent); }
.enc-optional:focus-visible { outline: 3px solid var(--paper); outline-offset: 3px; }
.enc-optional[data-control] .enc-pay { border-radius: calc(5 * var(--u)); padding-right: calc(5 * var(--u)); }
/* The next press closes the case without it: struck through, its pay too. */
.enc-optional[data-leaves="true"]::after { content: ""; position: absolute; inset: calc(-2 * var(--u)); border-radius: inherit; pointer-events: none; z-index: 1; background: linear-gradient(to top right, transparent calc(50% - 2.5px), var(--chip-harm) calc(50% - 2.5px) calc(50% + 2.5px), transparent calc(50% + 2.5px)); }
.enc-optional[data-leaves="true"] .enc-tile, .enc-optional[data-leaves="true"] .enc-pay { opacity: 0.6; }
.enc-optional[data-fills="true"] .enc-pay { background: var(--step-done); }
.enc-optional[data-fills="true"] .enc-reward { color: var(--on-step-done); --cut: var(--step-done); }
/* On the step pressed to go first, at its corner: a name begins 11 units from the tile's edge, so the sign ends there (3px: the tile's border). */
.enc-first { position: absolute; left: calc(-11 * var(--u) - 3px); top: calc(-9 * var(--u)); padding: calc(1 * var(--u)) calc(2 * var(--u)); border-radius: calc(4 * var(--u)); background: var(--spot); color: var(--on-spot); font-size: calc(${asTextOf(15)} * var(--u)); line-height: 1.1; pointer-events: none; z-index: 1; }
/* Regression (a new player by thumb, 2026-12-28): the tab lay over the picture of the second card put on its step. */
.enc-foot { position: absolute; left: calc(-3 * var(--u)); right: calc(-3 * var(--u)); top: 100%; display: flex; align-items: flex-start; justify-content: center; gap: calc(5 * var(--u)); pointer-events: none; z-index: 2; }
.enc-put { display: flex; flex: none; gap: calc(2 * var(--u)); margin-top: calc(1 * var(--u)); }
.enc-put:only-child { margin-right: auto; }
.enc-put > span { position: relative; width: calc(26 * var(--u)); height: calc(20 * var(--u)); overflow: hidden; border: calc(1.5 * var(--u)) solid var(--ink); border-radius: calc(3 * var(--u)); box-shadow: 0 0 0 calc(1.5 * var(--u)) var(--spot); }
.enc-pay { display: inline-flex; align-items: center; gap: calc(3 * var(--u)); }
.enc-tile:focus-visible { outline: 3px solid var(--paper); outline-offset: 4px; }
/* A larger name (Settings' TEXT; CaseBand.tsx says how large) stands in the row it had, its capitals' head where it was: they have the room there. */
.enc-tile-name { position: relative; top: calc(0.36 * (var(--name, 16) - 16) * var(--u)); font-size: calc(var(--name, 16) * var(--u)); line-height: calc(16 * var(--u)); white-space: nowrap; }
.enc-ways { display: flex; align-items: center; }
.enc-way { display: flex; flex-direction: column; align-items: center; gap: calc(4 * var(--u)); }
.enc-syms { display: flex; align-items: center; gap: calc(2 * var(--u)); }
.enc-slash { width: 2px; height: calc(20 * var(--u)); background: currentColor; transform: skewX(-18deg); margin: 0 calc(3 * var(--u)); opacity: 0.75; }
/* The two-way step's "or" (ui-v2-additions section 2): the band's slanted rule, heavy and in the Defeat's colour, so it
   is never taken for the thin slash between two symbols. */
.enc-way-or { align-self: stretch; width: calc(4 * var(--u)); margin: 0 calc(7 * var(--u)); background: var(--step-mark); transform: skewX(-18deg); }
/* Any symbol on the man himself (laid.ts): its sign and the number still missing, large as his face beside it. */
.enc-laid { flex-direction: row; gap: calc(3 * var(--u)); font-size: calc(34 * var(--u)); line-height: 1; }
.enc-laid [data-preview] { font-size: calc(26 * var(--u)); opacity: 0.8; outline: none; border-bottom: 2px dashed currentColor; }
.enc-ko { position: relative; display: inline-flex; color: var(--step-mark); --cut: var(--step-now); }
.enc-tile[data-tone="wait"] .enc-ko { opacity: 0.8; }
/* Under a step's name it is as high as the symbols with their rings. Regression (somebody new by thumb, 2026-12-25): it pushed the name into the tile's upper edge. */
.enc-tile-name + .enc-ways .enc-ko > svg { width: calc(38 * var(--u)); height: calc(38 * var(--u)); }
/* His own head where the man on the floor has his. */
.enc-ko-face { position: absolute; left: calc(-4 * var(--u)); bottom: calc(5.5 * var(--u)); display: inline-flex; }
.enc-ko-done { position: absolute; right: calc(-4 * var(--u)); bottom: calc(-4 * var(--u)); display: inline-flex; padding: 2px; border-radius: 50%; background: var(--step-done); color: var(--on-step-done); --cut: var(--step-done); }
/* An on-fill tab hangs under its tile (layout/encounter.ts BAND.tab is its room). */
.enc-tab {
  position: relative; top: 2px; flex: none; display: flex; align-items: center; gap: 2px; pointer-events: auto;
  height: calc(27 * var(--u)); padding: 0 calc(4 * var(--u)); background: var(--chip-board); color: var(--on-chip-board);
  border: 1.5px solid var(--chip-board-rim); border-top: none; border-radius: 0 0 calc(5 * var(--u)) calc(5 * var(--u)); --cut: var(--chip-board);
}
.enc-tab-n { font-size: calc(19 * var(--u)); line-height: 1; padding-right: calc(3 * var(--u)); }
.enc-tab-life { background: var(--chip-harm); color: var(--on-chip-harm); border-color: var(--chip-harm-rim); --cut: var(--chip-harm); --glyph: var(--on-chip-harm); font-size: calc(17 * var(--u)); line-height: 1; padding-right: calc(6 * var(--u)); }
.enc-tile-mark { position: absolute; right: calc(-6 * var(--u)); top: calc(-8 * var(--u)); display: inline-flex; padding: calc(1 * var(--u)); background: var(--step-now); color: var(--on-step-now); --cut: var(--step-now); border: calc(1.5 * var(--u)) solid var(--step-ring); border-radius: calc(3 * var(--u)); }
/* The mark stands on the tile's top corner, and the name ends short of it. */
.enc-tile:has(> .enc-tile-mark) .enc-tile-name { padding: 0 calc(8 * var(--u)); }
/* Rule 193 (Her Mark 4c, K4): the kit's piece a step is worked with, in its tile's bottom left corner beside the pips,
   clear of the step's name and its symbol (at the top left it covered the name's first letter at 1024; outside the corner
   the band's edge cut it). */
.enc-tile-piece { position: absolute; left: calc(4 * var(--u)); bottom: calc(3 * var(--u)); display: inline-block; pointer-events: none; filter: drop-shadow(0 1px 1px color-mix(in srgb, var(--ink) 60%, transparent)); }
.enc-tile-piece[data-tile-relic] { left: calc(-10 * var(--u)); bottom: calc(-9 * var(--u)); }
/* A step that would tell him something (story/found.ts), while it has not: the end of a written page sticks up from behind it. */
.enc-tile-asks {
  position: absolute; left: calc(7 * var(--u)); bottom: calc(100% + 2px); width: calc(25 * var(--u)); height: calc(12 * var(--u)); pointer-events: none;
  background: linear-gradient(var(--ink), var(--ink)) 22% 42% / 62% 1.5px no-repeat, linear-gradient(var(--ink), var(--ink)) 18% 82% / 44% 1.5px no-repeat, var(--paper);
  clip-path: polygon(4% 12%, 96% 0, 100% 100%, 0 100%); transform: rotate(-3deg); transform-origin: 0 100%;
}
.tile-extra { display: flex; flex-direction: column; gap: 3px; }
.tile-extra-piece { display: inline-flex; align-items: center; gap: 6px; }
.tile-extra-start { display: block; padding-left: 10px; border-left: 2px solid currentColor; }
/* As far over its tile as the page's edge leaves it (--over: what lies above a tile). */
.enc-tile-coming { align-items: center; gap: calc(2 * var(--u)); padding: 0 calc(3 * var(--u)); top: calc(-1 * min(21 * var(--u), var(--over))); right: calc(-8 * var(--u)); background: var(--chip-case); color: var(--on-chip-case); --glyph: var(--chip-case-glyph); --cut: var(--chip-case); border: calc(1.5 * var(--u)) dashed var(--chip-case-rim); box-shadow: 0 0 0 1.5px var(--chip-ring); border-radius: calc(4 * var(--u)); font-size: calc(16 * var(--u)); line-height: 1; }
/* It is low, and the step's name stands a little lower for it, so that it ends over the letters. */
.enc-tile:has(> .enc-tile-coming) .enc-tile-name { translate: 0 calc(3 * var(--u)); }
/* A phone's file hangs nearer the page's edge, so the tag reaches lower on its step. */
[data-form="phone"] .enc-tile:has(> .enc-tile-coming) .enc-tile-name { translate: 0 calc(6 * var(--u)); }
/* Yellow is for what is done for you: longer, or emptied, is against you. */
.enc-tile-coming[data-against] { background: var(--chip-harm); color: var(--on-chip-harm); --glyph: var(--on-chip-harm); --cut: var(--chip-harm); border-color: var(--chip-harm-rim); }
/* Next turn's, in the grey of a move that is not this turn's; and what stops it, in the slot it is given in on him. */
.enc-tile-coming[data-later] { filter: grayscale(0.9); }
.enc-tile-stop { display: inline-flex; margin: calc(-1 * var(--u)) calc(-2 * var(--u)) calc(-1 * var(--u)) calc(1 * var(--u)); padding: calc(1 * var(--u)); background: var(--panel); color: var(--paper); --cut: var(--panel); --glyph: var(--paper); border: calc(1.5 * var(--u)) dashed var(--paper); border-radius: calc(3 * var(--u)); }
.enc-gap { width: calc(6 * var(--u)); }
.enc-or { align-self: stretch; width: 2px; margin: 0 calc(6 * var(--u)); background: var(--step-join); opacity: 0.6; transform: skewX(-18deg); }
/* The rival's track, drawn red in every case (BUILD-WORDS W7; "the red track" in its tooltips and the log): the runner's
   face, the boxes, and at its end what a full track costs, on the red that costs you. */
.enc-meter {
  align-self: center; display: flex; align-items: center; gap: calc(6 * var(--u)); height: calc(50 * var(--u)); padding: 0 calc(8 * var(--u));
  border-radius: calc(7 * var(--u)); background: var(--chip-harm); color: var(--on-chip-harm); border: 2px solid var(--chip-harm-rim); --cut: var(--chip-harm);
}
.enc-boxes { display: flex; gap: calc(3 * var(--u)); }
/* The optional step's reward after its dashed tile: the reward family's glyph and its number (mock r-rain). */
/* Its cuts in the band's colour, as the joins have theirs. Regression (Her Mark 4a's look, finding 4): with --cut unset
   the cuts were not drawn, so the hot tip's card and clock read as one yellow blob, and the coin lost its sign. */
.enc-reward { align-self: center; display: inline-flex; align-items: center; gap: calc(3 * var(--u)); color: var(--slip-ink); font-size: calc(22 * var(--u)); line-height: 1; margin-left: calc(4 * var(--u)); --cut: var(--step-band); }
.enc-box { box-sizing: border-box; width: calc(13 * var(--u)); height: calc(17 * var(--u)); border: 2px solid currentColor; border-radius: 2px; }
.enc-box[data-box="filled"] { background: currentColor; }
.enc-box[data-box="next"] { border-style: dashed; }
/* The spend slots (ui-v2 D19): a dashed outline with the spend glyph; a staged card is a small card in it. */
button.enc-clip-slot { background: none; color: color-mix(in srgb, var(--slip-ink) 75%, transparent); border: var(--stroke) dashed color-mix(in srgb, var(--slip-ink) 62%, transparent); border-radius: var(--radius); display: grid; place-items: center; min-height: 0; min-width: 0; padding: 0; }
.enc-clip-place { display: grid; place-items: center; box-sizing: border-box; pointer-events: none; color: color-mix(in srgb, var(--slip-ink) 62%, transparent); border: 1.5px dashed color-mix(in srgb, var(--slip-ink) 55%, transparent); border-radius: 3px; }
/* A place past the limit, and a card laid there: the colour of the man who goes first for it. */
.enc-clip-place[data-past="true"], button.enc-clip-slot[data-past="true"] { color: var(--chip-harm); border-color: var(--chip-harm); }
button.enc-clip-card { border: var(--stroke) solid var(--card-frame); background: var(--card); color: var(--on-card); border-radius: var(--radius); overflow: hidden; min-height: 0; min-width: 0; transform: rotate(-2deg); }
button.enc-clip-card[data-past="true"] { border-color: var(--chip-harm); box-shadow: 0 0 0 1.5px var(--chip-harm); }
/* The slot a card lifted by its symbols goes into: a button to press. */
/* The slot the card he has in hand would lie in, as the steps are marked. */
button.enc-clip-slot[data-lit="true"] { background: var(--spot); color: var(--on-spot); border: var(--stroke) dashed var(--slip-ink); --cut: var(--spot) !important; outline: var(--stroke-heavy) solid var(--spot); outline-offset: 2px; }
button.enc-clip-slot[data-strong="true"] { box-shadow: 0 0 0 7px var(--ink), 0 0 0 11px var(--spot), 0 0 0 12.5px var(--ink); }
button.enc-clip-slot[data-hot="true"] { border-style: solid; }
/* Sleep on It: a moon and what the night is worth; struck out where a card on the case costs it. */
.enc-twice { position: relative; display: inline-flex; align-items: center; gap: 2px; font-family: var(--font-display); line-height: 1; white-space: nowrap; }
.enc-twice[data-twice="lost"]::after { content: ""; position: absolute; left: -3px; right: -3px; top: 50%; height: 3px; margin-top: -1.5px; rotate: -20deg; background: var(--chip-hurt-glyph); box-shadow: 0 0 0 1.5px var(--cut); }
.enc-costs-twice { position: absolute; right: -8px; bottom: -9px; z-index: 3; padding: 2px 5px; border-radius: 4px; background: var(--chip-hurt); color: var(--on-chip-hurt); --cut: var(--chip-hurt); box-shadow: 0 0 0 1.5px var(--ink); pointer-events: none; }
.enc-costs-twice[data-costs-twice="step"] { right: -14px; bottom: auto; top: 50%; translate: 0 -50%; padding: 3px; }
/* A card that comes to nothing has slipped in its clip and lost its colour. */
.enc-clip-card { transition: transform calc(160ms * var(--pace)) var(--ease-out), filter calc(160ms * var(--pace)); }
.enc-reduced .enc-clip-card { transition: none; }
button.enc-clip-card[data-waste="true"] { transform: rotate(-11deg) translateY(9%); filter: grayscale(0.9) brightness(0.72); }
.enc-clip-card:hover { outline: var(--stroke) solid var(--spot); }
.enc-line { display: flex; align-items: center; gap: 6px; font-family: var(--font-display); font-size: var(--fs-sm); letter-spacing: var(--track-display); line-height: 1.1; }
/* What a card for one man would leave him, on his bar, while it is over nobody. */
.foe-could { position: absolute; left: 50%; top: 50%; translate: -50% -50%; line-height: 1; white-space: nowrap; display: inline-flex; align-items: center; gap: 3px; color: var(--on-plate); background: var(--plate); --cut: var(--plate); border: 1.5px dashed var(--aim-ring); box-shadow: 0 0 0 1.5px var(--aim-halo); }
/* The sign on somebody no blow can reach yet: over his health's foot, and grown while a card is held out at him. */
.foe-lock { flex: none; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; background: var(--plate); color: var(--on-plate); --cut: var(--plate); border: 2px solid var(--on-plate); box-sizing: border-box; transition: scale 120ms var(--ease-out), background 120ms, color 120ms; }
.foe-lock[data-refuses] { scale: 1.6; background: var(--mark); color: var(--paper); --cut: var(--mark); border-color: var(--paper); z-index: 1; }
.enc-badge { padding: 0 5px; border: var(--stroke-hair) solid currentColor; }
.enc-badge[data-preview="true"] { border-style: dotted; outline: none; }
[data-region=inspect] a { color: inherit; }
/* The lesson's marks (guide.ts): the next card, its target, the bands to spend and END TURN pulse.
   The one animation here is a hint, not a game event; reduced motion holds it still. */
@keyframes enc-guide { 0%, 100% { outline-offset: 2px; } 50% { outline-offset: 8px; } }
.enc-hand-card[data-guide="play"] > .enc-lift > .enc-card,
.enc-hand-card[data-guide="spend"] .enc-band,
[data-guide="target"], [data-guide="end"] > button, button[data-guide="aim"], button[data-suggested="true"] {
  outline: var(--stroke-heavy) solid var(--spot); outline-offset: 2px; animation: enc-guide 1.1s ease-in-out infinite;
}
.enc-reduced .enc-hand-card, .enc-reduced .enc-lift { transition: none; }
.enc-reduced .enc-controls, .enc-reduced .enc-lift > .enc-card { animation: none !important; }
.enc-reduced .enc-clip-slot, .enc-reduced [data-guide], .enc-reduced [data-guide] *, .enc-reduced button[data-suggested="true"] { animation: none !important; }
.enc-receipt { font-size: var(--fs-xs); line-height: 1.3; }
/* Skin B's END TURN pennant (pulp.tsx): the cloth and its label tilt together; pressed, the cloth drops onto its shadow;
   focused from the keyboard, its own outline rings it. owner 2026-12-03: "I like the more stylised End Turn banner". */
button.pennant {
  position: relative; background: none; border: none; border-radius: 0; padding: 0 22px; min-height: 0; overflow: visible;
  display: flex; align-items: center; justify-content: center; color: var(--on-pennant);
}
button.pennant:disabled { background: none; color: var(--on-pennant-off); }
button.pennant[data-danger="true"] { background: none; color: var(--on-pennant-hot); }
button.pennant:hover:not(:disabled), button.pennant:focus-visible { outline: none; box-shadow: none; }
button.pennant .pennant-art { position: absolute; inset: 0; overflow: visible; transform: rotate(-3deg); pointer-events: none; }
button.pennant .pennant-label {
  position: relative; transform: rotate(-3deg); line-height: 1; white-space: nowrap; text-shadow: 3px 3px 0 var(--pennant-shadow);
}
button.pennant:disabled .pennant-label { text-shadow: none; }
/* END TURN while a choice is pending: not pressable, and drawn so: its ready cloth, never the slate "off" one that read
   as the turn over (the owner's first game, 2026-12-06), at half strength, so it does not look pressable (tidy,
   2026-12-06: it stood at full strength). */
[data-waiting="true"] button:disabled { opacity: 0.5; }
[data-waiting="true"] button:not(.pennant):disabled { border-style: solid; }
[data-waiting="true"] button.pennant:disabled { color: var(--on-pennant); }
[data-waiting="true"] button.pennant:disabled .pennant-label { text-shadow: 3px 3px 0 var(--pennant-shadow); }
button.pennant .pennant-label[data-long="true"] {
  white-space: normal; text-wrap: balance; text-align: center; line-height: 0.95;
}
/* A phone's cloth is as wide as END TURN: CLOSE THE CASE on it hung over both its ends (2026-12-24, a first player). */
[data-form="phone"] button.pennant .pennant-label[data-long="mid"] { font-size: 0.8em; letter-spacing: 0; }
[data-form="phone"] button.pennant .pennant-label[data-long="true"] { font-size: 0.68em; margin: 0 -12px; }
/* Its letters are smaller, and so is their shadow: at the desk's 3 px THIS KILLS YOU read double. */
[data-form="phone"] button.pennant:enabled .pennant-label { text-shadow: 2px 2px 0 var(--pennant-shadow); }
[data-form="phone"] button.pennant:enabled .pennant-label[data-long="true"] { text-shadow: 1px 1px 0 var(--pennant-shadow); }
/* Under it, what closing the case still costs him. */
.pennant-costs svg { width: 1em; height: 1em; }
.pennant-costs { display: flex; width: fit-content; align-items: center; gap: 0.15em; margin: 0.12em auto 0; padding: 0.08em 0.35em; font-size: 0.72em; line-height: 1; letter-spacing: 0; text-shadow: none; background: var(--slip); color: var(--mark); }
button.pennant .pennant-label[data-costs] { font-size: 0.8em; }
button.pennant:enabled .pennant-label[data-costs] { text-shadow: 2px 2px 0 var(--pennant-shadow); }
button.pennant[data-danger="true"] .pennant-label[data-costs] { text-shadow: 1px 1px 0 var(--pennant-shadow); }
[data-form="phone"] button.pennant .pennant-label[data-costs][data-long="mid"] { font-size: 0.68em; }
[data-form="phone"] .pennant-costs { font-size: 0.95em; }
button.pennant .pennant-ring { fill: none; stroke: none; stroke-width: 3; stroke-linejoin: round; }
button.pennant:hover:not(:disabled) .pennant-ring { stroke: var(--spot); }
button.pennant:focus-visible .pennant-ring { stroke: var(--paper); stroke-width: 4; }
button.pennant:active:not(:disabled) .pennant-cloth { transform: translate(4px, 4px); }
button.pennant:active:not(:disabled) .pennant-shadow { opacity: 0; }
button.pennant:active:not(:disabled) .pennant-label { transform: rotate(-3deg) translate(4px, 4px); }
.enc-receipt b { font-family: var(--font-display); font-weight: 400; letter-spacing: var(--track-display); }
`;
