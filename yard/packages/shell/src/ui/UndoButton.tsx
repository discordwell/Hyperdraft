// UNDO (SPEC §6.9): takes back the last step that showed nothing hidden (game.ts `Engine.undoable`), through the one
// input path; enabled while there is one. Ctrl+Z, or Cmd+Z on a Mac, does the same (app/keys.ts). A game's table puts it where it wants it.
// While a replay plays it stays as it is (SPEC §6.10): during the player's own play a press on it takes the play back
// at once, and during any other replay the press is that replay's skip (app/store.ts `send`).
// Regression (shell-mend verify, round 1; three games' touch players): disabled while any replay played, a tap on it
// straight after a play found it disabled at the press and live at the release, and the browser gave it no click.

import type { CSSProperties } from "react";
import { useSnap, useStore } from "../app/context.tsx";
import { useTip } from "./Tip.tsx";

/**
 * What the button's tooltip says (docs/yard/harness/WORDS.md): what an undo would do, or why there is none, in words a
 * player would be told. Regression (ask T7-undo-start, the second game's slice, 2026-12-09): at every fight's start it
 * read "Nothing to take back: the last step showed something new.", where nothing had been played, and the reason was
 * the engine's.
 */
export function undoLine(depth: number, why: "yet" | "kept"): string {
  if (depth > 0) return "Takes back your last play.";
  return why === "kept" ? "You can't take back your last move, because it showed you something you hadn't seen." : "Nothing to undo yet.";
}

/** The keys that undo, as this machine's keyboard names them (app/keys.ts takes both). */
export const UNDO_KEY = typeof window !== "undefined" && /Mac/.test(window.navigator.platform) ? "Cmd+Z" : "Ctrl+Z";

export function UndoButton(props: { readonly style?: CSSProperties }) {
  const store = useStore();
  const snap = useSnap();
  const n = snap.shell.undoDepth;
  const tip = useTip({ title: "Undo", line: undoLine(n, store.nothingToUndo()), key: UNDO_KEY });
  return (
    <button type="button" {...tip} data-control="undo" disabled={n === 0} aria-label="Undo" onClick={() => store.send({ kind: "undo" })} style={props.style}>
      <svg width={22} height={22} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3" style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" }} />
      </svg>
    </button>
  );
}
