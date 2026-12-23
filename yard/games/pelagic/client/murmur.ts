// A place is heard while she does nothing (audio/murmurs.ts): one small sound every so often, said to the
// shell as a touch of the place's own (audio/touch.ts `PLACE`), so it is as loud as the interface is set and still when that
// is off.

import { useEffect } from "react";
import { sayTouch } from "../../../packages/shell/src/audio/touch.ts";
import { ATTR } from "../../../packages/shell/src/page.ts";
import { type PlaceKind, utter } from "../audio/murmurs.ts";
import { PLACE } from "../audio/touch.ts";

/** Something plays on the page or lies over it: what was due then is left out. */
const taken = (): boolean => document.body.getAttribute(ATTR.busy) === "true" || document.body.hasAttribute(ATTR.pageOver);

/** `kind`: the place that stands lit on the page now, or null for none; from null on it is begun anew. */
export function useMurmurs(kind: PlaceKind | null): void {
  useEffect(() => (kind === null ? undefined : utter(kind, document, ({ sound, rate }) => { if (!taken()) sayTouch("back", { kind: "control", id: `${PLACE}${sound}@${rate.toFixed(3)}` }); })), [kind]);
}
