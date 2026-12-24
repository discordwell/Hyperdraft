// The gang's drawer (her cards at the page's top right open it, or D: corner.tsx): the deck's page (going.tsx), where she
// sees her cards and, between fights, chooses which go down with her; in a fight, her piles (piles.tsx), which a press on a
// pile opens too. The map can be called up over it as over any page, and it stands as it was when that goes.

import { useState } from "react";
import type { ViewProps } from "../../../packages/shell/src/game.ts";
import { Corner, useCornerKeys } from "./corner.tsx";
import { DECK_WORDS } from "./deck.tsx";
import { Going } from "./going.tsx";
import { MapOver } from "./map-over.tsx";
import { Piles } from "./piles.tsx";
import type { Shape } from "./shape.tsx";
import { pageObs } from "./shape.tsx";

/** The words the gang's page says. */
export const GANG_WORDS = DECK_WORDS;

export function GangDrawer(props: ViewProps<Shape>) {
  const [map, setMap] = useState(false);
  const o = pageObs(props.model);
  return (
    <>
      {props.model.obs?.screen.view === "encounter" ? <Piles {...props} /> : <Going {...props} />}
      {o !== null && !map && <GangCorner {...props} map={o.run.map !== undefined} onMap={() => setMap(true)} />}
      {map && <MapOver {...props} escapes onDeck={() => setMap(false)} onClose={() => setMap(false)} />}
    </>
  );
}

/** The run's signs on it: her cards' puts it away, the map's opens the map over it. */
function GangCorner(props: ViewProps<Shape> & { readonly map: boolean; readonly onMap: () => void }) {
  const shut = (): void => void props.send({ kind: "drawer", open: null });
  const onMap = props.map ? props.onMap : () => undefined;
  useCornerKeys({ deck: shut, map: onMap });
  return <Corner box={props.box} map={props.map ? "opens" : null} open="deck" asks={props.model.local.asks} send={props.send} onMap={onMap} onDeck={shut} />;
}
