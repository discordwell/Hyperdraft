// Who draws which event.

import { container } from "./kinds/container.ts";
import { alongside } from "./kinds/alongside.ts";
import { crane } from "./kinds/crane.ts";
import { hands } from "./kinds/hands.ts";
import { mirrors } from "./kinds/mirrors.ts";
import { shipOf } from "./kinds/ships.ts";
import { picture } from "../fight/foes.ts";
import { metalOf } from "../fight/metal.ts";
import { printOf } from "./draw.ts";
import type { Shows } from "./scene.ts";
import type { Happens } from "./table.ts";

/** Brings the paintings for it and makes what is made once, before it begins; false: something is not here yet. */
export function brings(what: Happens, box: number): boolean {
  switch (what.is) {
    case "container": return picture(`box/${box}`) !== null;
    case "hands": return what.does === "disagree" || (what.does === "takes" ? printOf(picture("whole/wilf")) !== null : picture("foe/picket") !== null && metalOf("picket") !== null);
    case "alongside": return what.who === "ship" ? shipOf(what.id) !== null : picture(`whole/${what.id}`) !== null && (what.tows === undefined || (picture("foe/picket") !== null && metalOf("picket") !== null));
    default: return true;
  }
}

export function shows(what: Happens): Shows {
  switch (what.is) {
    case "container": return container(what);
    case "hands": return hands(what);
    case "alongside": return alongside(what);
    case "crane": return crane(what);
    case "mirrors": return mirrors(what);
  }
}
