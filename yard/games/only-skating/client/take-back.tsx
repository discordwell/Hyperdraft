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
      <UndoButton named={takenBack} style={{ width: "100%", height: "100%", minWidth: 0, minHeight: 0, padding: 0, border: "none", borderRadius: 0, fontSize: z.f, letterSpacing: "0.02em" }} />
    </UndoPaper>
  );
}

/** A choice by its control's words, and the same once it is made. */
const MADE: readonly (readonly [RegExp, string])[] = [
  [/^Buy (.+) for \d+$/, "$1 bought"],
  [/^Remove (.+?)(?: for \d+)?$/, "$1 removed"],
  [/^Fix a card$/, "the choice to fix a card"],
  [/^Fix (.+)$/, "$1 fixed"],
  [/^Make a second (.+)$/, "a second $1 made"],
  [/^Take (.+)$/, "$1 taken"],
  [/^Have (.+)$/, "the choice to have $1"],
  [/^Skip the card$/, "the card skipped"],
  [/^Leave (?:it|them)$/, "nothing taken"],
  [/^Leave the shop$/, "leaving the shop"],
  [/^Rest$/, "the rest"],
  [/^Done fixing$/, "leaving the rest unfixed"],
  [/^Go back and choose again$/, "going back"],
  [/^Walk on, .+$/, "walking on"],
  [/^(.+?), for .+$/, "$1 and what you owe for it"],
];
/** What UNDO says it takes back: "Kickflip bought", for "Buy Kickflip for 50". */
export function takenBack(step: string): string {
  const made = MADE.find(([words]) => words.test(step));
  return made === undefined ? step : step.replace(made[0], made[1]);
}
