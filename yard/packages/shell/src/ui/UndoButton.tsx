// UNDO (SPEC §6.9): takes back the last step that showed nothing hidden (game.ts `Engine.undoable`), through the one
// input path; enabled while there is one. Ctrl+Z and Command+Z do the same (app/keys.ts). A game's table puts it where it
// wants it. It says UNDO under its arrow (the owner, 2026-12-22: "UNDO as a word"), in a box 44 px by 40 at the least.
// While a replay plays it stays as it is (SPEC §6.10): during the player's own play a press on it takes the play back
// at once, and during any other replay the press is that replay's skip (app/store.ts `send`).
// Regression (shell-mend verify, round 1; three games' touch players): disabled while any replay played, a tap on it
// straight after a play found it disabled at the press and live at the release, and the browser gave it no click.

import type { CSSProperties } from "react";
import { useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { undoKey } from "../app/machine.ts";
import { useTip } from "./Tip.tsx";

/**
 * What the button's tooltip says (docs/yard/harness/WORDS.md): what an undo would do, or why there is none, in words a
 * player would be told. Regression (ask T7-undo-start, the second game's slice, 2026-12-09): at every fight's start it
 * read "Nothing to take back: the last step showed something new.", where nothing had been played, and the reason was
 * the engine's.
 */
export function undoLine(depth: number, why: "yet" | "kept", last: string | null = null): string {
  if (depth > 0) return last === null ? "Takes back your last play." : `Takes back: ${last}.`;
  return why === "kept" ? "You can't take back your last move, because it showed you something you hadn't seen." : "Nothing to undo yet.";
}

/** The arrow over the word. */
const LOOK: CSSProperties = { display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1, padding: "2px 4px", lineHeight: 1 };

/** `named`: its tooltip names the step it takes back (`undoLine`), in a game whose every step has a name to read; a game's own words for a step already taken are made of that name. */
export function UndoButton(props: { readonly style?: CSSProperties; readonly named?: boolean | ((step: string) => string) }) {
  const store = useStore();
  const snap = useSnap();
  const n = snap.shell.undoDepth;
  const phone = useForm() === "phone";
  const { named = false } = props, step = named === false ? null : store.undoName();
  const tip = useTip({ title: "Undo", line: undoLine(n, store.nothingToUndo(), step !== null && typeof named === "function" ? named(step) : step), key: undoKey() });
  return (
    <button type="button" {...tip} data-control="undo" disabled={n === 0} aria-label="Undo" onClick={() => store.send({ kind: "undo" })} style={{ ...LOOK, fontSize: phone ? 12 : 13, ...props.style }}>
      <svg width={18} height={18} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none" }}>
        <path d="M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3" style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" }} />
      </svg>
      <span>UNDO</span>
    </button>
  );
}
