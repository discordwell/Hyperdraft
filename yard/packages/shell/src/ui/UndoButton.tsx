// UNDO (SPEC §6.9): takes back the last step that showed nothing hidden (game.ts `Engine.undoable`), through the one
// input path; enabled while there is one. Ctrl+Z does the same (App.tsx). A game's table puts it where it wants it.

import type { CSSProperties } from "react";
import { useSnap, useStore } from "../app/context.tsx";
import { useTip } from "./Tip.tsx";

export function UndoButton(props: { readonly style?: CSSProperties }) {
  const store = useStore();
  const snap = useSnap();
  const n = snap.shell.undoDepth;
  const tip = useTip({ title: "Undo", line: n > 0 ? "Takes back your last play." : "Nothing to take back: the last step showed something new.", key: "Ctrl+Z" });
  return (
    <button type="button" {...tip} data-control="undo" disabled={n === 0 || snap.shell.busy} aria-label="Undo" onClick={() => store.send({ kind: "undo" })} style={props.style}>
      <svg width={22} height={22} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3" style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" }} />
      </svg>
    </button>
  );
}
