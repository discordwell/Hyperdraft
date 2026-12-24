// UNDO (SPEC §6.9): takes back the last step, as far back as the run lets one go (session/way.ts), through the one
// input path; enabled while there is one. Ctrl+Z and Command+Z do the same (app/keys.ts). A game's table puts it where it
// wants it, and on any other page of a run the shell puts one beside the corner's signs where the game has none
// (`UndoHere`). It says UNDO under its arrow (the owner, 2026-12-22: "UNDO as a word"), in a box 44 px by 40 at the least.
// While a replay plays it stays as it is (SPEC §6.10): during the player's own play a press on it takes the play back
// at once, and so it does on Regular during a foe's; on Hard that press is the foe's replay's skip (app/store.ts `send`).
// Regression (shell-mend verify, round 1; three games' touch players): disabled while any replay played, a tap on it
// straight after a play found it disabled at the press and live at the release, and the browser gave it no click.

import type { CSSProperties } from "react";
import { useLayoutEffect, useSyncExternalStore } from "react";
import { useForm } from "../app/box.ts";
import { useSnap, useStore } from "../app/context.tsx";
import { undoKey } from "../app/machine.ts";
import type { Snapshot } from "../app/store.ts";
import type { GameShape } from "../game.ts";
import type { Leads } from "../session/stood.ts";
import { PHONE } from "../theme/css.ts";
import { useTip } from "./Tip.tsx";

/**
 * What the button's tooltip says (docs/yard/harness/WORDS.md): where one press leads (the owner, 2026-12-24: "Back to
 * turn 3: before Brace"), or why there is none, in words a player would be told. Regression (ask T7-undo-start, the second
 * game's slice, 2026-12-09): at every fight's start it read "Nothing to take back: the last step showed something new.",
 * where nothing had been played, and the reason was the engine's.
 */
export function undoLine(leads: Leads | null, why: "yet" | "kept" | "boss"): string {
  if (leads !== null) {
    const { to, before } = leads;
    return to === null ? `Back to before ${before}.` : `Back to ${"turn" in to ? `turn ${to.turn}` : to.stop}: before ${before}.`;
  }
  if (why === "boss") return "This is as far back as you can go: the last boss stays beaten.";
  return why === "kept" ? "You can't take back your last move, because it showed you something you hadn't seen." : "Nothing to undo yet.";
}

/** Whether UNDO has a place on this page: on Regular it stays, grey where the way back begins, and on Hard it is there while something can go back. */
export const undoStands = (snap: Pick<Snapshot<GameShape>, "shell">): boolean => snap.shell.undoDepth > 0 || snap.shell.free === true;

/** How many UNDOs the game itself has on the page now. */
let own = 0;
const told = new Set<() => void>();
const tell = (by: number): void => {
  own += by;
  for (const fn of [...told]) fn();
};
const follow = (fn: () => void): (() => void) => {
  told.add(fn);
  return () => void told.delete(fn);
};

/** Says that the page has an UNDO of the game's own while this is drawn, so that the shell puts none beside it: for a button a game draws itself. */
export function useOwnUndo(): void {
  useLayoutEffect(() => {
    tell(1);
    return () => tell(-1);
  }, []);
}

/** The arrow over the word. */
const LOOK: CSSProperties = { display: "inline-flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1, padding: "2px 4px", lineHeight: 1 };

function Plain(props: { readonly style?: CSSProperties }) {
  const store = useStore();
  const snap = useSnap();
  const phone = useForm() === "phone";
  const tip = useTip({ title: "Undo", line: undoLine(store.undoLeads(), store.nothingToUndo()), key: undoKey() });
  return (
    <button type="button" {...tip} data-control="undo" disabled={snap.shell.undoDepth === 0} aria-label="Undo" onClick={() => store.send({ kind: "undo" })} style={{ ...LOOK, fontSize: phone ? 12 : 13, ...props.style }}>
      <svg width={18} height={18} viewBox="0 0 24 24" aria-hidden="true" style={{ flex: "none" }}>
        <path d="M9 5L4 10l5 5M4 10h10a6 6 0 0 1 0 12h-3" style={{ fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" }} />
      </svg>
      <span>UNDO</span>
    </button>
  );
}

/** The button where a game's own page has it. */
export function UndoButton(props: { readonly style?: CSSProperties }) {
  useOwnUndo();
  return <Plain {...props} />;
}

/**
 * UNDO on a page of a run whose game has none there: not in a fight, whose table has its own place for it, and hidden under
 * a drawer, where nothing goes back. `h`: how tall what it stands beside is.
 */
export function UndoHere(props: { readonly fight: boolean; readonly h?: number }) {
  const snap = useSnap();
  const phone = useForm() === "phone";
  // On a page drawn to text no button says that it stands there: it may have one, and the shell puts none.
  const taken = useSyncExternalStore(follow, () => own > 0, () => true);
  if (taken || props.fight || !undoStands(snap)) return null;
  const h = Math.max(props.h ?? 0, phone ? PHONE.tap : 36);
  return <Plain style={{ minWidth: phone ? PHONE.tap : 52, height: h, minHeight: 0, border: "none", padding: "0 4px", ...(snap.shell.drawer !== null ? { visibility: "hidden" } : {}) }} />;
}
