// The land going by (parts.ts `Land`). To be drawn.
import { Container } from "pixi.js";
import type { ArtTable } from "../../../../packages/shell/src/game.ts";
import type { Land } from "./parts.ts";

export function makeLand(_art: ArtTable): Land {
  return { back: new Container(), front: new Container(), place: () => [], ready: () => false, draw: () => {}, destroy: () => {} };
}
