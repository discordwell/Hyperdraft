// A thing bought is put back on its shelf for what it cost (2026-12-23, a stranger: "in the shop one click bought the Moray
// while I was still comparing, with no way back"): pressed again where it hung. UNDO takes back steps from the last one on,
// so everything since the buy is taken back with it and done again without it. What can still be put back is the engine's
// to say (`PgObs.shopped`): a practice paid for is for good, and with it what was bought before it.

import type { Store } from "../../../packages/shell/src/app/store.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { untold } from "./homing.tsx";
import type { Shape } from "./shape.tsx";
import { moveKey } from "./shape.tsx";

/** Whether a step sent a card home. */
const sends = (key: ActionKey): boolean => key.startsWith(moveKey(0, "home").slice(0, -1));

/** Puts back what the step `key` bought. One who was sent home for it comes along again. */
export function putBack(store: Pick<Store<Shape>, "obs" | "send">, key: ActionKey): void {
  const asked = (): boolean => (store.obs()?.deck?.asks.length ?? 0) > 0;
  const since = store.obs()?.shopped ?? [];
  if (!since.includes(key)) return;
  untold(() => {
    const again: { readonly key: ActionKey; readonly forOne: boolean }[] = [];
    for (const k of [...since].reverse()) {
      if (store.send({ kind: "undo" }) !== null) return;
      if (k === key) break;
      again.unshift({ key: k, forOne: sends(k) && asked() });
    }
    for (const k of again) if (!k.forOne || asked()) store.send({ kind: "act", key: k.key });
  });
}
