// Her arms: the painted ones where the window can draw them, else the plain ones.

import { takeArms } from "../../ship-painted/ahead.ts";
import type { Arms } from "./arms-types.ts";
import { plainArms } from "./plain-arms.ts";

/** Makes her arms on a canvas that is put in `host`. `her`: what she is drawn on, out of which they grow. */
export function makeArms(host: HTMLElement, her: () => HTMLCanvasElement | null): Arms {
  try { return takeArms(host, "hff-arms", her); } catch (e) { console.warn("her painted arms cannot be drawn here", e); }
  const c = document.createElement("canvas");
  c.className = "hff-arms"; host.append(c);
  return plainArms(c);
}
