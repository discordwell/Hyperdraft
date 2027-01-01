// The act's map, pulled up over any page of a run by its sign at the corner (corner.tsx) or its key: the same map as the
// page between fights, in the same place, whole, where she stands, the ways open from there and who waits at the act's end,
// each thing on it saying what it is. Looked at and nothing more: no press on it goes anywhere, and the page under it
// stands as it was.
//
// It lies in the shell's drawer (ui/Drawer.tsx), which gives it the whole page down to the kerb (`mapPlace`) and shuts by its
// own key, by Escape and by a press beside it: on the kerb. The page's way on stands up over the kerb and is put away for as
// long (way-on.tsx `Tail`). A fight has its kerb higher up, so there the map brings the length of stone it ends on. The cards
// she chooses between on the page under it hang beside it (map-offers.tsx).

import type { ReactNode } from "react";
import type { DesignBox, MapFacts, Rect, Size, ViewProps } from "../../../packages/shell/src/game.ts";
import { useOffered } from "../../../packages/shell/src/ui/Offered.tsx";
import type { StoodAt } from "./daemons-seen.ts";
import { stoodAt } from "./daemons-seen.ts";
import { walkedIn } from "./diary.ts";
import { type Reads, layerOf, readsOf } from "./grid.tsx";
import { KerbStone, kerbH, kerbOf } from "./kerb.tsx";
import { MapOffers, offersLay } from "./map-offers.tsx";
import { RoadOfRun } from "./road.tsx";
import { type Shape, pageObs } from "./shape.tsx";
import { Wall } from "./wall.tsx";

/** The room the act's map has on every page: across the page, down to the kerb. */
export const mapRoom = (box: DesignBox): Size => ({ w: box.size.w, h: box.size.h - kerbH(box) });
/** Where it lies over a page (game.ts `Views.full`). */
export const mapPlace = (box: DesignBox): Rect => ({ x: 0, y: 0, ...mapRoom(box) });

/** What the map is drawn with, whichever form draws it. */
type Drawn = { readonly map: MapFacts; readonly open: Readonly<Record<string, never>>; readonly looked: true; readonly fell: boolean; readonly act: number; readonly reads: Reads; readonly his: StoodAt; readonly room: Size };

export function MapOver(props: ViewProps<Shape> & { readonly children: (map: Drawn) => ReactNode }) {
  const m = props.model, o = pageObs(m), map = layerOf(m).map, faces = useOffered();
  if (o === null || map === undefined) return null;
  const room = mapRoom(props.box), walked = o.screen.view === "over" ? (o.diary?.walked ?? []) : [];
  // A run that has ended has its whole road here, once it went past its first act.
  if (o.screen.view === "over" && walked.length > 0)
    return (
      <div style={{ position: "relative", width: room.w, height: room.h, background: "var(--back)" }}>
        <Wall {...room} />
        <div style={{ position: "absolute", inset: 0 }}><RoadOfRun acts={[...walked, walkedIn(o.run)]} lost={o.screen.result !== "won"} reads={readsOf(o, m.came)} kinds={map.kinds} room={room} /></div>
      </div>
    );
  const kerb = kerbOf(props.box), lay = offersLay(faces.length, room.h, props.box.form === "phone"), left = lay?.w ?? 0;
  return (
    <>
      <div style={{ position: "relative", width: room.w, height: room.h, background: "var(--back)" }}>
        <Wall {...room} />
        {lay !== null && <MapOffers faces={faces} lay={lay} high={room.h} />}
        <div style={{ position: "absolute", left, top: 0 }}>
          {/* At a Rest she chooses first: the ways on from there are lit all the same, since that is what she chooses by. After a run lost in its first act none is: she fell where she stands. */}
          {props.children({ map: o.screen.view === "over" ? { ...map, next: [] } : map.after === undefined ? map : { ...map, next: map.after }, open: {}, looked: true, fell: o.screen.view === "over" && o.screen.result !== "won", act: o.run.act, reads: readsOf(o, m.came), his: stoodAt(o), room: { w: room.w - left, h: room.h } })}
        </div>
      </div>
      {o.screen.view === "encounter" && (
        <div style={{ position: "absolute", left: 0, right: 0, top: room.h, height: props.box.size.h - room.h, pointerEvents: "none" }}>
          <KerbStone {...kerb} />
        </div>
      )}
    </>
  );
}
