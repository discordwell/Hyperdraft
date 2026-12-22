// How far this browser's player has come in the game: the furthest act a run here has reached. The wiki in the game opens
// a later act's foes by it (pages.ts `reachAct`; the file holds them back, packages/wiki/src/registry.ts `LaterPage`), and
// it is kept beside the save, since a foe of Act 2 is looked up most after the run that met it is lost.
// Pelagic's lead asked for it, 2026-12-22: "Pages held back by the act reached". Beside it, the foes that have stood in a
// fight here: what one comes back as when it falls has its page from then on (registry.ts `MetPage`).

import type { GameClient, GameShape, Namespace } from "../game.ts";
import { KEY, playable, storageKey } from "../game.ts";
import type { Store } from "../app/store.ts";
import type { KeyValueStore } from "../session/save.ts";
import { foesStood, reachAct } from "./pages.ts";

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

/** The foes kept as having stood in a fight in this browser, by id; none where none are, or they cannot be read. */
export function readStood(store: KeyValueStore | null, ns: Namespace): readonly string[] {
  try {
    const ids: unknown = JSON.parse(store?.getItem(storageKey(ns, KEY.stood)) ?? "[]");
    return Array.isArray(ids) ? ids.filter((id) => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function writeStood(store: KeyValueStore | null, ns: Namespace, ids: ReadonlySet<string>): void {
  try {
    store?.setItem(storageKey(ns, KEY.stood), JSON.stringify([...ids]));
  } catch {
    // As the act: kept for this page only.
  }
}

/** The chassis's observation, out of the game's own where it wraps it. */
const chassisOf = (game: GameClient<GameShape>, obs: unknown): unknown => game.sort?.observation?.(obs as never) ?? obs;

/** The foes that stand in the fight on the page, by id. */
export function foesOf(game: GameClient<GameShape>, obs: unknown): readonly string[] {
  if (obs === null || obs === undefined) return [];
  const { enemies } = (chassisOf(game, obs) as { readonly screen?: { readonly enemies?: unknown } }).screen ?? {};
  return Array.isArray(enemies) ? enemies.flatMap((e: { readonly enemy?: unknown } | null) => (typeof e?.enemy === "string" ? [e.enemy] : [])) : [];
}

/**
 * The act the run on the page stands in: as the game tells its music (`GameAudio.at`), else as the chassis's observation
 * holds it (`SortParts.observation`, where the game's own wraps it). Null before a run, and where neither says one.
 */
export function actOf(game: GameClient<GameShape>, obs: unknown): number | null {
  if (obs === null || obs === undefined) return null;
  const told = playable(game.audio) ? game.audio.at?.(obs as never).act : null;
  if (isAct(told)) return told;
  const chassis = chassisOf(game, obs) as { readonly run?: { readonly act?: unknown } };
  return isAct(chassis.run?.act) ? chassis.run.act : null;
}

/** Opens the wiki's pages by the act and the foes kept in this browser, and then by each act and each foe the page's run comes to. */
export function followActs(store: Store<GameShape>): () => void {
  const kept = store.deviceStore();
  const { ns } = store.game;
  let furthest = readReached(kept, ns);
  reachAct(furthest);
  const stood = new Set(readStood(kept, ns));
  foesStood([...stood]);
  const look = (): void => {
    // A fixture's run is nobody's: it opens its act's pages on this page and keeps nothing.
    const { obs } = store.getSnapshot();
    const fresh = foesOf(store.game, obs).filter((id) => !stood.has(id));
    if (fresh.length > 0) {
      for (const id of fresh) stood.add(id);
      if (store.sessionMode() === "run") writeStood(kept, ns, stood);
      foesStood(fresh);
    }
    const act = actOf(store.game, obs);
    if (act === null || act <= furthest) return;
    furthest = act;
    if (store.sessionMode() === "run") writeReached(kept, ns, act);
    reachAct(act);
  };
  look();
  return store.subscribe(look);
}
