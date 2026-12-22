// Her arms: the painted ones where the window can draw them, else the plain ones.

import { createArms } from "../../ship-painted/arms.ts";
import type { Arms } from "./arms-types.ts";
import { plainArms } from "./plain-arms.ts";

/** Makes her arms on a canvas that is put in `host`. */
export function makeArms(host: HTMLElement): Arms {
  const canvas = (): HTMLCanvasElement => { const c = document.createElement("canvas"); c.className = "hff-arms"; host.append(c); return c; };
  const c = canvas();
  try { return createArms(c); } catch (e) { console.warn("her painted arms cannot be drawn here", e); c.remove(); }
  return plainArms(canvas());
}
