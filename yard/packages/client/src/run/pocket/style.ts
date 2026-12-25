// The form inside the pad (run/Settings.tsx): its sheets, its navy binding with the staples and two tacks, and what is
// written on it. On the desk it is drawn in its own pixels, 812 by 900, and set smaller whole; on a phone it is the page.

import { OVER_WINDOW } from "../../shared/layout/screens.ts";
import { asText } from "../../shared/theme/text.ts";

export const PAD_CSS = `
.pad-let { position: absolute; inset: 0; z-index: var(--z-dialog); pointer-events: none; outline: none; }
.pad-let::before { content: ""; position: absolute; inset: ${OVER_WINDOW}; background: color-mix(in srgb, var(--paper-shade) 40%, transparent); }
.pad-let[data-drawer="open"]::before { animation: pad-dim calc(200ms * var(--pace)) linear; }
.pad-let[data-drawer="going"]::before { animation: pad-dim calc(130ms * var(--pace)) linear reverse forwards; }
@keyframes pad-dim { from { opacity: 0; } }
/* It is let down from above, where it hangs, and drawn up again, in the times every drawer takes (shared/theme/css.ts). */
.pad-let[data-drawer="open"] > .pad { animation: pad-in calc(200ms * var(--pace)) var(--ease-out); }
.pad-let[data-drawer="going"] > .pad { animation: pad-out calc(130ms * var(--pace)) var(--ease-in) forwards; pointer-events: none; }
@keyframes pad-in { from { translate: 0 -103%; } }
@keyframes pad-out { to { translate: 0 -103%; } }
.pad {
  --row: 53px; --lab: 243px; --fs: 37px; --box: 47px;
  position: absolute; top: -6px; transform-origin: 100% 0; pointer-events: auto; color: var(--slip-ink); --cut: var(--slip);
  font-family: var(--font-display); font-size: var(--fs); line-height: var(--row); letter-spacing: 0.02em;
}
.pad > i, .pad-top > i { position: absolute; }
.pad-under { left: 10px; top: 20px; width: 798px; height: 888px; background: var(--form-under); box-shadow: 9px 12px 0 color-mix(in srgb, var(--paper-shade) 55%, transparent); }
.pad-under[data-second="true"] { left: 4px; width: 804px; height: 882px; background: var(--form-second); box-shadow: none; }
.pad-paper { inset: 60px 0 4px; background-size: 100% 100%; }
.pad-top { position: absolute; inset: 0 0 auto; height: 96px; box-sizing: border-box; padding: 0 20px; display: flex; align-items: center; background-size: 100% 100%; color: var(--slip); }
.pad-top h2 { flex: 1; margin-left: 22px; font-size: 62px; line-height: 64px; letter-spacing: 0.02em; }
.pad-top > .pad-tack { position: static; flex: none; width: 42px; height: 42px; border-radius: 50%; background-size: 100% 100%; }
.pad-staples { left: 0; right: 0; top: 78px; height: 34px; background-size: 406px 34px; pointer-events: none; }
.pad button { min-width: 0; min-height: 0; padding: 0; background: none; border: 0; color: inherit; font-size: inherit; line-height: inherit; letter-spacing: inherit; }
.pad :is(button, a, .pad-lab):focus-visible { outline: 3px solid var(--form-ink); outline-offset: 2px; box-shadow: none; }
.pad .pad-top button { width: 64px; height: 64px; margin-right: 10px; font-family: var(--font-body); font-size: 44px; line-height: 58px; }
.pad .pad-top button:focus-visible { outline-color: var(--slip); }
.pad-form { position: absolute; inset: 116px 41px 8px 44px; }
.pad-part + .pad-part { margin-top: 14px; padding-top: 12px; border-top: 2px solid color-mix(in srgb, var(--form-ink) 50%, transparent); }
.pad-row { position: relative; display: flex; align-items: center; height: var(--row); }
.pad-lab { flex: none; width: var(--lab); }
.pad-boxes { position: relative; flex: none; width: calc(var(--box) * 10); height: calc(var(--box) * 0.85); }
.pad-boxes > svg { display: block; width: 100%; height: 100%; overflow: visible; fill: none; stroke-linecap: round; }
.pad-boxes rect { stroke: var(--form-ink); stroke-width: 2.2; }
.pad-boxes path { stroke: var(--form-pencil); stroke-opacity: 0.86; stroke-width: 3.4; }
/* The slider over them: its thumb is a box wide, and it begins a box to their left. */
.pad-boxes > input { appearance: none; position: absolute; left: calc(var(--box) * -1); top: calc((var(--box) * 0.85 - var(--row)) / 2); width: calc(var(--box) * 11); height: var(--row); margin: 0; opacity: 0; cursor: pointer; }
.pad-boxes > input::-webkit-slider-thumb { appearance: none; width: var(--box); height: var(--row); }
.pad-boxes > input::-moz-range-thumb { width: var(--box); height: var(--row); border: 0; }
.pad-boxes:has(> input:focus-visible) { outline: 3px solid var(--form-ink); outline-offset: 6px; }
.pad-words { display: flex; margin-left: -14px; white-space: nowrap; color: var(--form-ink); }
.pad-words button { position: relative; height: var(--row); padding: 0 14px; }
.pad-words[data-many="true"] { font-size: 0.9em; margin-left: -11px; }
.pad-words[data-many="true"] button { padding: 0 11px; }
.pad-ring { position: absolute; left: -4px; top: 50%; width: calc(100% + 8px); height: 1.72em; margin-top: -0.9em; overflow: visible; fill: none; stroke: var(--form-stamp); stroke-width: 4.4px; stroke-linecap: round; pointer-events: none; }
.pad .pad-say { margin: 4px 0 0; font-family: var(--font-body); font-size: ${asText(24)}; line-height: 1.29; letter-spacing: 0; color: var(--slip-ink); }
.pad-row.pad-say { gap: 14px; margin: 0; }
.pad-row.pad-say input { width: 28px; height: 28px; margin: 0; accent-color: var(--form-ink); }
.pad-foot { display: flex; justify-content: space-between; margin-top: 14px; padding-top: 6px; border-top: 2px solid color-mix(in srgb, var(--form-ink) 50%, transparent); color: var(--form-ink); }
.pad-foot > :not(.pad-ends), .pad-ends > button { color: inherit; text-decoration: underline; text-decoration-thickness: 2px; text-underline-offset: 6px; }
.pad[data-pad="phone"] { --row: 44px; --lab: 86px; --fs: 20px; --box: clamp(16px, 5.4vw - 19.4px, 27px); inset: 0; }
.pad[data-pad="phone"] :is(.pad-under, .pad-tack) { display: none; }
.pad[data-pad="phone"] .pad-paper { inset: 30px 0 0; }
.pad[data-pad="phone"] .pad-top { height: 46px; padding: 0 6px 0 16px; }
.pad[data-pad="phone"] .pad-top h2 { margin: 0; font-size: 28px; line-height: 40px; }
.pad[data-pad="phone"] .pad-top button { width: 44px; height: 44px; margin: 0; font-size: 26px; line-height: 40px; }
.pad[data-pad="phone"] .pad-staples { top: 37px; height: 17px; background-size: 203px 17px; }
.pad[data-pad="phone"] .pad-form { inset: 54px 16px 0; display: grid; grid-template-columns: auto 1fr; gap: 0 clamp(12px, 9vw - 48px, 28px); align-content: start; overflow-y: auto; }
.pad[data-pad="phone"] .pad-part { margin: 0; }
.pad[data-pad="phone"] .pad-part:first-child { grid-row: 1 / span 2; }
.pad[data-pad="phone"] .pad-part:not(:first-child) { --lab: 108px; }
.pad[data-pad="phone"] .pad-part:nth-child(2) { border: 0; padding: 0; }
/* With the largest words the note is a line longer: the gaps round it close, and the foot stays on the page. */
.pad[data-pad="phone"] .pad-part:nth-child(3) { padding-top: calc(4px - 13px * var(--text-more, 0)); }
/* The narrowest phone, 667 px, has the longest row of words beside the sounds whole. */
.pad[data-pad="phone"] { --by: clamp(6px, 2.3vw - 9.4px, 10px); }
.pad[data-pad="phone"] .pad-words { margin-left: calc(-1 * var(--by)); }
.pad[data-pad="phone"] .pad-words button { min-width: 44px; padding: 0 var(--by); }
.pad[data-pad="phone"] .pad-ring { stroke-width: 2.8px; }
.pad[data-pad="phone"] .pad-boxes path { stroke-width: 3.8; }
.pad[data-pad="phone"] .pad-say { margin-top: calc(4px - 13px * var(--text-more, 0)); font-size: ${asText(14)}; line-height: 1.21; }
.pad[data-pad="phone"] .pad-foot { grid-column: 1 / -1; margin-top: calc(6px - 20px * var(--text-more, 0)); padding-top: 0; }
.pad .pad-asks { display: block; color: var(--mark); text-align: right; }
/* On a phone the question stands left of GIVE UP, in place of the foot's other words: a second press finds the button where it was. */
.pad-ends { position: relative; display: flex; }
/* With GIVE UP among them a desk's seven stand closer: smaller, so that there is air between two. */
.pad:not([data-pad="phone"]) .pad-foot:has(> .pad-ends) { font-size: 0.82em; }
.pad[data-pad="phone"] .pad-ends > .pad-asks { position: absolute; right: 100%; top: 50%; translate: 0 -50%; width: max-content; max-width: min(62vw, 600px); margin: 0; }
.pad[data-pad="phone"] .pad-foot[data-asks] > :not(.pad-ends, [data-control="to-title"]) { visibility: hidden; }
.pad[data-pad="phone"] :is(.pad-foot > :not(.pad-ends), .pad-ends > button) { padding: 0 8px; text-underline-offset: 4px; }
`;
