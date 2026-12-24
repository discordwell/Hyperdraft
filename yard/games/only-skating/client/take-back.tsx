// UNDO on every page between fights and on the map: in the one place it has in a fight, left of the way on. On Regular it
// stands on every page of a run, grey where the way back begins; on Hard it is there only while there is a choice to take
// back (undo.ts `goesBack`). Its place on the kerb is kept, so nothing moves as it comes and goes. What lies over a page
// puts the page out of reach: whatever covers the kerb too draws UNDO again at the same place (over.tsx).

import type { CSSProperties, MouseEvent } from "react";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { UndoButton, undoStands } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { UndoPaper } from "./cost.tsx";
import type { Model } from "./shape.tsx";
import { pageObs } from "./shape.tsx";
import { unit, unitOf } from "./unit.ts";
import { tailW } from "./way-on.tsx";

/** Its size, how high it stands over the page's foot and how far from the tail, and its word and arrow, in px of the page as drawn (unit.ts). */
const UNDO = { desk: { w: 56, h: 64, foot: 24, gap: 12, f: 22, sign: 22 }, phone: { w: 52, h: 46, foot: 4, gap: 6, f: 14, sign: 17 } } as const;
type Page = Pick<DesignBox, "form" | "size">;
/** On a phone it keeps the size a finger asks. */
const unitHere = (box: Page): number => (box.form === "phone" ? 1 : unitOf(box));
/** The room it has on the kerb beside the tail. */
export const undoRoom = (box: Page): number => { const z = UNDO[box.form ?? "desk"]; return (z.w + z.gap) * unitHere(box); };

/** On a run's last page it is there only while that end can be taken back. `style`: where it stands, on a page with no tail (end.tsx). */
export function TakeBack(props: { readonly style?: CSSProperties }) {
  const box = useDesignBox(), z = UNDO[useForm()], k = box === null ? 1 : unitHere(box), snap = useSnap();
  if (!undoStands(snap) || (snap.shell.undoDepth === 0 && pageObs(snap.model as Model)?.screen.view === "over")) return null;
  const at: CSSProperties = { position: "absolute", right: (box === null ? 0 : tailW(box)) + z.gap * k, bottom: z.foot * k, width: z.w * k, height: z.h * k, ...unit(k), ...props.style };
  return (
    // Over a page that a press anywhere goes on from, a press here goes back alone.
    <UndoPaper sign={z.sign} lies="over" style={at} attrs={{ onClick: (e: MouseEvent) => e.stopPropagation() }}>
      <UndoButton style={{ width: "100%", height: "100%", minWidth: 0, minHeight: 0, padding: 0, border: "none", borderRadius: 0, fontSize: z.f * k, letterSpacing: "0.02em" }} />
    </UndoPaper>
  );
}
