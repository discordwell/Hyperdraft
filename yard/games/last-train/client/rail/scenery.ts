// stub
import { Container } from "pixi.js";
import type { Scenery, SceneryMaker } from "../../../../packages/shell/src/stage/scenery.ts";

export const makeScenery: SceneryMaker = (): Scenery => ({
  back: new Container(),
  front: new Container(),
  place: () => [],
  covers: () => false,
  beat: () => {},
  snap: () => {},
  frame: () => {},
  carry: () => null,
  dress: () => {},
  camera: () => null,
  destroy: () => {},
});
