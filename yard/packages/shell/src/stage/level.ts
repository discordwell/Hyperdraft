// How much the stage moves (BRIEF 5.16's three levels): off is reduced motion (no move, no idle; poses still cut),
// light the default, lively one step past it. The setting picks it; `?motion=off|light|lively` on the page overrides
// it, so each level is one link.

import type { MotionLevel, MotionSetting } from "../game.ts";

const LEVELS: readonly MotionLevel[] = ["off", "light", "lively"];

/** The page's `?motion=`, or null. */
function fromPage(): MotionLevel | null {
  if (typeof location === "undefined") return null;
  const q = new URLSearchParams(location.search).get("motion");
  return LEVELS.find((l) => l === q) ?? null;
}

/**
 * The level the stage moves at: the page's `?motion=`, else the setting, with "system" following
 * prefers-reduced-motion.
 */
export function motionLevel(setting: MotionSetting, systemReduced: boolean): MotionLevel {
  const page = fromPage();
  if (page !== null) return page;
  if (setting === "reduced" || (setting === "system" && systemReduced)) return "off";
  return setting === "lively" ? "lively" : "light";
}

/** Whether the system asks for reduced motion (the setting's "system" follows it). */
export function systemReduced(): boolean {
  return typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** The level for a setting as the page reads it now. */
export const levelOf = (setting: MotionSetting): MotionLevel => motionLevel(setting, systemReduced());
