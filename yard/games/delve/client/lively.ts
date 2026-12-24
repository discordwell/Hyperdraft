// Whether a page's own things move (2026-12-22): not at Instant, not with motion off, and not on a page held still for a
// photograph.

import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";

export function useLively(): boolean {
  const { motion, speed } = useSnap().shell.settings;
  return speed !== "instant" && levelOf(motion) !== "off" && (typeof document === "undefined" || document.documentElement.dataset["frozen"] === undefined);
}
