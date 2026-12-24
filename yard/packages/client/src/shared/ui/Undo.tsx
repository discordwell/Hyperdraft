// UNDO: its arrow over its name (the owner, 2026-12-22: "UNDO as a word"), left of the way on. A fight draws it at the
// foot of the case's file, always; App.tsx draws the same one, at the same place, over every page between two cases, once
// there is a step to take back.

import { useSnap, useStore } from "../app/context.tsx";
import type { Snapshot } from "../app/store.ts";
import { behindPictures } from "../app/store.ts";
import type { EncounterLayout } from "../layout/encounter.ts";
import { encounterLayout } from "../layout/encounter.ts";
import type { Frame } from "../layout/screens.ts";
import { words } from "../theme/symbols.ts";
import { Sym } from "./Sym.tsx";
import { useTip } from "./Tip.tsx";

/** Whether a page between two cases has it: there is a step to take back, and the page is not behind pictures. */
export const undoThere = (s: Pick<Snapshot, "screen" | "mode" | "undoDepth" | "seam" | "cutscene" | "actCard" | "prologue">): boolean =>
  s.undoDepth > 0 && s.mode !== "guided" && ["board", "reward", "fence", "study"].includes(s.screen) && !behindPictures(s);

/** The press itself: left of END TURN, a press square on a phone. */
export function UndoPress(props: { readonly layout: Pick<EncounterLayout, "endTurn" | "u" | "phone">; readonly reduced?: boolean; readonly zIndex?: string }) {
  const store = useStore();
  const { undoDepth, undoTakes } = useSnap();
  const { endTurn, u, phone } = props.layout;
  const w = words("undo");
  const some = undoDepth > 0;
  const tip = useTip(some ? { ...w, line: `Takes back: ${undoTakes}` } : { title: "Nothing to undo", line: w.line }, { reduced: props.reduced === true });
  const side = phone === true ? 44 : Math.min(endTurn.h, 60 * u);
  return (
    <button
      type="button"
      {...tip}
      className="undo-press"
      data-control="undo"
      data-undo-depth={undoDepth}
      aria-label={some ? `Undo: ${undoTakes}` : "Nothing to undo"}
      aria-disabled={some ? undefined : "true"}
      onClick={() => {
        if (some) store.undo();
      }}
      style={{ left: endTurn.x - side - (phone === true ? 12 : 8), top: endTurn.y + (endTurn.h - side) / 2, width: side, height: side, opacity: some ? 1 : 0.55, zIndex: props.zIndex ?? 2 }}
    >
      <Sym name="undo" size={Math.max(12, side * 0.4)} />
      <span className="display" style={{ fontSize: "var(--fs-md)", lineHeight: 1 }}>
        UNDO
      </span>
      <span className="keycap letter" aria-hidden="true" style={{ position: "absolute", right: -6, top: -8 }}>
        Z
      </span>
    </button>
  );
}

/** A fight with nobody in it: where END TURN stands is the same in every one. */
const ANY_FIGHT = { heights: [1], tallest: 1, hand: 5, spendSlots: 2, augie: 0.2 } as const;

/** It, over any page between two cases, where a fight has it. */
export function Undo(props: { readonly frame: Frame }) {
  return undoThere(useSnap()) ? <UndoPress layout={encounterLayout(props.frame, ANY_FIGHT)} zIndex="calc(var(--z-flight) + 1)" /> : null;
}
