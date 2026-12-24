// Whether a page's own things move (2026-12-22): not at Instant, not with motion off, and not on a page held still for a
// photograph.

import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { speedFactor } from "../../../packages/shell/src/stage/timing.ts";
import type { Model } from "./shape.tsx";

export function useLively(): boolean {
  const { motion, speed } = useSnap().shell.settings;
  return speed !== "instant" && levelOf(motion) !== "off" && (typeof document === "undefined" || document.documentElement.dataset["frozen"] === undefined);
}

/** A page between fights she came back to by UNDO: nothing on it is told a second time, by sight or by ear (as asked, 2026-12-24). In a fight a card taken back moves as it did. */
export const cameBack = (m: Model): boolean => m.shell.back === true && (m.shown ?? m.obs)?.inner.screen.view !== "encounter";

/** Whether what a page tells of the step before it is played as it opens. */
export function useFilms(): boolean {
  const lively = useLively(), snap = useSnap();
  return lively && !cameBack(snap.model as unknown as Model);
}

/** How long a page's own moves take against Normal: half of it at Fast, and 0 where nothing moves. */
export function usePace(): number {
  const lively = useLively(), { speed } = useSnap().shell.settings;
  return lively ? speedFactor[speed] : 0;
}
