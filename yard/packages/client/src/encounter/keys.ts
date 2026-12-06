// The encounter's keys (SPEC §6.12): number keys select hand cards (1 to 9,
// then 0), Left and Right move the selection along the hand, P or Enter plays
// or aims, S stages or returns, O toggles TAKE SYMBOLS FIRST, E ends the turn,
// Z undoes. While aiming, a number or Left and Right pick the enemy and Enter
// confirms. During a scry (ScryPanel.tsx), a number picks the card drawn at
// that place, Left and Right move the picked card (with none picked, they pick
// the first or the last), Up and Down pick the one before or after, Backspace
// sends it to the discard tray or back, Enter presses DONE. During a hand
// choice, a number chooses that card and Enter presses DONE.

import type { CardUid } from "@yard/core";
import type { Snapshot, Store } from "../shared/app/store.ts";
import { keyOf, legalOf } from "../shared/app/legal.ts";
import { pressEndTurn } from "./endturn.ts";
import { answerKey, arrangerOf, discard, pick, restore, shift } from "./scry.ts";
import { playControl } from "./targeting.ts";

/** Handles a key on the encounter screen; true when it was used. */
export function encounterKey(e: KeyboardEvent, store: Store, snap: Snapshot): boolean {
  const obs = snap.obs;
  if (obs === null || obs.screen.view !== "encounter") return false;
  const enc = obs.screen;
  const k = e.key;
  // Enter on a focused control presses that control (a spend slot, undo, a chip's tile), not the selected card's play.
  if (k === "Enter" && typeof HTMLButtonElement !== "undefined" && e.target instanceof HTMLButtonElement) return false;
  if ((k === "z" || k === "Z") && !e.altKey) return store.undo() || true;
  // Label mode (ui-v2 section 8): each symbol's name under it, on and off.
  if (k === "n" || k === "N") {
    store.setSettings({ labels: !snap.settings.labels });
    return true;
  }
  if (enc.pending?.choice === "scryPlace") {
    const p = enc.pending;
    const arranger = arrangerOf(store);
    const a = arranger.of(p);
    const row = [...a.kept, ...a.out];
    const digit = k === "0" ? 10 : /^[1-9]$/.test(k) ? Number(k) : null;
    if (digit !== null) {
      const uid = row[digit - 1];
      if (uid === undefined) return false;
      arranger.set(pick(a, uid));
    } else if (k === "ArrowLeft" || k === "ArrowRight") {
      const by = k === "ArrowLeft" ? -1 : 1;
      if (a.picked === null) arranger.set(pick(a, (by === 1 ? row[0] : row[row.length - 1]) ?? null));
      else arranger.set(shift(a, a.picked, by));
    } else if (k === "ArrowUp" || k === "ArrowDown") {
      const i = a.picked === null ? -1 : row.indexOf(a.picked);
      const next = row[(i + (k === "ArrowDown" ? 1 : row.length - 1 + (i === -1 ? 1 : 0))) % row.length];
      arranger.set(pick({ ...a, picked: null }, next ?? null));
    } else if (k === "Backspace" || k === "Delete") {
      if (a.picked === null) return false;
      arranger.set(a.out.includes(a.picked) ? { ...restore(a, p, a.picked), picked: a.picked } : discard(a, a.picked));
    } else if (k === "Enter") {
      store.press(answerKey(a));
    } else return false;
    return true;
  }
  // The hand as it is drawn: core order, staged cards keeping their slots, so a number names what it shows.
  const hand = enc.hand;
  const digit = k === "0" ? 10 : /^[1-9]$/.test(k) ? Number(k) : null;
  if (snap.aiming !== null) {
    // Targets as the plates number them, left to right (SPEC §6.2). Left and Right move the aim, Enter plays on it.
    // Regression (2026-12-03, VERIFY-client defect 9): only number keys worked while aiming.
    const order = (snap.view?.encounter?.enemies ?? enc.enemies).map((e) => e.uid);
    const targets = legalOf(obs, "play")
      .filter((l) => l.action.card === snap.aiming && l.action.target !== null)
      .sort((a, b) => order.indexOf(a.action.target!) - order.indexOf(b.action.target!));
    if (digit !== null && digit <= targets.length) {
      store.press(targets[digit - 1]!.key);
      return true;
    }
    if (targets.length === 0) return false;
    const at = Math.max(0, targets.findIndex((l) => l.action.target === snap.aimAt));
    if (k === "ArrowLeft" || k === "ArrowRight") {
      const next = (at + (k === "ArrowRight" ? 1 : -1) + targets.length) % targets.length;
      store.setAimAt(targets[next]!.action.target);
      return true;
    }
    if (k === "Enter" || k === "p" || k === "P") {
      store.press(targets[at]!.key);
      return true;
    }
    return false;
  }
  if (enc.pending !== null) {
    if (digit !== null) {
      const card = hand[digit - 1];
      const key = card === undefined ? null : keyOf(obs, "chooseCard", (a) => a.card === card.uid);
      if (key !== null) store.press(key);
      return true;
    }
    if (k === "Enter") {
      const done = keyOf(obs, "doneChoosing");
      if (done !== null) store.press(done);
      return true;
    }
    return false;
  }
  const staged = new Set<number>(snap.staging.spend);
  if (digit !== null) {
    const card = hand[digit - 1];
    if (card === undefined) return false;
    if (staged.has(card.uid)) store.unstage(card.uid);
    else store.select(card.uid);
    return true;
  }
  if ((k === "ArrowLeft" || k === "ArrowRight") && hand.length > 0) {
    const live = hand.filter((h) => !staged.has(h.uid));
    if (live.length === 0) return false;
    const i = live.findIndex((h) => h.uid === snap.selected);
    const next = i === -1 ? (k === "ArrowRight" ? 0 : live.length - 1) : (i + (k === "ArrowRight" ? 1 : -1) + live.length) % live.length;
    store.select(null);
    store.select(live[next]!.uid as CardUid);
    return true;
  }
  if ((k === "p" || k === "P" || k === "Enter") && snap.selected !== null) {
    const c = playControl(legalOf(obs, "play").filter((l) => l.action.card === snap.selected).map((l) => ({ key: l.key, target: l.action.target })));
    if (c.kind === "play" || c.kind === "playOn") store.press(c.key);
    else if (c.kind === "aim") store.aim(snap.selected);
    else {
      const face = hand.find((h) => h.uid === snap.selected);
      store.setStatus(face?.why == null ? "You cannot play this now." : `Cannot play: ${face.why}.`);
    }
    return true;
  }
  if ((k === "s" || k === "S") && snap.selected !== null) {
    if (staged.has(snap.selected)) store.unstage(snap.selected);
    else store.stage(snap.selected);
    return true;
  }
  if (k === "o" || k === "O") {
    store.toggleOptionalFirst();
    return true;
  }
  if (k === "e" || k === "E") {
    // The button's own path: a killing end of turn arms on the first E and goes on the second; the first
    // encounter's empty end of turn asks first, and a second E is END ANYWAY (SPEC §6.8).
    if (enc.pending === null) pressEndTurn(store, snap);
    return true;
  }
  return false;
}
