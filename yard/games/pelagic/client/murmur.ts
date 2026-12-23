// A place she stops at is heard while she does nothing (audio/murmurs.ts): one small sound every so often, said to the
// shell as a touch of the place's own (audio/touch.ts `PLACE`), so it is as loud as the interface is set and still when that
// is off. A page out of sight says none, and starts anew when it is seen again.

import { useEffect } from "react";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import { type PlaceKind, murmurs } from "../audio/murmurs.ts";
import { PLACE } from "../audio/touch.ts";

/** `kind`: the place that stands lit on the page now, or null for none. */
export function useMurmurs(kind: PlaceKind | null): void {
  useEffect(() => {
    if (kind === null) return;
    let due: ReturnType<typeof setTimeout> | undefined;
    const begin = (): void => {
      clearTimeout(due);
      if (document.visibilityState === "hidden") return;
      const next = murmurs(kind, Math.random);
      const wait = (): void => {
        const { sound, rate, after } = next.next().value;
        due = setTimeout(() => {
          sayTouch("back", { kind: "control", id: `${PLACE}${sound}@${rate.toFixed(3)}` });
          wait();
        }, after);
      };
      wait();
    };
    begin();
    document.addEventListener("visibilitychange", begin);
    return () => {
      clearTimeout(due);
      document.removeEventListener("visibilitychange", begin);
    };
  }, [kind]);
}
