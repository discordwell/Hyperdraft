// Whether a page's own things move (2026-12-22): not at Instant, not with motion off, and not on a page held still for a
// photograph.

import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";

export function useLively(): boolean {
  const { motion, speed } = useSnap().shell.settings;
  return speed !== "instant" && levelOf(motion) !== "off" && (typeof document === "undefined" || document.documentElement.dataset["frozen"] === undefined);
}

/** How long a page's own moves take against Normal: half of it at Fast, and 0 where nothing moves. */
export function usePace(): number {
  const lively = useLively(), { speed } = useSnap().shell.settings;
  return lively ? speedFactor[speed] : 0;
}
