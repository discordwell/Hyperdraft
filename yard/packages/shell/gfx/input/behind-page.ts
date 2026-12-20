// A hand-made page for the specs of a click behind a click (page.ts `Gesture.behind`; the owner, LN539, on a shop's card
// removal: "should only show your deck when you click and should allow you to back out"): a shop whose removal is one
// control, REMOVE A CARD, that opens the deck as a list of cards, each a removal, with a way back marked
// `data-control="back"`. Its hooks are the shell's, as far as the drive and the play specs' proof read them (legal,
// gesture, revision, here, idle, ready, frames, loadSave). `Breaks` plants one fault each, as a game might make it;
// `toggle`, `hiddenList`, `second: "good"` and `twoOpeners: "good"` draw forms that are no fault. A control the page
// keeps stays one element across draws, as React keeps it. Served at an address (`openShop`), so the page loads again as
// a game's does.

import type { Page } from "@playwright/test";

/** One fault planted in the page, or a form that is none. */
export type Breaks = {
  /** The gesture's `behind` names nothing on the page. */
  readonly noOpener?: boolean;
  /** The opener opens nothing: the removals never come. */
  readonly bringsNothing?: boolean;
  /** The opener takes an action as it opens the list. */
  readonly openerActs?: boolean;
  /**
   * The opener opens the list, and an action it took lands a moment later: 150 ms (as the shell's `act` lands a frame
   * on), or the ms given (an action sent once a list's opening has played out).
   */
  readonly openerActsLate?: true | number;
  /** What opens has no marked way back. */
  readonly noBack?: boolean;
  /** A control marked as a way back stands on the page before anything opens, and what opens has none of its own. */
  readonly oldBack?: boolean;
  /** The way back takes an action as it closes the list. */
  readonly backActs?: boolean;
  /** The way back closes the list, and an action it took lands a moment later: 150 ms, or the ms given. */
  readonly backActsLate?: true | number;
  /** The way back closes nothing. */
  readonly backStays?: boolean;
  /** The opener stays drawn while the list is open, and pressed again then it spends gold. */
  readonly openerStays?: boolean;
  /** Opening draws the deck where the opener stood: a second press there takes a card out. */
  readonly shifts?: boolean;
  /**
   * Opening draws the deck where the opener stood for 250 ms, then moves it on and draws the way back there: a double
   * click, or two quick taps, takes a card out, though a press once the page is still meets the way back.
   */
  readonly passesUnder?: boolean;
  /** The opener is in the page, and hidden (display none), or drawn clear (opacity 0, no pointer events): no one can press it. */
  readonly openerHidden?: "display" | "faded";
  /** A second REMOVE A CARD drawn, before or after the real one, that opens nothing. */
  readonly deadOpener?: "before" | "after";
  /** A second opener, UPGRADE A CARD, that opens the deck as upgrades: with a way back ("good"), with none, or with one that spends gold. */
  readonly second?: "good" | "noBack" | "backActs";
  /**
   * Two REMOVE A CARD drawn side by side, each opening the deck: the way back drawn where the first stood, and where the
   * second stood nothing ("good") or the deck's first card ("shifts": a double click on the second takes it out).
   */
  readonly twoOpeners?: "good" | "shifts";
  /** No fault: the opener itself turns into the way back (one element, relabelled and marked), as a page may draw it. */
  readonly toggle?: boolean;
  /**
   * No fault: the list is in the page, hidden, until the opener shows it, its way back the same element hidden and shown:
   * by display none, by opacity 0 with no pointer events (a list that fades in), by a height of 0 in a box that hides
   * what spills (one that folds open), or moved far off the page's side (a drawer that slides in).
   */
  readonly hiddenList?: "display" | "faded" | "folded" | "aside";
};

/** How each hidden list hides while shut. */
const HIDES: Record<NonNullable<Breaks["hiddenList"]>, string> = {
  display: "display: none",
  faded: "opacity: 0; pointer-events: none",
  folded: "max-height: 0; overflow: hidden",
  aside: "transform: translateX(-5000px)",
};
/** How a hidden opener hides. */
const OPENER_HIDES: Record<NonNullable<Breaks["openerHidden"]>, string> = { display: "display: none", faded: "opacity: 0; pointer-events: none" };

export const OPENER = '[data-control="remove-card"]';
export const UPGRADER = '[data-control="upgrade-card"]';
export const removal = (uid: number): string => `[data-action-key="removeCard:${uid}"]`;
export const upgrade = (uid: number): string => `[data-action-key="upgradeCard:${uid}"]`;

/** The page's HTML, its hooks in its own script. */
export function behindPage(breaks: Breaks = {}): string {
  return `<!doctype html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>
  body { margin: 0; font: 16px sans-serif } button { min-width: 44px; min-height: 44px; margin: 4px; font: inherit }
  [data-region=fence] { position: absolute; inset: 0; overflow-y: auto; padding: 12px }${breaks.shifts || breaks.passesUnder || breaks.twoOpeners !== undefined ? "\n  button, .gap { width: 180px; vertical-align: top } /* one width: the deck's cards lie where the openers were */\n  .gap { display: inline-block; height: 44px; margin: 4px }" : ""}
</style></head><body data-page-kind="service">
<div data-region="fence"></div>
<script>
// In a function of its own: a page set again in the same window keeps the window's global names, and a second script's
// \`const\` of the same name would throw, leaving the first page's hooks on a page they no longer draw.
(() => {
  const breaks = ${JSON.stringify(breaks)};
  const HIDES = ${JSON.stringify(HIDES)};
  const OPENER_HIDES = ${JSON.stringify(OPENER_HIDES)};
  const fresh = () => ({ revision: 0, deck: [1, 2, 3], removed: null, upgraded: null, gold: 100, open: null });
  let state = fresh();
  const fence = document.querySelector("[data-region=fence]");
  const later = (f, ms) => setTimeout(() => { f(); draw(); }, ms === true ? 150 : ms);
  const spend = () => { state.revision++; state.gold -= 10; };
  const act = (key) => {
    state.revision++;
    const [t, u] = key.split(":");
    if (t === "removeCard") { state.removed = Number(u); state.deck = state.deck.filter((x) => x !== state.removed); state.gold -= 50; state.open = null; }
    if (t === "upgradeCard") { state.upgraded = Number(u); state.gold -= 50; state.open = null; }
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
  const toggle = breaks.toggle ? button("", {}, () => { state.open = state.open === null ? "remove" : null; draw(); }) : null;
  const closeList = () => {
    if (breaks.backActs && state.open === "remove") state.revision++;
    if (breaks.backActsLate && state.open === "remove") later(spend, breaks.backActsLate);
    if (breaks.second === "backActs" && state.open === "upgrade") spend();
    if (!breaks.backStays) state.open = null;
    draw();
  };
  const hiddenBack = breaks.hiddenList ? button("BACK", { "data-control": "back" }, closeList) : null;
  // While it opens, the deck where the opener stood (passesUnder).
  let passing = false;
  const opener = () =>
    button("REMOVE A CARD", { "data-control": "remove-card", ...(breaks.openerHidden ? { style: OPENER_HIDES[breaks.openerHidden] } : {}) }, () => {
      if (state.open !== null) { if (breaks.openerStays) spend(); draw(); return; }
      if (breaks.openerActs) state.revision++;
      if (breaks.openerActsLate) later(spend, breaks.openerActsLate);
      if (!breaks.bringsNothing) state.open = "remove";
      if (breaks.passesUnder) { passing = true; later(() => { passing = false; }, 250); }
      draw();
    });
  const dead = () => button("REMOVE A CARD", { "data-control": "remove-card" }, () => {});
  const cards = (kind) => state.deck.map((uid) => button((kind === "remove" ? "Card " : "Better ") + uid, { "data-action-key": (kind === "remove" ? "removeCard:" : "upgradeCard:") + uid }, () => act((kind === "remove" ? "removeCard:" : "upgradeCard:") + uid)));
  let kept = null;
  function draw() {
    fence.replaceChildren(...(oldBack === null ? [] : [oldBack]));
    fence.append(button("LEAVE", { "data-action-key": "leave", "data-move-on": "leave" }, () => act("leave")));
    if (state.removed === null) {
      if (toggle !== null) {
        toggle.textContent = state.open === null ? "REMOVE A CARD" : "BACK";
        toggle.setAttribute("data-control", state.open === null ? "remove-card" : "back");
        fence.append(toggle);
      } else if (state.open === null || breaks.openerStays) {
        if (breaks.deadOpener === "before") fence.append(dead());
        if (!breaks.noOpener) fence.append(opener());
        if (breaks.deadOpener === "after") fence.append(dead());
        if (breaks.twoOpeners !== undefined) fence.append(opener());
      }
    }
    if (breaks.second !== undefined && state.upgraded === null && state.open === null) fence.append(button("UPGRADE A CARD", { "data-control": "upgrade-card" }, () => { state.open = "upgrade"; draw(); }));
    if (breaks.hiddenList !== undefined && state.removed === null) {
      // One list, kept across draws as React keeps it, hidden while shut.
      kept ??= document.createElement("div");
      kept.setAttribute("data-region", "remove");
      kept.setAttribute("style", state.open === "remove" ? "" : HIDES[breaks.hiddenList]);
      kept.replaceChildren(hiddenBack, ...cards("remove"));
      fence.append(kept);
      return;
    }
    if (state.open === null) return;
    if ((breaks.shifts || passing) && state.open === "remove") {
      // The deck where the opener stood, its way back after it.
      fence.append(...cards("remove"), button("BACK", { "data-control": "back" }, closeList));
      return;
    }
    if ((breaks.twoOpeners !== undefined || breaks.passesUnder) && state.open === "remove") {
      // The way back where the first opener stood; where the second stood, a gap or the deck's first card.
      fence.append(button("BACK", { "data-control": "back" }, closeList));
      if (breaks.twoOpeners === "good") fence.append(Object.assign(document.createElement("span"), { className: "gap" }));
      fence.append(...cards("remove"));
      return;
    }
    const list = document.createElement("div");
    list.setAttribute("data-region", state.open);
    const marked = state.open === "remove" ? !breaks.noBack && !breaks.oldBack && toggle === null : breaks.second !== "noBack";
    if (marked) list.append(button("BACK", { "data-control": "back" }, closeList));
    list.append(...cards(state.open));
    fence.append(list);
  }
  const legal = () => [...(state.removed === null ? state.deck.map((u) => "removeCard:" + u) : []), ...(breaks.second !== undefined && state.upgraded === null ? state.deck.map((u) => "upgradeCard:" + u) : []), "leave"];
  const gesture = (key) => {
    if (!legal().includes(key)) return null;
    const at = '[data-action-key="' + key + '"]';
    if (key.startsWith("removeCard:")) return { kind: "click", at, behind: '[data-control="remove-card"]' };
    if (key.startsWith("upgradeCard:")) return { kind: "click", at, behind: '[data-control="upgrade-card"]' };
    return { kind: "click", at };
  };
  window.__yard = {
    legal: () => legal().map((key) => ({ key, name: key })),
    gesture,
    revision: () => state.revision,
    here: () => JSON.stringify({ deck: state.deck, gold: state.gold, upgraded: state.upgraded }),
    idle: () => true,
    ready: () => Promise.resolve(),
    frames: () => [{ id: "shop", tags: ["page:service"], save: { shop: 1 } }],
    loadSave: () => { state = fresh(); draw(); return Promise.resolve(); },
    place: () => Promise.resolve(),
    settled: () => Promise.resolve(),
  };
  draw();
})();
</script></body>`;
}

/** Where the hand-made shop is served: an address, so the page loads again from it as a game's page does. */
export const SHOP_URL = "http://shop.test/";

/** Opens the hand-made shop with `breaks` in `page`, served at SHOP_URL. */
export async function openShop(page: Page, breaks: Breaks = {}): Promise<void> {
  await page.unrouteAll({ behavior: "ignoreErrors" });
  await page.route(SHOP_URL, (r) => r.fulfill({ contentType: "text/html", body: behindPage(breaks) }));
  await page.goto(SHOP_URL);
}
