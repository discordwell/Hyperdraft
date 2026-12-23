// The run that waits in the slot, for the title: what stands under Continue, and the ship that lies there. The shell tells a title
// that there is a save and whether it is won (ShellState.save) and no more, so it is read here with the shell's own reader.

import type { Store } from "../../../packages/shell/src/app/store.ts";
import { readSlot } from "../../../packages/shell/src/session/save.ts";
import { expectOf } from "../../../packages/shell/src/session/session.ts";
import { fight, run } from "../content/run.ts";
import type { Run } from "../play/run/road.mjs";
import type { Shape } from "./engine.ts";

export function savedRun(game: Store<Shape>["game"]): Run | null {
  let slot: ReturnType<typeof readSlot<Shape>>;
  try {
    slot = readSlot<Shape>(window.localStorage, expectOf(game));
  } catch {
    return null;
  }
  return slot.kind === "ok" ? slot.envelope.state : null;
}

/** Her hull now: in a fight what is left of it there. */
export const hullOf = (s: Run): number => (s.fight === null ? s.hull : fight.see(s.fight).me.hull);

/** 23 December 2026, the lead's words: "Act 1, stop 4, 7 hull". Before the first stop and at the last captain there is no number to say. */
export const placeOf = (s: Run): string => [`Act ${s.act + 1}`, ...(s.at > run.rows(s) ? [run.lineup(s.chart.end)?.name ?? ""] : s.at > 0 ? [`stop ${s.at}`] : []), `${hullOf(s)} hull`].filter(Boolean).join(", ");
