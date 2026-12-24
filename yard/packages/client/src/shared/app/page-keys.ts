// What a key does on the page, whatever page he is on (SPEC §6.12): the corner's signs, then what lies open, then the page's own.

import { leave } from "../../run/teach/course.ts";
import { enterOnTitle } from "../../run/title-key.ts";
import { signOf, signsOf } from "../ui/Corner.tsx";
import { undoThere } from "../ui/Undo.tsx";
import { wikiTakes } from "../wiki/keys.ts";
import { wiki } from "../wiki/store.ts";
import { undoes } from "./keys.ts";
import { BETWEEN, FIGHT } from "./parts.ts";
import type { Store } from "./store.ts";

const DRAWER_KEYS: Readonly<Record<string, "draw" | "discard" | "deck" | "casebook" | "log">> = { d: "draw", x: "discard", k: "deck", c: "casebook", l: "log" };

export function pageKey(e: KeyboardEvent, store: Store): void {
  // The wiki open over the page has the keys (wiki/Frame.tsx).
  if (wiki.isOpen()) return;
  if (e.repeat || e.altKey || ((e.ctrlKey || e.metaKey) && !undoes(e))) return;
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
  // W, or a question mark: the wiki, whatever page he is on and whatever plays on it.
  const carries = FIGHT.got()?.dragOf(store).get() != null;
  if (!carries && wikiTakes(e)) return;
  // A card in the air is the pointer's: it is let go, or Escape puts it back (encounter/drag.ts), and no key spends the turn or
  // opens anything under it; Space still hurries what plays. Regression (2026-12-24): E ended the turn with a card held over a man.
  if (carries && e.key !== " ") return;
  const s = store.getSnapshot();
  // The corner's signs, whatever page he is on and whatever plays on it.
  const sign = signOf(e.key, s.screen);
  if (sign !== undefined && signsOf(s, false).includes(sign)) {
    if (sign === "map") store.toggleMap();
    else store.openDrawer(sign);
    e.preventDefault();
    return;
  }
  // The run's opening has no signs, and their keys do nothing there. Regression (2026-12-24, somebody who opened the map
  // over every page): M turned each of its pictures on, unread.
  if (s.prologue !== null && signOf(e.key, "board") !== undefined) return;
  if (s.wayOpen && e.key === "Escape") {
    store.openWay(false);
    e.preventDefault();
    return;
  }
  // What lies open over the page goes before anything on it. Z shuts it too: a step taken back under it would go unseen,
  // and the next Z takes it. Regression (somebody who plays him, 2026-12-24): with the deck open Z did nothing.
  if (s.drawer !== null && (e.key === "Escape" || e.key.toLowerCase() === "z")) {
    store.openDrawer(null);
    e.preventDefault();
    return;
  }
  // The run's opening (office-and-city.md §1.2): a key moves to the next beat, Esc goes to the case card.
  if (s.prologue !== null && s.drawer === null) {
    // A beat still on its way is not gone past unseen, but by Esc, which goes past all of them.
    if (e.key === "Escape" || document.querySelector('[data-region="prologue"][data-coming]') === null) store.advancePrologue(e.key === "Escape");
    e.preventDefault();
    return;
  }
  // Z on every page between two cases, while a page is still telling what he takes back and over the pictures that came of it too; a fight has its own (encounter/keys.ts).
  if (e.key.toLowerCase() === "z" && undoThere(s)) {
    store.undo();
    e.preventDefault();
    return;
  }
  // A cutscene (rule 186, the notebook's): any key goes on, Esc ends it. The seam's heal and act card: any key goes on.
  if (s.cutscene !== null && s.drawer === null) {
    store.advanceCutscene(e.key === "Escape");
    e.preventDefault();
    return;
  }
  if (s.seam !== null && s.drawer === null && (s.seam.phase === "heal" || s.seam.phase === "act")) {
    store.advanceSeam();
    e.preventDefault();
    return;
  }
  if (s.screen === "board" && s.drawer === null && !s.busy && BETWEEN.got()?.hubKey(e, store, s) === true) {
    e.preventDefault();
    return;
  }
  if (e.key === "Enter" && s.screen === "title" && s.drawer === null) return enterOnTitle();
  if (e.key === " ") {
    // Under a drawer the fight stands still, so there is nothing to hurry.
    if (s.busy && !store.covered()) {
      store.skip();
      e.preventDefault();
    }
    return;
  }
  if (e.key === "Escape") {
    // A scry's picked card is put down first (ScryPanel.tsx); the choice itself is never skipped.
    const pending = s.obs?.screen.view === "encounter" ? s.obs.screen.pending : null;
    if (pending?.choice === "scryPlace" && FIGHT.got()?.arrangerOf(store).unpick(pending) === true) return;
    // The tutorial is left as it is opened, by one press, where nothing of it is open.
    if (!store.cancel() && s.mode === "guided") leave(store);
    return;
  }
  // §6.10: during a replay the player did not start, keys only skip.
  if (store.interceptsInput()) return;
  if (s.drawer !== null) return;
  const drawer = DRAWER_KEYS[e.key.toLowerCase()];
  if (s.screen === "encounter" && FIGHT.got()?.encounterKey(e, store, s) === true) {
    e.preventDefault();
    return;
  }
  if (drawer !== undefined && s.obs !== null && s.screen !== "title") {
    store.openDrawer(drawer);
    return;
  }
  if (BETWEEN.got()?.runKey(e, store, s) === true) e.preventDefault();
}
