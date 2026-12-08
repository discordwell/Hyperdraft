// How much the fight stage moves (notes/motion-design.md 4.4): off is reduced motion as it always was (paintings cut,
// ink, the lamp; no move, no idle), light the default, lively one step past it (the owner, 2026-12-07, BRIEF 5.16; BRIEF
// 5.11: build the step asked for and one beyond, and let him play both). The setting (save.ts `motion`) picks it;
// `?motion=off|light|lively` on the page overrides it, like `?skin=`, so each level is one link.

import type { Settings } from "../shared/session/save.ts";
import type { MotionLevel } from "./rig.ts";

const LEVELS: readonly MotionLevel[] = ["off", "light", "lively"];

/** The page's `?motion=`, or null. */
function fromPage(): MotionLevel | null {
  if (typeof location === "undefined") return null;
  const q = new URLSearchParams(location.search).get("motion");
  return LEVELS.find((l) => l === q) ?? null;
}

/** The level the stage moves at: the page's `?motion=`, else the setting, with "system" following prefers-reduced-motion. */
export function motionLevel(setting: Settings["motion"], systemReduced: boolean): MotionLevel {
  const page = fromPage();
  if (page !== null) return page;
  if (setting === "reduced" || (setting === "system" && systemReduced)) return "off";
  return setting === "lively" ? "lively" : "light";
}

/** Whether the system asks for reduced motion (the setting's "system" follows it). */
export function systemReduced(): boolean {
  return typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
}
