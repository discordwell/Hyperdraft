// A card that goes back from a drop nothing there takes: what refused it says No (no.ts), on the course (fight.tsx) and at a
// stall (stall.tsx). Why it was not taken is each page's own to say, in words.

import { useEffect } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { sayNo } from "./no.ts";
import { ZONE } from "./shape.tsx";

/** Whether the player lets things move. */
export const useMoves = (): boolean => levelOf(useSnap().shell.settings.motion) !== "off";

/** The No of the block that refused a card, once for each refusal it is drawn for (by its key). */
export function BlockSaysNo(props: { readonly at: number }) {
  const moves = useMoves(), { at } = props;
  useEffect(() => sayNo("stone", document.querySelector(`[data-zone="${ZONE.block(at)}"]`), moves), []);
  return null;
}
