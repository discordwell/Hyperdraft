// Keys on the run screens (SPEC §6.12): a number focuses that lead, reward or
// upgrade's button, so Enter presses it; R, S and F take an off-duty day; N
// skips a card reward. Room 9 moves on at any key.

import type { Snapshot, Store } from "../shared/app/store.ts";
import { keyOf } from "../shared/app/legal.ts";

function focusNth(selector: string, n: number): boolean {
  const el = document.querySelectorAll<HTMLElement>(selector)[n - 1];
  if (el === undefined) return false;
  el.focus();
  return true;
}

export function runKey(e: KeyboardEvent, store: Store, snap: Snapshot): boolean {
  const obs = snap.obs;
  const k = e.key;
  const digit = /^[1-9]$/.test(k) ? Number(k) : null;
  switch (snap.screen) {
    case "room9":
      store.dismissRoom9();
      return true;
    case "board": {
      // SPEC §6.14: WALK THE BEAT is Enter. Regression (2026-12-03, VERIFY-client defect 14): Enter did nothing.
      const walk = keyOf(obs, "walkBeat");
      if (k === "Enter" && walk !== null && obs?.legal.length === 1) {
        store.press(walk);
        return true;
      }
      if (digit !== null) return focusNth("[data-lead-id] button[data-action-key]", digit);
      const what = k === "r" || k === "R" ? "rest" : k === "s" || k === "S" ? "study" : k === "f" || k === "F" ? "fence" : null;
      if (what !== null) {
        const key = keyOf(obs, "offDuty", (a) => a.what === what);
        if (key !== null) store.press(key);
        return true;
      }
      if (k === "ArrowLeft" || k === "ArrowRight") {
        const buttons = [...document.querySelectorAll<HTMLElement>("[data-lead-id] button[data-action-key]")];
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
        const key = keyOf(obs, "skipCard");
        if (key !== null) store.press(key);
        return true;
      }
      return false;
    case "study":
      if (digit !== null) return focusNth("[data-region=study] [data-card-uid] button[data-action-key]", digit);
      return false;
    default:
      return false;
  }
}
