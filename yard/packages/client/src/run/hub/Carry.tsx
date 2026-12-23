// The map of Harrow is one sheet of paper: it comes off the office's wall over the page as he opens it, and goes back up on
// the wall as he puts it away or comes home by it. A quarter of it, and whoever calls of a morning, slide over the page he
// is on and off it again. A night's picture fades into the office, where the morning comes (Dawn.tsx). The page a sheet goes over, or leaves, stands under it meanwhile; the page he has come to takes
// his presses from the first frame.

import type { CSSProperties, ReactNode } from "react";
import { useRef, useState } from "react";
import { usePace } from "../../shared/app/pace.ts";
import type { Frame } from "../../shared/layout/screens.ts";
import { officeNow } from "./city.ts";
import { inPic, officeRect } from "./Office.tsx";
import { useHold } from "./parts.tsx";

/** `night`: a day off's picture; `close`: a case's. */
export type Place = "close" | "night" | "walk" | "caller" | "map" | "district" | "office";

/** How long the map takes off the wall, and back up on it, in ms at Normal. */
export const MAP_COMES = 280;
export const MAP_GOES = 240;
/** How long a page takes to slide over another, and off it, in ms at Normal (style.ts `.laid`). */
const SLIDES = 240;
const LEAVES = 160;
/** How long a night's picture takes to fade (style.ts `sheet-fades`). */
const FADES = 200;

type Way = { readonly under: Place; readonly sheet: Place; readonly comes: boolean; readonly by: "wall" | "side" | "light" };

const wayOf = (from: Place, to: Place): Way | null =>
  from === "office" && to === "map" ? { under: "office", sheet: "map", comes: true, by: "wall" }
  : (from === "map" || from === "walk") && to === "office" ? { under: "office", sheet: from, comes: false, by: "wall" }
  : from === "night" && to === "office" ? { under: "office", sheet: "night", comes: false, by: "light" }
  : (to === "caller" && from !== "close") || (from === "map" && to === "district") ? { under: from, sheet: to, comes: true, by: "side" }
  : from === "caller" || (from === "district" && (to === "map" || to === "office")) ? { under: to, sheet: from, comes: false, by: "side" }
  : null;

const lasts = (w: Way): number => (w.by === "light" ? FADES : w.by === "side" ? (w.comes ? SLIDES : LEAVES) : w.comes ? MAP_COMES : MAP_GOES);

export function Carry(props: { readonly place: Place; readonly frame: Frame; readonly page: (place: Place, is: { readonly left: boolean; readonly under: boolean; readonly dawn: boolean }) => ReactNode }) {
  const pace = usePace();
  const [now, setNow] = useState<{ readonly place: Place; readonly way: Way | null }>({ place: props.place, way: null });
  // Read as it is drawn, so the page left is never gone for a frame.
  const seen = now.place === props.place ? now : { place: props.place, way: pace === 0 ? null : wayOf(now.place, props.place) };
  if (seen !== now) setNow(seen);
  const way = seen.way;
  useHold(way === null ? null : lasts(way) * pace, () => setNow((n) => ({ ...n, way: null })), way);
  const { size } = props.frame;
  const pic = officeRect(props.frame);
  const wall = inPic(pic, officeNow().wallMap);
  const onWall = { "--wall": `translate(${pic.x + wall.x}px, ${pic.y + wall.y}px) scale(${wall.w / size.w}, ${wall.h / size.h})` } as CSSProperties;
  // Whoever has had his answer is not in the run any more: his page leaves as it last stood.
  const stood = useRef(new Map<Place, ReactNode>());
  return (way === null ? [props.place] : [way.under, way.sheet]).map((p) => {
    const sheet = p === way?.sheet;
    const shows = props.page(p, { left: p !== props.place, under: way !== null && !sheet, dawn: way?.by === "light" && !sheet }) ?? stood.current.get(p) ?? null;
    stood.current.set(p, shows);
    const by = !sheet ? { style: { display: "contents" } } : way!.by === "wall" ? { className: "carried", "data-comes": String(way!.comes), style: onWall } : { className: "laid", "data-laid": way!.by === "light" ? "fades" : way!.comes ? "comes" : "leaves" };
    return (
      <div key={p} inert={p !== props.place} {...by}>
        {shows}
      </div>
    );
  });
}
