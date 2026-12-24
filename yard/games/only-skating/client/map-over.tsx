// The act's map, pulled up over any page of a run by its sign at the corner (corner.tsx) or its key: the same map as the
// page between fights, in the same place, whole, where she stands, the ways open from there and who waits at the act's end,
// each thing on it saying what it is. Looked at and nothing more: no press on it goes anywhere, and the page under it
// stands as it was.
//
// It lies in the shell's drawer (ui/Drawer.tsx), which shuts by its own key, by Escape and by a press beside it: on the kerb,
// as every page's lies there. A fight has its kerb higher up, so there the map brings the length of stone it ends on.

import type { ReactNode } from "react";
import type { DesignBox, Size, ViewProps } from "../../../packages/shell/src/game.ts";
import type { MapFacts } from "../../../packages/shell/src/ui/RunMap.tsx";
import { type Reads, layerOf, readsOf } from "./grid.tsx";
import { KERB, KERB_H, KerbStone, PHONE_KERB_H } from "./kerb.tsx";
import { DRAWER, type Shape, pageObs } from "./shape.tsx";

/** The room the act's map has on every page: across the page, down to the kerb. */
export const mapRoom = (box: DesignBox): Size => ({ w: box.size.w, h: box.size.h - (box.form === "phone" ? PHONE_KERB_H : KERB_H) });

/** What the map is drawn with, whichever form draws it. */
type Drawn = { readonly map: MapFacts; readonly open: Readonly<Record<string, never>>; readonly looked: true; readonly act: number; readonly reads: Reads; readonly room: Size };

/** The shell's drawer as this map's: the whole page, with nothing of its own drawn. Its kerb is dead to a press, which falls to what lies beside it. */
const AT = `[data-region="drawer-${DRAWER.map}"]`;
const WHOLE = `
${AT} { inset: 0 !important; width: auto !important; padding: 0 !important; border: none !important; background: none !important; box-shadow: none !important; pointer-events: none; }
${AT} > .row:first-child { display: none; }
${AT} [data-map-over] { pointer-events: auto; }
`;

export function MapOver(props: ViewProps<Shape> & { readonly children: (map: Drawn) => ReactNode }) {
  const m = props.model, o = pageObs(m), map = layerOf(m).map;
  if (o === null || map === undefined) return null;
  const room = mapRoom(props.box), kerb = KERB[props.box.form ?? "desk"];
  return (
    <>
      <style>{WHOLE}</style>
      <div data-map-over="" style={{ height: room.h }}>{props.children({ map, open: {}, looked: true, act: o.run.act, reads: readsOf(o.run, m.came), room })}</div>
      {o.screen.view === "encounter" && (
        <div style={{ position: "relative", height: props.box.size.h - room.h }}>
          <KerbStone {...kerb} />
        </div>
      )}
    </>
  );
}
