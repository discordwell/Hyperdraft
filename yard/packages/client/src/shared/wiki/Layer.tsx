// The game's wiki over the page while it is open: its panel (Panel.tsx) comes behind the first scene, with the words it
// explains (app/parts.ts WIKI).

import { useSyncExternalStore } from "react";
import { useLater } from "../app/later.tsx";
import { WIKI } from "../app/parts.ts";
import { wiki } from "./store.ts";

export function WikiLayer() {
  const state = useSyncExternalStore(wiki.subscribe, wiki.get, wiki.get);
  const panel = useLater(WIKI, state !== null);
  return state === null || panel === null ? null : <panel.WikiPanel stack={state.stack} />;
}
