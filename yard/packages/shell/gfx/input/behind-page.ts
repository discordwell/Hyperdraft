// Hand-made pages for the specs of a click behind a click (page.ts `Gesture`'s `via`; the owner, LN539, on a shop's
// card removal: "should only show your deck when you click and should allow you to back out"). `behindPage`: a shop
// whose removal is one control, REMOVE A CARD, that opens the deck as a list of cards, each a removal, with a way back
// marked `data-control="back"` (a `via` of one). `chainPage`: a shop whose removal is two or three presses away,
// SERVICES, (CARDS,) then REMOVE A CARD, each turning into its own way back where it stands, or shown a part at a time in
// a drawer under one BACK. Their hooks are the shell's, as far as the drive and the play specs' proof read them (legal,
// gesture, revision, here, idle, ready, frames, loadSave). `Breaks` and `ChainBreaks` plant one fault each, as a game
// might make it; `toggle`, `hiddenList`, `second: "good"`, `twoOpeners: "good"`, `backAll`, `drawer: "steps"`,
// `drawer: "picks"` and `recreate` draw forms that are no fault. A control the page keeps stays one element across draws, as React keeps it
// (unless `recreate`). Served at an address (`openShop`, `openChain`), so the page loads again as a game's does.

import type { Page } from "@playwright/test";

/** One fault planted in the page, or a form that is none. */
export type Breaks = {
  /** The gesture's `via` names nothing on the page. */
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
    if (key.startsWith("removeCard:")) return { kind: "click", at, via: ['[data-control="remove-card"]'] };
    if (key.startsWith("upgradeCard:")) return { kind: "click", at, via: ['[data-control="upgrade-card"]'] };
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

/** One fault planted in the shop whose removal is more than one press away, or a form that is none. */
export type ChainBreaks = {
  /** How many presses away the deck is: 2 (SERVICES, then REMOVE A CARD) or 3 (SERVICES, CARDS, then REMOVE A CARD). */
  readonly chain?: 2 | 3;
  /** The `n`th control of the way (from 0) opens what it opens with no way back: it stays as it is, and a press on it again does nothing. */
  readonly noBackAt?: number;
  /** The `n`th control of the way stays drawn once open, its way back beside it, and pressed again then it spends gold. */
  readonly actsTwiceAt?: number;
  /** SERVICES is in the page, folded away (a height of 0 in a box that hides what spills): no one can press it. */
  readonly foldedFirst?: boolean;
  /** No fault: the deck's way back closes the whole way at once, back to SERVICES. */
  readonly backAll?: boolean;
  /**
   * SERVICES stays as it is and opens a drawer under it that shows one part of the way at a time under one BACK, kept
   * across the parts as a component keeps its header. Each press of that BACK steps back a part ("steps": no fault), or
   * closes the whole drawer from any part ("shuts": what CARDS or REMOVE A CARD opened has no way back of its own; no
   * fault where REMOVE A CARD is only picked, and stays, marked `data-selected`, beside the deck: "picks").
   */
  readonly drawer?: "steps" | "shuts" | "picks";
  /** No fault: every draw makes its elements anew, so nothing is kept across draws (a page drawn afresh from HTML). */
  readonly recreate?: boolean;
  /** A second of the `n`th control of the way, drawn after the real one while it waits to be pressed, that opens nothing. */
  readonly deadDupAt?: number;
  /** The game's frames hold only the page with nothing open: no frame starts the way part-way. */
  readonly oneFrame?: boolean;
  /**
   * SERVICES stays as it is and opens a sheet: each press pushes a screen over the last, in one place, each screen with
   * its own BACK in the same spot of its head, which takes off that screen alone (no fault). `keep`: the screens under
   * the top stay drawn, covered by it; `hide`: only the top is drawn. With `noBackAt`, the screen that control pushes has
   * no BACK.
   */
  readonly stack?: "keep" | "hide";
  /**
   * No fault: in a sheet (`stack`), each screen's BACK in a spot of its own (every second screen's at the sheet's foot),
   * and (`shutsSheet`) each takes off the whole sheet, as a BACK the press drew may close more than its part.
   */
  readonly apart?: boolean;
  readonly shutsSheet?: boolean;
  /** A control turned into BACK sits this many px lower once the part past it is open too (with `recreate`: a BACK made anew and moved). */
  readonly shiftsBack?: number;
  /**
   * A second of the `n`th control of the way, drawn after the real one while it waits to be pressed, that opens the same
   * next part but leaves it with no way back of its own: the `n`th control stays as it is.
   */
  readonly dupNoBackAt?: number;
};

export const SERVICES = '[data-control="services"]';
export const CARDS = '[data-control="cards"]';

/**
 * The shop whose removal is two or three presses away: SERVICES opens a row holding the next control of the way (CARDS,
 * then REMOVE A CARD), and REMOVE A CARD opens the deck, each card a removal. Each control of the way turns into its
 * own way back where it stands (BACK, `data-control="back"`), a step back; or (`drawer`) SERVICES opens a drawer with
 * one BACK over the part shown, each part's control a row lower than the last's; or (`stack`) a sheet of screens, each
 * over the last with its own BACK in one spot. Frame `shop` opens with nothing open,
 * frame `shop-open` with SERVICES open (so the way starts at the next control).
 */
export function chainPage(breaks: ChainBreaks = {}): string {
  return `<!doctype html><head><meta name="viewport" content="width=device-width, initial-scale=1"><style>
  body { margin: 0; font: 16px sans-serif } button { width: 180px; min-height: 44px; margin: 4px; font: inherit; vertical-align: top }
  [data-region=fence] { position: absolute; inset: 0; overflow-y: auto; padding: 12px } .fold { max-height: 0; overflow: hidden } .gap { height: 52px }
  [data-region=sheet] { position: absolute; left: 210px; top: 12px; width: 200px; height: 300px } .screen { position: absolute; inset: 0; background: #fff; border: 1px solid #444 }
</style></head><body data-page-kind="service">
<div data-region="fence"></div>
<script>
(() => {
  const breaks = ${JSON.stringify(breaks)};
  const WAY = ${JSON.stringify((breaks.chain ?? 2) === 3 ? [["services", "SERVICES"], ["cards", "CARDS"], ["remove-card", "REMOVE A CARD"]] : [["services", "SERVICES"], ["remove-card", "REMOVE A CARD"]])};
  const k = WAY.length;
  const fresh = (open) => ({ revision: 0, deck: [1, 2, 3], removed: null, gold: 100, open, dup: false });
  let state = fresh(0);
  const fence = document.querySelector("[data-region=fence]");
  const act = (key) => {
    state.revision++;
    const [t, u] = key.split(":");
    if (t === "removeCard") { state.removed = Number(u); state.deck = state.deck.filter((x) => x !== state.removed); state.gold -= 50; state.open = 0; }
    draw();
  };
  const button = (words, attrs, onClick) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = words;
    for (const [key, v] of Object.entries(attrs)) b.setAttribute(key, v);
    b.addEventListener("click", onClick);
    return b;
  };
  // The \`i\`th control of the way pressed: with nothing past it open, it opens the next part; with that open, it is its way
  // back (in a drawer, it does nothing: the drawer's BACK is the way back).
  const press = (i) => {
    if (state.open > i) {
      if (breaks.drawer !== undefined || breaks.stack !== undefined) return;
      if (breaks.actsTwiceAt === i) { state.revision++; state.gold -= 10; }
      else if (breaks.noBackAt !== i) state.open = breaks.backAll && i === k - 1 ? 0 : i;
    } else state.open = i + 1;
    draw();
  };
  // The drawer's one BACK: a step back, or the whole drawer shut.
  const drawerBack = () => { state.open = breaks.drawer === "steps" ? state.open - 1 : 0; draw(); };
  // One element for each control of the way, and the drawer's BACK, kept across draws as React keeps it; or made anew.
  const keptWay = WAY.map((_, i) => button("", {}, () => press(i)));
  const keptBack = button("BACK", { "data-control": "back" }, drawerBack);
  // Each screen's BACK in a sheet: it takes off the top screen (or the whole sheet).
  const screenBack = () => button("BACK", { "data-control": "back" }, () => { state.open = breaks.shutsSheet ? 0 : state.open - 1; draw(); });
  const keptScreenBacks = WAY.map(screenBack);
  const way = (i) => (breaks.recreate ? button("", {}, () => press(i)) : keptWay[i]);
  const named = (b, words, name) => { b.textContent = words; b.setAttribute("data-control", name); return b; };
  const deck = () => {
    const d = document.createElement("div");
    d.setAttribute("data-region", "remove");
    d.append(...state.deck.map((uid) => button("Card " + uid, { "data-action-key": "removeCard:" + uid }, () => act("removeCard:" + uid))));
    return d;
  };
  const dead = (i) => button(WAY[i][1], { "data-control": WAY[i][0] }, () => {});
  const dupOpens = (i) => button(WAY[i][1], { "data-control": WAY[i][0] }, () => { if (state.open === i) { state.open = i + 1; state.dup = true; draw(); } });
  const gap = () => Object.assign(document.createElement("div"), { className: "gap" });
  function draw() {
    fence.replaceChildren(button("LEAVE", { "data-action-key": "leave", "data-move-on": "leave" }, () => act("leave")));
    if (state.removed !== null) return;
    if (state.open <= (breaks.dupNoBackAt ?? -1)) state.dup = false;
    if (breaks.stack !== undefined) {
      const row = document.createElement("div");
      row.append(named(way(0), WAY[0][1], WAY[0][0]));
      fence.append(row);
      if (state.open === 0) return;
      // The screens, each over the last in one place, its BACK in its head; the next control a row lower, the deck lower still.
      const sheet = document.createElement("div");
      sheet.setAttribute("data-region", "sheet");
      for (let s = breaks.stack === "keep" ? 1 : state.open; s <= state.open; s++) {
        const screen = document.createElement("div");
        screen.className = "screen";
        screen.style.zIndex = String(s);
        if (breaks.noBackAt !== s - 1) {
          const b = breaks.recreate ? screenBack() : keptScreenBacks[s - 1];
          // Apart: every second screen's BACK at the sheet's foot, its row left as a gap.
          if (breaks.apart && s % 2 === 0) { b.style.cssText = "position: absolute; left: 0; bottom: 0"; screen.append(b, gap()); }
          else screen.append(b);
        } else screen.append(gap());
        if (s < k) screen.append(named(way(s), WAY[s][1], WAY[s][0]));
        else screen.append(gap(), deck());
        sheet.append(screen);
      }
      fence.append(sheet);
      return;
    }
    if (breaks.drawer !== undefined) {
      const row = document.createElement("div");
      row.append(named(way(0), WAY[0][1], WAY[0][0]));
      if (breaks.deadDupAt === 0 && state.open === 0) row.append(dead(0));
      fence.append(row);
      if (state.open === 0) return;
      // The part shown, under the drawer's BACK, a row lower for each part past the first: nothing comes where a press was.
      const drawer = document.createElement("div");
      drawer.setAttribute("data-region", "drawer");
      drawer.append(breaks.recreate ? button("BACK", { "data-control": "back" }, drawerBack) : keptBack);
      const picked = breaks.drawer === "picks" && state.open === k;
      const at = picked ? k - 1 : state.open;
      for (let j = 1; j < at; j++) drawer.append(gap());
      if (at < k) {
        const part = document.createElement("div");
        part.append(named(way(at), WAY[at][1], WAY[at][0]));
        way(at).setAttribute("data-selected", String(picked));
        if (breaks.deadDupAt === state.open) part.append(dead(state.open));
        drawer.append(part);
      }
      if (state.open === k) drawer.append(deck());
      fence.append(drawer);
      return;
    }
    for (let i = 0; i < k && i <= state.open; i++) {
      const [name, words] = WAY[i];
      const open = state.open > i;
      // Opened by the second of it, which leaves what it opened with no way back.
      const byDup = open && breaks.dupNoBackAt === i && state.dup;
      const turns = open && breaks.noBackAt !== i && breaks.actsTwiceAt !== i && !byDup;
      const row = document.createElement("div");
      if (i === 0 && breaks.foldedFirst) row.className = "fold";
      if (turns && breaks.shiftsBack !== undefined && state.open > i + 1) row.style.marginTop = breaks.shiftsBack + "px";
      row.append(named(way(i), turns ? "BACK" : words, turns ? "back" : name));
      if (breaks.deadDupAt === i && !open) row.append(dead(i));
      if (breaks.dupNoBackAt === i && (!open || byDup)) row.append(dupOpens(i));
      // An opener that stays drawn once open: its way back beside it.
      if (open && breaks.actsTwiceAt === i) row.append(button("BACK", { "data-control": "back" }, () => { state.open = i; draw(); }));
      fence.append(row);
    }
    if (state.open === k) fence.append(deck());
  }
  const legal = () => [...(state.removed === null ? state.deck.map((u) => "removeCard:" + u) : []), "leave"];
  const gesture = (key) => {
    if (!legal().includes(key)) return null;
    const at = '[data-action-key="' + key + '"]';
    if (key.startsWith("removeCard:")) return { kind: "click", at, via: WAY.map(([name]) => '[data-control="' + name + '"]') };
    return { kind: "click", at };
  };
  window.__yard = {
    legal: () => legal().map((key) => ({ key, name: key })),
    gesture,
    revision: () => state.revision,
    here: () => JSON.stringify({ deck: state.deck, gold: state.gold }),
    idle: () => true,
    ready: () => Promise.resolve(),
    frames: () => [{ id: "shop", tags: ["page:service"], save: { open: 0 } }, ...(breaks.oneFrame ? [] : [{ id: "shop-open", tags: ["page:service"], save: { open: 1 } }])],
    loadSave: (save) => { state = fresh(save?.open ?? 0); draw(); return Promise.resolve(); },
    place: () => Promise.resolve(),
    settled: () => Promise.resolve(),
  };
  draw();
})();
</script></body>`;
}

/** Opens the hand-made shop whose removal is more than one press away, with `breaks`, in `page`, served at SHOP_URL. */
export async function openChain(page: Page, breaks: ChainBreaks = {}): Promise<void> {
  await page.unrouteAll({ behavior: "ignoreErrors" });
  await page.route(SHOP_URL, (r) => r.fulfill({ contentType: "text/html", body: chainPage(breaks) }));
  await page.goto(SHOP_URL);
}
