// The wiki inside the game. `<Handbook />` stands once on every page: when anything opens the shell's Rules panel (the
// "?" on the bar, a word, a card or a souvenir pointed at), the handbook opens in its place, at the same page. The run
// under it does not move.

import { useEffect, useSyncExternalStore } from "react";
import type { OfRun } from "../../wiki/hers.ts";
import { restComes, useRest } from "../behind.ts";
import type { OnPage } from "./signs.tsx";
import { hear, way } from "./way.ts";

/** `run`: the run it is opened in, so that what she has is marked and can be sifted by; none on the title page. Its pages are behind the title (`behind.ts`): asked for sooner, it opens as they come. */
export function Handbook({ run = null, over = null }: { readonly run?: (OfRun & OnPage) | null; /** What lies open over the page: its signs are asked for then. */ readonly over?: "her" | "map" | null }) {
  const open = useSyncExternalStore(hear, () => way).length > 0, rest = useRest();
  useEffect(() => { if (open) void restComes(); }, [open]);
  return open && rest !== null ? <rest.Wiki run={run} over={over} /> : null;
}
