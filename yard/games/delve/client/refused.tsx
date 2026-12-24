// A card that goes back from a drop nothing there takes shakes its head once it lies where it was: a hand card on the
// course (fight.tsx), a card of the pack at Tansy's (stall.tsx). Why it was not taken is each page's own to say, in words.

import type { CSSProperties } from "react";
import { useState } from "react";
import { useSnap } from "../../../packages/shell/src/app/context.tsx";
import { levelOf } from "../../../packages/shell/src/stage/level.ts";
import { BACK_MS, drags } from "../../../packages/shell/src/ui/drag.ts";
import { ZONE } from "./shape.tsx";

/** The motion of the `n`th refusal on a page. Two names for one motion, so a second refusal of the same card shakes it again. */
const motion = (n: number): string => `delve-refused-${n % 2} calc(var(--t-fast) * 3) ease-in-out ${BACK_MS}ms`;
/** By `translate`, beside whatever turn or lift the card's own `transform` gives it. */
export const SHAKE_CSS = [0, 1].map((k) => `@keyframes delve-refused-${k}{20%{translate:-7px}40%{translate:6px}60%{translate:-4px}80%{translate:3px}}`).join("");

/** Whether the player lets things move. */
export const useMoves = (): boolean => levelOf(useSnap().shell.settings.motion) !== "off";

/** The style that shakes a card, for its `n`th refusal; 0, none. */
export const shake = (n: number): CSSProperties => (n === 0 ? {} : { animation: motion(n) });

/** Shakes the hand card on its way back as this is first drawn; none is where a press was refused. Drawn anew, by its key, for each refusal. */
export function ShakesBack(props: { readonly n: number }) {
  const [uid] = useState(() => drags.getBack()?.uid ?? null);
  const moves = useMoves();
  return uid === null || !moves ? null : <style>{`${SHAKE_CSS}[data-zone="${ZONE.hand}"] [data-card-uid="${uid}"]{animation:${motion(props.n)}}`}</style>;
}
