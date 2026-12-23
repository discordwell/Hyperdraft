// What this device has been taught of the game: the first fight's guide's flag (wiki/Tutorial.tsx) and the steps of it the
// lesson has taught (wiki/Coached.tsx).

import type { Namespace } from "../game.ts";
import { storageKey } from "../game.ts";
import type { KeyValueStore } from "../session/save.ts";

/** The guide's flag on this device: absent before its first fight, the step it is at during it, "done" after. */
export const guideKey = (ns: Namespace): string => storageKey(ns, "guide");

export type GuideFlag = "done" | number | null;

export function readGuide(storage: KeyValueStore | null, ns: Namespace): GuideFlag {
  try {
    const v = storage?.getItem(guideKey(ns)) ?? null;
    if (v === null) return null;
    if (v === "done") return "done";
    const n = Number(v);
    return Number.isInteger(n) && n >= 0 ? n : null;
  } catch {
    return null;
  }
}

export function writeGuide(storage: KeyValueStore | null, ns: Namespace, flag: GuideFlag): void {
  try {
    if (flag === null) storage?.removeItem(guideKey(ns));
    else storage?.setItem(guideKey(ns), String(flag));
    if (flag === "done") storage?.removeItem(againKey(ns));
  } catch {
    // A store that refuses (a private window): the guide is this page's alone.
  }
}

/** That the guide was asked for again, on this device until that guide is done. */
const againKey = (ns: Namespace): string => storageKey(ns, "guide-again");

/**
 * Settings' "show the guide again": the next fight of a run shows it from its first step. The steps are told it was
 * asked for (`TutorialSeen.again`): a game's own record of what this device has done leaves a step out only unasked.
 * Regression (the YARD kit, 2026-12-21): asked for on a device that had done every step, the guide showed nothing.
 */
export function guideAgain(storage: KeyValueStore | null, ns: Namespace): void {
  writeGuide(storage, ns, null);
  try {
    storage?.setItem(againKey(ns), "1");
  } catch {
    // A store that refuses keeps no flag either: the guide is this page's alone.
  }
}

/** The steps of the guide the lesson has taught on this device, by id; null while no lesson was opened here. */
export function readTaught(storage: KeyValueStore | null, ns: Namespace): readonly string[] | null {
  try {
    const v = storage?.getItem(storageKey(ns, "lesson")) ?? null;
    return v === null ? null : v.split(" ").filter((id) => id !== "");
  } catch {
    return null;
  }
}

export function writeTaught(storage: KeyValueStore | null, ns: Namespace, ids: readonly string[]): void {
  try {
    storage?.setItem(storageKey(ns, "lesson"), [...new Set(ids)].join(" "));
  } catch {
    // A store that refuses (a private window): the lesson comes again with the next page.
  }
}

/** Whether the guide under way was asked for again (`guideAgain`). */
export function guideAsked(storage: KeyValueStore | null, ns: Namespace): boolean {
  try {
    return (storage?.getItem(againKey(ns)) ?? null) !== null;
  } catch {
    return false;
  }
}
