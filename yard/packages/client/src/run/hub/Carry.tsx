// The map of Harrow is one sheet of paper: it comes off the office's wall over the page as he opens it, and goes back up on
// the wall as he puts it away or comes home by it. The page it goes over, or leaves, stands under it meanwhile; the page he
// has come to takes his presses from the first frame.

import type { CSSProperties, ReactNode } from "react";
import { useState } from "react";
import { usePace } from "../../shared/app/pace.ts";
import type { Frame } from "../../shared/layout/screens.ts";
import { officeNow } from "./city.ts";
import { inPic, officeRect } from "./Office.tsx";
import { useHold } from "./parts.tsx";

export type Place = "close" | "walk" | "caller" | "map" | "district" | "office";

/** How long the map takes off the wall, and back up on it, in ms at Normal. */
export const MAP_COMES = 280;
export const MAP_GOES = 240;

type Way = { readonly under: Place; readonly sheet: Place; readonly comes: boolean };

const wayOf = (from: Place, to: Place): Way | null =>
  from === "office" && to === "map" ? { under: "office", sheet: "map", comes: true }
  : (from === "map" || from === "walk") && to === "office" ? { under: "office", sheet: from, comes: false }
  : null;

export function Carry(props: { readonly place: Place; readonly frame: Frame; readonly page: (place: Place, is: { readonly left: boolean; readonly under: boolean }) => ReactNode }) {
  const pace = usePace();
  const [now, setNow] = useState<{ readonly place: Place; readonly way: Way | null }>({ place: props.place, way: null });
  // Read as it is drawn, so the page left is never gone for a frame.
  const seen = now.place === props.place ? now : { place: props.place, way: pace === 0 ? null : wayOf(now.place, props.place) };
  if (seen !== now) setNow(seen);
  const way = seen.way;
  useHold(way === null ? null : (way.comes ? MAP_COMES : MAP_GOES) * pace, () => setNow((n) => ({ ...n, way: null })), way);
  const { size } = props.frame;
  const pic = officeRect(props.frame);
  const wall = inPic(pic, officeNow().wallMap);
  const onWall = { "--wall": `translate(${pic.x + wall.x}px, ${pic.y + wall.y}px) scale(${wall.w / size.w}, ${wall.h / size.h})` } as CSSProperties;
  return (way === null ? [props.place] : [way.under, way.sheet]).map((p) => {
    const sheet = p === way?.sheet;
    return (
      <div key={p} inert={p !== props.place} className={sheet ? "carried" : undefined} data-comes={sheet ? String(way?.comes) : undefined} style={sheet ? onWall : { display: "contents" }}>
        {props.page(p, { left: p !== props.place, under: way !== null && !sheet })}
      </div>
    );
  });
}
