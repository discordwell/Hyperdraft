// The card face's own rules (Card.tsx), installed once for every page that draws a card: a hand, a bench, a reward.
// Tokens only (SPEC §9); nothing here animates.

export const CARD_CSS = `
.card { user-select: none; -webkit-user-select: none; }
.card[data-selected="true"] { outline: var(--stroke-heavy) solid var(--focus); outline-offset: 2px; border-radius: var(--radius-card); }
.card-cost {
  display: inline-flex; align-items: center; justify-content: center; flex: none;
  border-radius: 50%; background: var(--ink); color: var(--paper); line-height: 1;
  border: var(--stroke-hair) solid var(--card-frame);
}
.card-cost[data-playable="false"] { background: var(--card); color: var(--on-card); border: var(--stroke-hair) dashed var(--card-frame); }
.card-also {
  position: absolute; display: inline-flex; align-items: center; gap: 3px; height: 24px; padding: 0 6px; border-radius: 12px;
  background: var(--ink); color: var(--paper); border: var(--stroke-hair) solid var(--card-frame); font-size: var(--fs-md); line-height: 1;
  pointer-events: none;
}
.card-window { display: grid; grid-template: minmax(0, 1fr) / minmax(0, 1fr); place-items: center; background: var(--ground); color: var(--paper); border: var(--stroke-hair) solid var(--card-frame); }
/* The game's own mark (CardSlots.over): 5 px in from the corner, less where the picture is hardly taller than it. */
.card-over { position: absolute; inset: 0; display: grid; grid-template: minmax(0, 1fr) auto minmax(0, 5px) / minmax(0, 1fr) auto 5px; pointer-events: none; }
.card-over > * { grid-area: 2 / 2; pointer-events: auto; }
.card-over [data-label-of] { padding: 0 3px; border-radius: 2px; background: var(--card); color: var(--on-card); }
/* A sign stands in the middle of what its picture has, or as far left of it as keeps it clear of the mark. */
.card-window[data-over="sign"] { display: flex; align-items: center; }
.card-window[data-over="sign"]::before { content: ""; flex: 1 1 0; min-width: 0; }
.card-window[data-over="sign"] > svg { flex: none; }
.card-window[data-over="sign"] > .card-over { position: relative; inset: auto; flex: 1 1 0; align-self: stretch; padding-left: 3px; }
.card-kind {
  position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); white-space: nowrap;
  font-size: var(--fs-2xs); line-height: 1.2; padding: 0 6px; background: var(--card); color: var(--on-card);
  border-radius: 3px 3px 0 0;
}
.card-text { text-transform: none; }
.card-band {
  position: absolute; left: 5px; right: 5px; bottom: 5px; display: flex; align-items: center; justify-content: center;
  padding: 0 6px; background: var(--ink); color: var(--paper); border-radius: 0 0 calc(var(--radius-card) - 4px) calc(var(--radius-card) - 4px);
  font-size: var(--fs-xs);
}
.card-new { background: color-mix(in srgb, var(--focus) 55%, transparent); color: inherit; border-radius: 3px; box-shadow: 0 0 0 2px color-mix(in srgb, var(--focus) 55%, transparent); }
.card-was { opacity: 0.62; }
.card-was[data-gone] { text-decoration: line-through; }
.card-to { margin: 0 0.12em; }
[data-change="number"] .card-new { font-size: 1.25em; line-height: 1; }
.card-cost[data-new] { box-shadow: 0 0 0 3px var(--focus); }
/* A rule's word stands as large as the sentence it is in, and bold (asked off the films, 2026-12-23: in small capitals the words that matter were the smallest on a card). A game's own mark for one stands over this. */
.kw { font-weight: 700; border-bottom: 1px dotted color-mix(in srgb, currentColor 60%, transparent); cursor: help; }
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
