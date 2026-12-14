import type { Line } from "../../../packages/core/src/index.ts";
import { foeId } from "./foes.ts";

export function bossOpening(act: number): Line {
  if (act === 1) return { who: { by: "augie" }, says: "Stay off my roof." };
  if (act === 2) return { who: { by: "enemy", enemy: foeId("maren") }, says: "One more step and I’m in your cellar." };
  return { who: { by: "enemy", enemy: foeId("stowe") }, says: "You’re building on my roof." };
}
