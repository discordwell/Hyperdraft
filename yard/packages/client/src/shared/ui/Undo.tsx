// UNDO: its arrow over its name (the owner, 2026-12-22: "UNDO as a word"), left of the way on. A fight draws it at the
// foot of the case's file, always; App.tsx draws the same one, at the same place, over every page between two cases, and
// beside the way on where a run was lost, once there is a step to take back.

import type { PointerEvent } from "react";
import { useEffect, useRef } from "react";
import { useSnap, useStore } from "../app/context.tsx";
import type { Snapshot } from "../app/store.ts";
import { behindPictures } from "../app/store.ts";
import type { EncounterLayout } from "../layout/encounter.ts";
import { encounterLayout } from "../layout/encounter.ts";
import { undoAtEnd } from "../layout/end.ts";
import type { Frame, Rect } from "../layout/screens.ts";
import { words } from "../theme/symbols.ts";
import { Sym } from "./Sym.tsx";
import { tips, useTip } from "./Tip.tsx";

/** Whether a page that is no fight has it: there is a step to take back, and the page is not behind pictures. */
export const undoThere = (s: Pick<Snapshot, "screen" | "mode" | "undoDepth" | "wayThere" | "seam" | "cutscene" | "actCard" | "prologue">): boolean =>
  (s.undoDepth > 0 || s.wayThere) && s.mode !== "guided" && ["board", "reward", "fence", "study", "room9", "over"].includes(s.screen) && !behindPictures(s);

type Beside = Pick<EncounterLayout, "endTurn" | "u" | "phone">;

/** Its place: left of END TURN, a press square on a phone. */
function besideEnd({ endTurn, u, phone }: Beside): Rect {
  const side = phone === true ? 44 : Math.min(endTurn.h, 60 * u);
  return { x: endTurn.x - side - (phone === true ? 12 : 8), y: endTurn.y + (endTurn.h - side) / 2, w: side, h: side };
}

/** A fight with nobody in it: where END TURN stands is the same in every one. */
const ANY_FIGHT = { heights: [1], tallest: 1, hand: 5, spendSlots: 2, augie: 0.2 } as const;

/** Its place on every page of a run: what a page has at its foot keeps clear of it. */
export const undoPlace = (frame: Frame): Rect => besideEnd(encounterLayout(frame, ANY_FIGHT));

/** Its place on the page he is on: where a run was lost the way on is not END TURN's. */
export const undoAt = (frame: Frame, screen: Snapshot["screen"]): Rect => (screen === "room9" || screen === "over" ? undoAtEnd(frame) : undoPlace(frame));

/** How long a press lies on UNDO before the way back opens (WayBack.tsx), and how far it may stray meanwhile. */
const HOLD_MS = 350;
const SLOP_PX = 10;

/** A press held: `open` is called once, and the click it ends in is not UNDO's. */
function useHold(on: boolean, open: () => void) {
  const press = useRef<{ readonly x: number; readonly y: number; readonly timer: ReturnType<typeof setTimeout> } | null>(null);
  const opened = useRef(false);
  const drop = (): void => {
    if (press.current !== null) clearTimeout(press.current.timer);
    press.current = null;
  };
  useEffect(() => drop, []);
  const opens = (): void => {
    drop();
    opened.current = true;
    tips.clear();
    open();
  };
  return {
    opens,
    opened: () => opened.current,
    down: (e: PointerEvent) => {
      drop();
      opened.current = false;
      if (on && e.button === 0) press.current = { x: e.clientX, y: e.clientY, timer: setTimeout(opens, HOLD_MS) };
    },
    move: (e: PointerEvent) => {
      if (press.current !== null && Math.hypot(e.clientX - press.current.x, e.clientY - press.current.y) > SLOP_PX) drop();
    },
    drop,
  };
}

/** The press itself, at `at`. */
function Press(props: { readonly at: Rect; readonly reduced?: boolean; readonly zIndex?: string }) {
  const store = useStore();
  const { undoDepth, undoTakes, wayThere, obs, mode } = useSnap();
  const { at } = props;
  const w = words("undo");
  const some = undoDepth > 0;
  const none = obs !== null && obs.run.difficulty === "regular" && obs.run.act > 1 && mode === "run" ? "The last boss stays beaten: this is as far back as you can go." : w.line;
  const takes = undoTakes === null ? w.line : `Takes back: ${undoTakes}`;
  const tip = useTip(some ? { ...w, line: wayThere ? `${takes}. Hold it for the whole way back.` : takes } : { title: "Nothing to undo", line: none }, { reduced: props.reduced === true });
  const hold = useHold(wayThere, () => store.openWay(true));
  return (
    <button
      type="button"
      {...tip}
      onPointerDown={(e) => {
        // A finger's hold opens the way back, which says where each line goes, in place of the words.
        if (!wayThere || e.pointerType === "mouse") tip.onPointerDown(e);
        hold.down(e);
      }}
      onPointerMove={(e) => (tip.onPointerMove(e), hold.move(e))}
      onPointerUp={(e) => (tip.onPointerUp(e), hold.drop())}
      onPointerCancel={(e) => (tip.onPointerCancel(e), hold.drop())}
      onPointerLeave={(e) => (tip.onPointerLeave(e), hold.drop())}
      onContextMenu={(e) => {
        if (!wayThere) return tip.onContextMenu(e);
        e.preventDefault();
        e.stopPropagation();
        if (!hold.opened()) hold.opens();
      }}
      className="undo-press"
      data-control="undo"
      data-undo-depth={undoDepth}
      aria-label={some ? (undoTakes === null ? "Undo" : `Undo: ${undoTakes}`) : "Nothing to undo"}
      aria-disabled={some ? undefined : "true"}
      onKeyDown={(e) => {
        tip.onKeyDown?.(e);
        if (!wayThere || (e.key !== "ArrowUp" && e.key !== "ArrowDown")) return;
        e.preventDefault();
        e.stopPropagation();
        hold.opens();
      }}
      onClick={(e) => {
        // Enter or Space is no pointer's press, whatever the last one opened.
        if (some && (e.detail === 0 || !hold.opened())) store.undo();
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
export function Undo(props: { readonly frame: Frame }) {
  const snap = useSnap();
  return undoThere(snap) ? <Press at={undoAt(props.frame, snap.screen)} zIndex="calc(var(--z-flight) + 1)" /> : null;
}
