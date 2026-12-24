// Whoever has a body out of a file, stood on the stage as the game stands him, at rest: the first of his kind each time.

import type { Object3D } from "three";
import { stoodAlone } from "../../client/skin/figures.ts";
import { vigil } from "../../client/skin/theatre.tsx";

export function standsAtRest(key: string): Object3D {
  const cast = stoodAlone(key) ?? vigil.makeCast(key);
  cast.animate(0, 0, 0, null, { struck: null, walked: null });
  return cast.root;
}
