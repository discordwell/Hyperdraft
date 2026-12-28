// The encounter's keys (SPEC §6.12): number keys select hand cards (1 to 9,
// then 0), Left and Right move the selection along the hand, P or Enter plays
// or aims, S stages or returns, O marks one step after another to go first, and
// with a card raised points it at one after another that takes it, where S puts
// it, E ends the turn, Z undoes. While aiming, a number or Left and Right pick the enemy and Enter
// confirms. During a scry (ScryPanel.tsx), a number picks the card drawn at
// that place (past the 10th, two digits typed together: 1 then 2 is the 12th),
// Left and Right move the picked card (with none picked, they pick the first or
// the last), Up and Down pick the one before or after (the tray's cards after
// the row's), Backspace sends it to the discard tray or back (with none picked,
// it brings back the card put there last), Enter presses DONE. During a hand
// choice, a number chooses that card and Enter presses DONE.

import type { CardUid, StepKey } from "@yard/core";
import type { Snapshot, Store } from "../shared/app/store.ts";
import { keyOf, legalOf } from "../shared/app/legal.ts";
import { dragOf } from "./drag.ts";
import { pressEndTurn } from "./endturn.ts";
import { currentModel } from "./model.ts";
import { nowKey, placesOf } from "./places.ts";
import { answerKey, arrangerOf, discard, pick, restore, shift, typedNumber } from "./scry.ts";
import { playControl } from "./targeting.ts";
import { cannotPlay } from "./why.ts";

/** Points a raised card at the next step that takes it, and after the last at none. */
function pointOn(store: Store, uid: CardUid): void {
  const m = currentModel(store);
  if (m === null) return;
  const steps = [...placesOf(store, m, uid).values()].flatMap((x) => (x.goes.step === undefined && x.goes.deed === undefined ? [] : [x.goes]));
  const over = dragOf(store).getOver();
  const at = steps.findIndex((x) => (x.step ?? x.deed) === (over?.step ?? over?.deed));
  const next = steps[at + 1];
  dragOf(store).points(next === undefined ? null : { uid, ...next });
}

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
    if (/^[0-9]$/.test(k)) {
      // A number names a card as its badge numbers it: the kept row only, the tray's cards carry none (scry look,
      // defect 4, 2026-12-06: a number past the row picked a tray card that showed no number).
      // Typing is the player's time, not the stage's clock (which a held or instant stage stops).
      const now = performance.now();
      const typed = typedNumber(arranger.typed, k, now, a.kept.length);
      arranger.typed = typed?.two === true ? null : { key: k, at: now };
      if (typed === null) return false;
      const uid = a.kept[typed.n - 1]!;
      arranger.set(typed.two ? { ...a, picked: uid } : pick(a, uid));
      return true;
    }
    // Any other key ends a number being typed.
    arranger.typed = null;
    if (k === "ArrowLeft" || k === "ArrowRight") {
      const by = k === "ArrowLeft" ? -1 : 1;
      if (a.picked === null) arranger.set(pick(a, (by === 1 ? row[0] : row[row.length - 1]) ?? null));
      else arranger.set(shift(a, a.picked, by));
    } else if (k === "ArrowUp" || k === "ArrowDown") {
      const i = a.picked === null ? -1 : row.indexOf(a.picked);
      const next = row[(i + (k === "ArrowDown" ? 1 : row.length - 1 + (i === -1 ? 1 : 0))) % row.length];
      arranger.set(pick({ ...a, picked: null }, next ?? null));
    } else if (k === "Backspace" || k === "Delete") {
      const last = a.out.at(-1);
      if (a.picked === null) {
        if (last === undefined) return false;
        arranger.set(restore(a, p, last));
      } else arranger.set(a.out.includes(a.picked) ? { ...restore(a, p, a.picked), picked: a.picked } : discard(a, a.picked));
    } else if (k === "Enter") {
      store.press(answerKey(a));
    } else return false;
    return true;
  }
  // The hand as it is drawn: core order, staged cards keeping their slots, so a number names what it shows.
  const hand = enc.hand;
  const digit = k === "0" ? 10 : /^[1-9]$/.test(k) ? Number(k) : null;
  if (snap.aiming !== null) {
    // Given to one of the men it stops (a phone's press): the man himself is pressed.
    if (snap.aimStops) return false;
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
    // A card that may go on the case at once is raised by its number and put there by S; a step gives a symbol by its place from the left.
    if (enc.pending.cards !== undefined) {
      const asked = enc.pending.cards.map((c) => c.card);
      if (digit !== null) {
        const uid = hand[digit - 1]?.uid;
        if (uid !== undefined && asked.includes(uid)) store.select(uid);
        return true;
      }
      if (k === "s" || k === "S") {
        store.press(nowKey(snap.selected ?? asked[0]!, null));
        return true;
      }
    }
    if (enc.pending.tears !== undefined && digit !== null) {
      const from = enc.pending.tears.from[digit - 1];
      if (from !== undefined) store.press(`chooseStep:${from.step}`);
      return true;
    }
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
      store.refuse(cannotPlay(hand.find((h) => h.uid === snap.selected) ?? null));
    }
    return true;
  }
  if ((k === "s" || k === "S") && snap.selected !== null) {
    if (staged.has(snap.selected)) store.unstage(snap.selected);
    else store.stage(snap.selected, (dragOf(store).getOver()?.step as StepKey | undefined) ?? null);
    return true;
  }
  if (k === "o" || k === "O") {
    if (snap.selected !== null) pointOn(store, snap.selected);
    else store.markNext();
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
