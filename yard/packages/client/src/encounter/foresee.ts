// What he may take up next is thought through while he looks at his hand: where each card goes, and what would be true with
// it there (places.ts). A lift asks the rules for five to ten turns played to their end, and asked all at once they hold the
// first frame of it. The session keeps each answer until something is done (session.ts `cached`), so the lift finds them.

import { useEffect } from "react";
import type { CardUid } from "@yard/core";
import { useSnap, useStore } from "../shared/app/context.tsx";
import { spare } from "../shared/app/spare.ts";
import type { Store } from "../shared/app/store.ts";
import { currentModel } from "./model.ts";
import type { EncounterModel } from "./model.ts";
import { asks } from "./places.ts";

/** How long it thinks in one moment to spare, ms: a frame has room for that beside its own work. */
const AT_ONCE = 4;

/** All he can take up, as it lies: the hand, who owes him one, and the front one of those he has seen. What is in the slots is still the hand's. */
const liftable = (m: EncounterModel): readonly CardUid[] => [...m.enc.hand, ...(m.enc.rack ?? []).map((f) => f.card), ...m.enc.window.slice(0, 1)].map((c) => c.uid as CardUid);

/** Asks for every card, a few questions in each moment `wait` gives, for as long as `on` says that the turn stands as it did. */
export async function foresee(store: Store, m: EncounterModel, wait: () => Promise<void>, on: () => boolean): Promise<void> {
  const all = (function* () { for (const uid of liftable(m)) yield* asks(store, m, uid); })();
  for (;;) {
    await wait();
    const until = performance.now() + AT_ONCE;
    do {
      if (!on() || all.next().done === true) return;
    } while (performance.now() < until);
  }
}

/** Thinks ahead whenever the turn has come to rest. */
export function useForesight(settled: boolean): void {
  const store = useStore();
  const { revision, staging } = useSnap();
  useEffect(() => {
    if (!settled) return;
    let on = true;
    const m = currentModel(store);
    if (m !== null) void foresee(store, m, spare, () => on);
    return () => void (on = false);
  }, [settled, revision, staging]);
}
