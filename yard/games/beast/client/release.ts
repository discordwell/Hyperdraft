// A finger's press that opens a thing's words (a hold on a card offered, a tap on a thing's column) presses nothing as it
// lifts, wherever its click lands. The shell swallows that click only where it lands on the anchor that opened the words
// (ui/Tip.tsx `useTip` onClickCapture); a popout drawn under the finger took it instead. Regression (beast-wiki verify
// r1, 2026-12-20): on a phone's reward page a hold on "Lean In Hard" drew its 300 by 374 popout under the finger, and the
// lift opened the wiki at "head", a word listed in the popout; a tap on a thing's plate opened the wiki at "loose". The
// shell's own mend is kit/shell-things (Tip.tsx `released()`); this guard is the game's till that lands, and the two
// together swallow the one click once.

import { swallowReleaseClick } from "../../../packages/shell/src/ui/click.ts";

/** What is open now, as the shell's tooltips hold it (ui/Tip.tsx `tips.get`): pinned when a finger opened it. */
type Opened = { readonly pinned: boolean } | null;

type Pointer = Event & { readonly pointerType?: string; readonly pointerId?: number };

/**
 * Listens on `win` (the window, or a test's stand-in): a finger's press that ends with words pinned open which were not
 * open as it came down has its release click swallowed. The press's lift is heard after the shell's own (its listener is
 * added as the press comes down, after the tooltips' window listener), so a tap that opens words on its lift counts.
 */
export function guardPressRelease(win: EventTarget, open: () => Opened): () => void {
  let lift: ((e: Event) => void) | null = null;
  const drop = () => {
    if (lift !== null) win.removeEventListener("pointerup", lift, { capture: true });
    lift = null;
  };
  const down = (e: Event) => {
    const p = e as Pointer;
    drop();
    if (p.pointerType === "mouse") return;
    const before = open();
    const up = (u: Event) => {
      if ((u as Pointer).pointerId !== p.pointerId) return;
      drop();
      const now = open();
      if (now !== null && now.pinned && now !== before) swallowReleaseClick(win);
    };
    lift = up;
    win.addEventListener("pointerup", up, { capture: true });
  };
  win.addEventListener("pointerdown", down, { capture: true, passive: true });
  return () => {
    drop();
    win.removeEventListener("pointerdown", down, { capture: true });
  };
}
