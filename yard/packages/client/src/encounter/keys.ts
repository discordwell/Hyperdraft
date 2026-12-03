// The encounter's keys (SPEC §6.12): number keys select hand cards, P or
// Enter plays or aims, S stages, O toggles TAKE SYMBOLS FIRST, E ends the
// turn, Z undoes. While aiming, a number picks that enemy. During a scry,
// Left and Right move the caret, Enter places, Backspace discards.

import type { Snapshot, Store } from "../shared/app/store.ts";
import { keyOf, legalOf } from "../shared/app/legal.ts";
import { playControl } from "./targeting.ts";

/** Handles a key on the encounter screen; true when it was used. */
export function encounterKey(e: KeyboardEvent, store: Store, snap: Snapshot, scry: { caret: number }): boolean {
  const obs = snap.obs;
  if (obs === null || obs.screen.view !== "encounter") return false;
  const enc = obs.screen;
  const k = e.key;
  if ((k === "z" || k === "Z") && !e.altKey) return store.undo() || true;
  if (enc.pending?.choice === "scryPlace") {
    const gaps = enc.window.length + 1;
    if (k === "ArrowLeft") scry.caret = Math.max(0, scry.caret - 1);
    else if (k === "ArrowRight") scry.caret = Math.min(gaps - 1, scry.caret + 1);
    else if (k === "Enter") {
      const key = keyOf(obs, "scryPlace", (a) => a.at === scry.caret);
      if (key !== null) store.press(key);
    } else if (k === "Backspace") {
      const key = keyOf(obs, "scryPlace", (a) => a.at === "discard");
      if (key !== null) store.press(key);
    } else return false;
    return true;
  }
  const hand = enc.hand.filter((h) => !snap.staging.spend.includes(h.uid));
  const digit = k === "0" ? 10 : /^[1-9]$/.test(k) ? Number(k) : null;
  if (snap.aiming !== null) {
    const targets = legalOf(obs, "play").filter((l) => l.action.card === snap.aiming && l.action.target !== null);
    if (digit !== null && digit <= targets.length) {
      store.press(targets[digit - 1]!.key);
      return true;
    }
    return false;
  }
  if (digit !== null) {
    const card = hand[digit - 1];
    if (card === undefined) return false;
    if (enc.pending !== null) {
      const key = keyOf(obs, "chooseCard", (a) => a.card === card.uid);
      if (key !== null) store.press(key);
      return true;
    }
    store.select(card.uid);
    return true;
  }
  if ((k === "p" || k === "P" || k === "Enter") && snap.selected !== null) {
    const c = playControl(legalOf(obs, "play").filter((l) => l.action.card === snap.selected).map((l) => ({ key: l.key, target: l.action.target })));
    if (c.kind === "play" || c.kind === "playOn") store.press(c.key);
    else if (c.kind === "aim") store.aim(snap.selected);
    return true;
  }
  if (k === "Enter" && enc.pending !== null) {
    const done = keyOf(obs, "doneChoosing");
    if (done !== null) store.press(done);
    return true;
  }
  if ((k === "s" || k === "S") && snap.selected !== null) {
    if (snap.staging.spend.includes(snap.selected)) store.unstage(snap.selected);
    else store.stage(snap.selected);
    return true;
  }
  if (k === "o" || k === "O") {
    store.toggleOptionalFirst();
    return true;
  }
  if (k === "e" || k === "E") {
    const key = store.endTurnKey();
    if (key !== null && enc.pending === null) store.press(key);
    return true;
  }
  return false;
}
