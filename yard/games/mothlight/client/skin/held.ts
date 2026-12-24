// The lantern a run began with is in Pip's hand wherever Pip is: over the sea, in a cove, aboard the trading boat and in
// the dark water. Each of those has a Pip of its own (pip.ts); here is said once what all of them hold.

import type * as THREE from "three";
import { release } from "../../../../packages/shell/src/cinema/scene.tsx";
import { makeBody } from "./finds/all.ts";
import { lanternOf } from "./lanterns.ts";
import type { Pip } from "./pip.ts";

let said: string | null = null;
/** Said by the stage before a frame and before a place is made ready (theatre.tsx): the lantern's picture ("relic/moth_flint"), or null for Pip's own. */
export const holds = (art: string | null): void => { said = art !== null && lanternOf(art) !== null ? art : null; };
export const heldNow = (): string | null => said;

/** Has a Pip take it up, `paint` it as what is about it is painted, and answers with what looks before each frame whether it is another by now. */
export function takesUp(pip: Pip, paint: (lantern: THREE.Object3D) => void): () => void {
  let has: string | null = null, root: THREE.Object3D | null = null;
  const looks = () => {
    if (has === said) return;
    has = said;
    const was = root;
    root = null;
    if (has === null) pip.hold(null);
    else {
      const made = makeBody(has), { at, aside = 0 } = lanternOf(has)!;
      paint((root = made.root));
      pip.hold({ root, fire: [aside, at], burns: (time, light) => made.animate(time, 0, 0, null, { health: 1, light }) });
    }
    if (was !== null) release(was);
  };
  looks();
  return looks;
}
