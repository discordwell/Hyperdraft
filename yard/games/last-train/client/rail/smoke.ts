// Smoke, steam, sparks and dust (parts.ts `Smoke`). To be drawn.
import { Container } from "pixi.js";
import type { Smoke } from "./parts.ts";

export function makeSmoke(): Smoke {
  return { back: new Container(), front: new Container(), draw: () => {}, burst: () => {}, destroy: () => {} };
}
