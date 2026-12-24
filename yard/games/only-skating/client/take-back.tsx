// UNDO on every page between fights and on the map (undo.ts `goesBack`): in the one place it has in a fight, left of the
// way on. It is there only while there is a choice to take back; its place on the kerb is kept, so nothing moves as it
// comes and goes.

import type { CSSProperties } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { UndoButton } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { UndoPaper } from "./cost.tsx";
import { TAIL } from "./kerb.tsx";

/** Its size, how high it stands over the page's foot and how far from the tail, and its word and arrow, in design px. */
const UNDO = { desk: { w: 56, h: 64, foot: 24, gap: 12, f: 22, sign: 22 }, phone: { w: 52, h: 46, foot: 4, gap: 6, f: 14, sign: 17 } } as const;
/** The room it has on the kerb beside the tail. */
export const undoRoom = (form: keyof typeof UNDO): number => UNDO[form].w + UNDO[form].gap;

export function TakeBack(props: { /** The page's margin, where the tail ends. */ readonly edge: number }) {
  const form = useForm(), z = UNDO[form];
  if (useSnap().shell.undoDepth === 0) return null;
  const at: CSSProperties = { position: "absolute", right: props.edge + TAIL[form].w + z.gap, bottom: z.foot, width: z.w, height: z.h };
  return (
    <UndoPaper sign={z.sign} style={at}>
      <UndoButton style={{ width: "100%", height: "100%", minWidth: 0, minHeight: 0, padding: 0, border: "none", borderRadius: 0, fontSize: z.f, letterSpacing: "0.02em" }} />
    </UndoPaper>
  );
}
