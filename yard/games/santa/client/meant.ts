// The signs over a foe as the wiki's tables of turns write them (packages/wiki, `Meant`): the page's own, read off `intentOf`.

import type { Observation } from "../../../packages/core/src/index.ts";
import { meantOf } from "../../../packages/wiki/src/meant.ts";
import type { Meant } from "../../../packages/wiki/src/registry.ts";
import { encounterOf, intentOf } from "./table.tsx";

export function meantBy(o: Observation, foe: number): readonly Meant[] | null {
  const e = encounterOf(o)?.enemies.find((x) => (x.uid as unknown as number) === foe);
  return e === undefined || e.intent === null ? null : meantOf(intentOf(e.intent, false)?.chips ?? [], e.intent.name);
}
