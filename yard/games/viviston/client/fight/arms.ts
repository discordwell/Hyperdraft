// Her arms: the painted ones where the window can draw them, else the plain ones.

import type { Arms, MakeArms } from "./arms-types.ts";
import { plainArms } from "./plain-arms.ts";

const PAINTED: MakeArms | null = null;
/** Makes her arms on a canvas that is put in `host`. */
export function makeArms(host: HTMLElement): Arms {
  const canvas = (): HTMLCanvasElement => { const c = document.createElement("canvas"); c.className = "hff-arms"; host.append(c); return c; };
  if (PAINTED !== null) {
    const c = canvas();
    try { return (PAINTED as MakeArms)(c); } catch (e) { console.warn("her painted arms cannot be drawn here", e); c.remove(); }
  }
  return plainArms(canvas());
}
