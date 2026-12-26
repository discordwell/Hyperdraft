// SCP-914's Wrong Copy in his body out of the file (2026-12-24): it stands as he stands, mirrored, keeps its eyes on him and
// its grin whatever befalls it, and as its rule copies a card it does after him what he just did for it (its rule:
// mechanics/cage/foes/copy.ts). Until his body is here, and in a build without it, it is the drawn one (wrong_copy.ts).

import type * as THREE from "three";
import type { Act } from "../../../../packages/shell/src/stage/director.ts";
import { DOZES, apedAct } from "./acts.ts";
import { faceAs } from "./body/faces.ts";
import { GROUND, HIM } from "./body/man.ts";
import type { Figure } from "./cast.ts";

/** The card he acted for last, by its act's name, told by the fight's stage (theatre.tsx). */
let last = "beast_surprise";
export function hasActed(name: string): void { if (name.startsWith("beast_")) last = name; }

/** The foe's act that has it copy him (foe-acts.ts). */
const COPIES = "copies";
/** How far it is turned to him, and how far its eyes are, radians. */
const TURNED = 0.3, EYES_ON_HIM = 0.42;
const alive = { ...faceAs("grin"), aside: EYES_ON_HIM }, asleep = { ...faceAs("grin"), blink: 1 };

export type Aping = {
  /** Whether it is in his act now, so nothing but where the foe's own takes it is done to its body. */
  readonly does: (act: Act | null) => boolean;
  readonly stands: (time: number, attack: number, hit: number, act: Act | null, sleeps: boolean) => void;
};
/** Stands `him` in a thing's place under `root`, as high as a thing is there. */
export function aping(him: Figure, root: THREE.Object3D): Aping {
  const k = 1 / HIM.tall, name = { of: Number.NaN, is: "" };
  him.root.scale.set(-k, k, k);
  him.root.position.y = GROUND - GROUND * k;
  him.root.rotation.y = -TURNED;
  root.add(him.root);
  const does = (act: Act | null): boolean => act?.name === COPIES;
  return {
    does,
    stands(time, attack, hit, act, sleeps) {
      // The card it is at is the one he had played as it began.
      if (does(act) && act!.began !== name.of) Object.assign(name, { of: act!.began, is: apedAct(last) });
      const none = { to: null, blows: { landed: 0, of: 0, next: 0 } } as const;
      // Asleep it sits on the floor. Regression (seen, 2026-12-24): tipped over as any thing sleeps, about its middle, it hung in the air with both its shoes off the floor.
      him.animate(time, attack, hit, does(act) ? { ...act!, ...none, name: name.is } : sleeps ? { ...none, name: DOZES, began: -1, at: 1 } : null);
      him.makes?.(sleeps ? asleep : alive);
    },
  };
}
