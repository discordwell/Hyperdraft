// Keys on the run screens (SPEC §6.12): a number focuses that lead, reward or
// card of the desk, so Enter presses it; R, S and F take an off-duty day; N
// skips a card reward. Room 9 goes to the statement at Esc.

import type { Snapshot, Store } from "../shared/app/store.ts";
import { keyOf } from "../shared/app/legal.ts";
import { toldDayOff } from "../shared/session/journal.ts";

function focusNth(selector: string, n: number): boolean {
  const el = document.querySelectorAll<HTMLElement>(selector)[n - 1];
  if (el === undefined) return false;
  el.focus();
  return true;
}

/**
 * Keys between cases (office-and-city.md §2): M the map, F the case file, D the deck, L the log, Space the next
 * passage, Esc back a place (a district to the map, the map or the case file to the office; on the close scene, home;
 * in the office, every passage read). Returns whether the key was used.
 */
export function hubKey(e: KeyboardEvent, store: Store, snap: Snapshot): boolean {
  const k = e.key.toLowerCase();
  const h = snap.hub;
  const unread = (snap.told?.office.length ?? 0) > snap.page;
  if (h.at === "close" || h.at === "walk") {
    if (e.key === "Escape" || e.key === " " || e.key === "Enter") {
      store.goHub(e.key === "Escape" || h.at === "walk" || toldDayOff(snap.journal) ? { at: "office" } : { at: "walk" });
      return true;
    }
    return false;
  }
  // A day off's look (the owner, 2026-12-06): Esc puts away its removal dialog or the card picked up first, then goes back, nothing spent.
  if (e.key === "Escape" && snap.ask !== null) {
    if (snap.removal !== null) store.setRemoval(null);
    else if (snap.pickedUp !== null) store.pickUp(null);
    else store.askDayOff(null);
    return true;
  }
  if (e.key === "Escape") {
    // What somebody at the office door has, open on the page (run/hub/AtTheDoor.tsx): he puts it back under his coat.
    if (snap.pickedUp !== null) store.pickUp(null);
    else if (h.at === "district") store.goHub({ at: "map" });
    else if (h.at === "map" || h.at === "file") store.goHub({ at: "office" });
    else if (unread) store.readPassage(true);
    else return false;
    return true;
  }
  if (e.key === " " && h.at === "office" && unread) {
    store.readPassage();
    return true;
  }
  if (k === "m") store.goHub(h.at === "map" ? { at: "office" } : { at: "map" });
  else if (k === "f") store.goHub(h.at === "file" ? { at: "office" } : { at: "file" });
  else if (k === "d") store.openDrawer("deck");
  else if (k === "l") store.openDrawer("log");
  else if (k === "n") store.openDrawer("notebook");
  else return false;
  return true;
}

export function runKey(e: KeyboardEvent, store: Store, snap: Snapshot): boolean {
  const obs = snap.obs;
  const k = e.key;
  const digit = /^[1-9]$/.test(k) ? Number(k) : null;
  switch (snap.screen) {
    case "room9":
      // A key held over from the last turn begins nothing: Esc alone moves on, to the statement.
      if (k !== "Escape") return false;
      store.dismissRoom9();
      return true;
    case "board": {
      // SPEC §6.14: WALK THE BEAT is Enter. Regression (2026-12-03, VERIFY-client defect 14): Enter did nothing.
      const walk = keyOf(obs, "walkBeat");
      if (k === "Enter" && walk !== null && obs?.legal.length === 1) {
        store.press(walk);
        return true;
      }
      // The case today has of its own, unless Enter is a focused control's.
      if (k === "Enter" && snap.dayCase !== null && snap.hub.at === "office" && !(document.activeElement instanceof HTMLButtonElement)) {
        store.toDayCase();
        return true;
      }
      if (digit !== null) return focusNth("[data-pin], [data-station], [data-lead-id] button[data-action-key]", digit);
      if (k === "ArrowLeft" || k === "ArrowRight") {
        const buttons = [...document.querySelectorAll<HTMLElement>("[data-pin], [data-station], [data-lead-id] button[data-action-key]")];
        const at = buttons.indexOf(document.activeElement as HTMLElement);
        const next = buttons[at + (k === "ArrowLeft" ? -1 : 1)];
        next?.focus();
        return next !== undefined;
      }
      return false;
    }
    case "reward":
      if (digit !== null) return focusNth("[data-region=options] button[data-action-key]", digit);
      if (k === "n" || k === "N") {
        const key = keyOf(obs, "skipCard") ?? keyOf(obs, "leaveRelic");
        // Not while the won fight still stands before it (App.tsx): nobody passes on what he has not seen.
        if (key !== null && document.querySelector('[data-region="reward"]') !== null) store.press(key);
        return true;
      }
      return false;
    case "study":
      if (digit !== null && snap.pickedUp === null) return focusNth("[data-region=study] button[data-pick-up], [data-choice=leavePiece] button[data-action-key]", digit);
      return false;
    default:
      return false;
  }
}
