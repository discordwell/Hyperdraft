// A hand-made shop for the specs of an action that stands behind a click (page.ts `Gesture`'s `via`): SERVICES opens a row with
// REMOVE A CARD, and that opens the deck, each card a removal; each of the two turns into its own way back where it stands.
// Its hooks are the shell's as far as the drive reads them (gfx/drive.ts). `Fault` plants one fault, as a game might make it.

import type { Page } from "@playwright/test";

/**
 * `gone`: REMOVE A CARD is not on the page. `noBack`: the deck has no way back. `backActs`: the way back sends an action, 450 ms
 * after it closed the deck. `again`: REMOVE A CARD stays where it is, and a second press on it costs gold. `under`: the deck
 * comes to stand where REMOVE A CARD was pressed.
 */
export type Fault = "gone" | "noBack" | "backActs" | "again" | "under";

export const SERVICES = '[data-control="services"]';
export const OPENER = '[data-control="remove-card"]';
export const removal = (uid: number): string => `[data-action-key="removeCard:${uid}"]`;

const html = (fault: Fault | null): string => `<!doctype html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>
  body { margin: 0; font: 16px sans-serif } button { width: 180px; min-height: 44px; margin: 4px; font: inherit }
  [data-region=fence] { position: absolute; inset: 0; padding: 12px }
</style></head><body data-page-kind="service"><div data-region="fence"></div><script>
(() => {
  const fault = ${JSON.stringify(fault)}, fence = document.querySelector("[data-region=fence]"), fresh = () => ({ revision: 0, deck: [1, 2, 3], removed: false, gold: 100, open: 0 });
  let state = fresh();
  const spend = () => { state.revision++; state.gold -= 10; draw(); };
  const act = (key) => {
    state.revision++;
    if (key !== "leave") Object.assign(state, { removed: true, gold: state.gold - 50, open: 0, deck: state.deck.filter((x) => key !== "removeCard:" + x) });
    draw();
  };
  const button = (words, attr, value, press) => {
    const b = Object.assign(document.createElement("button"), { type: "button", textContent: words });
    b.setAttribute(attr, value);
    b.addEventListener("click", press);
    const row = document.createElement("div");
    row.append(b);
    return row;
  };
  const back = (to) => button("BACK", "data-control", "back", () => { state.open = to; if (fault === "backActs" && to === 1) setTimeout(spend, 450); draw(); });
  const draw = () => {
    fence.replaceChildren(button("LEAVE", "data-action-key", "leave", () => act("leave")));
    if (state.removed) return;
    fence.append(state.open > 0 ? back(0) : button("SERVICES", "data-control", "services", () => { state.open = 1; draw(); }));
    if (state.open === 0) return;
    const opener = button("REMOVE A CARD", "data-control", "remove-card", () => { if (state.open === 2 && fault === "again") spend(); else { state.open = 2; draw(); } });
    const deck = state.deck.map((u) => button("Card " + u, "data-action-key", "removeCard:" + u, () => act("removeCard:" + u)));
    if (state.open === 1) { if (fault !== "gone") fence.append(opener); return; }
    if (fault === "again" || fault === "noBack") fence.append(opener);
    if (fault !== "noBack" && fault !== "under") fence.append(back(1));
    fence.append(...deck);
    if (fault === "under") fence.append(back(1));
  };
  const legal = () => [...(state.removed ? [] : state.deck.map((u) => "removeCard:" + u)), "leave"];
  window.__yard = {
    legal: () => legal().map((key) => ({ key, name: key })),
    gesture: (key) => (legal().includes(key) ? { kind: "click", at: '[data-action-key="' + key + '"]', ...(key === "leave" ? {} : { via: ${JSON.stringify([SERVICES, OPENER])} }) } : null),
    revision: () => state.revision,
    here: () => JSON.stringify({ deck: state.deck, gold: state.gold }),
    idle: () => true,
    ready: () => Promise.resolve(),
    frames: () => [{ id: "shop", tags: ["page:service"], save: {} }],
    loadSave: () => { state = fresh(); draw(); return Promise.resolve(); },
    place: () => Promise.resolve(),
    settled: () => Promise.resolve(),
  };
  draw();
})();
</script></body>`;

/** Opens the shop at an address of its own, so that the page loads again as a game's does. */
export async function openShop(page: Page, fault: Fault | null = null): Promise<void> {
  const url = "http://shop.test/";
  await page.unrouteAll({ behavior: "ignoreErrors" });
  await page.route(url, (r) => r.fulfill({ contentType: "text/html", body: html(fault) }));
  await page.goto(url);
}
