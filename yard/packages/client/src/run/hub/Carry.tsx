// The map of Harrow is one sheet of paper: it comes off the office's wall over the page as he opens it, and goes back up on
// the wall as he puts it away or comes home by it. A quarter of it, and whoever calls of a morning, slide over the page he
// is on and off it again. A night's picture fades into the office, where the morning comes (Dawn.tsx). What a case found goes
// small and round onto the case's own pin on the map (Close.tsx). The page a sheet goes over, or leaves, stands under it
// meanwhile; the page he has come to takes his presses from the first frame. His pad and his deck are on neither: they lie
// over both and go their own way (HisGoes.tsx).

import type { CSSProperties, ReactNode } from "react";
import { useRef, useState } from "react";
import { useSnap } from "../../shared/app/context.tsx";
import { usePace } from "../../shared/app/pace.ts";
import type { Frame } from "../../shared/layout/screens.ts";
import { dayStill } from "../../shared/ui/His.tsx";
import { officeNow } from "./city.ts";
import { mapRect } from "./CityMap.tsx";
import type { HisAt } from "./HisGoes.tsx";
import { HisGoes } from "./HisGoes.tsx";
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
/** How long what was found takes to its pin on the map, in ms at Normal. */
export const PIN_TAKES = 240;

type Way = { readonly under: Place; readonly sheet: Place; readonly comes: boolean; readonly by: "wall" | "side" | "light" | "pin" };

const wayOf = (from: Place, to: Place): Way | null =>
  from === "office" && to === "map" ? { under: "office", sheet: "map", comes: true, by: "wall" }
  : (from === "map" || from === "walk") && to === "office" ? { under: "office", sheet: from, comes: false, by: "wall" }
  : from === "close" && to === "walk" ? { under: "walk", sheet: "close", comes: false, by: "pin" }
  : from === "night" && to === "office" ? { under: "office", sheet: "night", comes: false, by: "light" }
  : (to === "caller" && from !== "close") || (from === "map" && to === "district") ? { under: from, sheet: to, comes: true, by: "side" }
  : from === "caller" || (from === "district" && (to === "map" || to === "office")) ? { under: to, sheet: from, comes: false, by: "side" }
  : null;

const lasts = (w: Way): number => (w.by === "light" ? FADES : w.by === "pin" ? PIN_TAKES : w.by === "side" ? (w.comes ? SLIDES : LEAVES) : w.comes ? MAP_COMES : MAP_GOES);

/** The pages he comes home by: the day whose case or night they end is still on his pad. */
const HOMEWARD: ReadonlySet<Place> = new Set(["close", "night", "walk"]);

/** `his`: where his pad and his deck are on the page he is on. */
export function Carry(props: { readonly place: Place; readonly his: HisAt; readonly frame: Frame; readonly page: (place: Place, is: { readonly left: boolean; readonly under: boolean; readonly dawn: boolean }) => ReactNode }) {
  const pace = usePace();
  const day = useSnap().shown?.run.day ?? 1;
  const [now, setNow] = useState<{ readonly place: Place; readonly his: HisAt; readonly way: (Way & { readonly his: HisAt; readonly from: Place }) | null }>({ place: props.place, his: props.his, way: null });
  // Read as it is drawn, so the page left is never gone for a frame.
  const goes = pace === 0 ? null : wayOf(now.place, props.place);
  const seen = now.place !== props.place ? { place: props.place, his: props.his, way: goes === null ? null : { ...goes, his: now.his, from: now.place } } : now.his !== props.his ? { ...now, his: props.his } : now;
  if (seen !== now) setNow(seen);
  const way = seen.way;
  useHold(way === null ? null : lasts(way) * pace, () => setNow((n) => ({ ...n, way: null })), way);
  const pic = officeRect(props.frame);
  const wall = inPic(pic, officeNow().wallMap);
  // The painted map comes to lie on the wall's own, roof on roof; what the page has beside the painting stays behind.
  const map = mapRect(props.frame);
  const k = { x: wall.w / map.w, y: wall.h / map.h };
  const beside = { x: Math.max(0, map.x), y: Math.max(0, map.y) };
  const onWall = {
    "--wall": `translate(${pic.x + wall.x - map.x * k.x}px, ${pic.y + wall.y - map.y * k.y}px) scale(${k.x}, ${k.y})`,
    ...(beside.x + beside.y > 0 ? { clipPath: `inset(${beside.y}px ${beside.x}px)` } : {}),
  } as CSSProperties;
  // Whoever has had his answer is not in the run any more: his page leaves as it last stood.
  const stood = useRef(new Map<Place, ReactNode>());
  const pages = (way === null ? [props.place] : [way.under, way.sheet]).map((p) => {
    const sheet = p === way?.sheet;
    const shows = props.page(p, { left: p !== props.place, under: way !== null && !sheet, dawn: way?.by === "light" && !sheet }) ?? stood.current.get(p) ?? null;
    stood.current.set(p, shows);
    const by = !sheet ? { style: { display: "contents" } } : way!.by === "wall" ? { className: "carried", "data-comes": String(way!.comes), style: onWall } : { className: "laid", "data-laid": way!.by === "light" ? "fades" : way!.by === "pin" ? "pin" : way!.comes ? "comes" : "leaves" };
    return (
      <div key={p} inert={p !== props.place} data-his={way === null ? undefined : "away"} {...by}>
        {shows}
      </div>
    );
  });
  return (
    <>
      {pages}
      {way !== null && <HisGoes key={`his.${way.from}.${props.place}`} from={way.his} to={props.his} ms={lasts(way)} day={HOMEWARD.has(way.from) ? dayStill(day) : undefined} frame={props.frame} />}
    </>
  );
}
