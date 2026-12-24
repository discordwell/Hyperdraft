// A thing bought is put back on its shelf for what it cost (2026-12-23, a stranger: "in the shop one click bought the Moray
// while I was still comparing, with no way back"): pressed again where it hung; and a card taken after a hunt, where it is
// asked who stays home for it. UNDO takes back steps from the last one on,
// so everything since then is taken back with it and done again without it. What can still be put back is the engine's
// to say (`PgObs.undoable`): all she chose since she came to this stop (the owner, 2026-12-24).

import type { Store } from "../../../packages/shell/src/app/store.ts";
import type { ActionKey } from "../../../packages/shell/src/game.ts";
import { untold } from "./homing.tsx";
import type { Shape } from "./shape.tsx";
import { moveKey } from "./shape.tsx";

/** What a press on its empty place, or on who came, does. */
export const backSays = (name: string): string => `Put ${name} back`;

/** Whether a step sent a card home. */
const sends = (key: ActionKey): boolean => key.startsWith(moveKey(0, "home").slice(0, -1));

/**
 * A step's key with the card it names by its new number, or null where that card is no longer hers. A card is numbered as it
 * comes, so what is bought again after another was put back has another number, and a practice of it was meant for it.
 */
function renamed(key: ActionKey, now: ReadonlyMap<number, number | null>): ActionKey | null {
  const [, at, uid] = /^(.*:)(\d+)$/.exec(key) ?? [];
  const is = uid === undefined ? undefined : now.get(Number(uid));
  return is === undefined ? key : is === null ? null : (`${at}${is}` as ActionKey);
}

/** Puts back what the step `key` bought or took. One who was sent home for it comes along again, and a practice of it is paid back with it. */
export function putBack(store: Pick<Store<Shape>, "obs" | "send">, key: ActionKey): void {
  const asked = (): boolean => (store.obs()?.deck?.asks.length ?? 0) > 0;
  const since = store.obs()?.undoable ?? [];
  if (!since.includes(key)) return;
  const hers = (): readonly number[] => (store.obs()?.run.deck ?? []).map((c) => c.uid as number).sort((a, b) => a - b);
  const without = (all: readonly number[], had: readonly number[]): readonly number[] => all.filter((uid) => !had.includes(uid));
  untold(() => {
    const again: { readonly key: ActionKey; readonly forOne: boolean; readonly brought: readonly number[] }[] = [];
    const now = new Map<number, number | null>();
    for (const k of [...since].reverse()) {
      const after = hers();
      if (store.send({ kind: "undo" }) !== null) return;
      const brought = without(after, hers());
      if (k === key) {
        for (const uid of brought) now.set(uid, null);
        break;
      }
      again.unshift({ key: k, forOne: sends(k) && asked(), brought });
    }
    for (const k of again) {
      const is = renamed(k.key, now);
      if (is === null || (k.forOne && !asked())) continue;
      const had = hers();
      store.send({ kind: "act", key: is });
      const came = without(hers(), had);
      k.brought.forEach((uid, i) => now.set(uid, came[i] ?? null));
    }
  });
}
