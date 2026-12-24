// UNDO: its arrow over its name (the owner, 2026-12-22: "UNDO as a word"), left of the way on. A fight draws it at the
// foot of the case's file, always; App.tsx draws the same one, at the same place, over every page between two cases and
// where a run was lost, once there is a step to take back.

import { useSnap, useStore } from "../app/context.tsx";
import type { Snapshot } from "../app/store.ts";
import { behindPictures } from "../app/store.ts";
import type { EncounterLayout } from "../layout/encounter.ts";
import { encounterLayout } from "../layout/encounter.ts";
import type { Frame, Rect } from "../layout/screens.ts";
import { words } from "../theme/symbols.ts";
import { Sym } from "./Sym.tsx";
import { useTip } from "./Tip.tsx";

/** Whether a page that is no fight has it: there is a step to take back, and the page is not behind pictures. */
export const undoThere = (s: Pick<Snapshot, "screen" | "mode" | "undoDepth" | "seam" | "cutscene" | "actCard" | "prologue">): boolean =>
  s.undoDepth > 0 && s.mode !== "guided" && ["board", "reward", "fence", "study", "room9", "over"].includes(s.screen) && !behindPictures(s);

type Beside = Pick<EncounterLayout, "endTurn" | "u" | "phone">;

/** Its place: left of END TURN, a press square on a phone. */
function besideEnd({ endTurn, u, phone }: Beside): Rect {
  const side = phone === true ? 44 : Math.min(endTurn.h, 60 * u);
  return { x: endTurn.x - side - (phone === true ? 12 : 8), y: endTurn.y + (endTurn.h - side) / 2, w: side, h: side };
}

/** A fight with nobody in it: where END TURN stands is the same in every one. */
const ANY_FIGHT = { heights: [1], tallest: 1, hand: 5, spendSlots: 2, augie: 0.2 } as const;

/** Its place on every page: what a page has at its foot keeps clear of it. */
export const undoPlace = (frame: Frame): Rect => besideEnd(encounterLayout(frame, ANY_FIGHT));

/** The press itself, at `at`. */
function Press(props: { readonly at: Rect; readonly reduced?: boolean; readonly zIndex?: string }) {
  const store = useStore();
  const { undoDepth, undoTakes, obs, mode } = useSnap();
  const { at } = props;
  const w = words("undo");
  const some = undoDepth > 0;
  const none = obs !== null && obs.run.difficulty === "regular" && obs.run.act > 1 && mode === "run" ? "The last boss stays beaten: this is as far back as you can go." : w.line;
  const tip = useTip(some ? { ...w, line: `Takes back: ${undoTakes}` } : { title: "Nothing to undo", line: none }, { reduced: props.reduced === true });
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
      style={{ left: at.x, top: at.y, width: at.w, height: at.h, opacity: some ? 1 : 0.55, zIndex: props.zIndex ?? 2 }}
    >
      <Sym name="undo" size={Math.max(12, at.h * 0.4)} />
      <span className="display" style={{ fontSize: "var(--fs-md)", lineHeight: 1 }}>
        UNDO
      </span>
      <span className="keycap letter" aria-hidden="true" style={{ position: "absolute", right: -6, top: -8 }}>
        Z
      </span>
    </button>
  );
}

/** A fight's own, there with nothing to take back too. */
export const UndoPress = (props: { readonly layout: Beside; readonly reduced: boolean }) => <Press at={besideEnd(props.layout)} reduced={props.reduced} />;

/** It, over any page between two cases. */
export const Undo = (props: { readonly frame: Frame }) => (undoThere(useSnap()) ? <Press at={undoPlace(props.frame)} zIndex="calc(var(--z-flight) + 1)" /> : null);
