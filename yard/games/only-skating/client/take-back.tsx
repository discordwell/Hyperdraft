// UNDO on every page between fights and on the map (undo.ts `goesBack`): in the one place it has in a fight, left of the
// way on. It is there only while there is a choice to take back; its place on the kerb is kept, so nothing moves as it
// comes and goes.

import type { CSSProperties } from "react";
import { useDesignBox, useForm } from "../../../packages/shell/src/app/box.ts";
import type { DesignBox } from "../../../packages/shell/src/game.ts";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { UndoButton, useOwnUndo } from "../../../packages/shell/src/ui/UndoButton.tsx";
import { UndoPaper } from "./cost.tsx";
import { unit, unitOf } from "./unit.ts";
import { tailW } from "./way-on.tsx";

/** Its size, how high it stands over the page's foot and how far from the tail, and its word and arrow, in px of the page as drawn (unit.ts). */
const UNDO = { desk: { w: 56, h: 64, foot: 24, gap: 12, f: 22, sign: 22 }, phone: { w: 52, h: 46, foot: 4, gap: 6, f: 14, sign: 17 } } as const;
type Page = Pick<DesignBox, "form" | "size">;
/** On a phone it keeps the size a finger asks. */
const unitHere = (box: Page): number => (box.form === "phone" ? 1 : unitOf(box));
/** The room it has on the kerb beside the tail. */
export const undoRoom = (box: Page): number => { const z = UNDO[box.form ?? "desk"]; return (z.w + z.gap) * unitHere(box); };

/** `style`: where it stands, on a page with no tail (end.tsx). */
export function TakeBack(props: { readonly style?: CSSProperties }) {
  const box = useDesignBox(), z = UNDO[useForm()], k = box === null ? 1 : unitHere(box);
  // The page has this one and no other: the shell's grey one stood at the page's corner while there was nothing to take back.
  useOwnUndo();
  if (useSnap().shell.undoDepth === 0) return null;
  const at: CSSProperties = { position: "absolute", right: (box === null ? 0 : tailW(box)) + z.gap * k, bottom: z.foot * k, width: z.w * k, height: z.h * k, ...unit(k), ...props.style };
  return (
    <UndoPaper sign={z.sign} style={at}>
      <UndoButton style={{ width: "100%", height: "100%", minWidth: 0, minHeight: 0, padding: 0, border: "none", borderRadius: 0, fontSize: z.f * k, letterSpacing: "0.02em" }} />
    </UndoPaper>
  );
}
