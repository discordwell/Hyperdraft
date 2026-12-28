// The card face's own rules (Card.tsx), installed once for every screen that
// draws a card: the hand, the scry tray, a reward, the Fence. Tokens only
// (SPEC §9); nothing here animates.

export const CARD_CSS = `
.enc-card { user-select: none; -webkit-user-select: none; }
.enc-cost {
  display: inline-flex; align-items: center; justify-content: center; flex: none;
  border-radius: 50%; background: var(--cost); color: var(--on-cost); line-height: 1;
  border: var(--stroke-hair) solid var(--cost-ring);
}
[data-skin="B"] .enc-cost { border-width: 2px; box-shadow: 0 0 0 1.5px var(--card); }
.enc-cost[data-playable="false"] { background: var(--card); color: var(--on-card); border: var(--stroke-hair) dashed var(--cost-ring); }
.enc-type-tag {
  position: absolute; left: 50%; bottom: -7px; transform: translateX(-50%); white-space: nowrap;
  font-size: var(--fs-2xs); line-height: 1.18em; height: 1.18em; padding: 0 6px;
}
.enc-band {
  position: absolute; left: 5px; right: 5px; bottom: 5px; display: flex; align-items: center; justify-content: space-between;
  padding: 0 6px; background: var(--band); color: var(--on-band); border: none; border-radius: 0 0 calc(var(--radius-card) - 4px) calc(var(--radius-card) - 4px);
  min-height: 0; min-width: 0; font-size: var(--fs-xs);
}
/* On a card too narrow for its name to lie level (Card.tsx TURNED), they stand one under another. */
.enc-band[data-turned] { padding: 0; justify-content: center; }
.enc-band[data-turned] > span { flex-wrap: wrap; justify-content: center; }
.enc-foot { flex: 1 1 0; min-width: 0; margin-left: 8px; display: flex; justify-content: flex-end; }
/* A symbol the open step takes (encounter/serves.ts). */
.sym-lit { display: inline-grid; place-items: center; padding: 2px 3px; background: var(--sym-lit); color: var(--sym-lit-ink); --cut: var(--sym-lit); border-radius: 3px; }
.enc-band[data-tight] .sym-lit { padding-inline: 1px; }
.enc-paired {
  position: absolute; right: 6px; padding: 1px 4px; display: inline-flex; background: var(--band); color: var(--on-band);
  border-radius: 3px 3px 0 0;
}
/* Rules 166-170 and 81 on a hand card (ui-v2 D18): a round stamp of the glyph on the picture's top right, tilted as a
   rubber stamp lands: the miss in the harm red, Iron Liver's paid miss and the refused glass dashed. */
.enc-card-stamp {
  position: absolute; right: -6px; top: -6px; transform: rotate(-8deg); z-index: 1;
  display: grid; place-items: center; border-radius: 50%; border: 2px solid var(--paper); box-shadow: var(--shadow-hard);
}
/* Study (screen R4): what an upgrade changes, on the card itself: the old words and cost struck in the hot red, the new
   marked in the spot. */
.up-old { color: var(--mark); text-decoration: line-through; text-decoration-thickness: 2px; opacity: 0.85; }
/* On a name bar the struck cost is the bar's own ink, struck in the red: red on the slate bar read at 1.6 to 1, so the one
   change on Case File+ could not be seen (screen look 5, defect 9, 2026-12-05). */
.enc-bar .up-old { color: inherit; opacity: 1; text-decoration-color: var(--mark); }
.up-cost {
  flex: none; display: inline-grid; place-items: center; border-radius: 50%; border: 2px dashed currentColor; text-decoration: none;
  background: linear-gradient(to top right, transparent calc(50% - 2px), var(--mark) calc(50% - 2px), var(--mark) calc(50% + 2px), transparent calc(50% + 2px));
}
.up-new { background: var(--spot); color: var(--on-spot); padding: 0 2px; border-radius: 2px; }
/* New words over several lines: a line's ground is painted after the words of the line above, so it begins under their tails (2026-12-27: it cut the y's and p's). */
.up-new[data-up="new"] { background: linear-gradient(var(--spot) 0 0) 0 100% / 100% calc(100% - 0.2em) no-repeat; }
.kw { font-weight: 700; border-bottom: 1px dotted color-mix(in srgb, currentColor 60%, transparent); cursor: help; }
/* A press on a word in something that acts is that thing's, and a finger has no pointing: there it is bold and wears no
   line, which says "press me" (a hold tells it). Regression (a player by thumb, 2026-12-28): "window", pressed on a relic offered, took the relic. */
[data-form="phone"] :is(button, [role="button"], [data-tip-acts="true"]) .kw { border-bottom-color: transparent; }
.kw-link { display: inline; padding: 0; margin: 0; border: none; border-bottom: 1px dotted currentColor; border-radius: 0; background: none; color: inherit; font: inherit; text-transform: inherit; min-height: 0; min-width: 0; cursor: pointer; }
.kw-link:hover { border-bottom-style: solid; }
/* A word inside a held explanation (Words.tsx TipTerm): a way on in, underlined by its own decoration, since under a finger
   its padding reaches a tap's height and a border would stand at the padding's foot, through the next line. */
.kw-in { cursor: pointer; border-bottom-color: transparent; text-decoration: underline dotted 1px; text-underline-offset: 3px; }
.kw-in:hover, .kw-in[data-in-open] { text-decoration-style: solid; }
.kw-in[data-in-open] { text-decoration-thickness: 2px; }
:root[data-input="touch"] .kw-in, [data-form="phone"] .kw-in { padding: 14px 3px; margin: 0 -3px; }
.kw-name { font-size: var(--fs-md); }
.kw.kw-chip, :root[data-input="touch"] .kw.kw-chip, [data-form="phone"] .kw.kw-chip {
  display: inline-flex; align-items: center; justify-content: center; min-height: 28px; margin: 0; padding: 0 10px;
  border: var(--stroke-hair) solid var(--ink); border-radius: var(--radius); font-size: var(--fs-sm); text-decoration: none;
}
/* A finger's plate is no taller, but takes a tap's height, up to the button under it. */
.kw.kw-chip.kw-tap { position: relative; min-width: 44px; }
.kw.kw-chip.kw-tap::after { content: ""; position: absolute; inset: -8px 0; }
`;

let installed = false;

/** Adds the stylesheet to the page once. A no-op in Node, where tests render to markup. */
export function installCardCss(doc: Document | undefined = globalThis.document): void {
  if (installed || doc === undefined) return;
  installed = true;
  const el = doc.createElement("style");
  el.id = "yard-card";
  el.textContent = CARD_CSS;
  doc.head.appendChild(el);
}
