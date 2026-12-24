// The act's map, pulled up over any page of a run by its sign at the corner (corner.tsx) or its key: the same map as the
// page between fights, in the same place, whole, where she stands, the ways open from there and who waits at the act's end,
// each thing on it saying what it is. Looked at and nothing more: no press on it goes anywhere, and the page under it
// stands as it was.
//
// It lies in the shell's drawer (ui/Drawer.tsx), which gives it the whole page down to the kerb (`mapPlace`) and shuts by its
// own key, by Escape and by a press beside it: on the kerb. A fight has its kerb higher up, so there the map brings the length
// of stone it ends on.

import type { ReactNode } from "react";
import { useDesignBox } from "../../../packages/shell/src/app/box.ts";
import type { DesignBox, MapFacts, Rect, Size, ViewProps } from "../../../packages/shell/src/game.ts";
import { type Reads, layerOf, readsOf } from "./grid.tsx";
import { KerbStone, kerbH, kerbOf } from "./kerb.tsx";
import { DRAWER, type Shape, pageObs } from "./shape.tsx";
import { tailW } from "./way-on.tsx";

/** The room the act's map has on every page: across the page, down to the kerb. */
export const mapRoom = (box: DesignBox): Size => ({ w: box.size.w, h: box.size.h - kerbH(box) });
/** Where it lies over a page (game.ts `Views.full`). */
export const mapPlace = (box: DesignBox): Rect => ({ x: 0, y: 0, ...mapRoom(box) });

/** What the map is drawn with, whichever form draws it. */
type Drawn = { readonly map: MapFacts; readonly open: Readonly<Record<string, never>>; readonly looked: true; readonly act: number; readonly reads: Reads; readonly room: Size };

export function MapOver(props: ViewProps<Shape> & { readonly children: (map: Drawn) => ReactNode }) {
  // `props.box` is what the cards on offer leave of the page beside them.
  const whole = useDesignBox() ?? props.box, m = props.model, o = pageObs(m), map = layerOf(m).map;
  if (o === null || map === undefined) return null;
  const room = mapRoom(props.box), kerb = kerbOf(props.box);
  return (
    <>
      {/* At a Rest she chooses first: the ways on from there are lit all the same, since that is what she chooses by. */}
      {props.children({ map: map.after === undefined ? map : { ...map, next: map.after }, open: {}, looked: true, act: o.run.act, reads: readsOf(o.run, m.came), room })}
      {/* What sticks up over the kerb is the page's (its way on): under the map it's put away, and the stone goes on where it stood. */}
      {o.screen.view !== "encounter" && (
        <div data-kerb-end="" style={{ position: "absolute", right: 0, top: room.h, width: tailW(whole), height: props.box.size.h - room.h, overflow: "hidden", pointerEvents: "none" }}>
          <div style={{ position: "absolute", right: 0, top: 0, width: whole.size.w, height: "100%" }}>
            <KerbStone {...kerb} />
          </div>
        </div>
      )}
      {o.screen.view === "encounter" && (
        <div style={{ position: "absolute", left: 0, right: 0, top: room.h, height: props.box.size.h - room.h, pointerEvents: "none" }}>
          <KerbStone {...kerb} />
        </div>
      )}
    </>
  );
}
