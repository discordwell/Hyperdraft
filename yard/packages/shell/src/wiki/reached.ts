// How far this browser's player has come in the game: the furthest act a run here has reached. The wiki in the game opens
// a later act's foes by it (pages.ts `reachAct`; the file holds them back, packages/wiki/src/registry.ts `LaterPage`), and
// it is kept beside the save, since a foe of Act 2 is looked up most after the run that met it is lost.
// Pelagic's lead asked for it, 2026-12-22: "Pages held back by the act reached".

import type { GameClient, GameShape, Namespace } from "../game.ts";
import { KEY, playable, storageKey } from "../game.ts";
import type { Store } from "../app/store.ts";
import type { KeyValueStore } from "../session/save.ts";
import { reachAct } from "./pages.ts";

const isAct = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n > 0;

/** The furthest act kept in this browser; 1 where none is, or it cannot be read. */
export function readReached(store: KeyValueStore | null, ns: Namespace): number {
  try {
    const n = Number(store?.getItem(storageKey(ns, KEY.reached)) ?? 1);
    return isAct(n) ? n : 1;
  } catch {
    return 1;
  }
}

export function writeReached(store: KeyValueStore | null, ns: Namespace, act: number): void {
  try {
    store?.setItem(storageKey(ns, KEY.reached), String(act));
  } catch {
    // As the settings: a blocked store keeps it for this page only.
  }
}

/**
 * The act the run on the page stands in: as the game tells its music (`GameAudio.at`), else as the chassis's observation
 * holds it (`SortParts.observation`, where the game's own wraps it). Null before a run, and where neither says one.
 */
export function actOf(game: GameClient<GameShape>, obs: unknown): number | null {
  if (obs === null || obs === undefined) return null;
  const told = playable(game.audio) ? game.audio.at?.(obs as never).act : null;
  if (isAct(told)) return told;
  const chassis = (game.sort?.observation?.(obs as never) ?? obs) as { readonly run?: { readonly act?: unknown } };
  return isAct(chassis.run?.act) ? chassis.run.act : null;
}

/** Opens the wiki's pages by the act kept in this browser, and then by each act the page's run comes to. */
export function followActs(store: Store<GameShape>): () => void {
  const kept = store.deviceStore();
  const { ns } = store.game;
  let furthest = readReached(kept, ns);
  reachAct(furthest);
  const look = (): void => {
    // A fixture's run is nobody's: it opens its act's pages on this page and keeps nothing.
    const act = actOf(store.game, store.getSnapshot().obs);
    if (act === null || act <= furthest) return;
    furthest = act;
    if (store.sessionMode() === "run") writeReached(kept, ns, act);
    reachAct(act);
  };
  look();
  return store.subscribe(look);
}
