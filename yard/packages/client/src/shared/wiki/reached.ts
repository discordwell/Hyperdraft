// How far this browser's player has come: the wiki's file holds a later act's enemies back (the registry's `LaterPage`),
// and their pages open here once a run has come to their act. The act and its key are the kit's own (the shell's
// wiki/reached.ts and wiki/pages.ts), as the runs remembered are (session/past.ts).

import { namespaceOf } from "../../../../shell/src/game.ts";
import type { KeyValueStore } from "../../../../shell/src/session/save.ts";
import { reachAct } from "../../../../shell/src/wiki/pages.ts";
import { readReached, writeReached } from "../../../../shell/src/wiki/reached.ts";
import type { Store } from "../app/store.ts";

const NS = namespaceOf("noir");

/** Opens the pages by the act kept in this browser, then by each act the page's run comes to; a run that is not the player's own keeps nothing. */
export function followActs(store: Store, storage: KeyValueStore | null): () => void {
  let furthest = readReached(storage, NS);
  reachAct(furthest);
  const look = (): void => {
    const s = store.getSnapshot();
    const act = s.obs?.run.act ?? 1;
    if (act <= furthest) return;
    furthest = act;
    if (s.mode === "run") writeReached(storage, NS, act);
    reachAct(act);
  };
  look();
  return store.subscribe(look);
}
