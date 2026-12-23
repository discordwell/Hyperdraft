// When things change hands at the stall by the road, for the picture (stall-moves.tsx, gave.tsx) and the sound (beats.tsx)
// alike, so that each is heard as it is seen to land (2026-12-23, as asked: "by mouse, picture and sound together"). ms at
// Normal, from the step.

import type { GameEvent } from "../../../packages/core/src/index.ts";
import type { Beat, MotionLevel } from "../../../packages/shell/src/game.ts";
import type { DelveSound } from "../audio/cues.ts";
import type { DelveObs } from "./shape.tsx";

/** A card given for a ware: to the honesty box's slot, and down through it. */
export const GIVEN = { goes: 210, sinks: 90 } as const;
/** The ware it pays for: it leaves its shelf as the box has what pays for it, and lands in the pack. */
export const WARE = { waits: 170, goes: 320 } as const;

type Handed = Extract<GameEvent, { readonly e: "cardGained" | "cardRemoved" | "relic" }>;

/** What is heard as a card or a keepsake changes hands: at the stall as it lands, where the page moves; anywhere else at once. */
export function handedBeats(e: Handed, at: { readonly obs: DelveObs | null; readonly before?: DelveObs | null; readonly level?: MotionLevel }): readonly Beat[] {
  const heard = (sound: DelveSound, after: number): readonly Beat[] => [{ beat: "sound", sound, ...(after === 0 ? {} : { after }) }];
  const [was, is] = [at.before?.inner.screen, at.obs?.inner.screen];
  const stall = was?.view === "fence" && is?.view === "fence" ? { crushed: is.removalUsed && !was.removalUsed } : null;
  const waits = (ms: number): number => (stall === null || at.level === "off" ? 0 : ms);
  switch (e.e) {
    case "cardGained":
      return heard("card.gain", waits(WARE.waits + WARE.goes));
    case "relic":
      return heard("keepsake.take", waits(WARE.waits + WARE.goes));
    case "cardRemoved":
      return stall === null || stall.crushed ? heard("card.remove", 0) : heard("stall.slot", waits(GIVEN.goes));
  }
}
