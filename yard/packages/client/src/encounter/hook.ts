// The run's hook in a run that opens with no black page to tell it (Store.hook: one begun from the end of the last, or by a
// witness). The owner, 2026-12-20: the hook is told every run in one line (content-noir story/channels.ts `opening`). Augie
// says it over the first case, in the bubble any line of his is said in, while the hand is dealt and answers as it always
// does; the first press of anything folds it away, and no clock does.
//
// It speaks before the case's own first line, which comes up at that press and is then read as it always was: the hook is
// ten years old and the case is now, and one bubble at a time stands in the picture.

import { noirStory } from "@yard/content-noir";
import { useEffect } from "react";
import { useSnap, useStore } from "../shared/app/context.tsx";
import type { Said } from "./said.ts";

/** Keys held to press another: none of them is a press. */
export const NO_PRESS: ReadonlySet<string> = new Set(["Shift", "Control", "Alt", "Meta", "CapsLock"]);

const HOOK: Said = { who: { by: "augie" }, name: "Augie", says: noirStory.opening.line };

/** Augie's line that tells the hook, or null once it is folded away or where it is told elsewhere. */
export function useHook(): Said | null {
  const store = useStore();
  const { hook } = useSnap();
  useEffect(() => {
    if (!hook) return;
    // A key still held down from the button that began the run is no press of this page's.
    const press = (e: PointerEvent | KeyboardEvent) => {
      if ("key" in e && (e.repeat || NO_PRESS.has(e.key))) return;
      store.foldHook();
    };
    window.addEventListener("pointerdown", press, { capture: true });
    window.addEventListener("keydown", press, { capture: true });
    return () => {
      window.removeEventListener("pointerdown", press, { capture: true });
      window.removeEventListener("keydown", press, { capture: true });
    };
  }, [hook, store]);
  return hook ? HOOK : null;
}
