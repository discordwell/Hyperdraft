// A hand-made page for the specs of a click behind a click (page.ts `Gesture.behind`; the owner, LN539, on a shop's card
// removal: "should only show your deck when you click and should allow you to back out"): a shop whose removal is one
// control, REMOVE A CARD, that opens the deck as a list of cards, each a removal, with a way back marked
// `data-control="back"`. Its hooks are the shell's, as far as the drive reads them (legal, gesture, revision, here,
// idle). `Breaks` plants one fault each, as a game might make it; `toggle` draws a form that is no fault. A control the
// page keeps stays one element across draws, as React keeps it.

/** One fault planted in the page. */
export type Breaks = {
  /** The gesture's `behind` names nothing on the page. */
  readonly noOpener?: boolean;
  /** The opener opens nothing: the removals never come. */
  readonly bringsNothing?: boolean;
  /** The opener takes an action as it opens the list. */
  readonly openerActs?: boolean;
  /** What opens has no marked way back. */
  readonly noBack?: boolean;
  /** A control marked as a way back stands on the page before anything opens, and what opens has none of its own. */
  readonly oldBack?: boolean;
  /** The way back takes an action as it closes the list. */
  readonly backActs?: boolean;
  /** The way back closes nothing. */
  readonly backStays?: boolean;
  /** No fault: the opener itself turns into the way back (one element, relabelled and marked), as a page may draw it. */
  readonly toggle?: boolean;
};

export const OPENER = '[data-control="remove-card"]';
export const removal = (uid: number): string => `[data-action-key="removeCard:${uid}"]`;

/** The page's HTML, its hooks in its own script. */
export function behindPage(breaks: Breaks = {}): string {
  return `<!doctype html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>
  body { margin: 0; font: 16px sans-serif } button { min-width: 44px; min-height: 44px; margin: 4px; font: inherit }
  [data-region=fence] { position: absolute; inset: 0; overflow-y: auto; padding: 12px }
</style></head><body data-page-kind="service">
<div data-region="fence"></div>
<script>
// In a function of its own: a page set again in the same window keeps the window's global names, and a second script's
// \`const\` of the same name would throw, leaving the first page's hooks on a page they no longer draw.
(() => {
  const breaks = ${JSON.stringify(breaks)};
  const state = { revision: 0, deck: [1, 2, 3], removed: null, gold: 100, open: false };
  const fence = document.querySelector("[data-region=fence]");
  const act = (key) => {
    state.revision++;
    if (key.startsWith("removeCard:")) {
      state.removed = Number(key.slice(11));
      state.deck = state.deck.filter((u) => u !== state.removed);
      state.gold -= 50;
      state.open = false;
    }
    draw();
  };
  const button = (words, attrs, onClick) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = words;
    for (const [k, v] of Object.entries(attrs)) b.setAttribute(k, v);
    b.addEventListener("click", onClick);
    return b;
  };
  const oldBack = breaks.oldBack ? button("BACK TO THE MAP", { "data-control": "back" }, () => {}) : null;
  const toggle = breaks.toggle ? button("", {}, () => { state.open = !state.open; draw(); }) : null;
  function draw() {
    fence.replaceChildren(...(oldBack === null ? [] : [oldBack]));
    fence.append(button("LEAVE", { "data-action-key": "leave", "data-move-on": "leave" }, () => act("leave")));
    if (state.removed !== null) return;
    if (toggle !== null) {
      toggle.textContent = state.open ? "BACK" : "REMOVE A CARD";
      toggle.setAttribute("data-control", state.open ? "back" : "remove-card");
      fence.append(toggle);
      if (!state.open) return;
    } else if (!state.open) {
      if (!breaks.noOpener)
        fence.append(button("REMOVE A CARD", { "data-control": "remove-card" }, () => {
          if (breaks.openerActs) state.revision++;
          if (!breaks.bringsNothing) state.open = true;
          draw();
        }));
      return;
    }
    const list = document.createElement("div");
    list.setAttribute("data-region", "remove");
    if (!breaks.noBack && !breaks.oldBack && toggle === null)
      list.append(button("BACK", { "data-control": "back" }, () => {
        if (breaks.backActs) state.revision++;
        if (!breaks.backStays) state.open = false;
        draw();
      }));
    for (const uid of state.deck) list.append(button("Card " + uid, { "data-action-key": "removeCard:" + uid }, () => act("removeCard:" + uid)));
    fence.append(list);
  }
  const legal = () => [...(state.removed === null ? state.deck.map((u) => "removeCard:" + u) : []), "leave"];
  window.__yard = {
    legal: () => legal().map((key) => ({ key, name: key })),
    gesture: (key) => (!legal().includes(key) ? null : key.startsWith("removeCard:") ? { kind: "click", at: '[data-action-key="' + key + '"]', behind: '[data-control="remove-card"]' } : { kind: "click", at: '[data-action-key="' + key + '"]' }),
    revision: () => state.revision,
    here: () => JSON.stringify({ deck: state.deck, gold: state.gold }),
    idle: () => true,
  };
  draw();
})();
</script></body>`;
}
