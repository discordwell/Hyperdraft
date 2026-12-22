// The animals of the seventh's cards that are drawn already and not yet on this branch, beside the skin's: build.ts has
// this stand in for skin/figures.ts wherever the skin asks for it. It goes when skin/pool is here.

import type { Act } from "../../skin/palette.ts";
import { outline } from "../../skin/palette.ts";
import type { Rig } from "../../skin/poses.ts";
import { rig } from "../../skin/poses.ts";
import { outlineHull } from "../../skin/sculpt.ts";
import * as skin from "../../skin/figures.ts";
import { kingCrab } from "./pool/crab.ts";
import { herringBall } from "./pool/herring.ts";
import { nautilus } from "./pool/nautilus.ts";
import { orangeRoughy } from "./pool/roughy.ts";

export * from "../../skin/figures.ts";

const pool: Readonly<Record<string, { readonly home: Act; readonly make: (r: Rig) => void }>> = {
  king_crab: { home: "bottom", make: kingCrab },
  herring_ball: { home: "blue", make: herringBall },
  nautilus: { home: "blue", make: nautilus },
  orange_roughy: { home: "sparks", make: orangeRoughy },
};

export const animals: readonly string[] = [...skin.animals, ...Object.keys(pool)];
export const homeOf = (id: string): Act => pool[id]?.home ?? skin.homeOf(id as skin.Animal);

export function model(r: Rig, id: string, act: Act, reach = false, torn = act !== "blue", fighting = false): void {
  const made = pool[id];
  if (made !== undefined) made.make(r);
  else skin.model(r, id as skin.Animal, act, reach, torn, fighting);
}

export function figure(id: string, act: Act = "blue", detail = false, reach = false, torn = act !== "blue", fighting = false): Rig {
  if (pool[id] === undefined) return skin.figure(id as skin.Animal, act, detail, reach, torn, fighting);
  const r = rig(detail);
  model(r, id, act, reach, torn, fighting);
  r.body.build(r.material);
  outlineHull(r.body, outline[act]);
  r.pose("idle");
  return r;
}
