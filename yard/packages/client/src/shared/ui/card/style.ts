// The card face's own rules (Card.tsx), installed once for every screen that
// draws a card: the hand, the scry tray, a reward, the Fence. Tokens only
// (SPEC §9); nothing here animates.

export const CARD_CSS = `
.enc-card { user-select: none; -webkit-user-select: none; }
.enc-cost {
  display: inline-flex; align-items: center; justify-content: center; flex: none;
  border-radius: 50%; background: var(--ink); color: var(--paper); line-height: 1;
  border: var(--stroke-hair) solid var(--ink);
}
.enc-cost[data-playable="false"] { background: var(--paper); color: var(--ink); border: var(--stroke-hair) dashed var(--ink); }
.enc-band {
  position: absolute; left: 5px; right: 5px; bottom: 5px; display: flex; align-items: center; justify-content: space-between;
  padding: 0 6px; background: var(--ink); color: var(--paper); border: none;
  min-height: 0; min-width: 0; font-size: var(--fs-xs); cursor: pointer;
}
div.enc-band { cursor: default; }
.enc-band-say { visibility: hidden; font-family: var(--font-display); font-size: var(--fs-sm); letter-spacing: var(--track-display); }
.enc-band:hover .enc-band-say, .enc-band:focus-visible .enc-band-say { visibility: visible; }
.enc-band:hover { outline: var(--stroke) solid var(--spot); outline-offset: 0; }
.enc-paired {
  position: absolute; right: 6px; padding: 0 5px; background: var(--ink); color: var(--paper);
  font-size: var(--fs-2xs); line-height: 15px; height: 15px;
}
.kw { font-variant-caps: all-small-caps; letter-spacing: 0.03em; border-bottom: 1px dotted currentColor; cursor: help; }
.enc-tip {
  position: absolute; left: 50%; bottom: calc(100% + 10px); transform: translateX(-50%);
  width: 280px; padding: 8px 10px; z-index: var(--z-inspect); pointer-events: none; text-align: left;
  border: var(--stroke) solid var(--ink); box-shadow: var(--shadow-hard); text-transform: none;
}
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
