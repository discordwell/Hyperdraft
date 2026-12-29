// The pages a run ends on (Room9.tsx, Over.tsx, Bench.tsx; EndPage.tsx), in the page's own pixels, 1728 by 934, from its foot
// up. The page is set smaller whole; --small is the least its small words are, so that they stay readable, and --tap how
// high a finger needs a thing. How wide the way on is after a loss stands in shared/layout/end.ts too, for UNDO. The rows of the way on are the title's (title-style.ts), at --k 1.

import { asText } from "../../shared/theme/text.ts";

export const END_CSS = `
.end { position: absolute; left: 0; top: 0; transform-origin: 0 0; font-family: var(--font-display); letter-spacing: 0.02em; color: var(--paper); }
.end button { min-width: 0; letter-spacing: inherit; }
.end-place-whole { position: absolute; inset: 0; }
.end-stand { position: absolute; inset: 0; pointer-events: none; }
.end-stand > [data-stands] { pointer-events: auto; }
.end-says { position: absolute; display: flex; align-items: center; gap: 20px; padding: 22px 28px; border-radius: 14px; background: var(--slip); color: var(--slip-ink); }
.end-says > p { position: relative; margin: 0; font-size: ${asText(33)}; line-height: 1.21; letter-spacing: 0; font-style: italic; }
.end-says[data-long] > p { font-size: ${asText(28)}; line-height: 1.25; }
.end-tail { position: absolute; left: 0; top: 0; overflow: visible; }
.end-tail path { fill: var(--slip); }
/* The rows. */
.end-rows { display: flex; flex-direction: column; gap: 9px; width: 462px; }
.end-rows .front-choice { min-height: max(64px, var(--tap)); }
.end-rows .front-choice[data-first] { flex-direction: column; align-items: flex-start; justify-content: center; gap: 4px; min-height: max(96px, var(--tap)); padding-block: 12px; font-size: 50px; }
/* Wherever a run ends the way on is the yellow of the forms, not the act's colour. */
.end-rows .front-choice[data-first] { background: var(--form-bar); color: var(--form-ink); --cut: var(--form-bar); }
.end-less { display: flex; gap: 9px; }
.end-less .front-choice:not([data-small]) { flex: 1; width: auto; }
.end-rows .front-choice[data-small] { min-height: max(64px, var(--tap)); padding: 0 6px 0 20px; font-size: max(30px, calc(var(--small) * 1.1)); }
.end-on { font-size: var(--small); line-height: 1.05; letter-spacing: 0; text-transform: none; text-wrap: pretty; }
/* After a loss: the leaf against the wall, and what lies on the table. */
.end-leaf { position: absolute; rotate: 0.8deg; color: var(--form-ink); animation: end-laid calc(170ms * var(--pace)) var(--ease-out) calc(160ms * var(--pace)) backwards; }
@keyframes end-laid { from { opacity: 0; translate: 40px -60px; } }
.end-leaf::before { content: ""; position: absolute; inset: 12px -7px -10px 7px; background: color-mix(in srgb, var(--paper-shade) 55%, transparent); }
.end-paper { position: absolute; inset: 0; background-size: 100% 100%; clip-path: polygon(0 1%, 4% 0, 9% 1%, 15% 0.3%, 22% 1.1%, 30% 0, 38% 0.9%, 47% 0.2%, 55% 1.1%, 64% 0.1%, 72% 1%, 80% 0.2%, 89% 1.1%, 95% 0.2%, 100% 1%, 100% 100%, 0 100%); }
.end-place { position: absolute; overflow: hidden; border: 2px solid var(--form-ink); }
.end-day { position: absolute; left: 22px; bottom: 4px; font-size: 74px; line-height: 74px; }
.end-leaf [data-region="run-count"] { position: absolute; left: 110px; bottom: 16px; letter-spacing: 0; }
.end-leaf [data-region="run-count"] .serif { font-size: var(--small) !important; }
.end-stamp { position: absolute; rotate: -5deg; padding: 2px 16px 6px; font-size: 92px; line-height: 88px; text-transform: uppercase; white-space: nowrap; pointer-events: none; color: var(--form-stamp); background: color-mix(in srgb, var(--slip) 94%, transparent); border: 7px solid var(--form-stamp); outline: 3px solid var(--form-stamp); outline-offset: 4px; animation: end-stamps calc(120ms * var(--pace)) var(--ease-in) calc(900ms * var(--pace)) backwards; }
@keyframes end-stamps { from { opacity: 0; scale: 1.7; } }
.end-thing { position: absolute; pointer-events: none; filter: drop-shadow(16px 3px 5px color-mix(in srgb, var(--paper-shade) 70%, transparent)); }
.end-his { position: absolute; left: 520px; bottom: 22px; display: flex; align-items: flex-end; gap: 12px; }
.end-block { flex: none; width: 205px; height: 137px; }
.end-relics { display: flex; flex-wrap: wrap-reverse; align-content: flex-start; width: 250px; gap: 4px; padding-bottom: 2px; }
.end-way { position: absolute; right: 26px; bottom: 26px; display: flex; flex-direction: row-reverse; align-items: flex-end; gap: 20px; }
.end-others { position: relative; display: flex; gap: 8px; }
/* What a finger's first press on one of them says (../ToldFirst.tsx), over the faces; at the bench, over their own paper. */
.end .told-first { --told-bar: max(64px, var(--tap)); background: var(--slip); color: var(--slip-ink); font-size: calc(var(--small) * 1.25); }
.end .told-begins { background: var(--form-bar); color: var(--form-ink); }
.end-others > .told-first { left: 0; bottom: calc(100% + 14px); width: 21em; }
.end-others > [data-lit] { border-color: var(--form-bar) !important; outline: 4px solid var(--form-bar); }
.called-at { position: relative; flex: 1 1 0; min-width: 0; display: flex; }
.called-at > .told-first { left: -14px; right: -14px; bottom: -14px; }
.end-beside { align-self: stretch; display: flex; flex-direction: column; align-items: flex-end; justify-content: space-between; gap: 8px; }
.end .end-other { width: max(68px, var(--tap)); height: max(68px, var(--tap)); min-height: 0; padding: 0; overflow: hidden; border: 2px solid var(--slip); background: var(--ink); }
.end .end-other:is(:hover, :focus-visible) { border-color: var(--spot); }
/* After a win: the title's own left, with the result where the name stands. */
.end-shade { position: absolute; inset: 0 30% 0 0; pointer-events: none; }
.end-won { position: absolute; left: 64px; top: 40px; display: flex; flex-direction: column; gap: 14px; align-items: flex-start; }
.end-won h1 { margin: 0 0 0 -0.025em; font-size: 190px; line-height: 0.86; text-transform: uppercase; white-space: nowrap; }
.end-won [data-region="run-count"] { letter-spacing: 0; }
.end-won .end-says { position: relative; max-width: 560px; }
.end-won > .end-relics { width: 560px; flex-wrap: wrap; }
.end-foot { position: absolute; left: 64px; bottom: 44px; }
.end-unheard { display: flex; align-items: flex-end; justify-content: flex-end; gap: 1px; flex: 1; height: 58px; }
.end-unheard svg { display: block; height: 100%; width: auto; overflow: visible; fill: var(--ink); stroke: var(--paper); stroke-width: 9px; stroke-linejoin: round; }
.end-unheard svg[data-seen="true"] { fill: var(--paper); }
/* HARD lit: they stand beside its name, and what they do is said under both. */
.end-rows .front-choice[data-first]:has(.end-unheard) { flex-direction: row; flex-wrap: wrap; align-items: flex-end; column-gap: 14px; row-gap: 8px; }
[data-first] .end-unheard { justify-content: flex-start; }
[data-first] .end-unheard svg { fill: var(--form-ink); stroke: none; }
[data-first] .end-unheard + .end-on { flex-basis: 100%; }
/* A win on Hard: a paper before each of those who tell it next. */
.end-won .end-his { position: static; flex-direction: column; align-items: flex-start; width: 205px; }
.end-won .end-relics { width: auto; flex-wrap: wrap; }
.end-calls { margin: 0; top: 24px; }
.end-calls .end-kept, .end-calls .end-call { display: block; }
.end-calls .end-kept { font-size: max(${asText(24)}, var(--small)); line-height: 1.33; }
.end-bench { position: absolute; bottom: 44px; display: flex; align-items: stretch; }
.end .called { flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; justify-content: flex-start; gap: 6px; min-height: 190px; padding: 16px 20px 18px; border: 0; border-radius: 0; text-align: left; text-transform: none; white-space: normal; background: var(--slip); color: var(--slip-ink); box-shadow: 7px 9px 0 color-mix(in srgb, var(--paper-shade) 60%, transparent); transition: translate calc(90ms * var(--pace)) var(--ease-out); }
.end .called[data-first="true"] { translate: 0 -16px; }
.end .called:is(:hover, :focus-visible) { background: var(--form-bar); filter: none; }
.called-name { font-size: 42px; line-height: 1; text-transform: uppercase; }
.called-rule { font-family: var(--font-body); font-size: var(--small); line-height: 1.28; letter-spacing: 0; }
.end-had { position: absolute; right: 26px; bottom: 26px; }
.end-cards { display: flex; gap: 3px; margin: 0; padding: 0; width: 100%; justify-content: flex-end; }
.end-cards > li { position: relative; list-style: none; flex: 1 1 0; min-width: 0; height: 84px; overflow: hidden; border: 2px solid var(--slip); background: var(--ink); }
.end-cards .many { top: auto; bottom: 0; }
.end-cards > li:is(:hover, :focus-visible) { border-color: var(--spot); outline: none; }
/* On a phone each picture stays wide enough for a finger: a large deck takes two rows. */
[data-form="phone"] .end-cards { flex-wrap: wrap; }
[data-form="phone"] .end-cards > li { flex-basis: 84px; }
/* A phone: the way on in one row along the foot, the first of it under the thumb. */
[data-form="phone"] .end-way .end-rows { flex-direction: row-reverse; align-items: stretch; width: auto; }
[data-form="phone"] .end-way .end-rows .front-choice[data-first] { width: 560px; }
[data-form="phone"] .end-way .end-less { align-items: stretch; }
[data-form="phone"] .end-way .end-less .front-choice:not([data-small]) { width: 230px; flex: none; }
[data-form="phone"] .end-way .end-less .front-choice[data-small] { width: 110px; padding: 0; text-align: center; justify-content: center; }
[data-form="phone"] .end-calls { padding-block: 10px; }
[data-form="phone"] .end-way .end-other { height: auto; align-self: stretch; }
/* There they lie in the one row too, past UNDO where that stands before the first of it (layout/end.ts undoAtEnd). */
[data-form="phone"] .end-way .end-beside { flex-direction: row-reverse; align-items: stretch; justify-content: flex-start; gap: 20px; }
[data-form="phone"] .end-way .end-beside[data-undo] { margin-right: calc(var(--tap) + 20px); }
`;
