// The screen between cases (office-and-city.md §1.1): where the player stands, the close scene, the walk home, the
// office (with its case file), the map, or a district; a day off's look over it (the owner, 2026-12-06), and Rest's
// scene over it while a rest plays. The rules see only the actions taken from these places; the places are the
// client's.

import { useSnap } from "../../shared/app/context.tsx";
import type { Frame } from "../../shared/layout/screens.ts";
import { Rest } from "../Rest.tsx";
import { CityMap } from "./CityMap.tsx";
import { Close, Walk } from "./Close.tsx";
import { DayOffLook } from "./dayoff.tsx";
import { District } from "./District.tsx";
import { Office } from "./Office.tsx";

export function Hub(props: { readonly frame: Frame }) {
  const snap = useSnap();
  const h = snap.hub;
  const body =
    h.at === "close" && snap.told?.scene != null ? (
      <Close frame={props.frame} />
    ) : h.at === "walk" ? (
      <Walk frame={props.frame} />
    ) : h.at === "map" ? (
      <CityMap frame={props.frame} />
    ) : h.at === "district" ? (
      <District frame={props.frame} district={h.district} />
    ) : (
      <Office frame={props.frame} file={h.at === "file"} />
    );
  return (
    <div data-region="board" data-hub-at={h.at} className="hub" style={{ background: "var(--ink)" }}>
      {body}
      {snap.ask !== null && !snap.busy && <DayOffLook off={snap.ask} frame={props.frame} />}
      {snap.resting && <Rest />}
    </div>
  );
}
