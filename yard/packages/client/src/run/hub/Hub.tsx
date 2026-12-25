// The screen between cases (office-and-city.md §1.1): where the player stands, the close scene, the walk home, the
// office (with its case file), the map, or a district; a day off's look over it (the owner, 2026-12-06), and Rest's
// scene over it while a rest plays. The rules see only the actions taken from these places; the places are the
// client's.

import { useState } from "react";
import { useSnap } from "../../shared/app/context.tsx";
import type { Frame } from "../../shared/layout/screens.ts";
import { toldDayOff } from "../../shared/session/journal.ts";
import type { Out } from "../Laid.tsx";
import { GROWS, Laid } from "../Laid.tsx";
import { Rest } from "../Rest.tsx";
import { Caller, isAnswer } from "./Caller.tsx";
import type { Place } from "./Carry.tsx";
import { Carry } from "./Carry.tsx";
import { CityMap } from "./CityMap.tsx";
import { Close, Walk } from "./Close.tsx";
import { DayOffLook } from "./dayoff.tsx";
import { District } from "./District.tsx";
import { HisGoes } from "./HisGoes.tsx";
import type { DayOffKind } from "./places.ts";
import { Office } from "./Office.tsx";

/** Where a day off's page comes out of: its sign on the map or its thing in the office, whichever is there. */
const outOf = (off: DayOffKind): Out => ({ of: () => document.querySelector(`[data-region="hub-place"] [data-ask-off="${off}"]`), as: off === "fence" ? "room" : off === "study" ? "light" : "place" });

export function Hub(props: { readonly frame: Frame }) {
  const snap = useSnap();
  const h = snap.hub;
  // A day off's page is on its way out of its place, or back into it: his pad and his deck lie over both meanwhile.
  const [moves, setMoves] = useState<"comes" | "leaves" | null>(null);
  // Whoever is waiting in the office is answered before anything else there can be done.
  const caller = snap.obs?.screen.view === "board" ? snap.obs.screen.caller : undefined;
  // His page stays until what the answer costs is paid and what it brings has come.
  const answering = snap.acting !== null && isAnswer(snap.acting);
  const place: Place = answering ? "caller" : h.at === "close" && snap.told?.scene != null ? (toldDayOff(snap.journal) ? "night" : "close") : h.at === "walk" ? "walk" : caller !== undefined ? "caller" : h.at === "map" || h.at === "district" ? h.at : "office";
  const page = (p: Place, is: { readonly left: boolean; readonly under: boolean; readonly dawn: boolean }) => {
    switch (p) {
      case "close":
      case "night":
        return <Close frame={props.frame} left={is.left} />;
      case "walk":
        return <Walk frame={props.frame} left={is.left} />;
      case "caller":
        return caller === undefined ? null : <Caller caller={caller} run={snap.obs!.run} frame={props.frame} />;
      case "map":
        return <CityMap frame={props.frame} />;
      case "district":
        return h.at === "district" ? <District frame={props.frame} district={h.district} /> : null;
      case "office":
        return <Office frame={props.frame} file={h.at === "file"} under={is.under} bare={moves !== null} dawn={is.dawn} />;
    }
  };
  const look = snap.ask !== null && !snap.busy;
  const his = place === "office" && h.at !== "file" ? "home" : "corners";
  return (
    <div data-region="board" data-hub-at={h.at} className="hub" style={{ background: "var(--ink)" }}>
      {/* Under a day off's look the place is behind a screen: its controls take no press and no Tab. */}
      <div data-region="hub-place" data-his={moves === null ? undefined : "away"} inert={look || snap.resting ? true : undefined} style={{ display: "contents" }}>
        <Carry place={place} his={his} frame={props.frame} page={page} />
      </div>
      {/* The cot goes dark where it stood in the look, and the night's picture comes up out of that dark. */}
      <Laid page={look ? { key: snap.ask!, out: outOf(snap.ask!), shows: <DayOffLook off={snap.ask!} frame={props.frame} moves={moves !== null} /> } : snap.resting ? { key: "rest", out: outOf("rest"), shows: <Rest frame={props.frame} /> } : null} leaves={snap.ask === null && !snap.busy && h.at !== "close"} moves={setMoves} />
      {moves !== null && <HisGoes key={moves} from={moves === "comes" ? his : "corners"} to={moves === "comes" ? "corners" : his} ms={GROWS[moves === "comes" ? "comes" : "goes"]} frame={props.frame} />}
    </div>
  );
}
