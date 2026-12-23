// Who draws which event.

import { container } from "./kinds/container.ts";
import { alongside, towed } from "./kinds/alongside.ts";
import { crane, cut } from "./kinds/crane.ts";
import { hands, ticks } from "./kinds/hands.ts";
import { mirrored, mirrors } from "./kinds/mirrors.ts";
import { shipOf } from "./kinds/ships.ts";
import { picture } from "../fight/foes.ts";
import type { Metal } from "../fight/metal.ts";
import { metalOf } from "../fight/metal.ts";
import { closed } from "./closed.ts";
import { printOf } from "./draw.ts";
import type { G, Shows } from "./scene.ts";
import type { Happens } from "./table.ts";

let scrap: G | null = null;
/** Has the iron of theirs cast for this, a little in every picture; false: some of it is still to come. */
function cast(size: number, draw: (g: G, m: Metal) => void): boolean {
  const m = metalOf("picket");
  if (m === null) return false;
  scrap ??= document.createElement("canvas").getContext("2d") as G;
  scrap.setTransform(size, 0, 0, size, 0, 0);
  draw(scrap, m);
  return [...m.made.values()].every((sizes) => [...sizes.values()].some((c) => c.lit.size > 0));
}
/** Brings the paintings for it and makes what is made once, before it begins; false: something is not here yet. `size`: how many dots of the window a point of it has. */
export function brings(what: Happens, box: number, size: number): boolean {
  switch (what.is) {
    case "container": return picture(`box/${box}`) !== null;
    case "hands": return what.does === "disagree" || (what.does === "takes" ? printOf(picture("whole/wilf")) !== null : cast(size, (g, m) => ticks(g, 0, m)));
    case "alongside": return what.who === "ship" ? shipOf(what.id) !== null : picture(`whole/${what.id}`) !== null && (what.tows === undefined || cast(size, (g, m) => towed(g, 0, 0, m)));
    case "crane": return cut(size) !== null && (what.does === "gives" ? picture("box/3") : closed("clinic")) !== null;
    case "mirrors": return mirrored(what, size);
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
