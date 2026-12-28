// UNDO: its arrow over its name (the owner, 2026-12-22: "UNDO as a word"), left of the way on. A fight draws it at the
// foot of the case's file, always; App.tsx draws the same one, at the same place, over every page between two cases, and
// beside the way on where a run was lost, once there is a step to take back. Where his last step stands it is pale and says why.

import type { PointerEvent } from "react";
import { useEffect, useRef } from "react";
import { holdPress } from "../../../../shell/src/ui/hold.ts";
import { useSnap, useStore } from "../app/context.tsx";
import type { Snapshot } from "../app/store.ts";
import { beatOf } from "../app/seam.ts";
import type { EncounterLayout } from "../layout/encounter.ts";
import { encounterLayout } from "../layout/encounter.ts";
import { undoAtEnd } from "../layout/end.ts";
import { PHONE } from "../layout/phone.ts";
import { RUN_PHONE } from "../layout/run-phone.ts";
import type { Frame, Rect } from "../layout/screens.ts";
import { STANDS } from "../session/lines.ts";
import { words } from "../theme/symbols.ts";
import { Sym } from "./Sym.tsx";
import { tips, useTip } from "./Tip.tsx";

/** Pictures over a fight, whose own UNDO is under them. */
const overFight = (s: Pick<Snapshot, "beatPanel" | "actCard">): boolean => s.beatPanel !== null || s.actCard !== null;

const playedAgain = (s: Pick<Snapshot, "seam" | "cutscene">): boolean => {
  const beat = beatOf(s.seam, s.cutscene);
  return beat?.at === "cutscene" && beat.again;
};

const PAGES: ReadonlySet<Snapshot["screen"]> = new Set(["board", "reward", "fence", "study"]);

/** Nothing goes back, and it says why: pale, on a page he stays on, not on the pictures that pass over one. */
const pale = (s: Pick<Snapshot, "stands" | "screen" | "seam" | "cutscene" | "actCard">): boolean => s.stands !== null && PAGES.has(s.screen) && s.seam === null && s.cutscene === null && s.actCard === null;

/**
 * Whether a page that is no fight has it: there is a step to take back, or a reason why there is none. The pictures
 * between two acts and what lies over a fight have it too, at the same place, for they came of his last step. Not the
 * run's opening, before his first, nor a scene the notebook plays again; and a run won is won.
 */
export const undoThere = (s: Pick<Snapshot, "screen" | "mode" | "undoDepth" | "wayThere" | "stands" | "seam" | "cutscene" | "actCard" | "beatPanel" | "prologue">): boolean =>
  (s.undoDepth > 0 || s.wayThere || pale(s)) && s.mode !== "guided" && s.prologue === null && !playedAgain(s) && (PAGES.has(s.screen) || s.screen === "room9" || s.screen === "over" || (s.screen === "encounter" && overFight(s)));

type Beside = Pick<EncounterLayout, "endTurn" | "u" | "phone">;

/** Its place: left of END TURN, a press square on a phone. */
function besideEnd({ endTurn, u, phone }: Beside): Rect {
  const side = phone === true ? 44 : Math.min(endTurn.h, 60 * u);
  return { x: endTurn.x - side - (phone === true ? 12 : 8), y: endTurn.y + (endTurn.h - side) / 2, w: side, h: side };
}

/** A fight with nobody in it: where END TURN stands is the same in every one. */
const ANY_FIGHT = { heights: [1], tallest: 1, hand: 5, spendSlots: 2, augie: 0.2 } as const;

/** Its place on every page of a run but a phone's lists and pictures (`besideList`, `besidePicture`): what a page has at its foot keeps clear of it. */
export const undoPlace = (frame: Frame): Rect => besideEnd(encounterLayout(frame, ANY_FIGHT));

/**
 * A phone's list of cards takes the page's whole height, and its presses stand in a column beside it: UNDO stands there too,
 * over the way on, or over BACK where a card is taken out in the shop. Null on every other page. Regression (2026-12-25): at
 * its place left of END TURN it lay over the third card of every row.
 */
function besideList(frame: Frame, s: Pick<Snapshot, "screen" | "ask" | "removal" | "shown">): Rect | null {
  const page = s.screen === "board" ? s.ask : s.screen;
  if (frame.form !== "phone" || (page !== "study" && page !== "fence")) return null;
  const { beside, pad, foot, rosa, side } = RUN_PHONE;
  /** `presses`: what the column's presses take of the page's foot. */
  const at = (middle: number, presses: number): Rect => ({ x: middle - PHONE.tap / 2, y: frame.size.h - presses - pad - PHONE.tap, w: PHONE.tap, h: PHONE.tap });
  const wayOn = foot + pad;
  if (page === "fence") return s.removal === null ? at(beside + pad + rosa / 2, wayOn) : at(frame.size.w - 2 * pad - side / 2, wayOn + PHONE.tap + 2 * pad);
  // A full kit's pieces are no list.
  return s.shown?.screen.view === "study" && s.shown.screen.pieces !== undefined ? null : at(frame.size.w - side / 2, wayOn);
}

/** How far the sign that a picture goes on is from the page's right edge (hub/style.ts `.go-on`). */
const GO_ON = 18;

/**
 * A phone's pictures of the story, at a case's close and between two acts: their words run along the page's foot and the
 * picture stands over them, so UNDO has the strip beside it, under the sign that it goes on and over the corner where the
 * pages that follow have their way on. Null on every other page. Regression (a first player by thumb, 2026-12-25): it lay
 * over the end of Dot's line, and over the paper in his hand. A desk's pictures between two acts leave a strip of the page
 * free too, and it stands at the right end of that. Regression (a newcomer's look, 2026-12-28): it lay on the picture's corner.
 */
function besidePicture(frame: Frame, s: Pick<Snapshot, "screen" | "hub" | "seam" | "cutscene" | "beatPanel">): Rect | null {
  const tells = s.cutscene !== null || s.seam !== null || s.beatPanel !== null || (s.screen === "board" && s.hub.at === "close");
  if (!tells) return null;
  if (frame.form !== "phone") {
    const at = undoPlace(frame);
    return s.cutscene === null ? null : { ...at, x: frame.size.w - GO_ON - at.w };
  }
  return { x: frame.size.w - GO_ON - PHONE.tap, y: encounterLayout(frame, ANY_FIGHT).endTurn.y - 8 - PHONE.tap, w: PHONE.tap, h: PHONE.tap };
}

/** Its place on the page he is on: where a run was lost the way on is not END TURN's. */
export const undoAt = (frame: Frame, s: Pick<Snapshot, "screen" | "ask" | "removal" | "shown" | "hub" | "seam" | "cutscene" | "beatPanel">): Rect =>
  s.screen === "room9" || s.screen === "over" ? undoAtEnd(frame) : (besidePicture(frame, s) ?? besideList(frame, s) ?? undoPlace(frame));

/** How long a press lies on UNDO before the way back opens (WayBack.tsx), and how far it may stray meanwhile. */
const HOLD_MS = 350;
const SLOP_PX = 10;

/** A press held: `open` is called once, and the click it ends in is not UNDO's. */
function useHold(on: boolean, open: () => void) {
  const off = useRef<(() => void) | null>(null);
  const opened = useRef(false);
  useEffect(() => () => off.current?.(), []);
  const opens = (): void => {
    off.current?.();
    opened.current = true;
    tips.clear();
    open();
  };
  return {
    opens,
    opened: () => opened.current,
    down: (e: PointerEvent) => {
      off.current?.();
      opened.current = false;
      if (on && e.button === 0) off.current = holdPress(window, e.nativeEvent, SLOP_PX, HOLD_MS, opens);
    },
  };
}

/** The press itself, at `at`. */
function Press(props: { readonly at: Rect; readonly reduced?: boolean; readonly zIndex?: string }) {
  const store = useStore();
  const { undoDepth, undoTakes, wayThere, stands } = useSnap();
  const { at } = props;
  const w = words("undo");
  const some = undoDepth > 0;
  const none = stands === null ? w.line : STANDS[stands];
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
  return undoThere(snap) ? <Press at={undoAt(props.frame, snap)} zIndex="calc(var(--z-flight) + 1)" /> : null;
}
