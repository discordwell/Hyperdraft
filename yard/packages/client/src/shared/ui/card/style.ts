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
  font-size: var(--fs-2xs); line-height: 13px; height: 13px; padding: 0 6px;
}
.enc-band {
  position: absolute; left: 5px; right: 5px; bottom: 5px; display: flex; align-items: center; justify-content: space-between;
  padding: 0 6px; background: var(--band); color: var(--on-band); border: none; border-radius: 0 0 calc(var(--radius-card) - 4px) calc(var(--radius-card) - 4px);
  min-height: 0; min-width: 0; font-size: var(--fs-xs); cursor: pointer;
}
div.enc-band { cursor: default; }
.enc-band-say { visibility: hidden; font-family: var(--font-display); font-size: var(--fs-sm); letter-spacing: var(--track-display); }
.enc-band:hover .enc-band-say, .enc-band:focus-visible .enc-band-say { visibility: visible; }
.enc-band:hover { outline: var(--stroke) solid var(--spot); outline-offset: 0; }
.enc-paired {
  position: absolute; right: 6px; padding: 0 5px; background: var(--band); color: var(--on-band);
  font-size: var(--fs-2xs); line-height: 15px; height: 15px;
}
/* Rules 166-170 on a hand card: a stamp across the picture window's foot, tilted as a rubber stamp lands. A Blur's is
   ink over the smeared picture; Reeling's is the hot colour. */
.enc-card-stamp {
  position: absolute; left: 50%; bottom: 9px; transform: translateX(-50%) rotate(-5deg); z-index: 1;
  display: flex; flex-direction: column; align-items: center; gap: 1px; width: 94%; padding: 1px 4px 2px;
  border: var(--stroke-hair) solid var(--paper); box-shadow: var(--shadow-hard);
  line-height: 1.05; text-align: center; letter-spacing: var(--track-display); pointer-events: none;
}
.enc-card-stamp[data-blurred-stamp] { background: var(--ink); color: var(--paper); }
.enc-card-stamp[data-misses-stamp] { background: var(--hot); color: var(--on-hot); border-color: var(--ink); }
.kw { font-variant-caps: all-small-caps; letter-spacing: 0.03em; border-bottom: 1px dotted currentColor; cursor: help; }
.enc-tip {
  position: absolute; left: 50%; bottom: calc(100% + 10px); transform: translateX(-50%);
  width: 280px; padding: 8px 10px; z-index: var(--z-inspect); pointer-events: none; text-align: left;
  border: var(--stroke) solid var(--ink); border-radius: var(--radius); box-shadow: var(--shadow-hard); text-transform: none;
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
